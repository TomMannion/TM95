import { useState, useEffect, useCallback } from 'react'

export const useColumnResize = () => {
  const [columnWidths, setColumnWidths] = useState({
    name: 200,
    size: 80,
    type: 100,
    modified: 120
  })
  const [isResizing, setIsResizing] = useState(false)
  const [resizeColumn, setResizeColumn] = useState(null)

  const handleColumnResizeStart = (columnName, e) => {
    setIsResizing(true)
    setResizeColumn(columnName)
    
    // Store initial mouse position and column width
    const initialMouseX = e.clientX
    const initialWidth = columnWidths[columnName]
    
    // Store these values for use in handleColumnResize
    setResizeColumn({ 
      name: columnName, 
      initialMouseX, 
      initialWidth 
    })
    
    e.preventDefault()
  }

  const handleColumnResize = useCallback((e) => {
    if (!isResizing || !resizeColumn) return

    const deltaX = e.clientX - resizeColumn.initialMouseX
    const newWidth = Math.max(50, resizeColumn.initialWidth + deltaX)

    setColumnWidths(prev => ({
      ...prev,
      [resizeColumn.name]: newWidth
    }))
  }, [isResizing, resizeColumn])

  const handleColumnResizeEnd = () => {
    setIsResizing(false)
    setResizeColumn(null)
  }

  // Add mouse move and up listeners for column resizing
  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleColumnResize)
      document.addEventListener('mouseup', handleColumnResizeEnd)
      return () => {
        document.removeEventListener('mousemove', handleColumnResize)
        document.removeEventListener('mouseup', handleColumnResizeEnd)
      }
    }
  }, [isResizing, handleColumnResize])

  return {
    columnWidths,
    handleColumnResizeStart
  }
}