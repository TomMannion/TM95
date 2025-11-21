import { useState, useRef, useCallback, useEffect, memo } from 'react'
import styled from 'styled-components'
import { getDeviceType, DEVICE_TYPES } from '@/utils'

const ResizeHandleContainer = styled.div`
  display: inline-block;
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 18px;
  height: 18px;
  cursor: nwse-resize;
  z-index: 10;
  touch-action: none; /* Prevent default touch behaviors */

  /* Exact React95 authentic Windows 95 diagonal grip pattern */
  background-image: linear-gradient(
    135deg,
    #fefefe 16.67%,
    #c6c6c6 16.67%,
    #c6c6c6 33.33%,
    #848584 33.33%,
    #848584 50%,
    #fefefe 50%,
    #fefefe 66.67%,
    #c6c6c6 66.67%,
    #c6c6c6 83.33%,
    #848584 83.33%,
    #848584 100%
  );
  background-size: 6px 6px;

  /* Triangular clip to show only bottom-right corner */
  clip-path: polygon(100% 0px, 0px 100%, 100% 100%);
`

function ResizeHandle({ currentSize, minSize = { width: 200, height: 100 }, onResize }) {
  const [isResizing, setIsResizing] = useState(false)
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
  const [startSize, setStartSize] = useState({ width: 0, height: 0 })
  const containerRef = useRef(null)

  // Create refs to store latest values without causing re-renders
  const latestValues = useRef({
    isResizing: false,
    startPos: { x: 0, y: 0 },
    startSize: { width: 0, height: 0 },
    onResize,
    minSize
  })

  // Update refs on each render
  latestValues.current = {
    isResizing,
    startPos,
    startSize,
    onResize,
    minSize
  }
  
  const handleMove = useRef((clientX, clientY) => {
    const { isResizing, startPos, startSize, minSize, onResize } = latestValues.current

    if (!isResizing) return

    const deltaX = clientX - startPos.x
    const deltaY = clientY - startPos.y

    // On mobile, ignore minSize constraints to allow windows to shrink to fit screen
    // On desktop/tablet, enforce minSize for consistency
    const deviceType = getDeviceType()
    const shouldEnforceMinSize = deviceType === DEVICE_TYPES.DESKTOP

    // Only handle southeast (bottom-right) resizing - authentic Windows 95 behavior
    const newWidth = shouldEnforceMinSize
      ? Math.max(minSize.width, startSize.width + deltaX)
      : startSize.width + deltaX

    const newHeight = shouldEnforceMinSize
      ? Math.max(minSize.height, startSize.height + deltaY)
      : startSize.height + deltaY

    onResize({ width: newWidth, height: newHeight })
  }).current

  const handleMouseMove = useRef((e) => {
    handleMove(e.clientX, e.clientY)
  }).current

  const handleTouchMove = useRef((e) => {
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX, e.touches[0].clientY)
    }
  }).current

  const handleMouseUp = useRef(() => {
    setIsResizing(false)
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
    document.removeEventListener('touchmove', handleTouchMove)
    document.removeEventListener('touchend', handleMouseUp)
  }).current

  const handleMouseDown = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()

    setIsResizing(true)
    setStartPos({ x: e.clientX, y: e.clientY })
    setStartSize(currentSize)

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [currentSize, handleMouseMove, handleMouseUp])

  const handleTouchStart = useCallback((e) => {
    // Only preventDefault if we can (check if cancelable)
    if (e.cancelable) {
      e.preventDefault()
    }
    e.stopPropagation()

    if (e.touches.length > 0) {
      setIsResizing(true)
      setStartPos({ x: e.touches[0].clientX, y: e.touches[0].clientY })
      setStartSize(currentSize)

      document.addEventListener('touchmove', handleTouchMove, { passive: false })
      document.addEventListener('touchend', handleMouseUp)
    }
  }, [currentSize, handleTouchMove, handleMouseUp])

  // Attach touch listener directly to DOM to allow preventDefault
  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    // Use capture phase to get the event before scroll handlers
    element.addEventListener('touchstart', handleTouchStart, { passive: false, capture: true })

    return () => {
      element.removeEventListener('touchstart', handleTouchStart, { capture: true })
    }
  }, [handleTouchStart])

  return (
    <ResizeHandleContainer
      ref={containerRef}
      onMouseDown={handleMouseDown}
    />
  )
}

// Custom comparison function to prevent unnecessary re-renders
const arePropsEqual = (prevProps, nextProps) => {
  return (
    prevProps.currentSize.width === nextProps.currentSize.width &&
    prevProps.currentSize.height === nextProps.currentSize.height &&
    prevProps.minSize.width === nextProps.minSize.width &&
    prevProps.minSize.height === nextProps.minSize.height &&
    prevProps.onResize === nextProps.onResize
  )
}

export default memo(ResizeHandle, arePropsEqual)