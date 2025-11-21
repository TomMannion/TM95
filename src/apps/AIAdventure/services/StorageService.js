import Result from '../utils/Result.js'
import ErrorHandler from '../utils/ErrorHandler.js'
import Game from '../domain/Game.js'

/**
 * Handles all game persistence operations with proper error handling
 * Now uses GameStorageService (IndexedDB) instead of FileSystemService
 */
class StorageService {
  constructor(gameStorageService, encryptionService = null) {
    this.storage = gameStorageService
    this.encryption = encryptionService
  }

  async initialize() {
    return ErrorHandler.withErrorHandling(async () => {
      return await this.storage.initialize()
    }, 'StorageService.initialize')
  }

  async saveGame(game) {
    return ErrorHandler.withErrorHandling(async () => {
      // Validate game before saving
      if (!game || !game.isValid()) {
        return Result.error('Invalid game object cannot be saved')
      }

      return await this.storage.saveGame(game)
    }, `StorageService.saveGame(${game?.id})`)
  }

  async loadGame(gameId) {
    return ErrorHandler.withErrorHandling(async () => {
      if (!gameId || typeof gameId !== 'string') {
        return Result.error('Invalid game ID')
      }

      // Load game data from storage
      const loadResult = await this.storage.loadGame(gameId)
      if (!loadResult.isSuccess) {
        return loadResult
      }

      // Deserialize game
      const gameResult = Game.deserialize(loadResult.data)
      if (!gameResult.isSuccess) {
        return Result.error(`Failed to deserialize game ${gameId}: ${gameResult.error.message}`)
      }

      return Result.success(gameResult.data)
    }, `StorageService.loadGame(${gameId})`)
  }

  async deleteGame(gameId) {
    return ErrorHandler.withErrorHandling(async () => {
      if (!gameId || typeof gameId !== 'string') {
        return Result.error('Invalid game ID')
      }

      return await this.storage.deleteGame(gameId)
    }, `StorageService.deleteGame(${gameId})`)
  }

  async listGames() {
    return ErrorHandler.withErrorHandling(async () => {
      return await this.storage.listGames()
    }, 'StorageService.listGames')
  }

  async loadGameMetadata(gameId) {
    return ErrorHandler.withErrorHandling(async () => {
      return await this.storage.loadGameMetadata(gameId)
    }, `StorageService.loadGameMetadata(${gameId})`)
  }

  async gameExists(gameId) {
    return ErrorHandler.withErrorHandling(async () => {
      return await this.storage.gameExists(gameId)
    }, `StorageService.gameExists(${gameId})`)
  }

  async exportGame(gameId, _exportPath) {
    return ErrorHandler.withErrorHandling(async () => {
      // Load the game
      const gameResult = await this.loadGame(gameId)
      if (!gameResult.isSuccess) {
        return gameResult
      }

      const game = gameResult.data

      // Create export data with human-readable story
      const exportData = {
        ...game.serialize(),
        export: {
          exportedAt: new Date().toISOString(),
          fullStoryText: game.story.getFullText(),
          summary: game.metadata.getSummary()
        }
      }

      // Return JSON string for download/save
      return Result.success(JSON.stringify(exportData, null, 2))
    }, `StorageService.exportGame(${gameId})`)
  }

  async importGame(importPath) {
    return ErrorHandler.withErrorHandling(async () => {
      // For IndexedDB, importPath is actually the JSON data string
      return await this.storage.importGame(importPath)
    }, `StorageService.importGame`)
  }

  // Settings management
  async saveSettings(settings) {
    return ErrorHandler.withErrorHandling(async () => {
      return await this.storage.saveSettings(settings)
    }, 'StorageService.saveSettings')
  }

  async loadSettings() {
    return ErrorHandler.withErrorHandling(async () => {
      return await this.storage.loadSettings()
    }, 'StorageService.loadSettings')
  }

  getDefaultSettings() {
    return this.storage.getDefaultSettings()
  }

  // Game settings management (separate from AI config)
  async saveGameSettings(gameSettings) {
    return ErrorHandler.withErrorHandling(async () => {
      // Load existing settings first
      const currentResult = await this.loadSettings()
      let currentSettings = currentResult.isSuccess ? currentResult.data : this.getDefaultSettings()

      // Update only the game settings part
      const updatedSettings = {
        ...currentSettings,
        gameSettings: {
          ...currentSettings.gameSettings,
          ...gameSettings
        },
        savedAt: new Date().toISOString()
      }

      return await this.storage.saveSettings(updatedSettings)
    }, 'StorageService.saveGameSettings')
  }

  async loadGameSettings() {
    return ErrorHandler.withErrorHandling(async () => {
      const settingsResult = await this.loadSettings()

      if (settingsResult.isSuccess && settingsResult.data.gameSettings) {
        return Result.success(settingsResult.data.gameSettings)
      }

      // Return default game settings if not found
      return Result.success(this.getDefaultSettings().gameSettings)
    }, 'StorageService.loadGameSettings')
  }

  // Cleanup and maintenance
  async cleanupBackups() {
    // No backups with IndexedDB - direct overwrites
    return Result.success({ cleaned: 0 })
  }

  async getStorageStats() {
    return ErrorHandler.withErrorHandling(async () => {
      return await this.storage.getStorageStats()
    }, 'StorageService.getStorageStats')
  }
}

export default StorageService
