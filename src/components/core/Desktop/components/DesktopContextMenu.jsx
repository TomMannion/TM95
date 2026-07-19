import React from 'react'
import ContextMenu from '../../../menus/ContextMenu'
import { SYSTEM_ICONS, ACTION_ICONS } from '../../../../config/ui/iconRegistry'

/**
 * Desktop and icon context menu component
 */
export default function DesktopContextMenu({
  contextMenu,
  contextMenuRef,
  contextItem,
  selectedIcons,
  allItems,
  onClose,
  onOpenItem,
  onDeleteItem,
  onStartRename,
  onItemProperties,
  onRefreshDesktop,
  onNewFolder,
  onNewTextDocument,
  onDesktopSettings,
  clearSelection
}) {
  if (!contextMenu) return null

  const getContextMenuItems = () => {
    if (contextItem) {
      // Multi-selection context menu
      if (selectedIcons.size > 1) {
        return [
          { label: `${selectedIcons.size} items selected`, disabled: true },
          { divider: true },
          {
            label: 'Delete',
            icon: ACTION_ICONS.delete,
            onClick: () => {
              // Delete all selected items
              selectedIcons.forEach(iconId => {
                const item = allItems.find(i => i.id === iconId)
                if (item && !item.isApp) {
                  onDeleteItem(item)
                }
              })
              clearSelection()
            }
          }
        ]
      }

      // Single item context menu
      return [
        { label: 'Open', icon: ACTION_ICONS.open, onClick: onOpenItem },
        ...(contextItem.isApp ? [] : [
          { label: 'Delete', icon: ACTION_ICONS.delete, onClick: onDeleteItem },
          { label: 'Rename', onClick: () => onStartRename(contextItem.id, contextItem.name) }
        ]),
        { divider: true },
        { label: 'Properties', icon: ACTION_ICONS.properties, onClick: onItemProperties }
      ]
    }

    // Desktop context menu
    return [
      { label: 'Refresh', icon: ACTION_ICONS.refresh, onClick: onRefreshDesktop },
      { divider: true },
      {
        label: 'New',
        submenu: [
          { label: 'Folder', onClick: onNewFolder },
          { label: 'Text Document', onClick: onNewTextDocument }
        ]
      },
      { divider: true },
      { label: 'Properties', icon: SYSTEM_ICONS.settings, onClick: onDesktopSettings }
    ]
  }

  return (
    <ContextMenu
      ref={contextMenuRef}
      position={contextMenu.position}
      onClose={onClose}
      items={getContextMenuItems()}
    />
  )
}
