import React from 'react'
import DraggableDesktopIcon from '../DesktopIcon'

/**
 * Renders all desktop icons with their interactions
 */
export default function DesktopIcons({
  items,
  onItemDoubleClick,
  onItemRightClick,
  onIconClick,
  getIcon,
  renamingItemId,
  renameValue,
  onRenameChange,
  onRenameSubmit,
  onRenameCancel,
  isIconAbducted,
  isIconDisabled,
  isIconReturning,
  selectedIcons,
  currentDragDelta,
  activelyDraggedId
}) {
  return (
    <>
      {items.map(item => (
        <DraggableDesktopIcon
          key={item.id}
          item={item}
          onDoubleClick={() => onItemDoubleClick(item)}
          onRightClick={onItemRightClick}
          onClick={(e) => onIconClick(e, item)}
          getIcon={getIcon}
          isRenaming={renamingItemId === item.id}
          renameValue={renameValue}
          onRenameChange={onRenameChange}
          onRenameSubmit={onRenameSubmit}
          onRenameCancel={onRenameCancel}
          isBeingAbducted={isIconAbducted(item.id)}
          isDisabled={isIconDisabled(item.id)}
          isReturning={isIconReturning(item.id)}
          isSelected={selectedIcons.has(item.id)}
          currentDragDelta={currentDragDelta}
          isActivelyDragging={activelyDraggedId === item.id}
        />
      ))}
    </>
  )
}
