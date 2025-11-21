import Result from '../utils/Result.js'
import ErrorHandler from '../utils/ErrorHandler.js'
import OpenAIProvider from './providers/OpenAIProvider.js'
import AnthropicProvider from './providers/AnthropicProvider.js'
import GoogleProvider from './providers/GoogleProvider.js'
import GroqProvider from './providers/GroqProvider.js'
import PromptVariationEngine from './PromptVariationEngine.js'
import DiversityAwareCache from './DiversityAwareCache.js'
import GameCreationUniqueness from './GameCreationUniqueness.js'

/**
 * AI Service with comprehensive error handling, validation, and caching
 */
class AIService {
  constructor(storageService, rateLimiter = null, cache = null) {
    this.storage = storageService
    this.rateLimiter = rateLimiter || new SimpleRateLimiter()
    this.cache = cache instanceof DiversityAwareCache ? cache : new DiversityAwareCache()
    this.providers = new Map()
    this.promptVariationEngine = new PromptVariationEngine()
    this.gameCreationUniqueness = new GameCreationUniqueness()
    this.initializeProviders()
  }

  initializeProviders() {
    this.providers.set('openai', new OpenAIProvider())
    this.providers.set('anthropic', new AnthropicProvider())
    this.providers.set('groq', new GroqProvider())
    this.providers.set('google', new GoogleProvider())
  }

  async testConnection(provider, apiKey) {
    return ErrorHandler.withErrorHandling(async () => {
      if (!provider || !apiKey) {
        return Result.error('Provider and API key are required')
      }

      const providerInstance = this.providers.get(provider)
      if (!providerInstance) {
        return Result.error(`Unknown provider: ${provider}`)
      }

      // Test with a simple request
      const testResult = await providerInstance.testConnection(apiKey)
      
      if (!testResult.isSuccess) {
        return testResult
      }

      // Load available models
      const modelsResult = await providerInstance.getModels(apiKey)
      
      return Result.success({
        provider,
        connected: true,
        models: modelsResult.isSuccess ? modelsResult.data : [],
        message: `Successfully connected to ${provider}`
      })
    }, `AIService.testConnection(${provider})`)
  }

  async getModels(provider, apiKey) {
    return ErrorHandler.withErrorHandling(async () => {
      const providerInstance = this.providers.get(provider)
      if (!providerInstance) {
        return Result.error(`Unknown provider: ${provider}`)
      }

      return await providerInstance.getModels(apiKey)
    }, `AIService.getModels(${provider})`)
  }

  async generateStory(prompt, context, config) {
    return ErrorHandler.withErrorHandling(async () => {
      // Validate inputs
      const validation = this.validateGenerationRequest(prompt, context, config)
      if (!validation.isSuccess) {
        return validation
      }

      // Check rate limits
      const rateLimitResult = await this.rateLimiter.checkLimit(config.provider)
      if (!rateLimitResult.isSuccess) {
        return rateLimitResult
      }

      // Check diversity-aware cache
      const cachedResult = await this.cache.get(prompt, context, config)
      if (cachedResult) {
        return Result.success(cachedResult)
      }

      // Get provider
      const provider = this.providers.get(config.provider)
      if (!provider) {
        return Result.error(`Unknown AI provider: ${config.provider}`)
      }

      // Generate story
      const response = await provider.generateStory(prompt, context, config)
      
      if (!response.isSuccess) {
        return response
      }

      // Validate response
      const validationResult = this.validateStoryResponse(response.data)
      if (!validationResult.isSuccess) {
        return validationResult
      }

      // Cache successful response with diversity awareness
      await this.cache.set(prompt, context, config, validationResult.data)

      // Update rate limiter
      await this.rateLimiter.recordRequest(config.provider)

      return validationResult
    }, `AIService.generateStory(${config?.provider})`)
  }

  validateGenerationRequest(prompt, context, config) {
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return Result.error('Prompt is required and must be a non-empty string')
    }

    if (!config || typeof config !== 'object') {
      return Result.error('Configuration object is required')
    }

    if (!config.provider || typeof config.provider !== 'string') {
      return Result.error('Provider is required in configuration')
    }

    if (!config.model || typeof config.model !== 'string') {
      return Result.error('Model is required in configuration')
    }

    if (!config.apiKey || typeof config.apiKey !== 'string') {
      return Result.error('API key is required in configuration')
    }

    if (config.temperature !== undefined && 
        (typeof config.temperature !== 'number' || config.temperature < 0 || config.temperature > 2)) {
      return Result.error('Temperature must be a number between 0 and 2')
    }

