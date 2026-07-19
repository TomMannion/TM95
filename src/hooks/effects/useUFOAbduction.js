/**
 * useUFOAbduction Hook
 *
 * Manages UFO abduction easter egg state and logic
 * Triggered when user double-clicks the Alien.png file
 */

import { useState, useEffect } from 'react'

export function useUFOAbduction() {
  // UFO Abduction Easter Egg state
  const [ufoAbductionActive, setUfoAbductionActive] = useState(false)
  const [abductionIconPosition, setAbductionIconPosition] = useState({ x: 0, y: 0 })
  const [abductedIconId, setAbductedIconId] = useState(null)
  const [iconBeingBeamed, setIconBeingBeamed] = useState(false) // Delayed state for visual effect
  const [iconReturning, setIconReturning] = useState(false) // State for fade-in return

  // Handle UFO abduction completion
  const handleUfoAbductionComplete = () => {
    setUfoAbductionActive(false)
    setIconBeingBeamed(false)
    setIconReturning(true)
  }

  // Clear returning state after the fade-in completes. Cleanup-aware so a
  // re-triggered abduction can't have its abductedIconId wiped mid-sequence
  // by a stale timer from the previous completion.
  useEffect(() => {
    if (!iconReturning) return
    const timer = setTimeout(() => {
      setIconReturning(false)
      setAbductedIconId(null)
    }, 1000) // Match the fade-in duration
    return () => clearTimeout(timer)
  }, [iconReturning])

  // Delay icon beaming effect until UFO and beam are in position
  useEffect(() => {
    if (ufoAbductionActive && abductedIconId) {
      // Wait for UFO to arrive and beam to activate
      // (UFO_ENTER 2.4s + hover 0.2s + beam fade-in 0.5s + slight delay)
      const timer = setTimeout(() => {
        setIconBeingBeamed(true)
      }, 3300)
      return () => clearTimeout(timer)
    } else {
      setIconBeingBeamed(false)
    }
  }, [ufoAbductionActive, abductedIconId])

  // Safety timeout - reset UFO state if it gets stuck. Goes through the
  // returning path so the icon fades back in instead of snapping visible.
  useEffect(() => {
    if (ufoAbductionActive) {
      const safetyTimeout = setTimeout(() => {
        console.warn('UFO abduction safety timeout triggered - resetting state')
        setUfoAbductionActive(false)
        setIconBeingBeamed(false)
        setIconReturning(true)
      }, 15000) // 15 seconds max

      return () => clearTimeout(safetyTimeout)
    }
  }, [ufoAbductionActive])

  /**
   * Trigger UFO abduction for a specific icon
   * @param {Object} item - The desktop icon item
   * @returns {boolean} - True if abduction was triggered, false if not alien file
   */
  const triggerAbduction = (item) => {
    // Check if this is the alien file
    if (!item.path || !item.path.includes('Alien.png')) {
      return false
    }

    // Aim the beam at the icon IMAGE's center: the image element is tagged
    // with data-icon-image={id}, so this can't hit the wrong icon (the old
    // style-substring selector could) and doesn't include the text label
    // below the image, which pulled the measured center down
    const imageElement = document.querySelector(
      `[data-icon-image="${CSS.escape(String(item.id))}"]`
    )
    if (imageElement) {
      const rect = imageElement.getBoundingClientRect()
      setAbductionIconPosition({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      })
    } else {
      // Fallback to stored position
      setAbductionIconPosition({
        x: item.position.x + 32, // Center of icon (64px / 2)
        y: item.position.y + 32
      })
    }

    // Cancel any in-progress return fade so its pending clear-timer (see the
    // iconReturning effect) can't wipe abductedIconId mid-sequence
    setIconReturning(false)
    setAbductedIconId(item.id)
    setUfoAbductionActive(true)
    return true
  }

  /**
   * Check if a specific icon is currently being affected by abduction
   */
  const isIconAbducted = (itemId) => {
    return iconBeingBeamed && itemId === abductedIconId
  }

  /**
   * Check if a specific icon should be disabled (abduction starting or in progress)
   */
  const isIconDisabled = (itemId) => {
    return itemId === abductedIconId && ufoAbductionActive
  }

  /**
   * Check if a specific icon is returning after abduction
   */
  const isIconReturning = (itemId) => {
    return iconReturning && itemId === abductedIconId
  }

  return {
    // State for UFOAbduction3D component
    ufoProps: {
      isActive: ufoAbductionActive,
      iconPosition: abductionIconPosition,
      onComplete: handleUfoAbductionComplete
    },
    // Functions for Desktop component
    triggerAbduction,
    isIconAbducted,
    isIconDisabled,
    isIconReturning
  }
}
