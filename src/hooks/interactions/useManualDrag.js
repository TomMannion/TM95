import { useState, useEffect, useCallback, useRef } from 'react'

/**
 * Custom hook for manual drag functionality
 * Used for components outside of DndContext (modal dialogs)
 *
 * @param {Object} options - Configuration options
 * @param {Function} options.shouldIgnore - Function to determine if drag should be ignored for target element
 * @param {Function} options.getElement - Function to get the element to drag (defaults to parent element)
 * @returns {Object} { position, isDragging, dragHandlers }
 */
export function useManualDrag(options = {}) {
  const [position, setPosition] = useState({ x: null, y: null })
  const [isDraggingState, setIsDraggingState] = useState(false)
  const dragStateRef = useRef({
    isDragging: false,
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0
  })

  const handleMouseDown = useCallback((e) => {
    // Check if we should ignore this drag (e.g., clicking on buttons or inputs)
    const shouldIgnore = options.shouldIgnore?.(e) ||
      e.target.closest('button') ||
      e.target.closest('input') ||
      e.target.closest('select')

    if (shouldIgnore) return

    // Get the element to drag (custom or parent)
    const element = options.getElement?.(e) || e.currentTarget.parentElement
    if (!element) return

    const rect = element.getBoundingClientRect()

    dragStateRef.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      initialX: rect.left,
      initialY: rect.top
    }

    setIsDraggingState(true)
    e.preventDefault()
  }, [options])

  const handleMouseMove = useCallback((e) => {
    if (!dragStateRef.current.isDragging) return

    const dx = e.clientX - dragStateRef.current.startX
    const dy = e.clientY - dragStateRef.current.startY

    setPosition({
      x: dragStateRef.current.initialX + dx,
      y: dragStateRef.current.initialY + dy
    })
  }, [])

  const handleMouseUp = useCallback(() => {
    dragStateRef.current.isDragging = false
    setIsDraggingState(false)
  }, [])

  useEffect(() => {
    if (isDraggingState) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDraggingState, handleMouseMove, handleMouseUp])

  return {
    position,
    isDragging: dragStateRef.current.isDragging,
    dragHandlers: {
      onMouseDown: handleMouseDown
    },
    hasPosition: position.x !== null && position.y !== null
  }
}

export default useManualDrag
