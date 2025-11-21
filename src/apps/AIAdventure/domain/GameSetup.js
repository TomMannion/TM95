/**
 * GameSetup domain object for enhanced game creation with mix-and-match options
 */
class GameSetup {
  constructor(genre, premise) {
    this.genre = genre
    this.premise = premise
    
    // User selections
    this.selectedSubgenre = ''
    this.selectedWritingStyle = ''
    this.selectedSetting = ''
    this.characterName = ''
    this.customPremise = premise || ''
    
    // AI-generated options
    this.subgenreOptions = []
    this.writingStyleOptions = []
    this.settingOptions = []
    this.characterNameOptions = []
    
    this.createdAt = new Date().toISOString()
  }

  static fromUserInput(genre, premise) {
    return new GameSetup(genre, premise)
  }

  static fromAIGeneration(basicInput, aiResponse) {
    const setup = new GameSetup(basicInput.genre, basicInput.premise)
    setup.subgenreOptions = aiResponse.subgenreOptions
    setup.writingStyleOptions = aiResponse.writingStyleOptions
    setup.settingOptions = aiResponse.settingOptions
    setup.characterNameOptions = aiResponse.characterNameOptions
    return setup
  }

  selectSubgenre(subgenre) {
    this.selectedSubgenre = subgenre
  }

  selectWritingStyle(style) {
    this.selectedWritingStyle = style
  }

  selectSetting(setting) {
    this.selectedSetting = setting
  }

  selectCharacterName(name) {
    this.characterName = name
  }

  setCustomCharacterName(name) {
    this.characterName = name
  }

  updateCustomPremise(premise) {
    this.customPremise = premise
  }

  isComplete() {
    return !!(
      this.genre &&
      this.selectedSubgenre &&
      this.selectedWritingStyle &&
      this.selectedSetting &&
      this.characterName
    )
  }

  toGameConfig() {
    return {
      genre: this.genre,
      characterName: this.characterName,
      characterClass: this.inferCharacterClass(),
      premise: this.getEnhancedPremise(),
      storyPrompt: this.getEnhancedPremise(),
      metadata: {
        subgenre: this.selectedSubgenre,
        writingStyle: this.selectedWritingStyle,
        setting: this.selectedSetting,
        originalPremise: this.premise
      }
    }
  }

  getEnhancedPremise() {
    // Combine the setting with custom premise if provided
    let enhancedPremise = this.selectedSetting
    if (this.customPremise && this.customPremise.trim()) {
      enhancedPremise += `. ${this.customPremise}`
    }
    return enhancedPremise
  }

  inferCharacterClass() {
    // Simple inference based on genre and character name
    const genre = this.genre.toLowerCase()
    const name = this.characterName.toLowerCase()
    
    if (genre === 'fantasy') {
      if (name.includes('wizard') || name.includes('mage')) return 'Mage'
      if (name.includes('warrior') || name.includes('knight')) return 'Warrior'
      if (name.includes('rogue') || name.includes('thief')) return 'Rogue'
      return 'Adventurer'
    } else if (genre === 'sci-fi') {
      return 'Explorer'
    } else if (genre === 'mystery') {
      return 'Detective'
    } else if (genre === 'horror') {
      return 'Survivor'
    } else {
      return 'Adventurer'
    }
  }

  getDisplaySummary() {
    return {
      title: `${this.selectedSubgenre} Adventure`,
      character: this.characterName,
      setting: this.selectedSetting,
      style: this.selectedWritingStyle,
      premise: this.customPremise || 'No additional premise'
    }
  }

  hasOptions() {
    return this.subgenreOptions.length > 0 &&
           this.writingStyleOptions.length > 0 &&
           this.settingOptions.length > 0 &&
           this.characterNameOptions.length > 0
  }

  serialize() {
    return {
      genre: this.genre,
      premise: this.premise,
      selectedSubgenre: this.selectedSubgenre,
      selectedWritingStyle: this.selectedWritingStyle,
      selectedSetting: this.selectedSetting,
      characterName: this.characterName,
      customPremise: this.customPremise,
      subgenreOptions: this.subgenreOptions,
      writingStyleOptions: this.writingStyleOptions,
      settingOptions: this.settingOptions,
      characterNameOptions: this.characterNameOptions,
      createdAt: this.createdAt
    }
  }

  static deserialize(data) {
    const setup = new GameSetup(data.genre, data.premise)
    setup.selectedSubgenre = data.selectedSubgenre || ''
    setup.selectedWritingStyle = data.selectedWritingStyle || ''
    setup.selectedSetting = data.selectedSetting || ''
    setup.characterName = data.characterName || ''
    setup.customPremise = data.customPremise || ''
    setup.subgenreOptions = data.subgenreOptions || []
    setup.writingStyleOptions = data.writingStyleOptions || []
    setup.settingOptions = data.settingOptions || []
    setup.characterNameOptions = data.characterNameOptions || []
    setup.createdAt = data.createdAt
    return setup
  }
}

export default GameSetup