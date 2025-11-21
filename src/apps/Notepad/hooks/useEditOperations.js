import { useRef } from 'react'

export function useEditOperations(content, setContent, setHasUnsavedChanges, textAreaRef) {
  const historyRef = useRef([])
  const historyIndexRef = useRef(-1)
  const isUndoRedoRef = useRef(false)

  const addToHistory = () => {
    // Don't add to history if this is an undo/redo operation
    if (!isUndoRedoRef.current) {
      // Remove any forward history if we're making a new change
      if (historyIndexRef.current < historyRef.current.length - 1) {
        historyRef.current = historyRef.current.slice(
          0,
          historyIndexRef.current + 1
        )
      }

      // Add current state to history
      historyRef.current.push(content)
      historyIndexRef.current = historyRef.current.length - 1

      // Limit history to 100 entries
      if (historyRef.current.length > 100) {
        historyRef.current.shift()
        historyIndexRef.current--
      }
    }
  }

  const handleUndo = () => {
    if (historyIndexRef.current > 0) {
      isUndoRedoRef.current = true
      historyIndexRef.current--
      const previousContent = historyRef.current[historyIndexRef.current]
      setContent(previousContent)
      setHasUnsavedChanges(true)

      // Reset flag after state update
      setTimeout(() => {
        isUndoRedoRef.current = false
      }, 0)
    }
  }

  const handleRedo = () => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      isUndoRedoRef.current = true
      historyIndexRef.current++
      const nextContent = historyRef.current[historyIndexRef.current]
      setContent(nextContent)
      setHasUnsavedChanges(true)

      // Reset flag after state update
      setTimeout(() => {
        isUndoRedoRef.current = false
      }, 0)
    }
  }

  const handleCut = async () => {
    const textarea = textAreaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = content.substring(start, end)

    if (selectedText) {
      try {
        // Copy to clipboard
        await navigator.clipboard.writeText(selectedText)

        // Remove selected text
        const newContent = content.substring(0, start) + content.substring(end)
        setContent(newContent)
        setHasUnsavedChanges(true)

        // Set cursor position
        setTimeout(() => {
          textarea.selectionStart = start
          textarea.selectionEnd = start
        }, 0)
      } catch (error) {
        console.warn('Cut failed:', error)
        alert('Cut failed. Please use Ctrl+X to cut.')
      }
    }
  }

  const handleCopy = async () => {
    const textarea = textAreaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = content.substring(start, end)

    if (selectedText) {
      try {
        await navigator.clipboard.writeText(selectedText)
      } catch (error) {
        console.warn('Copy failed:', error)
        alert('Copy failed. Please use Ctrl+C to copy.')
      }
    }
  }

  const handlePaste = async () => {
    const textarea = textAreaRef.current
    if (!textarea) return

    try {
      const text = await navigator.clipboard.readText()
      const start = textarea.selectionStart
      const end = textarea.selectionEnd

      // Insert text at cursor position
      const newContent = content.substring(0, start) + text + content.substring(end)
      setContent(newContent)
      setHasUnsavedChanges(true)

      // Set cursor position after pasted text
      setTimeout(() => {
        const newPosition = start + text.length
        textarea.selectionStart = newPosition
        textarea.selectionEnd = newPosition
        textarea.focus()
      }, 0)
    } catch (error) {
      console.warn('Paste failed:', error)
      alert('Paste failed. Please use Ctrl+V to paste.')
    }
  }

  const handleDelete = () => {
    const textarea = textAreaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd

    if (start !== end) {
      // Delete selected text
      const newContent = content.substring(0, start) + content.substring(end)
      setContent(newContent)
      setHasUnsavedChanges(true)

      setTimeout(() => {
        textarea.selectionStart = start
        textarea.selectionEnd = start
      }, 0)
    }
  }

  const handleSelectAll = () => {
    const textarea = textAreaRef.current
    if (!textarea) return

    textarea.select()
  }

  return {
    addToHistory,
    handleUndo,
    handleRedo,
    handleCut,
    handleCopy,
    handlePaste,
    handleDelete,
    handleSelectAll
  }
}
