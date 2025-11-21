import { useState, useCallback } from 'react'

export function useCursorPosition(editorRef) {
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 })

  const saveCursorPosition = useCallback(() => {
    if (!editorRef.current) return null

    try {
      const selection = window.getSelection()
      if (selection.rangeCount === 0) return null

      const range = selection.getRangeAt(0)
      const preCaretRange = range.cloneRange()
      preCaretRange.selectNodeContents(editorRef.current)
      preCaretRange.setEnd(range.startContainer, range.startOffset)

      return {
        start: preCaretRange.toString().length,
        end: preCaretRange.toString().length + range.toString().length
      }
    } catch (_error) {
      return null
    }
  }, [editorRef])

  const restoreCursorPosition = useCallback(
    (position) => {
      if (!editorRef.current || !position) return

      try {
        const walker = window.document.createTreeWalker(
          editorRef.current,
          NodeFilter.SHOW_TEXT,
          null,
          false
        )

        let charCount = 0
        let startNode = null
        let endNode = null
        let startOffset = 0
        let endOffset = 0

        while (walker.nextNode()) {
          const node = walker.currentNode
          const nodeLength = node.textContent.length

          if (startNode === null && charCount + nodeLength >= position.start) {
            startNode = node
            startOffset = position.start - charCount
          }

          if (endNode === null && charCount + nodeLength >= position.end) {
            endNode = node
            endOffset = position.end - charCount
            break
          }

          charCount += nodeLength
        }

        if (startNode) {
          const range = window.document.createRange()
          range.setStart(startNode, startOffset)
          range.setEnd(endNode || startNode, endOffset || startOffset)

          const selection = window.getSelection()
          selection.removeAllRanges()
          selection.addRange(range)
        }
      } catch (_error) {
        // Error silently handled
      }
    },
    [editorRef]
  )

  const handleSelectionChange = useCallback(() => {
    if (!editorRef.current) return

    try {
      const selection = window.getSelection()
      if (selection.rangeCount > 0) {
        // Simple cursor position calculation
        setCursorPosition({ line: 1, column: 1 })
      }
    } catch (_error) {
      // Error silently handled
    }
  }, [editorRef])

  return {
    cursorPosition,
    saveCursorPosition,
    restoreCursorPosition,
    handleSelectionChange
  }
}
