/**
 * DiversityAwareCache - Smart caching system that respects diversity requirements
 * Based on the AI Response Diversity Implementation Plan - Week 4
 */
class DiversityAwareCache {
  constructor(maxSize = 100, ttlMinutes = 30) {
    this.cache = new Map()
    this.maxSize = maxSize
    this.ttl = ttlMinutes * 60 * 1000
    this.gameCreationContexts = new Set([
      'subgenre', 'writingStyle', 'setting', 'characterName', 'initialStory'
    ])
    this.diversityRequiredContexts = new Set([
      'gameCreation', 'firstTime', 'regenerate'
    ])
  }

  /**
   * Determine if caching should be bypassed for diversity
   * @param {string} context - Request context
   * @param {Object} config - AI configuration
   * @returns {boolean} True if cache should be bypassed
   */
  shouldBypassCache(context, config) {
    // Always bypass for game creation contexts
    if (this.gameCreationContexts.has(context)) {
      return true
    }
    
    // Bypass if diversity is enabled and this is a diversity-required context
    if (config.diversityEnabled && this.diversityRequiredContexts.has(context)) {
      return true
    }
    
    // Bypass based on diversity profile
    if (config.diversityProfile === 'creative') {
      return Math.random() < 0.7 // 70% bypass rate for creative
    } else if (config.diversityProfile === 'balanced') {
      return Math.random() < 0.4 // 40% bypass rate for balanced
    }
    
    return false // Normal caching for controlled profile
  }

  /**
   * Generate diversity-aware cache key
   * @param {string} prompt - Base prompt
   * @param {Object} context - Request context
   * @param {Object} config - AI configuration
   * @returns {string} Cache key
   */
  generateDiversityKey(prompt, context, config) {
    // For game creation, always include timestamp to prevent caching
    if (this.gameCreationContexts.has(context.type)) {
      return `${config.provider}:${config.model}:${context.type}:${Date.now()}:nocache`
    }
    
    // Include diversity parameters in key
    const diversityParams = [
      `temp:${(config.temperature || 0.8).toFixed(2)}`,
      `topP:${(config.topP || 0.85).toFixed(2)}`,
      `topK:${config.topK || 35}`,
      `profile:${config.diversityProfile || 'balanced'}`
    ].join(',')
    
    // Include story context for better cache differentiation
    const storyContext = context.segments ? context.segments.length : 0
    const playerChoice = this.extractPlayerChoice(prompt)
    
    // Create base key
    const baseKey = `${config.provider}:${config.model}:${diversityParams}:turn${storyContext}:${playerChoice}`
    
    // Add prompt hash for uniqueness
    const promptHash = this.hashPrompt(prompt)
    
    return `${baseKey}:${promptHash}`
  }

  /**
   * Extract player choice from prompt for cache differentiation
   */
  extractPlayerChoice(prompt) {
    const choiceMatch = prompt.match(/The player chose: "([^"]+)"/)
    return choiceMatch ? choiceMatch[1].substring(0, 20) : 'none'
  }

  /**
   * Generate simple hash of prompt for cache key
   */
  hashPrompt(prompt) {
    let hash = 0
    const relevantPart = prompt.substring(0, 100) // First 100 chars
    for (let i = 0; i < relevantPart.length; i++) {
      const char = relevantPart.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36).substring(0, 8)
  }

  /**
   * Get cached response with diversity awareness
   * @param {string} prompt - Request prompt
   * @param {Object} context - Request context  
   * @param {Object} config - AI configuration
   * @returns {Object|null} Cached response or null
   */
  async get(prompt, context, config) {
    // Check if we should bypass cache for diversity
    if (this.shouldBypassCache(context.type, config)) {
      return null
    }
    
    const key = this.generateDiversityKey(prompt, context, config)
    const entry = this.cache.get(key)
    
    if (!entry) {
      return null
    }
    
    // Check if expired
    if (Date.now() > entry.expires) {
      this.cache.delete(key)
      return null
    }
    
    // For diversity profiles, occasionally skip cache even if available
    if (config.diversityProfile === 'creative' && Math.random() < 0.3) {
      return null // 30% chance to skip cache for extra variety
    }
    
    return entry.data
  }

  /**
   * Set cached response with diversity metadata
   * @param {string} prompt - Request prompt
   * @param {Object} context - Request context
   * @param {Object} config - AI configuration
   * @param {Object} data - Response data to cache
   */
  async set(prompt, context, config, data) {
    // Never cache game creation responses
    if (this.gameCreationContexts.has(context.type)) {
      return
    }
    
    const key = this.generateDiversityKey(prompt, context, config)
    
    // Clean up if at max size
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value
      this.cache.delete(firstKey)
    }
    
    // Adjust TTL based on diversity profile
    let adjustedTTL = this.ttl
    if (config.diversityProfile === 'creative') {
      adjustedTTL = this.ttl * 0.5 // Shorter cache for creative mode
    } else if (config.diversityProfile === 'controlled') {
      adjustedTTL = this.ttl * 2 // Longer cache for controlled mode
    }
    
    this.cache.set(key, {
      data,
      expires: Date.now() + adjustedTTL,
      diversityProfile: config.diversityProfile,
      createdAt: Date.now()
    })
  }

  /**
   * Clear cache entries for a specific context type
   * @param {string} contextType - Type of context to clear
   */
  clearContext(contextType) {
    for (const [key] of this.cache.entries()) {
      if (key.includes(contextType)) {
        this.cache.delete(key)
      }
    }
  }

  /**
   * Clear all cache entries
   */
  clear() {
    this.cache.clear()
  }

  /**
   * Get cache statistics for debugging
   * @returns {Object} Cache statistics
   */
  getStats() {
    const now = Date.now()
    let expired = 0
    let byProfile = { creative: 0, balanced: 0, controlled: 0, custom: 0 }
    
    for (const [_, entry] of this.cache.entries()) {
      if (now > entry.expires) {
        expired++
      } else if (entry.diversityProfile) {
        byProfile[entry.diversityProfile]++
      }
    }
    
    return {
      total: this.cache.size,
      expired,
      active: this.cache.size - expired,
      byProfile,
      maxSize: this.maxSize,
      hitRate: this.calculateHitRate()
    }
  }

  /**
   * Calculate cache hit rate (simplified)
   */
  calculateHitRate() {
    // This would need request tracking for accurate calculation
    // For now, return estimated based on cache size
    return Math.min(0.8, this.cache.size / this.maxSize)
  }
}

export default DiversityAwareCache