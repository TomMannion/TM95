/**
 * Manages game metadata and save information
 */
class GameMetadata {
  constructor(title, genre, characterName, description = '') {
    this.title = title
    this.genre = genre
    this.characterName = characterName
    this.description = description
    this.created = new Date().toISOString()
    this.lastPlayed = new Date().toISOString()
    this.turnsPlayed = 0
    this.playtimeMinutes = 0
    this.version = '2.0'
  }

  static create(config) {
    const title = `${config.genre} Adventure: ${config.characterName}`
    return new GameMetadata(
      title,
      config.genre,
      config.characterName,
      config.description || ''
    )
  }

  updateLastPlayed() {
    this.lastPlayed = new Date().toISOString()
  }

  incrementTurns() {
    this.turnsPlayed++
    this.updateLastPlayed()
  }

  addPlaytime(minutes) {
    this.playtimeMinutes += minutes
  }

  getFormattedPlaytime() {
    if (this.playtimeMinutes < 60) {
      return `${this.playtimeMinutes}m`
    }
    
    const hours = Math.floor(this.playtimeMinutes / 60)
    const minutes = this.playtimeMinutes % 60
    
    if (hours < 24) {
      return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
    }
    
    const days = Math.floor(hours / 24)
    const remainingHours = hours % 24
    return `${days}d ${remainingHours}h`
  }

  getFormattedLastPlayed() {
    const now = new Date()
    const lastPlayed = new Date(this.lastPlayed)
    const diffMs = now - lastPlayed
    const diffMinutes = Math.floor(diffMs / (1000 * 60))
    
    if (diffMinutes < 1) return 'Just now'
    if (diffMinutes < 60) return `${diffMinutes}m ago`
    
    const diffHours = Math.floor(diffMinutes / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    
    const diffDays = Math.floor(diffHours / 24)
    if (diffDays < 7) return `${diffDays}d ago`
    
    return lastPlayed.toLocaleDateString()
  }

  // Generate summary for display
  getSummary() {
    return {
      title: this.title,
      genre: this.genre,
      character: this.characterName,
      turns: this.turnsPlayed,
      playtime: this.getFormattedPlaytime(),
      lastPlayed: this.getFormattedLastPlayed(),
      created: new Date(this.created).toLocaleDateString()
    }
  }

  // For AI context
  getAIContext() {
    return `Game: ${this.title}\nGenre: ${this.genre}\nTurns played: ${this.turnsPlayed}`
  }

  serialize() {
    return {
      title: this.title,
      genre: this.genre,
      characterName: this.characterName,
      description: this.description,
      created: this.created,
      lastPlayed: this.lastPlayed,
      turnsPlayed: this.turnsPlayed,
      playtimeMinutes: this.playtimeMinutes,
      version: this.version
    }
  }

  static deserialize(data) {
    const metadata = new GameMetadata(
      data.title,
      data.genre,
      data.characterName,
      data.description
    )
    
    // Restore all fields
    Object.keys(data).forEach(key => {
      if (key in metadata) {
        metadata[key] = data[key]
      }
    })
    
    // Ensure version is set
    if (!metadata.version) {
      metadata.version = '1.0' // Mark as legacy
    }
    
    return metadata
  }

  // Validation
  isValid() {
    return this.title && 
           this.genre && 
           this.characterName &&
           this.created &&
           this.lastPlayed &&
           typeof this.turnsPlayed === 'number'
  }

  // Migration helper for old format
  static migrateFromV1(oldData) {
    const metadata = new GameMetadata(
      oldData.metadata?.title || 'Untitled Adventure',
      oldData.metadata?.genre || 'Fantasy',
      oldData.metadata?.character || 'Unknown'
    )
    
    if (oldData.metadata) {
      metadata.created = oldData.metadata.created || metadata.created
      metadata.lastPlayed = oldData.metadata.lastPlayed || metadata.lastPlayed
      metadata.turnsPlayed = oldData.metadata.turnsPlayed || 0
    }
    
    return metadata
  }
}

export default GameMetadata