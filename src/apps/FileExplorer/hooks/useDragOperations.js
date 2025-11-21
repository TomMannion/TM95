import { useState } from 'react'
import { useFileSystemStore, useDesktopStore } from '@/stores'

export function useDragOperations(copyFileToDesktop, loadDirectory, currentDir) {
  const [draggedFile, setDraggedFile] = useState(null)

  const handleDragStart = (event) => {
    const file = event.active.data.current.file
    setDraggedFile(file)
  }

  const handleDragEnd = () => {
    setDraggedFile(null)
  }

  // Mouse leave detection - triggers file/folder move when dragging out of window
  const handleMouseLeave = async (_event) => {
    // Allow files and folders (but not drives)
    if (draggedFile && (draggedFile.type === 'file' || draggedFile.type === 'folder')) {
      // Add a small delay to prevent premature triggering
      setTimeout(async () => {
        // Double check that we still have a dragged item after the delay
        if (draggedFile && (draggedFile.type === 'file' || draggedFile.type === 'folder')) {
          // Skip if item is already on the desktop
          if (draggedFile.path.startsWith('C:/Desktop/')) {
            setDraggedFile(null)
            return
          }

          try {
            if (draggedFile.type === 'file') {
              // Copy file to desktop
              await copyFileToDesktop(draggedFile.path)
            } else if (draggedFile.type === 'folder') {
              // Copy folder (with all contents) to desktop
              const { copyFolderToDesktop } = useDesktopStore.getState()
              await copyFolderToDesktop(draggedFile.path)
            } else {
              // Unknown type (e.g. drive) - do nothing
              setDraggedFile(null)
              return
            }
            // Then remove the original (move, not copy)
            const { removeItemPermanently } = useFileSystemStore.getState()
            await removeItemPermanently(draggedFile.path)
            // Refresh the current directory
            if (loadDirectory && currentDir) {
              loadDirectory(currentDir)
            }
            setDraggedFile(null)
          } catch (_error) {
            setDraggedFile(null) // Clear drag state even on error
          }
        }
      }, 200) // Increased delay to 200ms
    }
  }

  return {
    draggedFile,
    handleDragStart,
    handleDragEnd,
    handleMouseLeave
  }
}
