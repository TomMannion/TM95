/**
 * PromptVariationEngine - Adds controlled variation to prompts to break deterministic patterns
 * Based on the AI Response Diversity Implementation Plan - Week 3
 */
class PromptVariationEngine {
  constructor() {
    this.timeContexts = [
      "As of ${currentMonth} ${currentYear}, ",
      "In this ${timeOfDay} setting, ",
      "Drawing from recent inspiration, ",
      "With fresh perspective, ",
      "Considering current trends, "
    ]
    
    this.instructionVariations = [
      "Please generate",
      "Create",
      "Develop", 
      "Craft",
      "Design",
      "Build",
      "Construct"
    ]
    
    this.responseFormatVariations = [
      "Respond with ONLY valid JSON in exactly this format",
      "Please provide your response as valid JSON using this exact structure",
      "Return only JSON following this precise format",
      "Generate JSON output in exactly this format",
      "Provide your answer as JSON matching this structure"
    ]
    
    this.creativityPrompts = [
      "Think creatively and ",
      "Use your imagination to ",
      "Be innovative as you ",
      "Apply creative thinking to ",
      "Let your creativity guide you as you "
    ]
  }
  
  /**
   * Add controlled variation to a prompt without affecting its core meaning
   * @param {string} basePrompt - The original prompt
   * @param {string} variationType - Type of variation ('standard', 'creative', 'minimal')
   * @returns {string} Varied prompt
   */
  varyPrompt(basePrompt, variationType = 'standard') {
    let variedPrompt = basePrompt
    
    switch (variationType) {
      case 'creative':
        variedPrompt = this.applyCreativeVariations(variedPrompt)
        break
      case 'minimal':
        variedPrompt = this.applyMinimalVariations(variedPrompt)
        break
      case 'standard':
      default:
        variedPrompt = this.applyStandardVariations(variedPrompt)
        break
    }
    
    return variedPrompt
  }
  
  /**
   * Apply standard variations - moderate changes
   */
  applyStandardVariations(prompt) {
    let varied = prompt
    
    // Add time context (30% chance)
    if (Math.random() < 0.3) {
      const timeContext = this.getRandomTimeContext()
      varied = timeContext + varied
    }
    
    // Vary instruction words
    varied = this.varyInstructionWords(varied)
    
    // Vary response format instructions
    varied = this.varyResponseFormat(varied)
    
    return varied
  }
  
  /**
   * Apply creative variations - more aggressive changes
   */
  applyCreativeVariations(prompt) {
    let varied = prompt
    
    // Add creativity prompt (50% chance)
    if (Math.random() < 0.5) {
      const creativityPrompt = this.creativityPrompts[Math.floor(Math.random() * this.creativityPrompts.length)]
      varied = varied.replace(/^(You are a creative)/, `${creativityPrompt}you are a creative`)
    }
    
    // Always add time context for creative mode
    const timeContext = this.getRandomTimeContext()
    varied = timeContext + varied
    
    // Vary instruction words
    varied = this.varyInstructionWords(varied)
    
    // Vary response format
    varied = this.varyResponseFormat(varied)
    
    // Add subtle encouragement variations
    varied = this.addEncouragementVariations(varied)
    
    return varied
  }
  
  /**
   * Apply minimal variations - subtle changes only
   */
  applyMinimalVariations(prompt) {
    let varied = prompt
    
    // Only vary response format instructions (most subtle change)
    varied = this.varyResponseFormat(varied)
    
    return varied
  }
  
  /**
   * Get random time context with current date/time
   */
  getRandomTimeContext() {
    const now = new Date()
    const currentMonth = now.toLocaleString('default', { month: 'long' })
    const currentYear = now.getFullYear()
    const hour = now.getHours()
    
    let timeOfDay = 'morning'
    if (hour >= 12 && hour < 17) timeOfDay = 'afternoon'
    else if (hour >= 17) timeOfDay = 'evening'
    
    const template = this.timeContexts[Math.floor(Math.random() * this.timeContexts.length)]
    
    return template
      .replace('${currentMonth}', currentMonth)
      .replace('${currentYear}', currentYear)
      .replace('${timeOfDay}', timeOfDay)
  }
  
  /**
   * Vary instruction words in the prompt
   */
  varyInstructionWords(prompt) {
    const variations = this.instructionVariations
    const randomInstruction = variations[Math.floor(Math.random() * variations.length)]
    
    // Replace common instruction phrases
    return prompt
      .replace(/Generate 4/g, `${randomInstruction} 4`)
      .replace(/Create 4/g, `${randomInstruction} 4`)
      .replace(/Please generate/g, randomInstruction)
  }
  
  /**
   * Vary response format instructions
   */
  varyResponseFormat(prompt) {
    const variations = this.responseFormatVariations
    const randomFormat = variations[Math.floor(Math.random() * variations.length)]
    
    return prompt.replace(
      /Respond with ONLY valid JSON in exactly this format/g,
      randomFormat
    )
  }
  
  /**
   * Add subtle encouragement variations for creative mode
   */
  addEncouragementVariations(prompt) {
    const encouragements = [
      "Make each option distinct and engaging. ",
      "Ensure variety across your selections. ",
      "Focus on unique and interesting choices. ",
      "Prioritize diversity in your options. ",
      "Create compelling and varied alternatives. "
    ]
    
    if (Math.random() < 0.4) {
      const encouragement = encouragements[Math.floor(Math.random() * encouragements.length)]
      // Insert before the first instruction about requirements
      return prompt.replace(
        /(IMPORTANT REQUIREMENTS:|Focus on|Create)/,
        encouragement + '$1'
      )
    }
    
    return prompt
  }
  
  /**
   * Get variation type based on diversity profile
   * @param {string} diversityProfile - Current diversity profile
   * @returns {string} Variation type to use
   */
  getVariationTypeForProfile(diversityProfile) {
    switch (diversityProfile) {
      case 'creative':
        return 'creative'
      case 'controlled':
        return 'minimal'
      case 'balanced':
      case 'custom':
      default:
        return 'standard'
    }
  }
  
  /**
   * Add unique identifier to prompts for cache-busting
   * @param {string} prompt - Base prompt
   * @returns {string} Prompt with unique identifier
   */
  addUniqueIdentifier(prompt) {
    const timestamp = Date.now()
    const randomId = Math.floor(Math.random() * 1000)
    
    // Add as a subtle comment that doesn't affect AI behavior
    return prompt + `\n\n<!-- Request ID: ${timestamp}-${randomId} -->`
  }
  
  /**
   * Apply all variations for game creation prompts
   * @param {string} prompt - Base prompt
   * @param {string} diversityProfile - Current diversity profile
   * @param {boolean} forceUnique - Whether to add unique identifier
   * @returns {string} Fully varied prompt
   */
  applyGameCreationVariations(prompt, diversityProfile = 'balanced', forceUnique = true) {
    const variationType = this.getVariationTypeForProfile(diversityProfile)
    let variedPrompt = this.varyPrompt(prompt, variationType)
    
    if (forceUnique) {
      variedPrompt = this.addUniqueIdentifier(variedPrompt)
    }
    
    return variedPrompt
  }
}

export default PromptVariationEngine