import { useState, useCallback } from 'react'

/**
 * Hook to manage desktop icon selection (single, multi, and marquee selection)
 */
export function useDesktopSelection(allItems) {
  const [selectedIcons, setSelectedIcons] = useState(new Set())
  const [selectionBox, setSelectionBox] = useState(null)
  const [isSelecting, setIsSelecting] = useState(false)
  const [justCompletedSelection, setJustCompletedSelection] = useState(false)

  const selectIcon = useCallback((iconId) => {
    setSelectedIcons(new Set([iconId]))
  }, [])

  const toggleIconSelection = useCallback((iconId) => {
    setSelectedIcons(prev => {
      const newSet = new Set(prev)
      if (newSet.has(iconId)) {
        newSet.delete(iconId)
      } else {
        newSet.add(iconId)
      }
      return newSet
    })
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedIcons(new Set())
  }, [])

  const selectAll = useCallback(() => {
    const allIconIds = allItems.map(item => item.id)
    setSelectedIcons(new Set(allIconIds))
  }, [allItems])

  const handleIconClick = useCallback((e, item) => {
    if (e.ctrlKey || e.metaKey) {
      toggleIconSelection(item.id)
    } else {
      selectIcon(item.id)
    }
  }, [selectIcon, toggleIconSelection])

  const handleDesktopClick = useCallback((e, justCompleted) => {
    if (justCompleted) return

    if (e.target === e.currentTarget || e.target.classList.contains('drop-zone')) {
      clearSelection()
    }
  }, [clearSelection])

  // Collision detection - calculate which icons are within the selection box
  const calculateIconsInBox = useCallback((startX, startY, endX, endY) => {
    const boxLeft = Math.min(startX, endX)
    const boxTop = Math.min(startY, endY)
    const boxRight = Math.max(startX, endX)
    const boxBottom = Math.max(startY, endY)

    return allItems
      .filter(item => {
        const iconLeft = item.position.x
        const iconTop = item.position.y
        const iconRight = item.position.x + 70 // Icon width from theme
        const iconBottom = item.position.y + 70 // Icon height from theme

        // Check if rectangles overlap
        return !(iconRight < boxLeft ||
                 iconLeft > boxRight ||
                 iconBottom < boxTop ||
                 iconTop > boxBottom)
      })
      .map(item => item.id)
  }, [allItems])

  // Marquee selection handlers
  const handlePointerDown = useCallback((e) => {
    if (e.target === e.currentTarget || e.target.classList.contains('drop-zone')) {
      setIsSelecting(true)
      const rect = e.currentTarget.getBoundingClientRect()
      const startX = e.clientX - rect.left
      const startY = e.clientY - rect.top
      setSelectionBox({ startX, startY, endX: startX, endY: startY })
    }
  }, [])

  const handlePointerMove = useCallback((e) => {
    if (!isSelecting || !selectionBox) return

    const rect = e.currentTarget.getBoundingClientRect()
    const endX = e.clientX - rect.left
    const endY = e.clientY - rect.top

    setSelectionBox(prev => ({
      ...prev,
      endX,
      endY
    }))

    const iconsInBox = calculateIconsInBox(selectionBox.startX, selectionBox.startY, endX, endY)
    setSelectedIcons(new Set(iconsInBox))
  }, [isSelecting, selectionBox, calculateIconsInBox])

  const handlePointerUp = useCallback((e) => {
    if (isSelecting && selectionBox) {
      const rect = e.currentTarget.getBoundingClientRect()
      const endX = e.clientX - rect.left
      const endY = e.clientY - rect.top

      const iconsInBox = calculateIconsInBox(selectionBox.startX, selectionBox.startY, endX, endY)
      setSelectedIcons(new Set(iconsInBox))

      setJustCompletedSelection(true)
      setTimeout(() => setJustCompletedSelection(false), 0)
    }

    setIsSelecting(false)
    setSelectionBox(null)
  }, [isSelecting, selectionBox, calculateIconsInBox])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      clearSelection()
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
      e.preventDefault()
      selectAll()
    }
  }, [clearSelection, selectAll])

  return {
    selectedIcons,
    selectionBox,
    isSelecting,
    justCompletedSelection,
    selectIcon,
    toggleIconSelection,
    clearSelection,
    selectAll,
    handleIconClick,
    handleDesktopClick,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleKeyDown
  }
}
