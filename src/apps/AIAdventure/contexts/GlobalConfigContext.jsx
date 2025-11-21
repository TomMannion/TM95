import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { useServices } from './ServiceContext'

/**
 * Global Configuration Context
 *
 * Provides globally-accessible API configuration panel state management.
 * Allows opening/closing the config drawer from anywhere in the app,
 * with support for different modes (manual, error, first-run).
 */

const GlobalConfigContext = createContext(null)

export function GlobalConfigProvider({ children }) {
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [panelMode, setPanelMode] = useState('manual') // 'manual' | 'error' | 'first-run'
  const [errorMessage, setErrorMessage] = useState(null)
  const [configStatus, setConfigStatus] = useState('unknown') // 'unknown' | 'valid' | 'invalid'
  const services = useServices()

  /**
   * Open the configuration panel
   * @param {string} mode - Opening mode: 'manual', 'error', or 'first-run'
   * @param {string} errorMsg - Optional error message for error mode
   */
  const openPanel = useCallback((mode = 'manual', errorMsg = null) => {
    setPanelMode(mode)
    setErrorMessage(errorMsg)
    setIsPanelOpen(true)
  }, [])

  /**
   * Close the configuration panel
   */
  const closePanel = useCallback(() => {
    setIsPanelOpen(false)
    // Reset error message after a delay (for animation)
    setTimeout(() => {
      setErrorMessage(null)
      setPanelMode('manual')
    }, 300)
  }, [])

  /**
   * Update the global configuration status
   * @param {string} status - 'valid', 'invalid', or 'unknown'
   */
  const updateConfigStatus = useCallback((status) => {
    setConfigStatus(status)
  }, [])

  // Check configuration status on mount
  useEffect(() => {
    const checkConfigStatus = async () => {
      if (!services?.apiConfig) return

      // Load the config first to ensure we have the latest data
      await services.apiConfig.loadConfig()

      // Now check if configured
      const isConfigured = services.apiConfig.isConfigured()
      setConfigStatus(isConfigured ? 'valid' : 'unknown')
    }

    checkConfigStatus()
  }, [services])

  const value = {
    // State
    isPanelOpen,
    panelMode,
    errorMessage,
    configStatus,

    // Actions
    openPanel,
    closePanel,
    updateConfigStatus,
  }

  return (
    <GlobalConfigContext.Provider value={value}>
      {children}
    </GlobalConfigContext.Provider>
  )
}

/**
 * Hook to access global configuration context
 * @returns {Object} Global configuration context value
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useGlobalConfig() {
  const context = useContext(GlobalConfigContext)

  if (!context) {
    throw new Error('useGlobalConfig must be used within GlobalConfigProvider')
  }

  return context
}

export default GlobalConfigContext
