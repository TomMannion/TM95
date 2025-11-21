import { useState, useEffect } from 'react'

export function useContentState(getState, saveState, addToHistory) {
  const [content, setContent] = useState('')
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  // Load saved content on mount
  useEffect(() => {
    const state = getState()
    if (state.content !== undefined) {
      setContent(state.content)
    }
    if (state.hasUnsavedChanges !== undefined) {
      setHasUnsavedChanges(state.hasUnsavedChanges)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Save content state
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      saveState({
        content,
        hasUnsavedChanges
      })
    }, 100)

    return () => clearTimeout(timeoutId)
  }, [content, hasUnsavedChanges, saveState])

  const handleContentChange = (e) => {
    const newContent = e.target.value
    addToHistory()
    setContent(newContent)
    setHasUnsavedChanges(true)
  }

  const getStatistics = () => {
    const lines = (content || '').split('\n')
    const chars = (content || '').length
    return { lines: lines.length, chars }
  }

  return {
    content,
    setContent,
    hasUnsavedChanges,
    setHasUnsavedChanges,
    handleContentChange,
    getStatistics
  }
}
