/**
 * DesktopIcon Component
 *
 * Draggable desktop icon with support for:
 * - Drag and drop
 * - Double-click/double-tap to open
 * - Rename mode
 * - Context menu
 * - Special animations (bounce, sway)
 * - UFO abduction effects
 */

import { memo, useRef, useMemo } from 'react'
import styled from 'styled-components'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import BounceIcon from '../../effects/BounceIcon/BounceIcon'
import SwayIcon from '../../effects/BounceIcon/SwayIcon'
import {
  vaporwaveDissolveAnimation,
  vaporwaveFadeInAnimation,
  vaporwaveDissolveEffect,
  vaporwaveFadeInEffect
} from '../../effects/EasterEggs/UFOAbduction/VaporwaveIconEffects'

// Styled Components
const DesktopIconContainer = styled.div`
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: ${props => props.theme.sizes.iconSpacing}px;
  cursor: ${props => props.$isDragging ? 'grabbing' : (props.$isNonInteractive ? 'default' : 'pointer')};
  padding: 4px;
  user-select: none;
  pointer-events: ${props => props.$isNonInteractive ? 'none' : 'auto'};

  /* Selected state - Windows 95 style */
  ${props => props.$isSelected && `
    background: rgba(0, 0, 180, 0.1);
  `}

  /* Highlight when a deletable item is dragged over the recycle bin */
  ${props => props.$isDropTarget && `
    background: rgba(0, 0, 180, 0.1);
  `}

  &:hover {
    background: ${props => props.$isNonInteractive ? 'transparent' : 'rgba(0, 0, 180, 0.1)'};
  }
`

const IconImage = styled.div`
  width: ${props => props.theme.sizes.iconSize}px;
  height: ${props => props.theme.sizes.iconSize}px;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;

  /* Ensure React95 SVG icons fill the container */
  svg {
    width: 100% !important;
    height: 100% !important;
  }

  /* Vaporwave glitch effect when being abducted */
  ${props => props.$isBeingAbducted && vaporwaveDissolveEffect}

  /* Fade-in effect when returning after abduction */
  ${props => props.$isReturning && vaporwaveFadeInEffect}

  /* Include animation keyframes */
  ${vaporwaveDissolveAnimation}
  ${vaporwaveFadeInAnimation}
`

const IconLabel = styled.span`
  color: white;
  font-size: 11px;
  text-align: center;
  text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.8);
  word-break: break-word;

  /* Vaporwave glitch effect when being abducted */
  ${props => props.$isBeingAbducted && vaporwaveDissolveEffect}

  /* Fade-in effect when returning after abduction */
  ${props => props.$isReturning && vaporwaveFadeInEffect}
`

const IconLabelInput = styled.input`
  color: white;
  font-size: 11px;
  text-align: center;
  text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.8);
  word-break: break-word;
  background: #000080;
  border: 1px dotted white;
  outline: none;
  width: 100%;
  padding: 1px;
`

/**
 * DraggableDesktopIcon Component
 * Memoized to prevent unnecessary re-renders
 */
