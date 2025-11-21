import { useRef, useCallback } from 'react'

export function useEditorContent(
  editorRef,
  isInitialized,
  documentLoading,
  isLoading,
  updateDocument,
  getWordCount,
  saveCursorPosition,
  restoreCursorPosition
) {
  const lastContentRef = useRef('')
  const isUpdatingRef = useRef(false)

  // Safe content update with cursor preservation
  const updateEditorContent = useCallback(
    (newContent) => {
      if (!editorRef.current || isUpdatingRef.current) return

      const currentContent = editorRef.current.innerHTML
      if (currentContent === newContent) return

      isUpdatingRef.current = true

      try {
        const position = saveCursorPosition()
        editorRef.current.innerHTML = newContent
        lastContentRef.current = newContent

        // Restore cursor position immediately after DOM update
        restoreCursorPosition(position)
        isUpdatingRef.current = false
      } catch (_error) {
        isUpdatingRef.current = false
      }
    },
    [editorRef, saveCursorPosition, restoreCursorPosition]
  )

  // Content change handler
  const handleContentChange = useCallback(() => {
    if (!editorRef.current || isUpdatingRef.current || !isInitialized) return

    const htmlContent = editorRef.current.innerHTML

    // Skip if content hasn't actually changed
    if (htmlContent === lastContentRef.current) return

    // Skip if we're in a loading state
    if (documentLoading || isLoading) return

    // Get normalized text content for comparison
    const currentTextContent = editorRef.current.textContent?.trim() || ''
    const lastTextContent = lastContentRef.current
      ? new DOMParser()
          .parseFromString(lastContentRef.current, 'text/html')
          .body.textContent?.trim() || ''
      : ''

    // Update our reference immediately to prevent duplicate calls
    lastContentRef.current = htmlContent

    // Only trigger document update if actual text content changed
    if (currentTextContent !== lastTextContent) {
      const wordCount = getWordCount(htmlContent)

      updateDocument({
        type: 'UPDATE_CONTENT',
        payload: { content: htmlContent, wordCount }
      })
    }
  }, [
    editorRef,
    isInitialized,
    documentLoading,
    isLoading,
    updateDocument,
    getWordCount
  ])

  // Input event handler
  const handleInput = useCallback(
    (e) => {
      // Only process if this is a real input event, not programmatic changes
      if (e.isTrusted && !isUpdatingRef.current) {
        handleContentChange()
      }
    },
    [handleContentChange]
  )

  return {
    lastContentRef,
    isUpdatingRef,
    updateEditorContent,
    handleContentChange,
    handleInput
  }
}
