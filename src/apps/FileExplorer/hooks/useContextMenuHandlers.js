import { useState } from 'react'

export function useContextMenuHandlers(
  handleFileOpen,
  handleDelete,
  handleRename,
  handleProperties,
  closeContextMenu,
  setCurrentDir
) {
  const [contextFile, setContextFile] = useState(null)

  const handleContextOpen = async () => {
    if (contextFile) {
      const navigationPath = await handleFileOpen(contextFile)
      if (navigationPath) {
        setCurrentDir(navigationPath)
      }
    }
    closeContextMenu()
    setContextFile(null)
  }

  const handleContextDelete = async (setSelectedFile) => {
    if (!contextFile) {
      closeContextMenu()
      setContextFile(null)
      return
    }

    const success = await handleDelete(contextFile)
    if (success) {
      setSelectedFile(null)
    }
    closeContextMenu()
    setContextFile(null)
  }

  const handleContextRename = (setSelectedFile) => {
    if (contextFile) {
      setSelectedFile(contextFile)
      handleRename(contextFile)
      closeContextMenu()
      setContextFile(null)
    }
  }

  const handleContextProperties = () => {
    if (contextFile) {
      handleProperties(contextFile)
    }
    closeContextMenu()
    setContextFile(null)
  }

  return {
    contextFile,
    setContextFile,
    handleContextOpen,
    handleContextDelete,
    handleContextRename,
    handleContextProperties
  }
}
