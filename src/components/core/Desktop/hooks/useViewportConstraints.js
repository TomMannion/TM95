import { useState, useEffect, useMemo, useCallback } from 'react'
import { calculateIconConstraints, constrainIconPosition, debounce } from '@/utils/desktop/iconConstraints'

/**
 * Hook to manage viewport constraints and icon positioning
 */
export function useViewportConstraints(theme) {
  const [viewportSize, setViewportSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1920,
    height: typeof window !== 'undefined' ? window.innerHeight : 1080
  })

  const viewportConstraints = useMemo(() =>
    calculateIconConstraints(theme, viewportSize.width, viewportSize.height),
    [theme, viewportSize.width, viewportSize.height]
  )

  const applyConstraintsToPositions = useCallback((positions) => {
    const constrained = {}
    Object.entries(positions).forEach(([id, position]) => {
      constrained[id] = constrainIconPosition(position, viewportConstraints)
    })
    return constrained
  }, [viewportConstraints])

  useEffect(() => {
    const handleResize = debounce(() => {
      setViewportSize({
        width: window.innerWidth,
        height: window.innerHeight
      })
    }, 300)

    window.addEventListener('resize', handleResize)
    window.addEventListener('orientationchange', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('orientationchange', handleResize)
    }
  }, [])

  return {
    viewportSize,
    viewportConstraints,
    applyConstraintsToPositions
  }
}
