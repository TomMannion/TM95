import { useState, useEffect } from 'react'

export function useFileOperations(
  content,
  setContent,
  setHasUnsavedChanges,
  saveState,
  getState,
  { saveFile, loadFile, createFile, isFileOpen, getOpenFileInfo },
  windowId
) {
  const [filename, setFilename] = useState('Untitled')
  const [currentFilePath, setCurrentFilePath] = useState(null)
  const [showOpenDialog, setShowOpenDialog] = useState(false)
  const [showSaveDialog, setShowSaveDialog] = useState(false)

  // Load saved file state on mount
  useEffect(() => {
    const state = getState()

    if (state.filename) {
      setFilename(state.filename)
    }
    if (state.currentFilePath) {
      setCurrentFilePath(state.currentFilePath)

      // Load file content if we have a path but no content
      if (state.currentFilePath && !state.content) {
        try {
          const fileContent = loadFile(state.currentFilePath)
          setContent(fileContent)
          setHasUnsavedChanges(false)
        } catch (_error) {
          setContent('')
          setFilename('Untitled')
          setCurrentFilePath(null)
          setHasUnsavedChanges(false)
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Save file state
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      saveState({
        filename,
        currentFilePath
      })
    }, 100)

    return () => clearTimeout(timeoutId)
  }, [filename, currentFilePath, saveState])

  const handleNew = () => {
    setContent('')
    setFilename('Untitled')
    setCurrentFilePath(null)
    setHasUnsavedChanges(false)
  }

  const handleOpen = () => {
    setShowOpenDialog(true)
  }

  const handleSave = async () => {
    if (currentFilePath) {
      try {
        await saveFile(currentFilePath, content || '')
        setHasUnsavedChanges(false)
      } catch (_error) {
        alert('Error saving file: ' + _error.message)
      }
    } else {
      handleSaveAs()
    }
  }

  const handleSaveAs = () => {
    setShowSaveDialog(true)
  }

  const handleFileOpen = (filePath, fileName) => {
    try {
      if (isFileOpen(filePath)) {
        const openFileInfo = getOpenFileInfo(filePath)
        if (openFileInfo && openFileInfo.windowId !== windowId) {
          const shouldOpen = window.confirm(
            `"${fileName}" is already open in another window.\n\nDo you want to open it here anyway? Any changes made in one window won't be reflected in the other.`
          )
          if (!shouldOpen) return
        }
      }

      const fileContent = loadFile(filePath)
      setContent(fileContent)
      setFilename(fileName)
      setCurrentFilePath(filePath)
      setHasUnsavedChanges(false)
    } catch (_error) {
      alert('Error opening file: ' + _error.message)
    }
  }

  const handleFileSave = async (filePath, fileName) => {
    try {
      const fileContent = content || ''
      if (!currentFilePath) {
        const pathParts = filePath.split('/')
        const dirPath = pathParts.slice(0, -1).join('/')
        const extension = fileName.split('.').pop()
        await createFile(dirPath, fileName, fileContent, `.${extension}`)
      } else {
        await saveFile(filePath, fileContent)
      }

      setFilename(fileName)
      setCurrentFilePath(filePath)
      setHasUnsavedChanges(false)
    } catch (_error) {
      alert('Error saving file: ' + _error.message)
    }
  }

  return {
    filename,
    currentFilePath,
    showOpenDialog,
    showSaveDialog,
    setShowOpenDialog,
    setShowSaveDialog,
    handleNew,
    handleOpen,
    handleSave,
    handleSaveAs,
    handleFileOpen,
    handleFileSave
  }
}
