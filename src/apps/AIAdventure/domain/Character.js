/**
 * Represents the player character in an adventure
 */
class Character {
  constructor(name, characterClass = 'Adventurer', stats = null) {
    this.name = name
    this.characterClass = characterClass
    this.stats = stats || this.getDefaultStats()
    this.inventory = []
    this.flags = new Map() // For story flags and conditions
    this.created = new Date().toISOString()
  }

  static create(name, characterClass = 'Adventurer') {
    return new Character(name, characterClass)
  }

  getDefaultStats() {
    return {
      health: 100,
      maxHealth: 100,
      mana: 50,
      maxMana: 50,
      strength: 10,
      intelligence: 10,
      dexterity: 10,
      charisma: 10,
      level: 1,
      experience: 0
    }
  }

  // Inventory management
  addItem(item) {
    this.inventory.push({
      name: item,
      acquired: new Date().toISOString()
    })
  }

  removeItem(itemName) {
    this.inventory = this.inventory.filter(item => item.name !== itemName)
  }

  hasItem(itemName) {
    return this.inventory.some(item => item.name === itemName)
  }

  getInventoryList() {
    return this.inventory.map(item => item.name)
  }

  // Stats management
  modifyHealth(amount) {
    this.stats.health = Math.max(0, Math.min(this.stats.maxHealth, this.stats.health + amount))
    return this.stats.health
  }

  modifyMana(amount) {
    this.stats.mana = Math.max(0, Math.min(this.stats.maxMana, this.stats.mana + amount))
    return this.stats.mana
  }

  isAlive() {
    return this.stats.health > 0
  }

  // Story flags for tracking narrative state
  setFlag(key, value) {
    this.flags.set(key, value)
  }

  getFlag(key, defaultValue = null) {
    return this.flags.get(key) ?? defaultValue
  }

  hasFlag(key) {
    return this.flags.has(key)
  }

  removeFlag(key) {
    return this.flags.delete(key)
  }

  // Character progression
  gainExperience(amount) {
    this.stats.experience += amount
    
    // Simple level up logic
    const experienceForNextLevel = this.stats.level * 100
    if (this.stats.experience >= experienceForNextLevel) {
      this.levelUp()
    }
  }

  levelUp() {
    this.stats.level++
    this.stats.maxHealth += 10
    this.stats.maxMana += 5
    this.stats.health = this.stats.maxHealth // Full heal on level up
    this.stats.mana = this.stats.maxMana
    
    // Increase random stats
    this.stats.strength += Math.floor(Math.random() * 3) + 1
    this.stats.intelligence += Math.floor(Math.random() * 3) + 1
    this.stats.dexterity += Math.floor(Math.random() * 3) + 1
    this.stats.charisma += Math.floor(Math.random() * 3) + 1
  }

  // Get character summary for AI context
  getAIContext() {
    const healthStatus = this.stats.health / this.stats.maxHealth > 0.8 ? 'healthy' :
                        this.stats.health / this.stats.maxHealth > 0.5 ? 'wounded' : 'badly injured'
    
    let context = `Character: ${this.name} (${this.characterClass})\n`
    context += `Status: Level ${this.stats.level}, ${healthStatus}\n`
    
    if (this.inventory.length > 0) {
      context += `Inventory: ${this.getInventoryList().join(', ')}\n`
    }
    
    // Include important story flags
    const importantFlags = Array.from(this.flags.entries())
      .filter(([_, value]) => typeof value === 'boolean' && value)
      .map(([key]) => key)
    
    if (importantFlags.length > 0) {
      context += `Story flags: ${importantFlags.join(', ')}\n`
    }
    
    return context
  }

  serialize() {
    return {
      name: this.name,
      characterClass: this.characterClass,
      stats: this.stats,
      inventory: this.inventory,
      flags: Object.fromEntries(this.flags),
      created: this.created
    }
  }

  static deserialize(data) {
    const character = new Character(data.name, data.characterClass, data.stats)
    
    if (data.inventory) {
      character.inventory = data.inventory
    }
    
    if (data.flags) {
      character.flags = new Map(Object.entries(data.flags))
    }
    
    if (data.created) {
      character.created = data.created
    }
    
    return character
  }

  // Validation
  isValid() {
    return this.name && 
           this.name.trim().length > 0 &&
           this.characterClass &&
           this.stats &&
           typeof this.stats.health === 'number' &&
           typeof this.stats.maxHealth === 'number' &&
           Array.isArray(this.inventory)
  }
}

export default Character