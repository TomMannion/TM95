/**
 * useDesktopContextActions Hook
 *
 * Manages all desktop context menu action handlers
 * Handles: delete, open, properties, refresh, settings, rename, new folder/file
 */

import { useFileSystemStore } from '@/stores'
import { useRecycleBinStore } from '@/stores'
import { useDesktopStore } from '@/stores'
import { SYSTEM_ICONS } from '../../config/ui/iconRegistry'
import { renderIcon } from '@/utils'
import { toast } from '@/utils'
import { dialogManager } from '../../services/ui/dialogManager'

export function useDesktopContextActions({
  contextItem,
  closeContextMenu,
  allItems,
  localPositions,
  setLocalPositions,
  renamingItemId,
  setRenamingItemId,
  renameValue,
  setRenameValue,
  setRecycleBinHasItems,
  handleItemDoubleClick,
  launchApp,
  getDesktopFiles
}) {
  const { deleteItem } = useFileSystemStore()
  const { getRecycleBinContents } = useRecycleBinStore()

  /**
   * Check if an item is the resume file (gets special delete treatment)
   */
  const isResumeItem = (item) => item.path && (item.path.includes('resume.html') || item.path.includes('Resume'))

  /**
   * Delete an item to the recycle bin and refresh the desktop
   */
  const deleteToBin = async (item) => {
    await deleteItem(item.path)

    // Force refresh desktop to show updated file list
    setLocalPositions({...localPositions})

    // Trigger immediate recycle bin icon update
    const binItems = await getRecycleBinContents()
    setRecycleBinHasItems(binItems.length > 0)
  }

  /**
   * Multi-step "are you REALLY sure?" confirmation for the resume
   */
  const showResumeDeleteConfirm = (item) => {
    dialogManager.multiConfirm(
      'Delete Resume?',
      [
        {
          message: `Are you sure you want to delete '${item.name}'?`,
          icon: renderIcon(SYSTEM_ICONS.question, 32)
        },
        {
          message: `Are you absolutely certain? Maybe give it another read first?`,
          icon: '😅'
        },
        {
          message: `Well, it's your desktop... but remember, you can always recover it from the Recycle Bin if you change your mind!`,
          icon: '🤷'
        }
      ],
      async () => {
        // On final Yes - delete the item
        try {
          await deleteToBin(item)
        } catch (_error) {
          dialogManager.error('Delete Error', `Failed to delete '${item.name}': ${_error.message}`)
        }
      },
      () => {
        // On No - do nothing (smart choice!)
      }
    )
  }

  /**
   * Delete item with special resume multi-step confirmation
   */
  const handleDeleteItem = async () => {
    if (contextItem && !contextItem.isApp) {
      closeContextMenu()

      if (isResumeItem(contextItem)) {
        showResumeDeleteConfirm(contextItem)
      } else {
        // Regular single confirmation for other files
        dialogManager.confirm(
          'Confirm File Delete',
          `Are you sure you want to send '${contextItem.name}' to the Recycle Bin?`,
          async () => {
            // On Yes - delete the item
            try {
              await deleteToBin(contextItem)
            } catch (_error) {
              dialogManager.error('Delete Error', `Failed to delete '${contextItem.name}': ${_error.message}`)
            }
          },
          () => {
            // On No - do nothing
          }
        )
      }
    }
  }

  /**
   * Move items dropped on the Recycle Bin icon into the bin.
   * No confirmation (matches Win95 drag behavior) - except the resume,
   * which keeps its multi-step confirmation.
   */
  const handleDropOnRecycleBin = async (items) => {
    const deletable = items.filter(i => i && !i.isApp && i.path)

    for (const item of deletable) {
      if (isResumeItem(item)) {
        showResumeDeleteConfirm(item)
      } else {
        try {
          // Sequential on purpose: parallel deletes race the userData save round-trip
          await deleteToBin(item)
        } catch (_error) {
          dialogManager.error('Delete Error', `Failed to delete '${item.name}': ${_error.message}`)
        }
      }
    }
  }

  /**
   * Open item from context menu
   */
  const handleOpenItem = async () => {
    if (contextItem) {
      await handleItemDoubleClick(contextItem)
      closeContextMenu()
    }
  }

  /**
   * Show item properties dialog
   */
  const handleItemProperties = () => {
    if (contextItem) {
      dialogManager.properties(
        `${contextItem.name} Properties`,
        contextItem
      )
      closeContextMenu()
    }
  }

  /**
   * Refresh desktop
   */
  const handleRefreshDesktop = () => {
    // Force refresh by updating the dependency array
    setLocalPositions({...localPositions})
    toast.info('Desktop refreshed')
    closeContextMenu()
  }

  /**
   * Open desktop settings
   */
  const handleDesktopSettings = () => {
    // Launch Settings app with Display tab
    launchApp('settings', { initialTab: 'display' })
    closeContextMenu()
  }

  /**
   * Submit rename operation
   */
  const handleRenameSubmit = async () => {
    if (!renamingItemId || !renameValue.trim()) {
      setRenamingItemId(null)
      setRenameValue('')
      return
    }

    const item = allItems.find(i => i.id === renamingItemId)
    if (!item || item.isApp) {
      setRenamingItemId(null)
      setRenameValue('')
      return
    }

    const trimmedName = renameValue.trim()

    // If name hasn't changed, just cancel
    if (trimmedName === item.name) {
      setRenamingItemId(null)
      setRenameValue('')
      return
    }

    // Slashes would resolve as a nested path in renameItem's joinPath
    if (trimmedName.includes('/') || trimmedName.includes('\\')) {
      toast.error('A file name cannot contain / or \\')
      setRenamingItemId(null)
      setRenameValue('')
      return
    }

    try {
      const { renameItem } = useFileSystemStore.getState()
      await renameItem(item.path, trimmedName)
      toast.success(`Renamed to: ${trimmedName}`)

      // Icon positions are keyed by `file-${name}`, so migrate the saved
      // position to the new id or the icon jumps to an auto-grid slot.
      // saveDesktopIconPositions replaces the whole map, so merge first.
      const { getDesktopIconPositions, saveDesktopIconPositions } = useDesktopStore.getState()
      const mergedPositions = { ...getDesktopIconPositions(), ...localPositions }
      const position = mergedPositions[item.id] || item.position
      delete mergedPositions[item.id]
      mergedPositions[`file-${trimmedName}`] = position

      // Also serves as the desktop force refresh
      setLocalPositions(mergedPositions)
      saveDesktopIconPositions(mergedPositions).catch(() => {})
    } catch (error) {
      toast.error(`Failed to rename: ${error.message}`)
    }

    setRenamingItemId(null)
    setRenameValue('')
  }

  /**
   * Cancel rename operation
   */
  const handleRenameCancel = () => {
    setRenamingItemId(null)
    setRenameValue('')
  }

  /**
   * Start rename mode for an item
   */
  const startRename = (itemId, currentName) => {
    setRenamingItemId(itemId)
    setRenameValue(currentName)
  }

  /**
   * Create new folder on desktop
   */
  const handleNewFolder = async () => {
    const { createFolder } = useFileSystemStore.getState()

    // Find a unique folder name
    let folderNum = 1
    let folderName = 'New Folder'
    const desktopPath = 'C:/Desktop'

    try {
      const desktopFiles = getDesktopFiles()
      const existingNames = desktopFiles.map(f => f.name)

      while (existingNames.includes(folderName)) {
        folderName = `New Folder (${folderNum})`
        folderNum++
      }

      await createFolder(desktopPath, folderName)

      // Force refresh desktop to show new folder
      setLocalPositions({...localPositions})

      // Enter rename mode for the new folder after a brief delay to let it render
      setTimeout(() => {
        startRename(`file-${folderName}`, folderName)
      }, 100)
    } catch (error) {
      toast.error(`Failed to create folder: ${error.message}`)
    }
    closeContextMenu()
  }

  /**
   * Create new text document on desktop
   */
  const handleNewTextDocument = async () => {
    const { createFile } = useFileSystemStore.getState()

    // Find a unique file name
    let fileNum = 1
    let fileName = 'New Text Document.txt'
    const desktopPath = 'C:/Desktop'

    try {
      const desktopFiles = getDesktopFiles()
      const existingNames = desktopFiles.map(f => f.name)

      while (existingNames.includes(fileName)) {
        fileName = `New Text Document (${fileNum}).txt`
        fileNum++
      }

      await createFile(desktopPath, fileName, '')

      // Force refresh desktop to show new file
      setLocalPositions({...localPositions})

      // Enter rename mode for the new file after a brief delay to let it render
      setTimeout(() => {
        startRename(`file-${fileName}`, fileName)
      }, 100)
    } catch (error) {
      toast.error(`Failed to create file: ${error.message}`)
    }
    closeContextMenu()
  }

  return {
    handleDeleteItem,
    handleDropOnRecycleBin,
    handleOpenItem,
    handleItemProperties,
    handleRefreshDesktop,
    handleDesktopSettings,
    handleRenameSubmit,
    handleRenameCancel,
    startRename,
    handleNewFolder,
    handleNewTextDocument
  }
}
