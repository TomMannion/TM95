import { memo, useCallback } from 'react'
import styled from 'styled-components'
import { useWindowStore } from '@/stores'
import { Windows95Button } from '../../../styles/windows95Components'

const TitleBarContainer = styled.div`
  height: ${props => props.theme.sizes.titleBarHeight}px;
  background: ${props => props.$isActive
    ? 'linear-gradient(90deg, #000080 0%, #0000ff 100%)'
    : 'linear-gradient(90deg, #808080 0%, #c0c0c0 100%)'
  };
  color: ${props => props.$isActive ? 'white' : '#c0c0c0'};
  display: flex;
  align-items: center;
  padding: 0 2px;
  font-size: 11px;
  font-weight: bold;
  user-select: none;
`

const TitleText = styled.div`
  flex: 1;
  margin-left: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

const TitleBarButton = styled(Windows95Button)`
  width: 18px;
  height: 16px;
  margin-left: 2px;
  padding: 0;
  font-size: 11px;
  min-width: unset;
`

const DraggableArea = styled.div`
  flex: 1;
  height: 100%;
  display: flex;
  align-items: center;
  cursor: ${props => props.$isDragging ? 'grabbing' : 'grab'};
  
  /* CRITICAL: Enable touch dragging */
  touch-action: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  
  &:active {
    cursor: grabbing;
  }
`

function TitleBar({ 
  title, 
  windowId, 
  isActive, 
  canMinimize = true, 
  canMaximize = true, 
  canClose = true,
  isDragging,
  dragProps,
  onClose
}) {
  const { minimizeWindow, maximizeWindow, closeWindow } = useWindowStore()

  const handleMinimize = useCallback((e) => {
    e.stopPropagation()
    minimizeWindow(windowId)
  }, [minimizeWindow, windowId])

  const handleMaximize = useCallback((e) => {
    e.stopPropagation()
    maximizeWindow(windowId)
  }, [maximizeWindow, windowId])

  const handleClose = useCallback((e) => {
    e.stopPropagation()
    if (onClose) {
      onClose()
    } else {
      closeWindow(windowId)
    }
  }, [onClose, closeWindow, windowId])
  
  return (
    <TitleBarContainer
      $isActive={isActive}
      $isDragging={isDragging}
    >
      <DraggableArea 
        ref={dragProps?.ref}
        $isDragging={isDragging}
        data-dnd-draggable="true"
        className="dnd-title-bar"
        onMouseDown={dragProps?.onMouseDown}
        onPointerDown={(e) => {
          // Call the drag prop handler if it exists
          if (dragProps?.onPointerDown) {
            dragProps.onPointerDown(e)
          }
        }}
        onTouchStart={(e) => {
          // Call the drag prop handler if it exists
          if (dragProps?.onTouchStart) {
            dragProps.onTouchStart(e)
          }
        }}
        {...(dragProps?.attributes || {})}
      >
        <TitleText>{title}</TitleText>
      </DraggableArea>
      
      {canMinimize && (
        <TitleBarButton 
          onClick={handleMinimize}
          onMouseDown={(e) => e.stopPropagation()}
        >
          −
        </TitleBarButton>
      )}
      
      {canMaximize && (
        <TitleBarButton 
          onClick={handleMaximize}
          onMouseDown={(e) => e.stopPropagation()}
        >
          □
        </TitleBarButton>
      )}
      
      {canClose && (
        <TitleBarButton
          onClick={handleClose}
          onMouseDown={(e) => e.stopPropagation()}
        >
          ×
        </TitleBarButton>
      )}
    </TitleBarContainer>
  )
}

// Custom comparison function to prevent unnecessary re-renders
const arePropsEqual = (prevProps, nextProps) => {
  return (
    prevProps.title === nextProps.title &&
    prevProps.windowId === nextProps.windowId &&
    prevProps.isActive === nextProps.isActive &&
    prevProps.canMinimize === nextProps.canMinimize &&
    prevProps.canMaximize === nextProps.canMaximize &&
    prevProps.canClose === nextProps.canClose &&
    prevProps.isDragging === nextProps.isDragging &&
    prevProps.onClose === nextProps.onClose &&
    prevProps.dragProps === nextProps.dragProps
  )
}

export default memo(TitleBar, arePropsEqual)