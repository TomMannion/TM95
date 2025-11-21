import { useState, useEffect, useRef } from 'react'

/**
 * Typing animation component that displays text character by character
 * with a typewriter effect
 */
function TypingAnimation({ 
  text, 
  speed = 30, 
  enabled = true, 
  onComplete = null,
  children,
  ...props 
}) {
  const [displayedText, setDisplayedText] = useState('')
  const [isComplete, setIsComplete] = useState(false)
  const intervalRef = useRef(null)
  const lastTextRef = useRef('')

  useEffect(() => {
    // If text hasn't changed and we're already complete, don't restart
    if (text === lastTextRef.current && isComplete) {
      return
    }

    lastTextRef.current = text

    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    if (!enabled) {
      // If animation is disabled, show full text immediately
      setDisplayedText(text || '')
      setIsComplete(true)
      if (onComplete) onComplete()
      return
    }

    // Reset state when text changes
    setDisplayedText('')
    setIsComplete(false)
    
    if (!text) {
      setIsComplete(true)
      return
    }

    let currentIndex = 0
    intervalRef.current = setInterval(() => {
      if (currentIndex < text.length) {
        setDisplayedText(text.slice(0, currentIndex + 1))
        currentIndex++
      } else {
        // Animation complete
        clearInterval(intervalRef.current)
        intervalRef.current = null
        setIsComplete(true)
        if (onComplete) onComplete()
      }
    }, speed)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [text, speed, enabled, onComplete, isComplete])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  // If children are provided, clone them with the animated text
  if (children) {
    return children(displayedText, isComplete)
  }

  // Otherwise render the text directly with passed props
  return <span {...props}>{displayedText}</span>
}

export default TypingAnimation