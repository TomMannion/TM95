/**
 * ResponseDiversityManager - Handles dynamic parameter generation for AI responses
 * Based on the AI Response Diversity Implementation Plan
 */
class ResponseDiversityManager {
  constructor() {
    this.configProfiles = {
      creative: { 
        tempRange: { min: 1.0, max: 1.5 }, 
        topPRange: { min: 0.85, max: 0.95 }, 
        topKRange: { min: 25, max: 35 },
        frequencyPenalty: { min: 0.2, max: 0.4 },
        presencePenalty: { min: 0.1, max: 0.3 }
      },
      balanced: { 
        tempRange: { min: 0.8, max: 1.1 }, 
        topPRange: { min: 0.8, max: 0.9 }, 
        topKRange: { min: 30, max: 40 },
        frequencyPenalty: { min: 0.0, max: 0.2 },
        presencePenalty: { min: 0.0, max: 0.1 }
      },
      controlled: { 
        tempRange: { min: 0.6, max: 0.9 }, 
        topPRange: { min: 0.7, max: 0.85 }, 
        topKRange: { min: 35, max: 45 },
        frequencyPenalty: { min: 0.0, max: 0.1 },
        presencePenalty: { min: 0.0, max: 0.05 }
      },
      custom: {
        // User-defined ranges from settings - will be updated by setCustomRanges()
        tempRange: { min: 0.8, max: 1.1 },
        topPRange: { min: 0.8, max: 0.9 },
        topKRange: { min: 30, max: 40 },
        frequencyPenalty: { min: 0.0, max: 0.2 },
        presencePenalty: { min: 0.0, max: 0.1 }
      }
    }
  }
  
  /**
   * Generate a random value within the specified range
   * @param {Object} range - Object with min and max properties
   * @returns {number} Random value within range
   */
  randomInRange(range) {
    return Math.random() * (range.max - range.min) + range.min
  }
  
  /**
   * Get varied configuration parameters based on profile
   * @param {string} profile - 'creative' | 'balanced' | 'controlled' | 'custom'
   * @returns {Object} Configuration object with randomized parameters
   */
  getVariedConfig(profile = 'balanced') {
    const config = this.configProfiles[profile]

    if (!config) {
      return this.getVariedConfig('balanced')
    }
    
    return {
      temperature: this.randomInRange(config.tempRange),
      topP: this.randomInRange(config.topPRange),
      topK: Math.round(this.randomInRange(config.topKRange)),
      frequencyPenalty: this.randomInRange(config.frequencyPenalty),
      presencePenalty: this.randomInRange(config.presencePenalty)
      // Note: No seed - Google auto-generates unique seeds for each request
    }
  }
  
  /**
   * Update custom profile ranges from user settings
   * @param {Object} customRanges - User-defined parameter ranges
   */
  setCustomRanges(customRanges) {
    this.configProfiles.custom = {
      tempRange: customRanges.tempRange || { min: 0.8, max: 1.1 },
      topPRange: customRanges.topPRange || { min: 0.8, max: 0.9 },
      topKRange: customRanges.topKRange || { min: 30, max: 40 },
      frequencyPenalty: customRanges.frequencyPenalty || { min: 0.0, max: 0.2 },
      presencePenalty: customRanges.presencePenalty || { min: 0.0, max: 0.1 }
    }
  }
  
  /**
   * Get the current ranges for a profile (useful for UI display)
   * @param {string} profile - Profile name
   * @returns {Object} Range configuration for the profile
   */
  getProfileRanges(profile) {
    return this.configProfiles[profile] || this.configProfiles.balanced
  }
  
  /**
   * Get a description of the variety level for a profile
   * @param {string} profile - Profile name
   * @returns {string} Human-readable variety description
   */
  getVarietyDescription(profile) {
    switch (profile) {
      case 'creative':
        return 'High variety - expect diverse and creative responses'
      case 'balanced':
        return 'Moderate variety - good balance of consistency and creativity'
      case 'controlled':
        return 'Low variety - more consistent and focused responses'
      case 'custom':
        return 'Custom variety - based on your settings'
      default:
        return 'Moderate variety'
    }
  }
  
  /**
   * Validate parameter ranges to ensure they're sensible
   * @param {Object} ranges - Range configuration to validate
   * @returns {Object} Validation result with isValid and errors
   */
  validateRanges(ranges) {
    const errors = []
    
    // Temperature validation
    if (ranges.tempRange.min < 0.1 || ranges.tempRange.max > 2.0) {
      errors.push('Temperature range must be between 0.1 and 2.0')
    }
    if (ranges.tempRange.min >= ranges.tempRange.max) {
      errors.push('Temperature minimum must be less than maximum')
    }
    
    // TopP validation
    if (ranges.topPRange.min < 0.1 || ranges.topPRange.max > 1.0) {
      errors.push('Top-P range must be between 0.1 and 1.0')
    }
    if (ranges.topPRange.min >= ranges.topPRange.max) {
      errors.push('Top-P minimum must be less than maximum')
    }
    
    // TopK validation
    if (ranges.topKRange.min < 1 || ranges.topKRange.max > 100) {
      errors.push('Top-K range must be between 1 and 100')
    }
    if (ranges.topKRange.min >= ranges.topKRange.max) {
      errors.push('Top-K minimum must be less than maximum')
    }
    
    return {
      isValid: errors.length === 0,
      errors
    }
  }
}

export default ResponseDiversityManager