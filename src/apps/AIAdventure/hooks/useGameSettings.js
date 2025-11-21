import { useState, useCallback, useEffect } from 'react'

/**
 * Hook for managing general game settings (non-AI configuration)
 * Handles persistence and state management for user preferences
 */
export function useGameSettings(services) {
  const [settings, setSettings] = useState({
    autoSave: true,
    autoSaveInterval: 30000, // 30 seconds
    theme: 'classic',
    soundEffects: false,
    animations: true,
    fontSize: 'medium',
    fontChoice: 'ms-sans-serif'
  })
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const loadSavedSettings = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const settingsResult = await services.storage.loadGameSettings()

      if (settingsResult.isSuccess) {
        const savedSettings = settingsResult.data
        // Merge with defaults to ensure all properties exist
        const defaultSettings = {
          autoSave: true,
          autoSaveInterval: 30000,
          theme: 'classic',
          soundEffects: false,
          animations: true,
          fontSize: 'medium',
          fontChoice: 'ms-sans-serif'
        }
        const mergedSettings = {
          ...defaultSettings,
          ...savedSettings
        }
        setSettings(mergedSettings)
      } else {
        // No saved settings, using defaults
      }
    } catch (_error) {
      setError('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }, [services?.storage])

  // Load saved settings on mount
  useEffect(() => {
    if (services?.storage) {
      loadSavedSettings()
    }
  }, [services?.storage, loadSavedSettings])

  const saveSettings = useCallback(async (newSettings) => {
    try {
      setLoading(true)
      setError(null)
      
      // Update local state
      setSettings(prevSettings => {
        const updatedSettings = { ...prevSettings, ...newSettings }
        
        // Save to storage asynchronously
        services.storage.saveGameSettings(updatedSettings).then(result => {
          if (!result.isSuccess) {
            setError('Failed to save settings')
          }
        }).catch(_error => {
          setError('Failed to save settings')
        })
        
        return updatedSettings
      })
    } catch (_error) {
      setError('Failed to save settings')
    } finally {
      setLoading(false)
    }
  }, [services?.storage])

  const updateSetting = useCallback((key, value) => {
    const newSettings = { [key]: value }
    saveSettings(newSettings)
  }, [saveSettings])

  const resetToDefaults = useCallback(() => {
    const defaultSettings = {
      autoSave: true,
      autoSaveInterval: 30000,
      theme: 'classic',
      soundEffects: false,
      animations: true,
      fontSize: 'medium',
      fontChoice: 'ms-sans-serif'
    }
    saveSettings(defaultSettings)
  }, [saveSettings])

  return {
    settings,
    loading,
    error,
    updateSetting,
    saveSettings,
    resetToDefaults,
    loadSavedSettings
  }
}

export default useGameSettings