/**
 * useDragInteraction Hook
 *
 * Manages pointer-based dragging interaction for instanced 3D physics objects
 * Handles:
 * - Instance picking (R3F provides event.instanceId on InstancedMesh events)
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
 * Hook for managing drag interaction on instanced physics objects
 * @param {Function} getBodyForInstance - Maps an instanceId from a pointer
 *   event to its Rapier rigid-body api (or null/undefined if none)
 * @returns {Object} { handlePointerDown, releaseIfDragging } -
 *   handlePointerDown initiates a drag; releaseIfDragging(body) force-ends
 *   the drag if that body is the one being dragged (callers MUST invoke it
 *   before a body is disabled/destroyed - the pointer listeners hold a raw
 *   Rapier handle, and calling into a freed handle is a WASM use-after-free)
 */
export function useDragInteraction(getBodyForInstance) {
  const activeBodyRef = useRef(null)
  const previousPosition = useRef([0, 0])

  // Handle pointer move (dragging) - memoized to prevent recreating on every render
  const handlePointerMove = useCallback((event) => {
    const body = activeBodyRef.current
    if (!body) return

    const clientX = event.clientX || event.touches?.[0]?.clientX
    const clientY = event.clientY || event.touches?.[0]?.clientY

    // Guard against undefined values
    if (clientX === undefined || clientY === undefined) return

    const deltaX = clientX - previousPosition.current[0]
    const deltaY = clientY - previousPosition.current[1]

    // Apply force based on drag movement (direction is implicit in deltaX/deltaY)
    const forceX = deltaX * INTERACTION.DRAG_FORCE_MULTIPLIER
    const forceY = -deltaY * INTERACTION.DRAG_FORCE_MULTIPLIER // Inverted Y axis for 3D

    body.applyImpulse({ x: forceX, y: forceY, z: 0 }, true)

    // Apply damping to prevent excessive spinning
    const currentVel = body.linvel()
    body.setLinvel({
      x: currentVel.x * INTERACTION.DRAG_DAMPING,
      y: currentVel.y * INTERACTION.DRAG_DAMPING,
      z: currentVel.z * INTERACTION.DRAG_DAMPING,
    }, true)

    previousPosition.current = [clientX, clientY]
  }, [])

  // Handle pointer up (release) - memoized to prevent recreating on every render
  const handlePointerUp = useCallback((event) => {
    const body = activeBodyRef.current
    if (!body) return

    // Remove global listeners
    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('pointerup', handlePointerUp)
    window.removeEventListener('pointercancel', handlePointerUp)

    const clientX = event.clientX || event.touches?.[0]?.clientX || previousPosition.current[0]
    const clientY = event.clientY || event.touches?.[0]?.clientY || previousPosition.current[1]

    const deltaX = clientX - previousPosition.current[0]
    const deltaY = clientY - previousPosition.current[1]

    // Apply throw force based on release velocity
    const throwForceX = deltaX * INTERACTION.THROW_FORCE_MULTIPLIER
    const throwForceY = -deltaY * INTERACTION.THROW_FORCE_MULTIPLIER

    body.applyImpulse({ x: throwForceX, y: throwForceY, z: 0 }, true)

    activeBodyRef.current = null
  }, [handlePointerMove])

  // Force-end the drag for a specific body without applying a throw.
  // Called when a dragged monitor starts despawning, so no pointer event can
  // touch its Rapier handle after the body is disabled and later destroyed.
  const releaseIfDragging = useCallback((body) => {
    if (activeBodyRef.current !== body) return

    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('pointerup', handlePointerUp)
    window.removeEventListener('pointercancel', handlePointerUp)
    activeBodyRef.current = null
  }, [handlePointerMove, handlePointerUp])

  // Handle pointer down (mouse or touch)
  const handlePointerDown = useCallback((event) => {
    const body = getBodyForInstance(event.instanceId)
    if (!body) return

    event.stopPropagation()
    activeBodyRef.current = body

    const clientX = event.clientX || event.touches?.[0]?.clientX
    const clientY = event.clientY || event.touches?.[0]?.clientY

    // Guard against undefined values
    if (clientX === undefined || clientY === undefined) return

    previousPosition.current = [clientX, clientY]

    // Add global listeners for mouse move and up
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
  }, [getBodyForInstance, handlePointerMove, handlePointerUp])

  // Cleanup effect: Remove event listeners on unmount
  useEffect(() => {
    return () => {
      // If component unmounts while dragging, clean up listeners
      if (activeBodyRef.current) {
        window.removeEventListener('pointermove', handlePointerMove)
        window.removeEventListener('pointerup', handlePointerUp)
        window.removeEventListener('pointercancel', handlePointerUp)
      }
    }
  }, [handlePointerMove, handlePointerUp])

  return { handlePointerDown, releaseIfDragging }
}
