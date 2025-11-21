import Result from '../utils/Result.js'
import ErrorHandler from '../utils/ErrorHandler.js'

/**
 * GameStorageService - IndexedDB storage for AI Adventure games
 * Handles all game persistence with optimal performance and scalability
 */
class GameStorageService {
  constructor() {
    this.dbName = 'win95_ai_adventure'
    this.dbVersion = 1
    this.db = null
  }

  /**
   * Initialize IndexedDB connection and create object stores
   */
  async initialize() {
    return ErrorHandler.withErrorHandling(async () => {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(this.dbName, this.dbVersion)

        request.onerror = () => {
          reject(new Error(`Failed to open IndexedDB: ${request.error}`))
        }

        request.onsuccess = () => {
          this.db = request.result
          resolve(Result.success())
        }

        request.onupgradeneeded = (event) => {
          const db = event.target.result

          // Create games store (full game save data)
          if (!db.objectStoreNames.contains('games')) {
            db.createObjectStore('games', { keyPath: 'id' })
          }

          // Create metadata store (lightweight data for browsing)
          if (!db.objectStoreNames.contains('metadata')) {
            db.createObjectStore('metadata', { keyPath: 'id' })
          }

          // Create settings store
          if (!db.objectStoreNames.contains('settings')) {
            db.createObjectStore('settings', { keyPath: 'id' })
          }
        }
      })
    }, 'GameStorageService.initialize')
  }

  /**
   * Ensure database is initialized
   */
  async ensureInitialized() {
    if (!this.db) {
      await this.initialize()
    }
  }

  /**
   * Save a game to storage
   * @param {Object} game - Game object to save
   * @returns {Promise<Result>}
   */
  async saveGame(game) {
    return ErrorHandler.withErrorHandling(async () => {
      await this.ensureInitialized()

      if (!game || !game.id) {
        return Result.error('Invalid game object')
      }

      const gameData = {
        id: game.id,
        gameData: game.serialize ? game.serialize() : game,
        savedAt: new Date().toISOString(),
        version: '1.0'
      }

      // Extract metadata for fast browsing
      const metadata = game.metadata ? {
        id: game.id,
        title: game.metadata.title || 'Untitled Adventure',
        genre: game.metadata.genre || 'Unknown',
        character: game.character?.name || 'Unknown',
        lastPlayed: new Date().toISOString(),
        turnsPlayed: game.story?.getTotalTurns() || 0,
        playtime: game.metadata.getPlaytimeMinutes ? game.metadata.getPlaytimeMinutes() : 0,
        created: game.metadata.created || new Date().toISOString()
      } : {
        id: game.id,
        title: 'Untitled Adventure',
        genre: 'Unknown',
        character: 'Unknown',
        lastPlayed: new Date().toISOString(),
        turnsPlayed: 0,
        playtime: 0,
        created: new Date().toISOString()
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['games', 'metadata'], 'readwrite')

        transaction.onerror = () => {
          reject(new Error(`Transaction failed: ${transaction.error}`))
        }

        transaction.oncomplete = () => {
          resolve(Result.success({
            gameId: game.id,
            savedAt: gameData.savedAt,
            size: JSON.stringify(gameData).length
          }))
        }

        // Save full game data
        const gamesStore = transaction.objectStore('games')
        gamesStore.put(gameData)

        // Save metadata
        const metadataStore = transaction.objectStore('metadata')
        metadataStore.put(metadata)
      })
    }, `GameStorageService.saveGame(${game?.id})`)
  }

  /**
   * Load a game from storage
   * @param {string} gameId - Game ID to load
   * @returns {Promise<Result>}
   */
  async loadGame(gameId) {
    return ErrorHandler.withErrorHandling(async () => {
      await this.ensureInitialized()

      if (!gameId || typeof gameId !== 'string') {
        return Result.error('Invalid game ID')
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['games'], 'readonly')
        const store = transaction.objectStore('games')
        const request = store.get(gameId)

        request.onerror = () => {
          reject(new Error(`Failed to load game: ${request.error}`))
        }

        request.onsuccess = () => {
          if (!request.result) {
            resolve(Result.error(`Game ${gameId} not found`))
          } else {
            resolve(Result.success(request.result.gameData))
          }
        }
      })
    }, `GameStorageService.loadGame(${gameId})`)
  }

  /**
   * Delete a game from storage
   * @param {string} gameId - Game ID to delete
   * @returns {Promise<Result>}
   */
  async deleteGame(gameId) {
    return ErrorHandler.withErrorHandling(async () => {
      await this.ensureInitialized()

      if (!gameId || typeof gameId !== 'string') {
        return Result.error('Invalid game ID')
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['games', 'metadata'], 'readwrite')

        transaction.onerror = () => {
          reject(new Error(`Transaction failed: ${transaction.error}`))
        }

        transaction.oncomplete = () => {
          resolve(Result.success({ gameId, deleted: true }))
        }

        // Delete from both stores
        const gamesStore = transaction.objectStore('games')
        gamesStore.delete(gameId)

        const metadataStore = transaction.objectStore('metadata')
        metadataStore.delete(gameId)
      })
    }, `GameStorageService.deleteGame(${gameId})`)
  }

  /**
   * List all games (returns metadata only for fast browsing)
   * @returns {Promise<Result>}
   */
  async listGames() {
    return ErrorHandler.withErrorHandling(async () => {
      await this.ensureInitialized()

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['metadata'], 'readonly')
        const store = transaction.objectStore('metadata')
        const request = store.getAll()

        request.onerror = () => {
          reject(new Error(`Failed to list games: ${request.error}`))
        }

        request.onsuccess = () => {
          const games = request.result || []

          // Sort by last played (most recent first)
          games.sort((a, b) => new Date(b.lastPlayed) - new Date(a.lastPlayed))

          resolve(Result.success({
            games,
            failures: [] // No failures with direct IndexedDB access
          }))
        }
      })
    }, 'GameStorageService.listGames')
  }

  /**
   * Load game metadata only (lighter than loading full game)
   * @param {string} gameId - Game ID
   * @returns {Promise<Result>}
   */
  async loadGameMetadata(gameId) {
    return ErrorHandler.withErrorHandling(async () => {
      await this.ensureInitialized()

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['metadata'], 'readonly')
        const store = transaction.objectStore('metadata')
        const request = store.get(gameId)

        request.onerror = () => {
          reject(new Error(`Failed to load metadata: ${request.error}`))
        }

        request.onsuccess = () => {
          if (!request.result) {
            resolve(Result.error(`Game ${gameId} not found`))
          } else {
            resolve(Result.success(request.result))
          }
        }
      })
    }, `GameStorageService.loadGameMetadata(${gameId})`)
  }

  /**
   * Check if a game exists
   * @param {string} gameId - Game ID
   * @returns {Promise<Result>}
   */
  async gameExists(gameId) {
    return ErrorHandler.withErrorHandling(async () => {
      await this.ensureInitialized()

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['games'], 'readonly')
        const store = transaction.objectStore('games')
        const request = store.getKey(gameId)

        request.onerror = () => {
          reject(new Error(`Failed to check existence: ${request.error}`))
        }

        request.onsuccess = () => {
          resolve(Result.success(!!request.result))
        }
      })
    }, `GameStorageService.gameExists(${gameId})`)
  }

  /**
   * Save settings to storage
   * @param {Object} settings - Settings object
   * @returns {Promise<Result>}
   */
  async saveSettings(settings) {
    return ErrorHandler.withErrorHandling(async () => {
      await this.ensureInitialized()

      const settingsData = {
        id: 'app_settings',
        data: {
          ...settings,
          savedAt: new Date().toISOString()
        }
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['settings'], 'readwrite')
        const store = transaction.objectStore('settings')
        const request = store.put(settingsData)

        request.onerror = () => {
          reject(new Error(`Failed to save settings: ${request.error}`))
        }

        request.onsuccess = () => {
          resolve(Result.success('Settings saved'))
        }
      })
    }, 'GameStorageService.saveSettings')
  }

  /**
   * Load settings from storage
   * @returns {Promise<Result>}
   */
  async loadSettings() {
    return ErrorHandler.withErrorHandling(async () => {
      await this.ensureInitialized()

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['settings'], 'readonly')
        const store = transaction.objectStore('settings')
        const request = store.get('app_settings')

        request.onerror = () => {
          reject(new Error(`Failed to load settings: ${request.error}`))
        }

        request.onsuccess = () => {
          if (!request.result) {
            // Return default settings if none exist
            resolve(Result.success(this.getDefaultSettings()))
          } else {
            resolve(Result.success(request.result.data))
          }
        }
      })
    }, 'GameStorageService.loadSettings')
  }

  /**
   * Get default settings
   */
  getDefaultSettings() {
    return {
      gameSettings: {
        autoSave: true,
        autoSaveInterval: 30000,
        theme: 'classic',
        soundEffects: false,
        animations: true,
        fontSize: 'medium',
        fontChoice: 'ms-sans-serif'
      },
      storageSettings: {
        maxBackups: 5
      }
    }
  }

  /**
   * Export game to JSON
   * @param {string} gameId - Game ID to export
   * @returns {Promise<Result>}
   */
  async exportGame(gameId) {
    return ErrorHandler.withErrorHandling(async () => {
      const gameResult = await this.loadGame(gameId)
      if (!gameResult.isSuccess) {
        return gameResult
      }

      const exportData = {
        ...gameResult.data,
        export: {
          exportedAt: new Date().toISOString(),
          source: 'AI Adventure',
          version: '1.0'
        }
      }

      return Result.success(JSON.stringify(exportData, null, 2))
    }, `GameStorageService.exportGame(${gameId})`)
  }

  /**
   * Import game from JSON
   * @param {string} jsonData - JSON string of game data
   * @returns {Promise<Result>}
   */
  async importGame(jsonData) {
    return ErrorHandler.withErrorHandling(async () => {
      let importData
      try {
        importData = JSON.parse(jsonData)
      } catch (error) {
        return Result.error(`Invalid import file: ${error.message}`)
      }

      // Generate new ID if game already exists
      const originalId = importData.id
      const existsResult = await this.gameExists(originalId)

      if (existsResult.isSuccess && existsResult.data) {
        importData.id = `${originalId}-imported-${Date.now()}`
      }

      // Save the imported game
      return await this.saveGame({ serialize: () => importData, ...importData })
    }, 'GameStorageService.importGame')
  }

  /**
   * Get storage statistics
   * @returns {Promise<Result>}
   */
  async getStorageStats() {
    return ErrorHandler.withErrorHandling(async () => {
      await this.ensureInitialized()

      const gamesResult = await this.listGames()
      if (!gamesResult.isSuccess) {
        return Result.success({
          totalGames: 0,
          totalSize: 0,
          oldestGame: null,
          newestGame: null
        })
      }

      const games = gamesResult.data.games

      let oldestDate = new Date()
      let newestDate = new Date(0)

      for (const game of games) {
        const created = new Date(game.created)
        if (created < oldestDate) oldestDate = created
        if (created > newestDate) newestDate = created
      }

      return Result.success({
        totalGames: games.length,
        oldestGame: games.length > 0 ? oldestDate : null,
        newestGame: games.length > 0 ? newestDate : null
      })
    }, 'GameStorageService.getStorageStats')
  }

  /**
   * Clear all game data (for testing/reset)
   * @returns {Promise<Result>}
   */
  async clearAllGames() {
    return ErrorHandler.withErrorHandling(async () => {
      await this.ensureInitialized()

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['games', 'metadata'], 'readwrite')

        transaction.onerror = () => {
          reject(new Error(`Transaction failed: ${transaction.error}`))
        }

        transaction.oncomplete = () => {
          resolve(Result.success({ cleared: true }))
        }

        const gamesStore = transaction.objectStore('games')
        gamesStore.clear()

        const metadataStore = transaction.objectStore('metadata')
        metadataStore.clear()
      })
    }, 'GameStorageService.clearAllGames')
  }
}

export default GameStorageService
