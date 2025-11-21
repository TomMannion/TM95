import React, { useMemo } from 'react'
import { ACTION_ICONS, SYSTEM_ICONS } from '../../../config/ui/iconRegistry'
import { renderIcon } from '@/utils'
import { MenuBar as CentralizedMenuBar } from '../../../components/shared/ui/MenuBar'

const FileExplorerMenuBar = ({ selectedFile, clipboard, onMenuAction }) => {
  // Build menu configuration based on current state
  const menuConfig = useMemo(() => [
    {
      label: 'File',
      items: [
        {
          label: 'New Folder',
          action: 'new-folder'
        },
        { divider: true },
        {
          label: 'Properties',
          action: 'properties',
          disabled: !selectedFile,
          icon: renderIcon(ACTION_ICONS.properties, 10)
        }
      ]
    },
    {
      label: 'Edit',
      items: [
        {
          label: 'Cut',
          action: 'cut',
          disabled: !selectedFile,
          icon: renderIcon(ACTION_ICONS.cut, 10)
        },
        {
          label: 'Copy',
          action: 'copy',
          disabled: !selectedFile,
          icon: renderIcon(ACTION_ICONS.copy, 10)
        },
        {
          label: 'Paste',
          action: 'paste',
          disabled: !clipboard,
          icon: renderIcon(ACTION_ICONS.paste, 10)
        }
      ]
    },
    {
      label: 'View',
      items: [
        {
          label: 'Large Icons',
          action: 'view-large-icons',
          icon: renderIcon(ACTION_ICONS['view-large-icons'], 10)
        },
        {
          label: 'Small Icons',
          action: 'view-small-icons',
          icon: renderIcon(ACTION_ICONS['view-small-icons'], 10)
        },
        {
          label: 'List',
          action: 'view-list',
          icon: renderIcon(ACTION_ICONS['view-list'], 10)
        },
        {
          label: 'Details',
          action: 'view-details',
          icon: renderIcon(ACTION_ICONS['view-details'], 10)
        },
        { divider: true },
        {
          label: 'Refresh',
          action: 'refresh',
          icon: renderIcon(ACTION_ICONS.refresh, 10)
        }
      ]
    },
    {
      label: 'Tools',
      items: [
        {
          label: 'Find',
          action: 'find',
          disabled: true,
          icon: renderIcon(SYSTEM_ICONS.search, 10)
        },
        {
          label: 'Options',
          action: 'options',
          disabled: true,
          icon: renderIcon(SYSTEM_ICONS.settings, 10)
        }
      ]
    },
    {
      label: 'Help',
      items: [
        {
          label: 'Help Topics',
          action: 'help-topics',
          disabled: true,
          icon: renderIcon(SYSTEM_ICONS.help, 10)
        },
        { divider: true },
        {
          label: 'About Windows Explorer',
          action: 'about',
          icon: renderIcon(SYSTEM_ICONS.info, 10)
        }
      ]
    }
  ], [selectedFile, clipboard])

  return (
    <CentralizedMenuBar
      config={menuConfig}
      onAction={onMenuAction}
      closeOnResize={true}
    />
  )
}

export default FileExplorerMenuBar
