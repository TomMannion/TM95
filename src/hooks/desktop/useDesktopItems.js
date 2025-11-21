/**
 * useDesktopItems Hook
 *
 * Manages desktop items state (app shortcuts + user files)
 * Handles:
 * - Merging app shortcuts with desktop files
 * - Applying saved icon positions
 * - Auto-calculating grid positions for new files
 * - Polling for file changes (2-second interval)
 */

import { useState, useEffect } from 'react'

/**
 * Desktop items management hook
 * @param {Object|null} currentUser - Current logged-in user
 * @param {Array} defaultAppShortcuts - Default app shortcuts with positions
 * @param {Object} localPositions - Currently saved icon positions
 * @param {Function} getDesktopFiles - Function to fetch desktop files
 * @param {Function} getDesktopIconPositions - Function to fetch saved positions
 * @returns {Object} { allItems, setAllItems }
 */
export function useDesktopItems(
  currentUser,
  defaultAppShortcuts,
  localPositions,
  getDesktopFiles,
  getDesktopIconPositions
) {
  const [allItems, setAllItems] = useState(defaultAppShortcuts)

  useEffect(() => {
    if (!currentUser) return

    const refreshFiles = () => {
      try {
        const desktopFiles = getDesktopFiles()
        const savedPositions = getDesktopIconPositions()

        // Merge saved positions with local positions (local takes priority)
        const mergedPositions = { ...savedPositions, ...localPositions }

        // Apply positions to app shortcuts
        const positionedAppShortcuts = defaultAppShortcuts.map(shortcut => ({
          ...shortcut,
          position: mergedPositions[shortcut.id] || shortcut.position
        }))

        // Apply positions to files (or calculate grid position)
        const positionedFiles = desktopFiles.map((file, index) => ({
          ...file,
          position: mergedPositions[file.id] || {
            x: 120 + (index % 6) * 90,
            y: 20 + Math.floor(index / 6) * 80
          }
        }))

        setAllItems([...positionedAppShortcuts, ...positionedFiles])
      } catch (_error) {
        // Silently fail - files may not be accessible
      }
    }

    // Initial load
    refreshFiles()

    // Poll for changes every 2 seconds
    const interval = setInterval(refreshFiles, 2000)

    return () => clearInterval(interval)
  }, [currentUser, getDesktopFiles, getDesktopIconPositions, defaultAppShortcuts, localPositions])

  return { allItems, setAllItems }
}
