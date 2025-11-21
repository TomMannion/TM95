import { useState, useEffect, useCallback } from 'react'

export function useCommandHistory(getState, saveState) {
  const [commandHistory, setCommandHistory] = useState([])

  // Load history on mount
  useEffect(() => {
    const state = getState()
    if (state.commandHistory) {
      setCommandHistory(state.commandHistory)
    }
  }, [getState])

  // Save history on changes
  useEffect(() => {
    saveState({ commandHistory })
  }, [commandHistory, saveState])

  // Add command to history
  const addToHistory = useCallback(
    (command) => {
      const trimmedCommand = command.trim()
      if (!trimmedCommand) return

      // Add to history, remove duplicates, limit to 10
      const newHistory = [
        trimmedCommand,
        ...commandHistory.filter((h) => h !== trimmedCommand)
      ].slice(0, 10)

      setCommandHistory(newHistory)
    },
    [commandHistory]
  )

  return { commandHistory, addToHistory }
}
