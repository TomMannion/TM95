/**
 * useDragInteraction Hook
 *
 * Manages pointer-based dragging interaction for 3D physics objects
 * Handles:
 * - Mouse and touch input
 * - Drag force application
 * - Throw physics on release
 * - Global event listener cleanup
 */

import { useRef, useCallback, useEffect } from 'react'

// Constants for drag interaction
const INTERACTION = {
  DRAG_FORCE_MULTIPLIER: 0.4, // Balanced for smooth but responsive dragging
  DRAG_DAMPING: 0.95,
  THROW_FORCE_MULTIPLIER: 0.08 // Reduced for less aggressive throwing
}

/**
 * Hook for managing drag interaction on physics objects
 * @param {React.RefObject} rigidBodyRef - Reference to the Rapier RigidBody
 * @returns {Object} { handlePointerDown } - Event handler for initiating drag
 */
export function useDragInteraction(rigidBodyRef) {
  const isDragging = useRef(false)
  const previousPosition = useRef([0, 0])

  // Handle pointer move (dragging) - memoized to prevent recreating on every render
  const handlePointerMove = useCallback((event) => {
    if (!isDragging.current || !rigidBodyRef.current) return

    const clientX = event.clientX || event.touches?.[0]?.clientX
    const clientY = event.clientY || event.touches?.[0]?.clientY

    // Guard against undefined values
    if (clientX === undefined || clientY === undefined) return

    const deltaX = clientX - previousPosition.current[0]
    const deltaY = clientY - previousPosition.current[1]

    // Apply force based on drag movement (direction is implicit in deltaX/deltaY)
    const forceX = deltaX * INTERACTION.DRAG_FORCE_MULTIPLIER
    const forceY = -deltaY * INTERACTION.DRAG_FORCE_MULTIPLIER // Inverted Y axis for 3D

    rigidBodyRef.current.applyImpulse({ x: forceX, y: forceY, z: 0 }, true)

    // Apply damping to prevent excessive spinning
    const currentVel = rigidBodyRef.current.linvel()
    rigidBodyRef.current.setLinvel({
      x: currentVel.x * INTERACTION.DRAG_DAMPING,
      y: currentVel.y * INTERACTION.DRAG_DAMPING,
      z: currentVel.z * INTERACTION.DRAG_DAMPING,
    }, true)

    previousPosition.current = [clientX, clientY]
  }, [rigidBodyRef])

  // Handle pointer up (release) - memoized to prevent recreating on every render
  const handlePointerUp = useCallback((event) => {
    if (!isDragging.current) return

    // Remove global listeners
    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('pointerup', handlePointerUp)
    window.removeEventListener('pointercancel', handlePointerUp)

    if (rigidBodyRef.current) {
      const clientX = event.clientX || event.touches?.[0]?.clientX || previousPosition.current[0]
      const clientY = event.clientY || event.touches?.[0]?.clientY || previousPosition.current[1]

      const deltaX = clientX - previousPosition.current[0]
      const deltaY = clientY - previousPosition.current[1]

      // Apply throw force based on release velocity
      const throwForceX = deltaX * INTERACTION.THROW_FORCE_MULTIPLIER
      const throwForceY = -deltaY * INTERACTION.THROW_FORCE_MULTIPLIER

      rigidBodyRef.current.applyImpulse({ x: throwForceX, y: throwForceY, z: 0 }, true)
    }

    isDragging.current = false
  }, [handlePointerMove, rigidBodyRef])

  // Handle pointer down (mouse or touch)
  const handlePointerDown = useCallback((event) => {
    event.stopPropagation()
    isDragging.current = true

    const clientX = event.clientX || event.touches?.[0]?.clientX
    const clientY = event.clientY || event.touches?.[0]?.clientY

    // Guard against undefined values
    if (clientX === undefined || clientY === undefined) return

    previousPosition.current = [clientX, clientY]

    // Add global listeners for mouse move and up
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
  }, [handlePointerMove, handlePointerUp])

  // Cleanup effect: Remove event listeners on unmount
  useEffect(() => {
    return () => {
      // If component unmounts while dragging, clean up listeners
      if (isDragging.current) {
        window.removeEventListener('pointermove', handlePointerMove)
        window.removeEventListener('pointerup', handlePointerUp)
        window.removeEventListener('pointercancel', handlePointerUp)
      }
    }
  }, [handlePointerMove, handlePointerUp])

  return { handlePointerDown }
}
