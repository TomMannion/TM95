import { useState, useCallback } from 'react'
import { constrainIconGroup } from '@/utils/desktop/iconConstraints'

/**
 * Hook to manage desktop drag and drop visual feedback for multi-icon dragging
 */
export function useDesktopDragHandlers({
  selectedIcons,
  allItems,
  viewportConstraints,
  onDragStart,
  onDragEnd
}) {
  const [currentDragDelta, setCurrentDragDelta] = useState(null)
  const [activelyDraggedId, setActivelyDraggedId] = useState(null)

  const handleDragStart = useCallback((event) => {
    const draggedItem = event.active.data.current?.item
    if (draggedItem) {
      setActivelyDraggedId(draggedItem.id)
    }
    if (onDragStart) {
      onDragStart(event)
    }
  }, [onDragStart])

  const handleDragMove = useCallback((event) => {
    const { active, delta } = event
    const draggedItem = active.data.current?.item

    if (draggedItem && selectedIcons.has(draggedItem.id) && selectedIcons.size > 1) {
      if (viewportConstraints && delta) {
        const iconPositions = []
        selectedIcons.forEach(iconId => {
          const item = allItems.find(i => i.id === iconId)
          if (item) {
            iconPositions.push({ id: iconId, position: item.position })
          }
        })

        const constrainedGroup = constrainIconGroup(iconPositions, delta, viewportConstraints)

        const firstIcon = iconPositions[0]
        const firstConstrained = constrainedGroup[0]
        const constrainedDelta = {
          x: firstConstrained.position.x - firstIcon.position.x,
          y: firstConstrained.position.y - firstIcon.position.y
        }

        setCurrentDragDelta(constrainedDelta)
      } else {
        setCurrentDragDelta(delta)
      }
    } else {
      setCurrentDragDelta(null)
    }
  }, [selectedIcons, allItems, viewportConstraints])

  const handleDragEnd = useCallback((event) => {
    setCurrentDragDelta(null)
    setActivelyDraggedId(null)
    if (onDragEnd) {
      onDragEnd(event)
    }
  }, [onDragEnd])

  return {
    currentDragDelta,
    activelyDraggedId,
    handleDragStart,
    handleDragMove,
    handleDragEnd
  }
}
