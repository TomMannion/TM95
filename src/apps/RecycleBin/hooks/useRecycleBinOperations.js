import { useState, useEffect, useCallback } from 'react'
import { useRecycleBinStore } from '@/stores'
import { toast } from '@/utils'
import { dialogManager } from '@/services'

/**
 * Custom hook for managing recycle bin operations
 * @returns {Object} Recycle bin operations and state
 */
export function useRecycleBinOperations() {
  const {
    getRecycleBinContents,
    restoreFromRecycleBin,
    permanentlyDeleteFromRecycleBin,
    emptyRecycleBin,
    lastChanged: recycleBinLastChanged
  } = useRecycleBinStore()

  const [deletedFiles, setDeletedFiles] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)

  const loadRecycleBinContents = useCallback(async () => {
    try {
      const contents = await getRecycleBinContents()
      setDeletedFiles(contents)
    } catch (_error) {
      setDeletedFiles([])
      toast.error('Failed to load recycle bin contents')
    }
  }, [getRecycleBinContents])

  // Load deleted files on mount and when content changes
  useEffect(() => {
    loadRecycleBinContents()
  }, [recycleBinLastChanged, loadRecycleBinContents])

  const handleRestore = async () => {
    if (!selectedFile) return

    try {
      await restoreFromRecycleBin(selectedFile.id)
      // Restore silently - no success notification (TM95 style)
      setSelectedFile(null)
      loadRecycleBinContents()
    } catch (err) {
      dialogManager.error('Restore Error', `Failed to restore file: ${err.message}`)
    }
  }

  const handlePermanentDelete = async () => {
    if (!selectedFile) return

    const confirmed = await new Promise(resolve => {
      dialogManager.confirm(
        'Confirm File Deletion',
        `Are you sure you want to permanently delete "${selectedFile.originalName}"?\\n\\nThis action cannot be undone.`,
        () => resolve(true),
        () => resolve(false)
      )
    })

    if (confirmed) {
      try {
        await permanentlyDeleteFromRecycleBin(selectedFile.id)
        toast.success(`"${selectedFile.originalName}" has been permanently deleted`)
        setSelectedFile(null)
        loadRecycleBinContents()
      } catch (err) {
        toast.error('Failed to delete file: ' + err.message)
      }
    }
  }

  const handleEmptyRecycleBin = async () => {
    if (deletedFiles.length === 0) {
      toast.info('Recycle Bin is already empty')
      return
    }

    const confirmed = await new Promise(resolve => {
      dialogManager.confirm(
        'Confirm Empty Recycle Bin',
        `Are you sure you want to permanently delete all ${deletedFiles.length} item(s)?\\n\\nThis action cannot be undone.`,
        () => resolve(true),
        () => resolve(false)
      )
    })

    if (confirmed) {
      try {
        await emptyRecycleBin()
        toast.success('Recycle Bin has been emptied')
        setSelectedFile(null)
        loadRecycleBinContents()
      } catch (err) {
        toast.error('Failed to empty recycle bin: ' + err.message)
      }
    }
  }

  return {
    deletedFiles,
    selectedFile,
    setSelectedFile,
    handleRestore,
    handlePermanentDelete,
    handleEmptyRecycleBin
  }
}
