import { useState, useCallback, useEffect, useRef } from 'react'
import ErrorHandler from '../utils/ErrorHandler.js'
import ResponseDiversityManager from '../services/ResponseDiversityManager.js'

/**
 * Custom hook for managing AI configuration and diversity settings
 * Complete replacement with diversity support
 */
const useAIConfiguration = (services, encryptionService) => {
  const [config, setConfig] = useState({
    provider: 'google',
    model: 'gemini-1.5-flash',
    apiKey: '',
    availableModels: [],
    hasValidKey: false,
    // NEW: Diversity configuration (replaces single temperature)
    diversityProfile: 'balanced', // 'creative' | 'balanced' | 'controlled' | 'custom'
    diversityEnabled: true,
    customRanges: {
      tempRange: { min: 0.8, max: 1.1 },
      topPRange: { min: 0.8, max: 0.9 },
      topKRange: { min: 30, max: 40 },
      frequencyPenalty: { min: 0.0, max: 0.2 },
      presencePenalty: { min: 0.0, max: 0.1 }
    }
  })

  // Use ref to track latest config without causing re-renders
  const configRef = useRef(config)

  // Stabilize services and encryptionService with refs
  const servicesRef = useRef(services)
  const encryptionServiceRef = useRef(encryptionService)

  // Update refs when services change
  useEffect(() => {
    servicesRef.current = services
    encryptionServiceRef.current = encryptionService
  }, [services, encryptionService])

  // Initialize diversity manager with ref to avoid recreation issues
  const diversityManagerRef = useRef(null)
  if (!diversityManagerRef.current) {
    diversityManagerRef.current = new ResponseDiversityManager()
  }
  const diversityManager = diversityManagerRef.current

  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Keep ref in sync with state
  useEffect(() => {
    configRef.current = config
    console.log('[useAIConfiguration] Config updated:', {
      provider: config.provider,
      model: config.model,
      hasValidKey: config.hasValidKey,
      availableModelsCount: config.availableModels.length
    })
  }, [config])

  const loadSavedConfig = useCallback(async () => {
    try {
      setLoading(true)

      // Load general settings
      const settingsResult = await servicesRef.current.storage.loadSettings()

      if (settingsResult.isSuccess && settingsResult.data.aiConfig) {
        const savedConfig = settingsResult.data.aiConfig

        // Load encrypted API key if available
        let apiKey = ''
        if (encryptionServiceRef.current && savedConfig.provider) {
          try {
            const decryptResult = await encryptionServiceRef.current.decryptApiKey(savedConfig.provider)
            if (decryptResult.isSuccess && decryptResult.data) {
              apiKey = decryptResult.data
            }
          } catch (_error) {
            // Error silently handled
          }
        }

        setConfig(prevConfig => ({
          ...prevConfig,
          ...savedConfig,
          apiKey,
          hasValidKey: !!apiKey,
          // Handle diversity configuration with defaults
          diversityProfile: savedConfig.diversityProfile || 'balanced',
          diversityEnabled: savedConfig.diversityEnabled !== undefined ? savedConfig.diversityEnabled : true,
          customRanges: savedConfig.customRanges || {
            tempRange: { min: 0.8, max: 1.1 },
            topPRange: { min: 0.8, max: 0.9 },
            topKRange: { min: 30, max: 40 },
            frequencyPenalty: { min: 0.0, max: 0.2 },
            presencePenalty: { min: 0.0, max: 0.1 }
          }
        }))

        // Update diversity manager with loaded custom ranges
        if (savedConfig.customRanges) {
          diversityManager.setCustomRanges(savedConfig.customRanges)
        }
      }
    } catch (error) {
      ErrorHandler.handle(error, 'useAIConfiguration.loadSavedConfig')
    } finally {
      setLoading(false)
    }
  }, [diversityManager])

  // Load saved configuration on mount
  useEffect(() => {
    loadSavedConfig()
  }, [loadSavedConfig])

  const updateProvider = useCallback(async (provider) => {
    try {
      setError(null)
      setTestResult(null)

      // Load saved API key for this provider
      let apiKey = ''
      let availableModels = []

      if (encryptionServiceRef.current) {
        try {
          const decryptResult = await encryptionServiceRef.current.decryptApiKey(provider)
          if (decryptResult.isSuccess && decryptResult.data) {
            apiKey = decryptResult.data

            // If we have a valid key, test connection and load models
            const testResult = await servicesRef.current.ai.testConnection(provider, apiKey)
            if (testResult.isSuccess) {
              availableModels = testResult.data.models || []
            }
          }
        } catch (_error) {
          // Error silently handled
        }
      }

      // Use functional setState to avoid config dependency
      setConfig(prev => ({
        ...prev,
        provider,
        apiKey,
        availableModels,
        model: availableModels.length > 0 ? availableModels[0] : '',
        hasValidKey: !!apiKey
      }))

      // If we have an API key but no models, try to fetch them
      if (apiKey && availableModels.length === 0) {
        const modelsResult = await servicesRef.current.ai.getModels(provider, apiKey)
        if (modelsResult.isSuccess) {
          setConfig(prev => ({
            ...prev,
            availableModels: modelsResult.data,
            model: modelsResult.data[0] || prev.model
          }))
        }
      }

    } catch (error) {
      const handledError = ErrorHandler.handle(error, 'useAIConfiguration.updateProvider')
      setError(handledError.error)
    }
  }, [])

  const updateApiKey = useCallback((apiKey) => {
    setConfig(prev => ({
      ...prev,
      apiKey,
      hasValidKey: false, // Reset until tested
      availableModels: [], // Clear models until retested
      model: ''
    }))
    setTestResult(null)
  }, [])

  const updateModel = useCallback((model) => {
    setConfig(prev => ({
      ...prev,
      model
    }))
  }, [])

  // NEW: Diversity configuration functions
  const updateDiversityProfile = useCallback((profile) => {
    setConfig(prev => ({
      ...prev,
      diversityProfile: profile
    }))

    // Update the diversity manager with custom ranges if needed
    setConfig(prev => {
      if (profile === 'custom') {
        diversityManager.setCustomRanges(prev.customRanges)
      }
      return prev
    })
  }, [diversityManager])

  const updateDiversityEnabled = useCallback((enabled) => {
    setConfig(prev => ({
      ...prev,
      diversityEnabled: enabled
    }))
  }, [])

  const updateCustomRanges = useCallback((newRanges) => {
    // Validate ranges before updating
    const validation = diversityManager.validateRanges(newRanges)
    if (!validation.isValid) {
      setError(new Error(`Invalid ranges: ${validation.errors.join(', ')}`))
      return { isSuccess: false, errors: validation.errors }
    }

    setConfig(prev => {
      const updatedRanges = {
        ...prev.customRanges,
        ...newRanges
      }

      // Update the diversity manager
      diversityManager.setCustomRanges(updatedRanges)

      return {
        ...prev,
        customRanges: updatedRanges
      }
    })

    return { isSuccess: true }
  }, [diversityManager])

  const getDiversityConfig = useCallback(() => {
    if (!configRef.current.diversityEnabled) {
      // Return default single values when diversity is disabled
      return {
        temperature: 0.8,
        topP: 0.85,
        topK: 35
      }
    }

    // Get varied parameters based on current profile
    return diversityManager.getVariedConfig(configRef.current.diversityProfile)
  }, [diversityManager])

  const testConnection = useCallback(async () => {
    const currentProvider = configRef.current.provider
    const currentApiKey = configRef.current.apiKey

    if (!currentApiKey || !currentProvider) {
      setTestResult({
        success: false,
        message: 'Please enter an API key and select a provider'
      })
      return { isSuccess: false, error: new Error('Missing API key or provider') }
    }

    try {
      setTesting(true)
      setError(null)
      setTestResult(null)

      const result = await servicesRef.current.ai.testConnection(currentProvider, currentApiKey)

      if (result.isSuccess) {
        const models = result.data.models || []

        setConfig(prev => ({
          ...prev,
          availableModels: models,
          model: models[0] || prev.model,
          hasValidKey: true
        }))

        setTestResult({
          success: true,
          message: `Successfully connected to ${result.data.provider || 'provider'}`,
          modelCount: models.length
        })
      } else {
        setTestResult({
          success: false,
          message: result.error.message
        })

        setConfig(prev => ({
          ...prev,
          hasValidKey: false,
          availableModels: [],
          model: ''
        }))
      }

      return result
    } catch (error) {
      const handledError = ErrorHandler.handle(error, 'useAIConfiguration.testConnection')
      
      setTestResult({
        success: false,
        message: handledError.error.message
      })
      
      setError(handledError.error)
      return { isSuccess: false, error: handledError.error }
    } finally {
      setTesting(false)
    }
  }, [])

  const saveConfiguration = useCallback(async () => {
    try {
      if (!configRef.current.hasValidKey) {
        return { isSuccess: false, error: new Error('Please test the connection first') }
      }

      // Encrypt and save API key
      if (encryptionServiceRef.current && configRef.current.apiKey) {
        await encryptionServiceRef.current.encryptApiKey(configRef.current.apiKey, configRef.current.provider)
      }

      // Save configuration (without API key)
      const settingsResult = await servicesRef.current.storage.loadSettings()
      const currentSettings = settingsResult.isSuccess ? settingsResult.data : {}

      const newSettings = {
        ...currentSettings,
        aiConfig: {
          provider: configRef.current.provider,
          model: configRef.current.model,
          availableModels: configRef.current.availableModels,
          lastUpdated: new Date().toISOString(),
          // NEW: Save diversity configuration
          diversityProfile: configRef.current.diversityProfile,
          diversityEnabled: configRef.current.diversityEnabled,
          customRanges: configRef.current.customRanges
        }
      }

      const saveResult = await servicesRef.current.storage.saveSettings(newSettings)
      
      if (!saveResult.isSuccess) {
        ErrorHandler.handle(saveResult.error, 'useAIConfiguration.saveConfiguration')
        setError(saveResult.error)
      }

      return saveResult
    } catch (error) {
      const handledError = ErrorHandler.handle(error, 'useAIConfiguration.saveConfiguration')
      setError(handledError.error)
      return { isSuccess: false, error: handledError.error }
    }
  }, [])

  const clearApiKey = useCallback(async () => {
    try {
      if (encryptionServiceRef.current) {
        await encryptionServiceRef.current.removeApiKey(configRef.current.provider)
      }

      setConfig(prev => ({
        ...prev,
        apiKey: '',
        hasValidKey: false,
        availableModels: [],
        model: ''
      }))

      setTestResult(null)
      setError(null)

      return { isSuccess: true }
    } catch (error) {
      const handledError = ErrorHandler.handle(error, 'useAIConfiguration.clearApiKey')
      setError(handledError.error)
      return { isSuccess: false, error: handledError.error }
    }
  }, [])

  const resetConfiguration = useCallback(() => {
    setConfig({
      provider: 'google',
      model: 'gemini-1.5-flash',
      apiKey: '',
      availableModels: [],
      hasValidKey: false,
      diversityProfile: 'balanced',
      diversityEnabled: true,
      customRanges: {
        tempRange: { min: 0.8, max: 1.1 },
        topPRange: { min: 0.8, max: 0.9 },
        topKRange: { min: 30, max: 40 },
        frequencyPenalty: { min: 0.0, max: 0.2 },
        presencePenalty: { min: 0.0, max: 0.1 }
      }
    })
    setTestResult(null)
    setError(null)
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const clearTestResult = useCallback(() => {
    setTestResult(null)
  }, [])

  // Validation
  const isValid = useCallback(() => {
    return configRef.current.provider &&
           configRef.current.model &&
           configRef.current.apiKey &&
           configRef.current.hasValidKey &&
           configRef.current.availableModels.length > 0
  }, [])

  const canTest = useCallback(() => {
    return configRef.current.provider &&
           configRef.current.apiKey &&
           configRef.current.apiKey.trim().length > 0
  }, [])

  const canSave = useCallback(() => {
    return isValid() && !testing
  }, [isValid, testing])

  // Get configuration for AI service with diversity parameters
  const getAIConfig = useCallback(() => {
    const diversityParams = getDiversityConfig()

    return {
      provider: configRef.current.provider,
      model: configRef.current.model,
      apiKey: configRef.current.apiKey,
      diversityProfile: configRef.current.diversityProfile, // Add diversity profile for prompt variations
      ...diversityParams // Includes temperature, topP, topK, seed, etc.
    }
  }, [getDiversityConfig])

  // Available providers
  const availableProviders = [
    { value: 'openai', label: 'OpenAI', description: 'GPT-4, GPT-3.5 models' },
    { value: 'anthropic', label: 'Anthropic', description: 'Claude 3.5 Sonnet, Haiku' },
    { value: 'groq', label: 'Groq', description: 'Llama 3.3, Mixtral models (Fast inference)' },
    { value: 'google', label: 'Google Gemini', description: 'Gemini 1.5 Pro, Flash (Free tier available)' }
  ]

  // Debug: Track callback changes
  useEffect(() => {
    console.log('[useAIConfiguration] Callbacks recreated - updateModel changed')
  }, [updateModel])

  useEffect(() => {
    console.log('[useAIConfiguration] Callbacks recreated - testConnection changed')
  }, [testConnection])

  useEffect(() => {
    console.log('[useAIConfiguration] Callbacks recreated - updateProvider changed')
  }, [updateProvider])

  return {
    // State
    config,
    availableModels: config.availableModels, // Explicitly expose for easy access
    testing,
    testResult,
    loading,
    error,

    // Actions
    updateProvider,
    updateApiKey,
    updateModel,
    testConnection,
    saveConfiguration,
    clearApiKey,
    resetConfiguration,
    clearError,
    clearTestResult,

    // NEW: Diversity actions
    updateDiversityProfile,
    updateDiversityEnabled,
    updateCustomRanges,
    getDiversityConfig,

    // Validation
    isValid: isValid(),
    canTest: canTest(),
    canSave: canSave(),

    // Utilities
    getAIConfig,
    availableProviders,
    hasModels: config.availableModels.length > 0,
    isConfigured: isValid(),

    // NEW: Diversity utilities
    diversityManager,
    getVarietyDescription: (profile) => diversityManager.getVarietyDescription(profile || config.diversityProfile),
    getProfileRanges: (profile) => diversityManager.getProfileRanges(profile || config.diversityProfile),

    // Status helpers
    connectionStatus: testResult?.success ? 'connected' :
                     testResult?.success === false ? 'failed' : 'unknown'
  }
}

export default useAIConfiguration