    // Validate diversity parameters
    if (config.topP !== undefined && 
        (typeof config.topP !== 'number' || config.topP < 0 || config.topP > 1)) {
      return Result.error('TopP must be a number between 0 and 1')
    }

    if (config.topK !== undefined && 
        (typeof config.topK !== 'number' || config.topK < 1 || config.topK > 100)) {
      return Result.error('TopK must be a number between 1 and 100')
    }

    if (config.frequencyPenalty !== undefined && 
        (typeof config.frequencyPenalty !== 'number' || config.frequencyPenalty < -2 || config.frequencyPenalty > 2)) {
      return Result.error('FrequencyPenalty must be a number between -2 and 2')
    }

    if (config.presencePenalty !== undefined && 
        (typeof config.presencePenalty !== 'number' || config.presencePenalty < -2 || config.presencePenalty > 2)) {
      return Result.error('PresencePenalty must be a number between -2 and 2')
    }

    // Note: Seed validation removed - Google auto-generates seeds

    return Result.success()
  }

  validateStoryResponse(response) {
    if (!response || typeof response !== 'object') {
      return Result.error('Invalid response format: not an object')
    }

    if (!response.text || typeof response.text !== 'string') {
      return Result.error('Invalid response: missing or invalid text field')
    }

    if (!Array.isArray(response.choices)) {
      return Result.error('Invalid response: choices must be an array')
    }

    // Clean and validate choices
    const validChoices = response.choices
      .filter(choice => choice && typeof choice === 'string')
      .map(choice => choice.trim())
      .filter(choice => choice.length > 0 && choice.length <= 200) // Reasonable length limit

    if (validChoices.length === 0) {
      return Result.error('Invalid response: no valid choices provided')
    }

    if (validChoices.length > 10) {
      // Too many choices, take the first 4
      validChoices.splice(4)
    }

    const cleanedResponse = {
      text: response.text.trim(),
      choices: validChoices,
      metadata: {
        originalChoiceCount: response.choices.length,
        validChoiceCount: validChoices.length,
        provider: response.provider,
        model: response.model,
        generatedAt: new Date().toISOString()
      }
    }

    return Result.success(cleanedResponse)
  }

  generateCacheKey(prompt, context, config) {
    // Include more context to make unique keys for different choices
    // Extract the player choice from the prompt for more specific caching
    const choiceMatch = prompt.match(/The player chose: "([^"]+)"/);
    const playerChoice = choiceMatch ? choiceMatch[1] : 'none';
    
    // Include current story length to differentiate turns
    const storyLength = context.segments ? context.segments.length : 0;
    
    // Include diversity parameters for cache differentiation
    // Round values to avoid micro-differences affecting cache
    const diversityParams = [
      `temp:${(config.temperature || 0.7).toFixed(2)}`,
      `topP:${(config.topP || 0.95).toFixed(2)}`,
      `topK:${config.topK || 40}`,
      `time:${Date.now()}`  // Use timestamp instead of seed for uniqueness
    ].join(',');
    
    const key = `${config.provider}:${config.model}:${diversityParams}:turn${storyLength}:${playerChoice}:${prompt.substring(prompt.indexOf('Continue the story'), prompt.indexOf('Continue the story') + 50)}`
    
    // Use browser-compatible base64 encoding instead of Node.js Buffer
    try {
      return btoa(key).substring(0, 50)
    } catch (_e) {
      // If btoa fails (e.g., with unicode), use a simple hash
      let hash = 0
      for (let i = 0; i < key.length; i++) {
        const char = key.charCodeAt(i)
        hash = ((hash << 5) - hash) + char
        hash = hash & hash // Convert to 32-bit integer
      }
      return `cache_${config.provider}_${storyLength}_${Math.abs(hash)}`
    }
  }

  async generateRawResponse(prompt, context, config) {
    return ErrorHandler.withErrorHandling(async () => {
      // Validate configuration
      if (!config.provider || !config.model) {
        return Result.error('AI configuration is incomplete (missing provider or model)')
      }

      if (!config.apiKey || typeof config.apiKey !== 'string') {
        return Result.error('API key is required in configuration')
      }

      // Check rate limits
      const rateLimitResult = await this.rateLimiter.checkLimit(config.provider)
      if (!rateLimitResult.isSuccess) {
        return rateLimitResult
      }

      // Get provider
      const provider = this.providers.get(config.provider)
      if (!provider) {
        return Result.error(`Unknown AI provider: ${config.provider}`)
      }

      // Generate response
      const response = await provider.generateStory(prompt, context, config)
      
      if (!response.isSuccess) {
        return response
      }

      // The provider already parses the response and returns it in a structured format
      // For raw responses, we need to extract just the text from the parsed response
      if (response.data && response.data.text) {
        return Result.success(response.data.text)
      } else if (response.data) {
        // Sometimes the provider returns the parsed JSON directly (like with our setup generation)
        // In this case, we need to stringify it back to JSON for our parsing
        return Result.success(JSON.stringify(response.data))
      } else {
        return Result.error('Invalid response structure from AI provider')
      }
    }, 'AIService.generateRawResponse')
  }

  async generateRawResponseNoCaching(prompt, context, config) {
    return ErrorHandler.withErrorHandling(async () => {
      // Validate configuration
      if (!config.provider || !config.model) {
        return Result.error('AI configuration is incomplete (missing provider or model)')
      }

      if (!config.apiKey || typeof config.apiKey !== 'string') {
        return Result.error('API key is required in configuration')
      }

      // Check rate limits
      const rateLimitResult = await this.rateLimiter.checkLimit(config.provider)
      if (!rateLimitResult.isSuccess) {
        return rateLimitResult
      }

      // Get provider
      const provider = this.providers.get(config.provider)
      if (!provider) {
        return Result.error(`Unknown AI provider: ${config.provider}`)
      }

      // Generate response WITHOUT caching
      const response = await provider.generateStory(prompt, context, config)
      
      if (!response.isSuccess) {
        return response
      }

      // Update rate limiter
      await this.rateLimiter.recordRequest(config.provider)

      // The provider already parses the response and returns it in a structured format
      if (response.data && response.data.text) {
        return Result.success(response.data.text)
      } else if (response.data) {
        // Sometimes the provider returns the parsed JSON directly (like with our setup generation)
        return Result.success(JSON.stringify(response.data))
      } else {
        return Result.error('Invalid response structure from AI provider')
      }
    }, 'AIService.generateRawResponseNoCaching')
  }

  /**
   * Ensure unique parameters for game creation to break Google's caching
   * @param {Object} config - Base configuration
   * @param {string} context - Request context for uniqueness tracking
   * @returns {Object} Configuration with guaranteed uniqueness
   */
  ensureUniqueParametersForGameCreation(config, context = 'gameCreation') {
    // Use advanced uniqueness tracking for guaranteed diversity
    return this.gameCreationUniqueness.ensureUniqueParameters(config, context)
  }

  // Stage 1: Generate subgenres only - ALWAYS bypass cache for game creation
  async generateSubgenres(basicInput, existingOptions = null) {
    return ErrorHandler.withErrorHandling(async () => {
      const { genre, premise, config } = basicInput
      
      // Force unique parameters for game creation to break Google's caching
      const uniqueConfig = this.ensureUniqueParametersForGameCreation(config, 'subgenre')
      
      const prompt = `You are a creative game designer specializing in text adventure games. Generate 4 diverse subgenre NAMES ONLY for a ${genre} adventure.

User Input:
- Genre: ${genre}
- Basic Premise: ${premise || 'No specific premise provided'}
${existingOptions && existingOptions.length > 0 ? `- Avoid these existing options: ${existingOptions.join(', ')}` : ''}

Respond with ONLY valid JSON in exactly this format (no additional text):
{
  "subgenreOptions": [
    "Subgenre Name 1",
    "Subgenre Name 2", 
    "Subgenre Name 3",
    "Subgenre Name 4"
  ]
}

IMPORTANT REQUIREMENTS:
- Each entry should be ONLY the subgenre name (2-4 words maximum)
- NO descriptions, explanations, or additional details
- Examples: "Dark Fantasy", "Space Opera", "Noir Mystery", "Gothic Horror"
- Make each subgenre distinct and specific to ${genre}
- Ensure variety across the spectrum of ${genre}
${existingOptions && existingOptions.length > 0 ? '- Generate completely different subgenre names from the existing ones listed above' : ''}

Keep all entries concise - just the subgenre name itself.`

      // Apply prompt variations to break deterministic patterns
      const variedPrompt = this.applyPromptVariations(prompt, uniqueConfig)

      // Use unique config and bypass cache for game creation
      return this.processStageResponse(variedPrompt, ['subgenreOptions'], uniqueConfig, true, 'subgenre')
    }, 'AIService.generateSubgenres')
  }

  // Stage 2: Generate writing styles based on selected subgenre - ALWAYS bypass cache
  async generateWritingStyles(basicInput, selectedSubgenre, existingOptions = null) {
    return ErrorHandler.withErrorHandling(async () => {
      const { genre, premise, config } = basicInput
      
      // Force unique parameters for game creation to break Google's caching
      const uniqueConfig = this.ensureUniqueParametersForGameCreation(config, 'writingStyle')
      
      const prompt = `You are a creative game designer. Generate 4 writing styles that would work perfectly for a ${selectedSubgenre} adventure in the ${genre} genre.

Context:
- Genre: ${genre}
- Subgenre: ${selectedSubgenre}
- Basic Premise: ${premise || 'No specific premise provided'}
${existingOptions && existingOptions.length > 0 ? `- Avoid these existing options: ${existingOptions.join(', ')}` : ''}

Respond with ONLY valid JSON in exactly this format (no additional text):
{
  "writingStyleOptions": [
    "Writing Style 1",
    "Writing Style 2",
    "Writing Style 3", 
    "Writing Style 4"
  ]
}

Focus on styles that enhance the ${selectedSubgenre} atmosphere:
- Each style should complement the ${selectedSubgenre} mood
- Consider narrative perspectives, tones, and literary approaches
- Think about what would make this ${selectedSubgenre} story most engaging
- Variety is important but all should fit the subgenre
${existingOptions && existingOptions.length > 0 ? '- Generate completely different writing styles from the existing ones listed above' : ''}

Examples: "noir detective prose", "lovecraftian cosmic horror", "grimdark narrative", "whimsical fairy tale", "cyberpunk street poetry"`

      // Apply prompt variations to break deterministic patterns
      const variedPrompt = this.applyPromptVariations(prompt, uniqueConfig)

      return this.processStageResponse(variedPrompt, ['writingStyleOptions'], uniqueConfig, true, 'writingStyle')
    }, 'AIService.generateWritingStyles')
  }

  // Stage 3: Generate settings based on subgenre and writing style - ALWAYS bypass cache
  async generateSettings(basicInput, selectedSubgenre, selectedWritingStyle, existingOptions = null) {
    return ErrorHandler.withErrorHandling(async () => {
      const { genre, premise, config } = basicInput
      
      // Force unique parameters for game creation to break Google's caching
      const uniqueConfig = this.ensureUniqueParametersForGameCreation(config, 'setting')
      
      const prompt = `You are a creative game designer. Generate 4 evocative settings for a ${selectedSubgenre} adventure written in ${selectedWritingStyle} style.

Context:
- Genre: ${genre}
- Subgenre: ${selectedSubgenre}
- Writing Style: ${selectedWritingStyle}
- Basic Premise: ${premise || 'No specific premise provided'}
${existingOptions && existingOptions.length > 0 ? `- Avoid these existing options: ${existingOptions.join(', ')}` : ''}

Respond with ONLY valid JSON in exactly this format (no additional text):
{
  "settingOptions": [
    "Brief evocative setting 1 (5-8 words)",
    "Brief evocative setting 2 (5-8 words)",
    "Brief evocative setting 3 (5-8 words)",
    "Brief evocative setting 4 (5-8 words)"
  ]
}

Create settings that perfectly match ${selectedSubgenre} + ${selectedWritingStyle}:
- Each setting should evoke the ${selectedSubgenre} atmosphere
- Settings should work well with ${selectedWritingStyle} narrative style
- Keep descriptions brief but atmospheric
- Consider what locations would best serve this combination
${existingOptions && existingOptions.length > 0 ? '- Generate completely different settings from the existing ones listed above' : ''}

Examples: "fog-shrouded Victorian asylum", "neon-lit corporate arcology", "crumbling elven observatory", "rain-soaked detective office"`

      // Apply prompt variations to break deterministic patterns
      const variedPrompt = this.applyPromptVariations(prompt, uniqueConfig)

      return this.processStageResponse(variedPrompt, ['settingOptions'], uniqueConfig, true, 'setting')
    }, 'AIService.generateSettings')
  }

  // Stage 4: Generate character names based on all previous selections - ALWAYS bypass cache
  async generateCharacterNames(basicInput, selectedSubgenre, selectedWritingStyle, selectedSetting, existingOptions = null) {
    return ErrorHandler.withErrorHandling(async () => {
      const { genre, premise, config } = basicInput
      
      // Force unique parameters for game creation to break Google's caching
      const uniqueConfig = this.ensureUniqueParametersForGameCreation(config, 'characterName')
      
      const prompt = `You are a creative game designer. Generate 4 character names that would fit perfectly in this specific adventure setup.

Full Context:
- Genre: ${genre}
- Subgenre: ${selectedSubgenre}
- Writing Style: ${selectedWritingStyle}
- Setting: ${selectedSetting}
- Basic Premise: ${premise || 'No specific premise provided'}
${existingOptions && existingOptions.length > 0 ? `- Avoid these existing names: ${existingOptions.join(', ')}` : ''}

Respond with ONLY valid JSON in exactly this format (no additional text):
{
  "characterNameOptions": [
    "Character Name 1",
    "Character Name 2",
    "Character Name 3",
    "Character Name 4"
  ]
}

Create names that fit this specific combination:
- Names should match the ${selectedSubgenre} world and ${selectedSetting}
- Consider what characters would fit the ${selectedWritingStyle} narrative
- Each name should evoke the right tone for this adventure
- Mix of different character archetypes that could work in this setting
${existingOptions && existingOptions.length > 0 ? '- Generate completely different character names from the existing ones listed above' : ''}

The names should feel authentic to this specific ${selectedSubgenre} world set in ${selectedSetting}.`

      // Apply prompt variations to break deterministic patterns
      const variedPrompt = this.applyPromptVariations(prompt, uniqueConfig)

      return this.processStageResponse(variedPrompt, ['characterNameOptions'], uniqueConfig, true, 'characterName')
    }, 'AIService.generateCharacterNames')
  }

  /**
   * Apply prompt variations for game creation to break deterministic patterns
   * @param {string} basePrompt - Original prompt
   * @param {Object} config - AI configuration
   * @returns {string} Varied prompt
   */
  applyPromptVariations(basePrompt, config) {
    // Get diversity profile from config or default to balanced
    const diversityProfile = config.diversityProfile || 'balanced'
    
    // Apply variations for game creation (always force unique for cache-busting)
    return this.promptVariationEngine.applyGameCreationVariations(
      basePrompt, 
      diversityProfile, 
      true // forceUnique = true for cache-busting
    )
  }

  // Helper method to process staged responses
  async processStageResponse(prompt, requiredFields, config, bypassCache = false, context = 'gameCreation') {
    // Create context object for diversity-aware cache
    const requestContext = { 
      segments: [], 
      type: context,
      requiresDiversity: bypassCache
    }
    
    // Use special cache-bypassing raw response for game creation
    const result = bypassCache 
      ? await this.generateRawResponseNoCaching(prompt, requestContext, config)
      : await this.generateRawResponse(prompt, requestContext, config)
    
    if (!result.isSuccess) {
      return result
    }

    try {
      let responseData
      if (typeof result.data === 'string') {
        responseData = JSON.parse(result.data)
      } else if (typeof result.data === 'object') {
        responseData = result.data
      } else {
        throw new Error('Unexpected data type: ' + typeof result.data)
      }
      
      // Validate required fields
      for (const field of requiredFields) {
        if (!responseData[field] || !Array.isArray(responseData[field]) || responseData[field].length === 0) {
          throw new Error(`Missing or invalid field: ${field}`)
        }
      }

      // Clean response (remove provider metadata)
      const cleanData = {}
      for (const field of requiredFields) {
        cleanData[field] = responseData[field]
      }

      return Result.success(cleanData)
    } catch (parseError) {
      return Result.error(`Failed to parse response: ${parseError.message}`)
    }
  }

  async generateInitialStory(gameSetup, config) {
    return ErrorHandler.withErrorHandling(async () => {
      const premise = gameSetup.getEnhancedPremise()
      
      // Force unique parameters for initial story generation to break Google's caching
      const uniqueConfig = this.ensureUniqueParametersForGameCreation(config, 'initialStory')
      
      const prompt = `You are a creative storyteller beginning a ${gameSetup.genre} text adventure game.

Game Setup:
- Genre: ${gameSetup.genre}
- Subgenre: ${gameSetup.selectedSubgenre}
- Writing Style: ${gameSetup.selectedWritingStyle}
- Character: ${gameSetup.characterName}
- Setting/Premise: ${premise}

Create the opening scene for this adventure. Respond with exactly this JSON format:
{
  "text": "The opening story text (2-3 paragraphs, vivid and immersive, matching the writing style)",
  "choices": ["Choice 1", "Choice 2", "Choice 3", "Choice 4"]
}

Rules:
- Set the scene vividly in the ${gameSetup.selectedWritingStyle} style
- Introduce the character ${gameSetup.characterName} naturally in the situation
- Base the opening on: ${premise}
- Keep opening text between 150-400 words
- Create meaningful choices that establish different story paths
- End with a situation that requires the player to make a decision
- Match the ${gameSetup.selectedSubgenre} subgenre expectations`

      // Apply prompt variations to break deterministic patterns
      const variedPrompt = this.applyPromptVariations(prompt, uniqueConfig)

      const result = await this.generateStory(variedPrompt, { segments: [] }, uniqueConfig)
      
      if (!result.isSuccess) {
        return result
      }

      return result
    }, 'AIService.generateInitialStory')
  }

  buildStoryPrompt(playerChoice, context, game) {
    const character = game.character
    const story = game.story
    
    let prompt = `You are a creative storyteller for a ${story.genre.toLowerCase()} text adventure game.\n\n`
    
    // Add character context
    prompt += character.getAIContext() + '\n\n'
    
    // Add story context
    prompt += context + '\n\n'
    
    // Add the player's choice
    prompt += `The player chose: "${playerChoice}"\n\n`
    
    // Instructions for response format
    prompt += `Continue the story based on this choice. Respond with exactly this JSON format:
{
  "text": "The story continuation (2-3 paragraphs, vivid and engaging)",
  "choices": ["Choice 1", "Choice 2", "Choice 3", "Choice 4"]
}

Rules:
- Keep story text between 100-300 words
- Make each choice distinct and meaningful
- Match the ${story.genre.toLowerCase()} genre and tone
- Consider the character's current stats and inventory
- Create engaging scenarios that drive the story forward
- Ensure choices lead to different story branches`

    return prompt
  }

  /**
   * Get diversity system statistics for debugging and monitoring
   * @returns {Object} Comprehensive diversity statistics
   */
  getDiversityStats() {
    return {
      cache: this.cache.getStats(),
      uniqueness: this.gameCreationUniqueness.getStats(),
      timestamp: Date.now()
    }
  }

  /**
   * Clear diversity tracking data (useful for testing)
   */
  clearDiversityData() {
    this.cache.clear()
    this.gameCreationUniqueness.clear()
  }
}

