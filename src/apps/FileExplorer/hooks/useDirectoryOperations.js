import { useState, useEffect } from 'react'
import { toast } from '@/utils'

export const useDirectoryOperations = (fileSystemHooks, appHooks, _appId) => {
  const { listDirectory, renameItem } = fileSystemHooks
  const { saveState, setTitle, getState } = appHooks

  // Restore state from saved instance data
  const savedState = getState()
  // Always default to C: drive when opening File Explorer for the first time
  const defaultDir = 'C:'
  const initialDir = savedState?.currentDir || defaultDir

  const [currentDir, setCurrentDir] = useState(initialDir)
  const [files, setFiles] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [selectedFolder, setSelectedFolder] = useState(initialDir)

  // Rename state
  const [isRenaming, setIsRenaming] = useState(false)
  const [newName, setNewName] = useState('')
  const [pendingRename, setPendingRename] = useState(null) // Track folder name to rename after creation

  const loadDirectory = (path) => {
    try {
      const dirContents = listDirectory(path)
      setFiles(dirContents)
      // Don't clear selection if we're in rename mode
      if (!isRenaming) {
        setSelectedFile(null)
      }
    } catch (_error) {
      setFiles([])
    }
  }

  const navigateUp = () => {
    // If at root (empty string), can't go up
    if (currentDir === '') return

    const pathParts = currentDir.split('/')
    if (pathParts.length > 1) {
      const parentPath = pathParts.slice(0, -1).join('/')
      const finalPath = parentPath || ''
      // Update both currentDir and selectedFolder to keep tree in sync
      setSelectedFolder(finalPath)
      setCurrentDir(finalPath)
    } else if (pathParts.length === 1 && currentDir === 'C:') {
      // Going from C: back to root
      setSelectedFolder('')
      setCurrentDir('')
    }
  }

  const navigateToPath = (path) => {
    try {
      const dirContents = listDirectory(path)
      // Update both currentDir and selectedFolder to keep tree in sync
      setSelectedFolder(path)
      setCurrentDir(path)
      setFiles(dirContents)
    } catch (_error) {
      // Error silently handled
    }
  }

  const handleFolderSelect = (folderPath) => {
    setSelectedFolder(folderPath)
    setCurrentDir(folderPath)
  }

  const handleFileClick = (file) => {
    setSelectedFile(file)
  }

  // Rename handlers
  const handleRename = (file) => {
    if (file) {
      setIsRenaming(true)
      setNewName(file.name)
    }
  }

  const confirmRename = async (file) => {
    if (newName && newName.trim() && file) {
      const trimmedName = newName.trim()

      // If name hasn't changed, just cancel the rename
      if (trimmedName === file.name) {
        setIsRenaming(false)
        setNewName('')
        return true
      }

      try {
        await renameItem(file.path, trimmedName)
        loadDirectory(currentDir)
        setIsRenaming(false)
        setNewName('')
        return true
      } catch (err) {
        toast.error('Error renaming item: ' + err.message)
        return false
      }
    }
    return false
  }

  const cancelRename = () => {
    setIsRenaming(false)
    setNewName('')
  }

  // Load directory contents when path changes
  useEffect(() => {
    loadDirectory(currentDir)
    // Display "My Computer" in title when at root (empty path)
    const displayTitle = currentDir === '' ? 'My Computer' : currentDir
    setTitle(`${displayTitle} - Windows Explorer`)

    // Save state
    saveState({
      currentDir,
      selectedFile: selectedFile?.path || null
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentDir])

  // Trigger rename for newly created folder
  useEffect(() => {
    if (pendingRename && files.length > 0) {
      const newFolder = files.find(f => f.name === pendingRename)
      if (newFolder) {
        setSelectedFile(newFolder)
        setIsRenaming(true)
        setNewName(newFolder.name)
        setPendingRename(null) // Clear pending rename
      }
    }
  }, [files, pendingRename])

  return {
    currentDir,
    setCurrentDir,
    files,
    selectedFile,
    setSelectedFile,
    selectedFolder,
    setSelectedFolder,
    loadDirectory,
    navigateUp,
    navigateToPath,
    handleFolderSelect,
    handleFileClick,
    isRenaming,
    newName,
    setNewName,
    handleRename,
    confirmRename,
    cancelRename,
    setPendingRename
  }
}