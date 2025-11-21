import { useEffect, useState, useCallback } from 'react'

/**
 * Custom hook to detect user idle time
 * @param {number} timeout - Idle timeout in milliseconds (default: 2 minutes)
 * @returns {boolean} - Whether the user is idle
 */
export function useIdleTimer(timeout = 120000) {
  const [isIdle, setIsIdle] = useState(false)

  const resetTimer = useCallback(() => {
    setIsIdle(false)
  }, [])

  useEffect(() => {
    let timeoutId

    const handleActivity = () => {
      setIsIdle(false)
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        setIsIdle(true)
      }, timeout)
    }

    // Events that indicate user activity
    const events = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click'
    ]

    // Set initial timer
    timeoutId = setTimeout(() => {
      setIsIdle(true)
    }, timeout)

    // Add event listeners
    events.forEach(event => {
      window.addEventListener(event, handleActivity)
    })

    // Cleanup
    return () => {
      clearTimeout(timeoutId)
      events.forEach(event => {
        window.removeEventListener(event, handleActivity)
      })
    }
  }, [timeout])

  return { isIdle, resetTimer }
}

export default useIdleTimer
