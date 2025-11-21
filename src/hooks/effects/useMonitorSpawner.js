/**
 * useMonitorSpawner Hook
 *
 * Manages continuous spawning and despawning of monitors
 * Handles:
 * - Initial monitor spawn
 * - Continuous random-interval spawning
 * - Monitor limit management with despawn logic
 * - Automatic cleanup of despawned monitors
 */

import { useState, useEffect, useRef } from 'react'

/**
 * Hook for managing monitor spawning
 * @param {boolean} isReady - Whether spawning should start
 * @param {Object} dimensions - Scene dimensions for monitor generation
 * @param {number} maxMonitors - Maximum number of active monitors
 * @param {number} initialCount - Initial number of monitors to spawn
 * @param {Object} spawnInterval - {MIN, MAX} spawn interval in milliseconds
 * @param {Function} generateMonitor - Function to generate monitor config
 * @returns {Array} monitors - Array of monitor configurations
 */
export function useMonitorSpawner(
  isReady,
  dimensions,
  maxMonitors,
  initialCount,
  spawnInterval,
  generateMonitor
) {
  const [monitors, setMonitors] = useState([])
  const [isSpawning, setIsSpawning] = useState(false)
  const nextIdRef = useRef(0)
  const dimensionsRef = useRef(dimensions)

  // Keep dimensions ref updated
  useEffect(() => {
    dimensionsRef.current = dimensions
  }, [dimensions])

  // Initialize with some monitors immediately (only once)
  useEffect(() => {
    if (!isReady || !dimensions || isSpawning) return

    const initialMonitors = Array.from({ length: initialCount }, (_, i) =>
      generateMonitor(i, dimensions)
    )
    setMonitors(initialMonitors)
    nextIdRef.current = initialCount
    setIsSpawning(true)
  }, [isReady, dimensions, isSpawning, initialCount, generateMonitor])

  // Continuously spawn new monitors at random intervals
  useEffect(() => {
    if (!isSpawning) return

    const scheduleNextSpawn = () => {
      const delay = spawnInterval.MIN + Math.random() * (spawnInterval.MAX - spawnInterval.MIN)

      return setTimeout(() => {
        setMonitors(prev => {
          // Use current dimensions from ref (doesn't trigger re-render on resize)
          const currentDims = dimensionsRef.current
          if (!currentDims) return prev

          // Count non-despawning monitors
          const nonDespawningCount = prev.filter(m => !m.isDespawning).length

          // If we're at or over the limit (counting only non-despawning monitors), mark one for despawn
          if (nonDespawningCount >= maxMonitors) {
            // Find first monitor that's not already despawning
            const firstNonDespawningIndex = prev.findIndex(m => !m.isDespawning)

            // If all are despawning, just add new monitor anyway
            if (firstNonDespawningIndex === -1) {
              const newMonitor = generateMonitor(nextIdRef.current++, currentDims)
              return [...prev, newMonitor]
            }

            // Mark oldest non-despawning monitor as despawning
            const updatedMonitors = prev.map((monitor, index) =>
              index === firstNonDespawningIndex ? { ...monitor, isDespawning: true } : monitor
            )

            // After animation duration, remove it
            setTimeout(() => {
              setMonitors(current => {
                // Remove the monitor that was marked as despawning
                return current.filter(mon => mon.id !== prev[firstNonDespawningIndex].id)
              })
            }, 1400) // Match animation duration (1400ms for vaporwave glitch)

            // Add new monitor immediately (allows multiple despawns at once)
            const newMonitor = generateMonitor(nextIdRef.current++, currentDims)
            return [...updatedMonitors, newMonitor]
          } else {
            // Just add new monitor
            const newMonitor = generateMonitor(nextIdRef.current++, currentDims)
            return [...prev, newMonitor]
          }
        })

        // Schedule the next spawn
        scheduleNextSpawn()
      }, delay)
    }

    const timeout = scheduleNextSpawn()

    return () => clearTimeout(timeout)
  }, [isSpawning, maxMonitors, spawnInterval, generateMonitor])

  return monitors
}
