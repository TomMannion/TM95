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

const DESPAWN_ANIMATION_MS = 1400 // Match vaporwave glitch animation duration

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
  const monitorsRef = useRef(monitors)

  // Keep refs updated so the spawn timer can read current values without re-arming
  useEffect(() => {
    dimensionsRef.current = dimensions
  }, [dimensions])

  useEffect(() => {
    monitorsRef.current = monitors
  }, [monitors])

  // Initialize with some monitors immediately (only once)
  useEffect(() => {
    if (!isReady || !dimensions || isSpawning) return

    // The initial batch is flagged so it can spawn staggered through the
    // fall zone instead of dropping in formation from the same height
    const initialMonitors = Array.from({ length: initialCount }, (_, i) =>
      generateMonitor(i, dimensions, true)
    )
    setMonitors(initialMonitors)
    nextIdRef.current = initialCount
    setIsSpawning(true)
  }, [isReady, dimensions, isSpawning, initialCount, generateMonitor])

  // Continuously spawn new monitors at random intervals
  useEffect(() => {
    if (!isSpawning) return

    let cancelled = false
    let spawnTimer = null
    const removalTimers = new Set()

    const spawnOne = () => {
      const currentDims = dimensionsRef.current
      if (!currentDims) return

      const newMonitor = generateMonitor(nextIdRef.current++, currentDims)
      const nonDespawning = monitorsRef.current.filter(m => !m.isDespawning)

      // At the limit: mark the oldest monitor for despawn, remove it once its
      // animation finishes, and add the new one immediately
      if (nonDespawning.length >= maxMonitors) {
        const despawnId = nonDespawning[0].id

        setMonitors(current => [
          ...current.map(m => (m.id === despawnId ? { ...m, isDespawning: true } : m)),
          newMonitor
        ])

        const removalTimer = setTimeout(() => {
          removalTimers.delete(removalTimer)
          setMonitors(current => current.filter(m => m.id !== despawnId))
        }, DESPAWN_ANIMATION_MS)
        removalTimers.add(removalTimer)
      } else {
        setMonitors(current => [...current, newMonitor])
      }
    }

    const scheduleNextSpawn = () => {
      const delay = spawnInterval.MIN + Math.random() * (spawnInterval.MAX - spawnInterval.MIN)

      spawnTimer = setTimeout(() => {
        if (cancelled) return
        // Physics is paused while the tab is hidden; spawning would pile
        // interpenetrating bodies at the spawn point
        if (!document.hidden) {
          spawnOne()
        }
        scheduleNextSpawn()
      }, delay)
    }

    scheduleNextSpawn()

    return () => {
      cancelled = true
      clearTimeout(spawnTimer)
      removalTimers.forEach(clearTimeout)
      removalTimers.clear()
    }
  }, [isSpawning, maxMonitors, spawnInterval, generateMonitor])

  return monitors
}
