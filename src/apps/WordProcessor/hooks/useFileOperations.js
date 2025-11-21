import { useState, useCallback } from 'react'

const DEFAULT_CONTENT = '<p>Start typing your document...</p>'

export function useFileOperations(
  editorRef,
  hasUnsavedChanges,
  currentFilePath,
  setCurrentFilePath,
  createNewDocument,
  loadDocumentFromHTML,
  updateDocument,
  sanitizeHTML,
  updateEditorContent,
  isUpdatingRef,
  lastContentRef,
  loadFile,
  saveFile
) {
  const [showOpenDialog, setShowOpenDialog] = useState(false)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleNewDocument = useCallback(() => {
    if (hasUnsavedChanges) {
      if (!confirm('You have unsaved changes. Create new document anyway?')) {
        return
      }
    }

    try {
      createNewDocument()
      setCurrentFilePath(null)
      setError(null)
      updateEditorContent(DEFAULT_CONTENT)
    } catch (_error) {
      setError('Failed to create new document')
    }
  }, [
    hasUnsavedChanges,
    createNewDocument,
    setCurrentFilePath,
    updateEditorContent
  ])

  const handleOpenFile = useCallback(
    async (filePath = null) => {
      // Prevent duplicate calls if already loading
      if (isLoading) {
        return
      }

      // Only show unsaved changes warning if there are actual unsaved changes AND we have a current file
      if (hasUnsavedChanges && currentFilePath) {
        if (!confirm('You have unsaved changes. Open file anyway?')) {
          return
        }
      }

      if (!filePath) {
        setShowOpenDialog(true)
        return
      }

      try {
        setError(null)

        // Immediately show loading state to prevent flash of default content
        if (editorRef.current) {
          editorRef.current.innerHTML = '<p>Loading...</p>'
        }

        // Set loading state after showing loading content
        setIsLoading(true)

        // Disable change detection during file loading
        isUpdatingRef.current = true

        const content = await loadFile(filePath)

        // Validate and sanitize content
        const sanitizedContent =
          content && content.trim() ? sanitizeHTML(content) : DEFAULT_CONTENT

        // Update DOM first to prevent flash
        if (editorRef.current) {
          editorRef.current.innerHTML = sanitizedContent
        }

        // Then update document state
        loadDocumentFromHTML(sanitizedContent)
        setCurrentFilePath(filePath)

        // Reset last content reference to match the loaded content exactly
        lastContentRef.current = sanitizedContent

        // Re-enable change detection immediately - no delay needed
        isUpdatingRef.current = false
      } catch (_error) {
        setError(`Failed to open file: ${_error.message}`)
      } finally {
        setIsLoading(false)
        // Ensure change detection is enabled
        isUpdatingRef.current = false
      }
    },
    [
      hasUnsavedChanges,
      currentFilePath,
      editorRef,
      loadFile,
      loadDocumentFromHTML,
      setCurrentFilePath,
      sanitizeHTML,
      isUpdatingRef,
      lastContentRef,
      isLoading
    ]
  )

  const handleSaveDocument = useCallback(
    async (saveAs = false, filePath = null) => {
      if (!editorRef.current) return

      try {
        setIsLoading(true)
        setError(null)

        let targetPath = filePath || currentFilePath

        if (!targetPath || saveAs) {
          if (!targetPath && !saveAs) {
            targetPath = 'C:/Documents/Untitled.doc'
          } else {
            setShowSaveDialog(true)
            setIsLoading(false)
            return
          }
        }

        const htmlContent = editorRef.current.innerHTML

        // Validate and sanitize content
        if (!htmlContent || htmlContent.trim() === '') {
          throw new Error('Cannot save empty document')
        }

        const sanitizedContent = sanitizeHTML(htmlContent)

        await saveFile(targetPath, sanitizedContent)
        setCurrentFilePath(targetPath)

        updateDocument({
          type: 'MARK_SAVED',
          content: sanitizedContent
        })

        alert(`Document saved to ${targetPath}`)
      } catch (_error) {
        setError(`Failed to save file: ${_error.message}`)
      } finally {
        setIsLoading(false)
      }
    },
    [
      editorRef,
      currentFilePath,
      saveFile,
      updateDocument,
      setCurrentFilePath,
      sanitizeHTML
    ]
  )

  // File dialog handlers
  const handleFileOpen = useCallback(
    (filePath, _fileName) => {
      setShowOpenDialog(false)
      handleOpenFile(filePath)
    },
    [handleOpenFile]
  )

  const handleFileSave = useCallback(
    (filePath, _fileName) => {
      setShowSaveDialog(false)
      handleSaveDocument(false, filePath)
    },
    [handleSaveDocument]
  )

  return {
    showOpenDialog,
    setShowOpenDialog,
    showSaveDialog,
    setShowSaveDialog,
    isLoading,
    setIsLoading,
    error,
    setError,
    handleNewDocument,
    handleOpenFile,
    handleSaveDocument,
    handleFileOpen,
    handleFileSave
  }
}
