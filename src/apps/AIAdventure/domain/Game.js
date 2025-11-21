import Story from './Story.js'
import Character from './Character.js'
import GameMetadata from './GameMetadata.js'
import Result from '../utils/Result.js'

/**
 * Core Game domain object that orchestrates the adventure
 */
class Game {
  constructor(id, metadata, story, character, aiConfig) {
    this.id = id
    this.metadata = metadata
    this.story = story
    this.character = character
    this.aiConfig = aiConfig
    this.state = 'created' // created, playing, paused, completed
    this.sessionStartTime = null
  }

  static create(config) {
    // Generate unique ID
    const id = `game-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    // Create domain objects
    const metadata = GameMetadata.create(config)
    const story = Story.create(config.genre, config.premise || config.storyPrompt)
    const character = Character.create(config.characterName, config.characterClass)
    
    return new Game(id, metadata, story, character, config.aiConfig)
  }

  // Game state management
  start() {
    this.state = 'playing'
    this.sessionStartTime = Date.now()
    this.metadata.updateLastPlayed()
  }

  pause() {
    this.state = 'paused'
    this.updatePlaytime()
  }

  resume() {
    this.state = 'playing'
    this.sessionStartTime = Date.now()
    this.metadata.updateLastPlayed()
  }

  complete() {
    this.state = 'completed'
    this.updatePlaytime()
  }

  updatePlaytime() {
    if (this.sessionStartTime) {
      const sessionMinutes = Math.floor((Date.now() - this.sessionStartTime) / (1000 * 60))
      this.metadata.addPlaytime(sessionMinutes)
      this.sessionStartTime = null
    }
  }

  // Story progression
  addStorySegment(text, choices, playerChoice = null) {
    const segment = this.story.addSegment(text, choices, playerChoice)
    this.metadata.incrementTurns()
    
    // Auto-save playtime periodically
    if (this.state === 'playing') {
      this.updatePlaytime()
      this.sessionStartTime = Date.now() // Reset for next session
    }
    
    return segment
  }

  getCurrentChoices() {
    const currentSegment = this.story.getCurrentSegment()
    return currentSegment ? currentSegment.choices : []
  }

  canMakeChoice() {
    const choices = this.getCurrentChoices()
    return this.state === 'playing' && choices && choices.length > 0
  }

  // Get context for AI generation
  getAIContext() {
    let context = this.metadata.getAIContext() + '\n\n'
    context += this.character.getAIContext() + '\n\n'
    context += this.story.getContextForAI()
    return context
  }

  // Save/load validation
  canSave() {
    return this.story.getTotalTurns() > 0 && this.metadata.isValid()
  }

  isValid() {
    return this.id && 
           this.metadata && this.metadata.isValid() &&
           this.story && this.story.isValid() &&
           this.character && this.character.isValid() &&
           this.aiConfig && this.aiConfig.provider && this.aiConfig.model
  }

  // Serialization
  serialize() {
    this.updatePlaytime() // Ensure current session is recorded
    
    return {
      version: '2.0',
      id: this.id,
      metadata: this.metadata.serialize(),
      story: this.story.serialize(),
      character: this.character.serialize(),
      aiConfig: {
        provider: this.aiConfig.provider,
        model: this.aiConfig.model,
        temperature: this.aiConfig.temperature || 0.7
      },
      state: this.state,
      savedAt: new Date().toISOString()
    }
  }

  static deserialize(data) {
    try {
      // Handle version migration
      if (!data.version || data.version < '2.0') {
        data = Game.migrateFromV1(data)
      }

      // Validate required fields
      if (!data.id || !data.metadata || !data.story || !data.character || !data.aiConfig) {
        throw new Error('Invalid game data: missing required fields')
      }

      // Deserialize domain objects
      const metadata = GameMetadata.deserialize(data.metadata)
      const story = Story.deserialize(data.story)
      const character = Character.deserialize(data.character)

      const game = new Game(data.id, metadata, story, character, data.aiConfig)
      game.state = data.state || 'created'

      // Validate the restored game
      if (!game.isValid()) {
        throw new Error('Deserialized game failed validation')
      }

      return Result.success(game)
    } catch (error) {
      return Result.error(`Failed to deserialize game: ${error.message}`)
    }
  }

  // Migration from v1 format
  static migrateFromV1(oldData) {
    try {
      // Extract data from old format
      const gameState = oldData.gameState || oldData
      const metadata = GameMetadata.migrateFromV1(oldData)
      
      // Create new format
      return {
        version: '2.0',
        id: oldData.id || `migrated-${Date.now()}`,
        metadata: metadata.serialize(),
        story: {
          genre: gameState.genre || 'Fantasy',
          premise: 'Migrated adventure',
          segments: gameState.history || [],
          created: new Date().toISOString()
        },
        character: {
          name: gameState.character?.name || metadata.characterName,
          characterClass: 'Adventurer',
          stats: gameState.character?.stats || Character.prototype.getDefaultStats(),
          inventory: gameState.inventory || [],
          flags: gameState.flags || {},
          created: new Date().toISOString()
        },
        aiConfig: oldData.aiConfig || {
          provider: 'openai',
          model: 'gpt-4',
          temperature: 0.7
        },
        state: 'paused',
        savedAt: new Date().toISOString()
      }
    } catch (error) {
      throw new Error(`Migration failed: ${error.message}`)
    }
  }

  // Create initial story segment
  static createInitialSegment(genre, characterName, premise) {
    const genrePrompts = {
      fantasy: `You are ${characterName}, a brave adventurer in a mystical realm of magic and monsters. ${premise || 'Your journey begins at the edge of an ancient forest, where legends speak of hidden treasures and forgotten secrets.'}`,
      scifi: `You are ${characterName}, a space explorer in the year 2387. ${premise || 'Your ship has just docked at a mysterious space station that has been silent for decades.'}`,
      mystery: `You are ${characterName}, a detective investigating a puzzling case. ${premise || 'A wealthy businessman has disappeared from his locked study, leaving behind only a cryptic note.'}`,
      horror: `You are ${characterName}, and something is terribly wrong. ${premise || 'You wake up in an abandoned mansion with no memory of how you got there.'}`,
      romance: `You are ${characterName}, and your heart yearns for adventure and love. ${premise || 'A mysterious letter has arrived, inviting you to a grand ball at a distant castle.'}`,
      western: `You are ${characterName}, a wanderer in the Wild West. ${premise || 'You ride into the dusty town of Silverbrook, where the sheriff has been murdered and chaos reigns.'}`
    }

    const defaultChoices = [
      "Look around carefully",
      "Move forward cautiously", 
      "Call out to see if anyone responds",
      "Search for clues"
    ]

    return {
      text: genrePrompts[genre.toLowerCase()] || genrePrompts.fantasy,
      choices: defaultChoices
    }
  }

  // Factory method for creating a new game with AI-generated initial content
  static async createWithAIInitialStory(gameSetup, aiService, aiConfig) {
    // Validate gameSetup
    if (!gameSetup || !gameSetup.isComplete()) {
      throw new Error('GameSetup is incomplete. Please ensure all required fields are filled.')
    }
    
    const gameConfig = gameSetup.toGameConfig()
    gameConfig.aiConfig = aiConfig  // Add aiConfig to the game config
    const game = Game.create(gameConfig)
    
    // Generate initial story using AI
    const initialStoryResult = await aiService.generateInitialStory(gameSetup, aiConfig)
    
    if (!initialStoryResult.isSuccess) {
      throw new Error(`Failed to generate initial story: ${initialStoryResult.error.message}`)
    }

    // Add the AI-generated initial story segment  
    game.addStorySegment(
      initialStoryResult.data.text,
      initialStoryResult.data.choices
    )
    
    game.start()
    return game
  }

  // Legacy factory method for creating a new game with static initial content
  static async createWithInitialStory(config) {
    const game = Game.create(config)
    
    // Add initial story segment
    const initial = Game.createInitialSegment(
      config.genre, 
      config.characterName, 
      config.premise
    )
    
    game.addStorySegment(initial.text, initial.choices)
    game.start()
    
    return game
  }
}

export default Game