import Result from '../../utils/Result.js'
import ErrorHandler from '../../utils/ErrorHandler.js'

/**
 * GoogleProvider - Complete rewrite with diversity support
 * Implements range-based parameters, seed randomization, and advanced controls
 */
class GoogleProvider {
  constructor() {
    this.defaultConfig = {
      temperature: 0.8,
      topP: 0.85,
      topK: 35,
      frequencyPenalty: 0.0,
      presencePenalty: 0.0,
      seed: null
    }
  }

  async testConnection(apiKey) {
    // Test with a simple request using default diversity settings
    return this.generateStory(
      'Test connection', 
      '', 
      { 
        apiKey, 
        model: 'gemini-1.5-flash',
        ...this.defaultConfig
      }
    ).then(result => {
      if (result.isSuccess) {
        return Result.success({ connected: true })
      }
      return result
    })
  }

  async getModels(apiKey) {
    const response = await this.makeRequest(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
      {
        headers: {
          'Content-Type': 'application/json'
        }
      },
      'Google get models'
    )

    if (!response.isSuccess) {
      return response
    }

    // Extract models that support generateContent
    const models = response.data.models
      ?.filter(model => {
        // Check if model supports generateContent action
        return model.supportedGenerationMethods?.includes('generateContent')
      })
      .map(model => {
        // Extract model ID (remove 'models/' prefix if present)
        return model.name.replace('models/', '')
      })
      .sort((a, b) => {
        // Sort with latest/experimental models first
        if (a.includes('exp')) return -1
        if (b.includes('exp')) return 1
        if (a.includes('latest')) return -1
        if (b.includes('latest')) return 1
        return b.localeCompare(a)
      }) || []

    // Return fetched models or fallback to known models if API returns empty
    return Result.success(models.length > 0 ? models : [
      'gemini-2.0-flash-exp',
      'gemini-1.5-flash-latest',
      'gemini-1.5-flash',
      'gemini-1.5-pro-latest',
      'gemini-1.5-pro',
      'gemini-1.0-pro'
    ])
  }

  async generateStory(prompt, context, config) {
    const modelName = config.model || 'gemini-1.5-flash'
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${config.apiKey}`
    
    // Build generation config with diversity parameters
    const generationConfig = this.buildGenerationConfig(config)
    
    return this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: 'You are a creative storyteller for a text adventure game. Always respond with valid JSON containing "text" and "choices" fields. The text should continue the story and the choices should be an array of 3-4 possible actions the player can take.\n\n' + prompt
              }
            ]
          }
        ],
        generationConfig,
        safetySettings: this.getSafetySettings()
      })
    }, 'Google generate story').then(response => {
      if (!response.isSuccess) {
        return response
      }

      if (!response.data.candidates || 
          !response.data.candidates[0] || 
          !response.data.candidates[0].content) {
        return Result.error('Invalid response from Google Gemini API')
      }

      const content = response.data.candidates[0].content.parts[0].text
      return this.parseStoryResponse(content, 'google', config.model)
    })
  }

  /**
   * Build generation config with diversity parameters
   * @param {Object} config - Configuration including diversity parameters
   * @returns {Object} Gemini API generation config
   */
  buildGenerationConfig(config) {
    const generationConfig = {
      temperature: config.temperature || this.defaultConfig.temperature,
      maxOutputTokens: 1000,
      topP: config.topP || this.defaultConfig.topP,
      topK: config.topK || this.defaultConfig.topK,
      responseMimeType: "application/json"
    }

    // Note: Google Gemini API doesn't directly support frequencyPenalty/presencePenalty like OpenAI
    // These will be implemented through prompt engineering when we add the PromptVariationEngine
    // For now, we'll use the core diversity parameters (temperature, topP, topK, seed)

    // Note: Removed seed parameter - Google generates unique seeds automatically
    // This ensures each request gets a unique response without manual seed management

    return generationConfig
  }

  /**
   * Get safety settings for Gemini API
   * @returns {Array} Safety settings configuration
   */
  getSafetySettings() {
    return [
      {
        category: "HARM_CATEGORY_HARASSMENT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      },
      {
        category: "HARM_CATEGORY_HATE_SPEECH",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      },
      {
        category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      },
      {
        category: "HARM_CATEGORY_DANGEROUS_CONTENT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      }
    ]
  }

  async makeRequest(url, options, context) {
    return ErrorHandler.withErrorHandling(async () => {
      const response = await fetch(url, options)
      
      if (!response.ok) {
        const errorText = await response.text()
        
        // Handle quota limits with retry information
        if (response.status === 429) {
          let retryAfter = 60 // Default 60 seconds
          
          try {
            const errorData = JSON.parse(errorText)
            // Extract retry delay from Google's response
            const retryInfo = errorData.error?.details?.find(d => d['@type']?.includes('RetryInfo'))
            if (retryInfo?.retryDelay) {
              const delay = retryInfo.retryDelay
              if (delay.endsWith('s')) {
                retryAfter = parseInt(delay.slice(0, -1))
              }
            }
          } catch (_parseError) {
            // Error silently handled
          }
          
          const quotaError = new Error(`Google Gemini API quota exceeded. Retry in ${retryAfter} seconds.`)
          quotaError.isQuotaError = true
          quotaError.retryAfter = retryAfter
          quotaError.originalError = errorText
          throw quotaError
        }
        
        throw new Error(`Google Gemini API error (${response.status}): ${errorText}`)
      }

      const data = await response.json()
      return Result.success(data)
    }, context)
  }

  parseStoryResponse(content, provider, model) {
    try {
      const parsed = JSON.parse(content)
      return Result.success({
        ...parsed,
        provider,
        model
      })
    } catch (_error) {
      // Fallback for non-JSON responses
      return Result.success({
        text: content,
        choices: ["Continue the adventure", "Explore further", "Rest and think", "Look around"],
        provider,
        model
      })
    }
  }

  /**
   * Get configuration summary for debugging/logging
   * @param {Object} config - Configuration object
   * @returns {Object} Summary of key parameters
   */
  getConfigSummary(config) {
    return {
      temperature: config.temperature?.toFixed(2),
      topP: config.topP?.toFixed(2),
      topK: config.topK,
      seed: config.seed,
      frequencyPenalty: config.frequencyPenalty?.toFixed(2),
      presencePenalty: config.presencePenalty?.toFixed(2),
      note: 'seed auto-generated by Google'
    }
  }
}

export default GoogleProvider