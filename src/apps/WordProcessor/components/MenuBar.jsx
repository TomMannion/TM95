import React, { useMemo } from 'react'
import { MenuBar as CentralizedMenuBar } from '../../../components/shared/ui/MenuBar'
import { dialogManager } from '../../../services/ui/dialogManager'
import { SYSTEM_ICONS } from '../../../config/ui/iconRegistry'
import { renderIcon } from '@/utils'

/**
 * Windows 95 styled menu bar for Word Processor v3
 */
function WordProcessorMenuBar({
  onNew,
  onOpen,
  onSave,
  onSaveAs,
  hasUnsavedChanges: _hasUnsavedChanges,
  disabled = false
}) {
  // Build menu configuration
  const menuConfig = useMemo(() => [
    {
      label: 'File',
      items: [
        {
          label: 'New',
          action: 'new',
          shortcut: 'Ctrl+N'
        },
        {
          label: 'Open...',
          action: 'open',
          shortcut: 'Ctrl+O'
        },
        { divider: true },
        {
          label: 'Save',
          action: 'save',
          shortcut: 'Ctrl+S'
        },
        {
          label: 'Save As...',
          action: 'save-as',
          shortcut: 'Ctrl+Shift+S'
        }
      ]
    },
    {
      label: 'Edit',
      items: [
        {
          label: 'Undo',
          action: 'undo',
          shortcut: 'Ctrl+Z'
        },
        {
          label: 'Redo',
          action: 'redo',
          shortcut: 'Ctrl+Y'
        },
        { divider: true },
        {
          label: 'Cut',
          action: 'cut',
          shortcut: 'Ctrl+X'
        },
        {
          label: 'Copy',
          action: 'copy',
          shortcut: 'Ctrl+C'
        },
        {
          label: 'Paste',
          action: 'paste',
          shortcut: 'Ctrl+V'
        },
        { divider: true },
        {
          label: 'Select All',
          action: 'select-all',
          shortcut: 'Ctrl+A'
        }
      ]
    },
    {
      label: 'Format',
      items: [
        {
          label: 'Bold',
          action: 'bold',
          shortcut: 'Ctrl+B'
        },
        {
          label: 'Italic',
          action: 'italic',
          shortcut: 'Ctrl+I'
        },
        {
          label: 'Underline',
          action: 'underline',
          shortcut: 'Ctrl+U'
        },
        { divider: true },
        {
          label: 'Align Left',
          action: 'align-left',
          shortcut: 'Ctrl+L'
        },
        {
          label: 'Center',
          action: 'center',
          shortcut: 'Ctrl+E'
        },
        {
          label: 'Align Right',
          action: 'align-right',
          shortcut: 'Ctrl+R'
        },
        {
          label: 'Justify',
          action: 'justify',
          shortcut: 'Ctrl+J'
        }
      ]
    },
    {
      label: 'Insert',
      items: [
        {
          label: 'Bullet List',
          action: 'bullet-list'
        },
        {
          label: 'Numbered List',
          action: 'numbered-list'
        },
        { divider: true },
        {
          label: 'Horizontal Line',
          action: 'horizontal-line'
        }
      ]
    },
    {
      label: 'Help',
      items: [
        {
          label: 'About Word Processor',
          action: 'about'
        }
      ]
    }
  ], [])

  // Handle paste using modern Clipboard API
  const handlePaste = async () => {
    try {
      // Try to read from clipboard
      const text = await navigator.clipboard.readText()

      // Insert at current cursor position
      const selection = window.getSelection()
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0)
        range.deleteContents()

        // Insert the text
        const textNode = document.createTextNode(text)
        range.insertNode(textNode)

        // Move cursor to end of inserted text
        range.setStartAfter(textNode)
        range.setEndAfter(textNode)
        selection.removeAllRanges()
        selection.addRange(range)
      }
    } catch (error) {
      // Fallback: try the old execCommand method (won't work in most browsers)
      // Or show an error message
      console.warn('Paste failed:', error)

      // Try execCommand as fallback (unlikely to work)
      try {
        document.execCommand('paste')
      } catch (_execError) {
        alert('Paste failed. Please use Ctrl+V to paste.')
      }
    }
  }

  // Handle menu actions
  const handleMenuAction = (action) => {
    if (disabled) return

    switch (action) {
      // File menu
      case 'new':
        onNew && onNew()
        break
      case 'open':
        onOpen && onOpen()
        break
      case 'save':
        onSave && onSave()
        break
      case 'save-as':
        onSaveAs && onSaveAs()
        break

      // Edit menu
      case 'undo':
        document.execCommand('undo')
        break
      case 'redo':
        document.execCommand('redo')
        break
      case 'cut':
        document.execCommand('cut')
        break
      case 'copy':
        document.execCommand('copy')
        break
      case 'paste':
        handlePaste()
        break
      case 'select-all':
        document.execCommand('selectAll')
        break

      // Format menu
      case 'bold':
        document.execCommand('bold')
        break
      case 'italic':
        document.execCommand('italic')
        break
      case 'underline':
        document.execCommand('underline')
        break
      case 'align-left':
        document.execCommand('justifyLeft')
        break
      case 'center':
        document.execCommand('justifyCenter')
        break
      case 'align-right':
        document.execCommand('justifyRight')
        break
      case 'justify':
        document.execCommand('justifyFull')
        break

      // Insert menu
      case 'bullet-list':
        document.execCommand('insertUnorderedList')
        break
      case 'numbered-list':
        document.execCommand('insertOrderedList')
        break
      case 'horizontal-line':
        document.execCommand('insertHorizontalRule')
        break

      // Help menu
      case 'about':
        dialogManager.info(
          'About Word Processor',
          'Word Processor\n\nA simple HTML-based word processor with Windows 95 styling.\n\nFeatures:\n• Native HTML editing\n• Rich text formatting\n• Classic Windows 95 interface\n\nUse the toolbar and menu for formatting options.',
          { icon: renderIcon(SYSTEM_ICONS.info, 32) }
        )
        break

      default:
        break
    }
  }

  return (
    <CentralizedMenuBar
      config={menuConfig}
      onAction={handleMenuAction}
    />
  )
}

export default WordProcessorMenuBar
