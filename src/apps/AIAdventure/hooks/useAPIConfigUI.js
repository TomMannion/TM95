import { useState, useEffect, useCallback, useRef } from 'react'

/**
 * Lightweight hook for managing API configuration drawer UI state
 * All business logic is handled by APIConfigService
 */
function useAPIConfigUI(apiConfigService, isDrawerOpen) {
  // Form state
  const [provider, setProvider] = useState('google')
  const [model, setModel] = useState('')
  const [localApiKey, setLocalApiKey] = useState('')
  const [availableModels, setAvailableModels] = useState([])

  // UI state
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  // Track if we've loaded initial config
  const hasLoadedRef = useRef(false)

  // Load initial config from service when drawer opens (first time only)
  useEffect(() => {
    if (!isDrawerOpen || hasLoadedRef.current) return

    const loadConfig = async () => {
      console.log('[useAPIConfigUI] Loading initial config...')
      const result = await apiConfigService.loadConfig()
      if (result.isSuccess) {
        console.log('[useAPIConfigUI] Loaded config:', result.data)
        setProvider(result.data.provider)
        setModel(result.data.model)
        setAvailableModels(result.data.availableModels || [])

        // Also load the API key for this provider
        const keyResult = await apiConfigService.loadApiKey(result.data.provider)
        if (keyResult.isSuccess && keyResult.data) {
          setLocalApiKey(keyResult.data)
        }

        hasLoadedRef.current = true
      }
    }
    loadConfig()
  }, [apiConfigService, isDrawerOpen])

  // Track changes
  useEffect(() => {
    const config = apiConfigService.getConfig()
    const hasProviderChange = provider !== config.provider
    const hasModelChange = model !== config.model
    const hasKeyChange = localApiKey !== ''

    setHasChanges(hasProviderChange || hasModelChange || hasKeyChange)
  }, [provider, model, localApiKey, apiConfigService])

  const handleProviderChange = useCallback(async (newProvider) => {
    setProvider(newProvider)
    setModel('')
    setAvailableModels([])
    setTestResult(null)

    // Load API key for the new provider
    const keyResult = await apiConfigService.loadApiKey(newProvider)
    if (keyResult.isSuccess && keyResult.data) {
      setLocalApiKey(keyResult.data)
    } else {
      setLocalApiKey('')
    }
  }, [apiConfigService])

  const handleModelChange = useCallback((newModel) => {
    setModel(newModel)
  }, [])

  const handleApiKeyChange = useCallback((newKey) => {
    setLocalApiKey(newKey)
    setTestResult(null)
  }, [])

  const handleTest = useCallback(async () => {
    if (!localApiKey || !provider) {
      setTestResult({
        success: false,
        message: 'Please enter an API key and select a provider'
      })
      return
    }

    setTesting(true)
    setTestResult(null)

    const result = await apiConfigService.testConnection(provider, localApiKey)

    if (result.isSuccess) {
      const models = result.data.models || []
      setAvailableModels(models)
      setModel(models[0] || model)
      setTestResult({
        success: true,
        message: `Successfully connected to ${provider}`,
        modelCount: models.length
      })
    } else {
      setTestResult({
        success: false,
        message: result.error.message
      })
      setAvailableModels([])
    }

    setTesting(false)
  }, [provider, localApiKey, model, apiConfigService])

  const handleSave = useCallback(async () => {
    if (!testResult?.success) {
      return { isSuccess: false, error: new Error('Please test the connection first') }
    }

    setSaving(true)

    const result = await apiConfigService.saveConfig(
      provider,
      model,
      availableModels
    )

    setSaving(false)

    if (result.isSuccess) {
      setHasChanges(false)
    }

    return result
  }, [provider, model, availableModels, testResult, apiConfigService])

  return {
    // Form state
    provider,
    model,
    localApiKey,
    availableModels,

    // UI state
    testing,
    testResult,
    saving,
    hasChanges,

    // Handlers
    handleProviderChange,
    handleModelChange,
    handleApiKeyChange,
    handleTest,
    handleSave,

    // Helper
    canTest: !!provider && !!localApiKey && localApiKey.trim().length > 0,
    canSave: hasChanges && testResult?.success && !saving
  }
}

export default useAPIConfigUI
