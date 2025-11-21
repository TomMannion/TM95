import { useRef, useState, useCallback, useEffect, memo, useMemo } from 'react'
import styled from 'styled-components'
import { useDraggable } from '@dnd-kit/core'
import { useWindowStore } from '@/stores'
import TitleBar from './TitleBar'
import ResizeHandle from './ResizeHandle'

const WindowContainer = styled.div`
  position: absolute;
  background: #c0c0c0;
  border: 2px outset #c0c0c0;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  min-width: ${props => props.theme.sizes.windowMinWidth}px;
  min-height: ${props => props.theme.sizes.windowMinHeight}px;
  z-index: ${props => props.zIndex};
  
  ${props => props.$state === 'maximized' && `
    top: 0 !important;
    left: 0 !important;
    width: 100vw !important;
    height: calc(100vh - ${props.theme.sizes.taskbarHeight}px) !important;
    border: none !important;
    box-shadow: none !important;
  `}
  
  ${props => props.$state === 'minimized' && `
    display: none;
  `}
`

const WindowContent = styled.div`
  flex: 1;
  background: ${props => props.$backgroundColor || 'white'};
  border: 1px inset #c0c0c0;
  overflow: ${props => props.$overflow || 'auto'};
  position: relative;
`

function Window({ 
  windowData, 
  children,
  canMinimize = windowData?.canMinimize ?? true,
  canMaximize = windowData?.canMaximize ?? true, 
  canClose = windowData?.canClose ?? true,
  onClose,
  backgroundColor,
  overflow
}) {
  const { focusWindow, updateWindowSize } = useWindowStore()
  const [isDragging, setIsDragging] = useState(false)
  const windowRef = useRef(null)
  
  // Create draggable configuration for Desktop's DndContext
  const dragConfig = {
    id: windowData.id,
    disabled: windowData.state === 'maximized'
  }
  
  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    transform
  } = useDraggable(dragConfig)
  
  // Handle window click to focus
  const handleWindowClick = useCallback(() => {
    focusWindow(windowData.id)
  }, [focusWindow, windowData.id])
  
  // Calculate window position including drag transform
  const windowStyle = useMemo(() => ({
    left: windowData.position.x + (transform?.x || 0),
    top: windowData.position.y + (transform?.y || 0),
    width: windowData.size.width,
    height: windowData.size.height,
    zIndex: windowData.zIndex
  }), [windowData.position.x, windowData.position.y, windowData.size.width, windowData.size.height, windowData.zIndex, transform])
  
  const handleDragStart = useCallback(() => {
    setIsDragging(true)
    focusWindow(windowData.id)
  }, [windowData.id, focusWindow])
  
  // Listen for drag end events from Desktop DndContext
  useEffect(() => {
    const handleWindowDragEnd = (event) => {
      if (event.detail.windowId === windowData.id) {
        setIsDragging(false)
      }
    }

    window.addEventListener('windowDragEnd', handleWindowDragEnd)
    return () => window.removeEventListener('windowDragEnd', handleWindowDragEnd)
  }, [windowData.id])

  const handleResize = useRef((newSize) => {
    updateWindowSize(windowData.id, newSize)
  }).current
  
  // Memoize dragProps to prevent TitleBar re-renders
  const dragPropsConfig = useMemo(() => ({
    ref: setDragRef,
    onDragStart: handleDragStart,
    ...listeners,
    ...attributes
  }), [setDragRef, handleDragStart, listeners, attributes])

  return (
    <WindowContainer
      ref={windowRef}
      style={windowStyle}
      $state={windowData.state}
      onClick={handleWindowClick}
      onMouseDown={handleWindowClick}
    >
      <TitleBar
        title={windowData.title}
        windowId={windowData.id}
        isActive={windowData.isActive}
        canMinimize={canMinimize}
        canMaximize={canMaximize}
        canClose={canClose}
        isDragging={isDragging}
        onClose={onClose}
        dragProps={dragPropsConfig}
      />
      
      <WindowContent $backgroundColor={backgroundColor} $overflow={overflow}>
        {children}
      </WindowContent>
      
      {windowData.canResize && windowData.state !== 'maximized' && (
        <ResizeHandle
          currentSize={windowData.size}
          minSize={windowData.minSize || { width: 200, height: 100 }}
          onResize={handleResize}
        />
      )}
    </WindowContainer>
  )
}

// Custom comparison function to prevent unnecessary re-renders
const arePropsEqual = (prevProps, nextProps) => {
  // Only re-render if windowData or other props actually changed
  const prevWin = prevProps.windowData
  const nextWin = nextProps.windowData

  return (
    prevWin.id === nextWin.id &&
    prevWin.position.x === nextWin.position.x &&
    prevWin.position.y === nextWin.position.y &&
    prevWin.size.width === nextWin.size.width &&
    prevWin.size.height === nextWin.size.height &&
    prevWin.zIndex === nextWin.zIndex &&
    prevWin.state === nextWin.state &&
    prevWin.isActive === nextWin.isActive &&
    prevWin.title === nextWin.title &&
    prevWin.canResize === nextWin.canResize &&
    prevProps.canMinimize === nextProps.canMinimize &&
    prevProps.canMaximize === nextProps.canMaximize &&
    prevProps.canClose === nextProps.canClose &&
    prevProps.backgroundColor === nextProps.backgroundColor &&
    prevProps.overflow === nextProps.overflow &&
    prevProps.onClose === nextProps.onClose &&
    prevProps.children === nextProps.children
  )
}

export default memo(Window, arePropsEqual)