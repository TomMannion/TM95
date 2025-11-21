import Result from '../utils/Result.js'
import ErrorHandler from '../utils/ErrorHandler.js'

/**
 * Service for managing AI API configuration
 * Handles loading, saving, and validation of API settings
 */
class APIConfigService {
  constructor(storageService, encryptionService, aiService) {
    this.storage = storageService
    this.encryption = encryptionService
    this.ai = aiService
    this.config = null
  }

  /**
   * Get default configuration
   */
  getDefaultConfig() {
    return {
      provider: 'google',
      model: 'gemini-1.5-flash',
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
    }
  }

  /**
   * Load configuration from storage
   */
  async loadConfig() {
    try {
      const settingsResult = await this.storage.loadSettings()

      if (settingsResult.isSuccess && settingsResult.data?.aiConfig) {
        this.config = { ...this.getDefaultConfig(), ...settingsResult.data.aiConfig }

        // Try to load encrypted API key for this provider
        if (this.encryption && this.config.provider) {
          try {
            const keyResult = await this.encryption.decryptApiKey(this.config.provider)
            this.config.hasValidKey = keyResult.isSuccess && !!keyResult.data
          } catch (_error) {
            this.config.hasValidKey = false
          }
        }

        return Result.success(this.config)
      }

      // No saved config, return defaults
      this.config = this.getDefaultConfig()
      return Result.success(this.config)
    } catch (error) {
      ErrorHandler.handle(error, 'APIConfigService.loadConfig')
      this.config = this.getDefaultConfig()
      return Result.failure(error)
    }
  }

  /**
   * Get current configuration (cached)
   */
  getConfig() {
    return this.config || this.getDefaultConfig()
  }

  /**
   * Test API connection and get available models
   */
  async testConnection(provider, apiKey) {
    try {
      if (!provider || !apiKey) {
        return Result.failure(new Error('Provider and API key are required'))
      }

      const result = await this.ai.testConnection(provider, apiKey)

      if (result.isSuccess) {
        // Encrypt and save the API key
        if (this.encryption) {
          await this.encryption.encryptApiKey(apiKey, provider)
        }

        return Result.success({
          models: result.data.models || [],
          provider: provider
        })
      }

      return result
    } catch (error) {
      ErrorHandler.handle(error, 'APIConfigService.testConnection')
      return Result.failure(error)
    }
  }

  /**
   * Save configuration to storage
   */
  async saveConfig(provider, model, availableModels, diversitySettings = {}) {
    try {
      // Load current settings
      const settingsResult = await this.storage.loadSettings()
      const currentSettings = settingsResult.isSuccess ? settingsResult.data : {}

      // Update AI config
      const aiConfig = {
        provider,
        model,
        availableModels,
        lastUpdated: new Date().toISOString(),
        diversityProfile: diversitySettings.diversityProfile || this.config?.diversityProfile || 'balanced',
        diversityEnabled: diversitySettings.diversityEnabled !== undefined
          ? diversitySettings.diversityEnabled
          : this.config?.diversityEnabled !== undefined ? this.config.diversityEnabled : true,
        customRanges: diversitySettings.customRanges || this.config?.customRanges || this.getDefaultConfig().customRanges
      }

      const newSettings = {
        ...currentSettings,
        aiConfig
      }

      const saveResult = await this.storage.saveSettings(newSettings)

      if (saveResult.isSuccess) {
        this.config = { ...aiConfig, hasValidKey: true }
        return Result.success(this.config)
      }

      return saveResult
    } catch (error) {
      ErrorHandler.handle(error, 'APIConfigService.saveConfig')
      return Result.failure(error)
    }
  }

  /**
   * Load decrypted API key for a provider
   */
  async loadApiKey(provider) {
    try {
      if (!this.encryption || !provider) {
        return Result.success('')
      }

      const result = await this.encryption.decryptApiKey(provider)
      return result.isSuccess ? Result.success(result.data || '') : Result.success('')
    } catch (_error) {
      return Result.success('')
    }
  }

  /**
   * Check if API is configured and ready to use
   */
  isConfigured() {
    const config = this.getConfig()
    return !!(config.provider && config.model && config.hasValidKey)
  }

  /**
   * Clear API key for a provider
   */
  async clearApiKey(provider) {
    try {
      if (this.encryption && provider) {
        await this.encryption.removeApiKey(provider)
      }

      if (this.config && this.config.provider === provider) {
        this.config.hasValidKey = false
      }

      return Result.success()
    } catch (error) {
      ErrorHandler.handle(error, 'APIConfigService.clearApiKey')
      return Result.failure(error)
    }
  }
}

export default APIConfigService
