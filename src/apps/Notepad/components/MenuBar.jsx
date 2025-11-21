import { useMemo } from 'react'
import { MenuBar as CentralizedMenuBar } from '../../../components/shared/ui/MenuBar'
import { dialogManager } from '../../../services/ui/dialogManager'
import { SYSTEM_ICONS } from '../../../config/ui/iconRegistry'
import { renderIcon } from '@/utils'

const NotepadMenuBar = ({ onMenuAction }) => {
  // Menu configuration
  const menuConfig = useMemo(() => [
    {
      label: 'File',
      items: [
        { label: 'New', action: 'new' },
        { label: 'Open...', action: 'open' },
        { label: 'Save', action: 'save' },
        { label: 'Save As...', action: 'save-as' },
        { divider: true },
        { label: 'Exit', action: 'exit', disabled: true }
      ]
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo', action: 'undo', shortcut: 'Ctrl+Z' },
        { label: 'Redo', action: 'redo', shortcut: 'Ctrl+Y' },
        { divider: true },
        { label: 'Cut', action: 'cut', shortcut: 'Ctrl+X' },
        { label: 'Copy', action: 'copy', shortcut: 'Ctrl+C' },
        { label: 'Paste', action: 'paste', shortcut: 'Ctrl+V' },
        { label: 'Delete', action: 'delete', shortcut: 'Del' },
        { divider: true },
        { label: 'Select All', action: 'select-all', shortcut: 'Ctrl+A' }
      ]
    },
    {
      label: 'Help',
      items: [
        { label: 'About Notepad', action: 'about' }
      ]
    }
  ], [])

  // Handle menu actions
  const handleMenuAction = (action) => {
    // Handle About dialog internally
    if (action === 'about') {
      dialogManager.info(
        'About Notepad',
        'TM95 Notepad\nVersion 1.0\n\nA simple text editor for plain text files.',
        { icon: renderIcon(SYSTEM_ICONS.info, 32) }
      )
      return
    }

    // Delegate all other actions to parent
    if (onMenuAction) {
      onMenuAction(action)
    }
  }

  return (
    <CentralizedMenuBar
      config={menuConfig}
      onAction={handleMenuAction}
    />
  )
}

export default NotepadMenuBar