// Simple Rate Limiter implementation
class SimpleRateLimiter {
  constructor() {
    this.requests = new Map() // provider -> array of timestamps
    this.limits = {
      openai: { rpm: 500, tpm: 30000 },
      anthropic: { rpm: 1000, tpm: 40000 },
      groq: { rpm: 30, tpm: 14400 },
      google: { rpm: 1500, tpm: 60000 }
    }
  }

  async checkLimit(provider) {
    const now = Date.now()
    const limit = this.limits[provider] || { rpm: 100, tpm: 10000 }
    
    if (!this.requests.has(provider)) {
      this.requests.set(provider, [])
    }

    const requests = this.requests.get(provider)
    
    // Clean old requests (older than 1 minute)
    const oneMinuteAgo = now - 60000
    const recentRequests = requests.filter(timestamp => timestamp > oneMinuteAgo)
    this.requests.set(provider, recentRequests)

    // Check if we're under the limit
    if (recentRequests.length >= limit.rpm) {
      const oldestRequest = Math.min(...recentRequests)
      const waitTime = Math.ceil((oldestRequest + 60000 - now) / 1000)
      return Result.error(`Rate limit exceeded for ${provider}. Please wait ${waitTime} seconds.`)
    }

    return Result.success()
  }

  async recordRequest(provider) {
    if (!this.requests.has(provider)) {
      this.requests.set(provider, [])
    }
    
    this.requests.get(provider).push(Date.now())
    return Result.success()
  }
}

// Simple Cache implementation
class SimpleCache {
  constructor(maxSize = 100, ttlMinutes = 30) {
    this.cache = new Map()
    this.maxSize = maxSize
    this.ttl = ttlMinutes * 60 * 1000
  }

  async get(key) {
    const entry = this.cache.get(key)
    
    if (!entry) {
      return null
    }

    // Check if expired
    if (Date.now() > entry.expires) {
      this.cache.delete(key)
      return null
    }

    return entry.data
  }

  async set(key, data) {
    // Clean up if at max size
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value
      this.cache.delete(firstKey)
    }

    this.cache.set(key, {
      data,
      expires: Date.now() + this.ttl
    })
  }

  clear() {
    this.cache.clear()
  }
}

// All provider implementations are now in separate files

export default AIService