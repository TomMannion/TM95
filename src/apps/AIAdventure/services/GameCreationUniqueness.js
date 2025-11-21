/**
 * GameCreationUniqueness - Ensures unique parameters for game creation requests
 * Based on the AI Response Diversity Implementation Plan - Week 4
 */
class GameCreationUniqueness {
  constructor() {
    this.recentParameterSets = new Map() // parameter signature -> timestamp
    this.recentPromptHashes = new Set() // recent prompt variations
    this.maxRecentSets = 50 // Keep track of last 50 parameter sets
    this.cleanupInterval = 5 * 60 * 1000 // 5 minutes
    this.lastCleanup = Date.now()
  }

  /**
   * Ensure parameters are unique for game creation
   * @param {Object} baseConfig - Base configuration
   * @param {string} context - Request context (subgenre, setting, etc.)
   * @returns {Object} Guaranteed unique configuration
   */
  ensureUniqueParameters(baseConfig, context = 'general') {
    this.cleanupOldEntries()
    
    let attempts = 0
    let uniqueConfig
    
    do {
      uniqueConfig = this.generateVariedConfig(baseConfig, context, attempts)
      attempts++
    } while (this.hasSeenParameters(uniqueConfig) && attempts < 10)
    
    // Record this parameter set
    this.recordParameters(uniqueConfig)
    
    return uniqueConfig
  }

  /**
   * Generate varied configuration with increasing diversity
   * @param {Object} baseConfig - Base configuration
   * @param {string} context - Request context
   * @param {number} attempt - Current attempt number (0-based)
   * @returns {Object} Varied configuration
   */
  generateVariedConfig(baseConfig, context, attempt) {
    // Increase variation range with each attempt
    const variationMultiplier = 1 + (attempt * 0.5)
    
    const config = {
      ...baseConfig,
      // Temperature variation: base ± (5-15% based on attempt)
      temperature: this.varyParameter(
        baseConfig.temperature || 0.8,
        0.05 * variationMultiplier,
        0.1,
        2.0
      ),
      // TopP variation: base ± (1-5% based on attempt)
      topP: this.varyParameter(
        baseConfig.topP || 0.85,
        0.01 * variationMultiplier,
        0.1,
        1.0
      ),
      // TopK variation: base ± (1-5 based on attempt)
      topK: Math.round(this.varyParameter(
        baseConfig.topK || 35,
        1 * variationMultiplier,
        1,
        100
      ))
    }
    
    // Add context-specific variations
    config.uniqueId = this.generateUniqueId(context)
    config.timestamp = Date.now()
    
    return config
  }

  /**
   * Vary a parameter within bounds
   * @param {number} base - Base value
   * @param {number} range - Variation range (±)
   * @param {number} min - Minimum allowed value
   * @param {number} max - Maximum allowed value
   * @returns {number} Varied value
   */
  varyParameter(base, range, min, max) {
    const variation = (Math.random() - 0.5) * 2 * range
    const varied = base + variation
    return Math.max(min, Math.min(max, varied))
  }

  /**
   * Generate unique identifier for request
   * @param {string} context - Request context
   * @returns {string} Unique identifier
   */
  generateUniqueId(context) {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 10000)
    const contextHash = this.hashString(context)
    return `${contextHash}-${timestamp}-${random}`
  }

  /**
   * Simple string hash function
   * @param {string} str - String to hash
   * @returns {string} Hash
   */
  hashString(str) {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash
    }
    return Math.abs(hash).toString(36).substring(0, 6)
  }

  /**
   * Check if we've seen similar parameters recently
   * @param {Object} config - Configuration to check
   * @returns {boolean} True if we've seen similar parameters
   */
  hasSeenParameters(config) {
    const signature = this.createParameterSignature(config)
    return this.recentParameterSets.has(signature)
  }

  /**
   * Create signature for parameter set
   * @param {Object} config - Configuration
   * @returns {string} Parameter signature
   */
  createParameterSignature(config) {
    // Round values to reduce false uniqueness from tiny differences
    const temp = Math.round((config.temperature || 0.8) * 100) / 100
    const topP = Math.round((config.topP || 0.85) * 100) / 100
    const topK = config.topK || 35
    
    return `${temp}-${topP}-${topK}`
  }

  /**
   * Record parameters as used
   * @param {Object} config - Configuration to record
   */
  recordParameters(config) {
    const signature = this.createParameterSignature(config)
    this.recentParameterSets.set(signature, Date.now())
    
    // Clean up if we have too many entries
    if (this.recentParameterSets.size > this.maxRecentSets) {
      const oldestKey = this.recentParameterSets.keys().next().value
      this.recentParameterSets.delete(oldestKey)
    }
  }

  /**
   * Record prompt variation as used
   * @param {string} promptHash - Hash of the prompt
   */
  recordPromptHash(promptHash) {
    this.recentPromptHashes.add(promptHash)
    
    // Keep only recent hashes
    if (this.recentPromptHashes.size > 100) {
      const firstHash = this.recentPromptHashes.values().next().value
      this.recentPromptHashes.delete(firstHash)
    }
  }

  /**
   * Check if prompt variation has been used recently
   * @param {string} promptHash - Hash of the prompt
   * @returns {boolean} True if recently used
   */
  hasSeenPromptHash(promptHash) {
    return this.recentPromptHashes.has(promptHash)
  }

  /**
   * Clean up old entries
   */
  cleanupOldEntries() {
    const now = Date.now()
    
    // Only cleanup every few minutes
    if (now - this.lastCleanup < this.cleanupInterval) {
      return
    }
    
    const cutoff = now - (30 * 60 * 1000) // 30 minutes ago
    
    // Remove old parameter sets
    for (const [signature, timestamp] of this.recentParameterSets.entries()) {
      if (timestamp < cutoff) {
        this.recentParameterSets.delete(signature)
      }
    }
    
    this.lastCleanup = now
  }

  /**
   * Force parameter uniqueness for critical contexts
   * @param {Object} baseConfig - Base configuration
   * @param {string} context - Request context
   * @returns {Object} Forced unique configuration
   */
  forceUniqueness(baseConfig, context) {
    // Add timestamp-based variations for guaranteed uniqueness
    const timestamp = Date.now()
    const microseconds = performance.now() % 1000
    
    return {
      ...baseConfig,
      temperature: baseConfig.temperature + (microseconds / 100000), // Add tiny variation
      topP: baseConfig.topP + ((timestamp % 100) / 10000), // Add tiny variation
      topK: baseConfig.topK + (timestamp % 3) - 1, // ±1 variation
      forceUniqueId: `${context}-${timestamp}-${Math.floor(microseconds)}`
    }
  }

  /**
   * Get statistics about uniqueness tracking
   * @returns {Object} Statistics
   */
  getStats() {
    return {
      recentParameterSets: this.recentParameterSets.size,
      recentPromptHashes: this.recentPromptHashes.size,
      lastCleanup: this.lastCleanup,
      maxRecentSets: this.maxRecentSets
    }
  }

  /**
   * Clear all tracking data
   */
  clear() {
    this.recentParameterSets.clear()
    this.recentPromptHashes.clear()
  }
}

export default GameCreationUniqueness