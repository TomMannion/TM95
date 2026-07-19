/**
 * useDesktopDragAndDrop Hook
 *
 * Manages drag and drop logic for desktop icons and windows
 * Handles:
 * - Desktop icon dragging and position updates
 * - Window dragging with constraints
 * - Saving icon positions to store
 */

import { useWindowStore } from '@/stores'
import { constrainWindowPosition } from '@/utils'
import { constrainIconPosition, constrainIconGroup } from '@/utils'

/**
 * Desktop drag and drop handlers hook
 * @param {Object} params - Hook parameters
 * @param {Array} params.allItems - All desktop items (icons)
 * @param {Object} params.localPositions - Current icon positions
 * @param {Function} params.setLocalPositions - Update local positions state
 * @param {Function} params.setAllItems - Update all items state
 * @param {Function} params.saveDesktopIconPositions - Save positions to store
 * @param {Set} params.selectedIcons - Set of selected icon IDs
 * @param {Object} params.viewportConstraints - Viewport constraints for icon positioning
 * @param {Function} params.onDropToRecycleBin - Called with deletable items dropped on the recycle bin
 * @returns {Object} { handleDragStart, handleDragEnd }
 */
export function useDesktopDragAndDrop({
  allItems,
  localPositions,
  setLocalPositions,
  setAllItems,
  saveDesktopIconPositions,
  selectedIcons = new Set(),
  viewportConstraints,
  onDropToRecycleBin
}) {
  /**
   * Handle drag start - focus windows when they start dragging
   */
  const handleDragStart = (event) => {
    const draggedItem = event.active.data.current?.item
    const windowId = event.active.id

    // If dragging a window (not an icon), focus it
    if (!draggedItem && windowId) {
      const windows = useWindowStore.getState().windows
      if (windows[windowId]) {
        const { focusWindow } = useWindowStore.getState()
        focusWindow(windowId)
      }
    }
  }

  /**
   * Handle drag end - update positions for icons or windows
   */
  const handleDragEnd = (event) => {
    const { active, delta, over } = event

    if (!active || !delta) return

    const draggedItem = active.data.current?.item
    const windowId = active.id

    // Handle desktop icon dragging
    if (draggedItem) {
      // Dropping on the recycle bin deletes instead of repositioning
      if (over?.data?.current?.isRecycleBin) {
        const candidates = (selectedIcons.has(draggedItem.id) && selectedIcons.size > 1)
          ? [...selectedIcons].map(id => allItems.find(i => i.id === id)).filter(Boolean)
          : [draggedItem]
        const targets = candidates.filter(i => !i.isApp && i.path)

        if (targets.length > 0) {
          onDropToRecycleBin?.(targets)
          return
        }
        // Only app shortcuts were dragged - fall through to normal repositioning
      }

      // Check if we're dragging a selected icon with multiple selections
      const isDraggingMultiple = selectedIcons.has(draggedItem.id) && selectedIcons.size > 1

      if (isDraggingMultiple) {
        // Multi-icon drag: Move all selected icons together as a constrained group
        const iconPositions = []
        selectedIcons.forEach(iconId => {
          const item = allItems.find(i => i.id === iconId)
          if (item) {
            iconPositions.push({ id: iconId, position: item.position })
          }
        })

        // Constrain the entire group as a unit (maintains relative positions)
        const constrainedGroup = constrainIconGroup(iconPositions, delta, viewportConstraints)

        // Apply constrained positions
        const newLocalPositions = { ...localPositions }
        const updates = []
        constrainedGroup.forEach(({ id, position }) => {
          newLocalPositions[id] = position
          updates.push({ id, position })
        })

        setLocalPositions(newLocalPositions)

        // Update all selected items in state
        setAllItems(prevItems =>
          prevItems.map(item => {
            const update = updates.find(u => u.id === item.id)
            return update ? { ...item, position: update.position } : item
          })
        )

        // Build complete positions map for all items
        const allPositions = { ...newLocalPositions }
        allItems.forEach(item => {
          if (!selectedIcons.has(item.id)) {
            allPositions[item.id] = localPositions[item.id] || item.position
          }
        })

        // Save to store
        saveDesktopIconPositions(allPositions)
      } else {
        // Single icon drag - apply viewport constraints
        const unconstrainedPosition = {
          x: draggedItem.position.x + delta.x,
          y: draggedItem.position.y + delta.y
        }

        // Constrain to viewport bounds
        const newPosition = constrainIconPosition(unconstrainedPosition, viewportConstraints)

        // Update local positions immediately
        const newLocalPositions = {
          ...localPositions,
          [draggedItem.id]: newPosition
        }
        setLocalPositions(newLocalPositions)

        // Update item position in state
        setAllItems(prevItems =>
          prevItems.map(item =>
            item.id === draggedItem.id
              ? { ...item, position: newPosition }
              : item
          )
        )

        // Build complete positions map for all items
        const allPositions = { ...newLocalPositions }
        allItems.forEach(item => {
          if (item.id !== draggedItem.id) {
            allPositions[item.id] = localPositions[item.id] || item.position
          }
        })

        // Save to store
        saveDesktopIconPositions(allPositions)
      }
    }
    // Handle window dragging
    else if (windowId) {
      const windows = useWindowStore.getState().windows
      if (!windows[windowId]) return

      const windowData = windows[windowId]

      // Calculate new position
      const newPosition = {
        x: windowData.position.x + delta.x,
        y: windowData.position.y + delta.y
      }

      // Apply constraints to keep window visible
      const constrainedPosition = constrainWindowPosition(newPosition, windowData.size)

      // Update window position in store
      const { updateWindowPosition } = useWindowStore.getState()
      updateWindowPosition(windowId, constrainedPosition)

      // Dispatch custom event for window drag end
      globalThis.window.dispatchEvent(new CustomEvent('windowDragEnd', {
        detail: { windowId }
      }))
    }
  }

  return { handleDragStart, handleDragEnd }
}