const DraggableDesktopIcon = memo(({
  item,
  onDoubleClick,
  onRightClick,
  onClick,
  getIcon,
  isRenaming,
  renameValue,
  onRenameChange,
  onRenameSubmit,
  onRenameCancel,
  isBeingAbducted,
  isDisabled,
  isReturning,
  isSelected,
  currentDragDelta,
  isActivelyDragging
}) => {
  // Computed interaction states - reduces repetitive boolean checks
  const isNonInteractive = useMemo(
    () => isDisabled || isBeingAbducted,
    [isDisabled, isBeingAbducted]
  )

  const isInteractionDisabled = useMemo(
    () => isRenaming || isDisabled || isBeingAbducted,
    [isRenaming, isDisabled, isBeingAbducted]
  )

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.id,
    data: { item },
    disabled: isNonInteractive // Disable dragging when non-interactive
  })

  // The recycle bin doubles as a drop target for deleting items.
  // The id must be unique per icon (same-id registrations clobber each
  // other in dnd-kit) and differ from the draggable id.
  const isRecycleBin = Boolean(item.isApp && item.appId === 'recycle-bin')
  const { isOver, active, setNodeRef: setDropNodeRef } = useDroppable({
    id: `droppable-${item.id}`,
    data: { isRecycleBin: true },
    disabled: !isRecycleBin
  })

  // Only highlight when something deletable is hovering
  const isDropTarget = isRecycleBin && isOver &&
    Boolean(active?.data?.current?.item && !active.data.current.item.isApp)

  // Double-tap detection for mobile
  const lastTapRef = useRef(0)

  // Calculate effective transform for multi-icon drag animation
  const effectiveTransform = isDragging
    ? transform  // The actively dragged icon uses its own transform
    : (isSelected && currentDragDelta && !isActivelyDragging)
      ? currentDragDelta  // Other selected icons use the shared delta
      : null

  // Apply visual feedback to all moving icons
  const isVisuallyDragging = isDragging || (isSelected && currentDragDelta && !isActivelyDragging)

  const style = {
    left: item.position.x,
    top: item.position.y,
    transform: effectiveTransform ? `translate3d(${effectiveTransform.x}px, ${effectiveTransform.y}px, 0)` : undefined,
    opacity: isVisuallyDragging ? 0.5 : 1,
    zIndex: isVisuallyDragging ? 1000 : 'auto'
  }

  const handleContextMenu = (e) => {
    e.preventDefault()
    onRightClick(e, item)
  }

  // Handle mobile double-tap
  const handleTouchEnd = (e) => {
    if (isInteractionDisabled) return

    const now = Date.now()
    const DOUBLE_TAP_DELAY = 300 // ms

    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      // Double tap detected!
      e.preventDefault()
      onDoubleClick()
      lastTapRef.current = 0
    } else {
      lastTapRef.current = now
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      onRenameSubmit()
    } else if (e.key === 'Escape') {
      onRenameCancel()
    }
  }

  // Check if this is a special animated icon
  const isResume = item.path && (item.path.includes('resume.html') || item.path.includes('Resume'))
  const isEmail = item.path && item.path.includes('Email')

  // Choose animation wrapper based on icon type
  const getAnimatedIcon = () => {
    const iconContent = (
      <IconImage
        $isBeingAbducted={isBeingAbducted}
        $isReturning={isReturning}
        data-icon-image={item.id}
      >
        {getIcon(item)}
      </IconImage>
    )

    if (isResume) {
      return <BounceIcon>{iconContent}</BounceIcon>
    } else if (isEmail) {
      return <SwayIcon>{iconContent}</SwayIcon>
    }
    return iconContent
  }

  return (
    <DesktopIconContainer
      ref={node => {
        setNodeRef(node)
        setDropNodeRef(node)
      }}
      style={style}
      onClick={isInteractionDisabled ? undefined : onClick}
      onDoubleClick={isInteractionDisabled ? undefined : onDoubleClick}
      onTouchEnd={isInteractionDisabled ? undefined : handleTouchEnd}
      onContextMenu={isNonInteractive ? undefined : handleContextMenu}
      $isDragging={isDragging}
      $isResume={isResume}
      $isNonInteractive={isNonInteractive}
      $isBeingAbducted={isBeingAbducted}
      $isSelected={isSelected}
      $isDropTarget={isDropTarget}
      data-dnd-draggable="true"
      className="dnd-draggable"
      {...(isInteractionDisabled ? {} : listeners)}
      {...(isInteractionDisabled ? {} : attributes)}
    >
      {getAnimatedIcon()}
      {isRenaming ? (
        <IconLabelInput
          value={renameValue}
          onChange={(e) => onRenameChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={onRenameSubmit}
          autoFocus
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <IconLabel $isBeingAbducted={isBeingAbducted} $isReturning={isReturning}>
          {item.name}
        </IconLabel>
      )}
    </DesktopIconContainer>
  )
}, (prevProps, nextProps) => {
  // Only re-render if this specific icon changed
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.item.position.x === nextProps.item.position.x &&
    prevProps.item.position.y === nextProps.item.position.y &&
    prevProps.item.name === nextProps.item.name &&
    prevProps.isRenaming === nextProps.isRenaming &&
    prevProps.renameValue === nextProps.renameValue &&
    prevProps.isBeingAbducted === nextProps.isBeingAbducted &&
    prevProps.isDisabled === nextProps.isDisabled &&
    prevProps.isReturning === nextProps.isReturning &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.currentDragDelta === nextProps.currentDragDelta &&
    prevProps.isActivelyDragging === nextProps.isActivelyDragging &&
    prevProps.onDoubleClick === nextProps.onDoubleClick &&
    prevProps.onRightClick === nextProps.onRightClick &&
    prevProps.onClick === nextProps.onClick &&
    prevProps.getIcon === nextProps.getIcon
  )
})

DraggableDesktopIcon.displayName = 'DraggableDesktopIcon'

export default DraggableDesktopIcon
