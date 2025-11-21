import { useReducer, useMemo, useCallback, useRef, useEffect } from 'react'
import Game from '../domain/Game.js'
import ErrorHandler from '../utils/ErrorHandler.js'
import { toast } from '@/utils'

// Game state reducer
const initialGameState = {
  currentGame: null,
  currentGameId: null,
  loading: false,
  saving: false,
  generating: false,
  error: null,
  lastSavedAt: null,
  hasUnsavedChanges: false
}

function gameReducer(state, action) {
  switch (action.type) {
    case 'LOADING_GAME':
      return {
        ...state,
        loading: true,
        error: null
      }

    case 'GAME_LOADED':
      return {
        ...state,
        currentGame: action.game,
        currentGameId: action.game.id,
        loading: false,
        error: null,
        hasUnsavedChanges: false
      }

    case 'GAME_ERROR':
      return {
        ...state,
        loading: false,
        saving: false,
        generating: false,
        error: action.error
      }

    case 'SAVING_GAME':
      return {
        ...state,
        saving: true,
        error: null
      }

    case 'GAME_SAVED':
      return {
        ...state,
        saving: false,
        lastSavedAt: new Date().toISOString(),
        hasUnsavedChanges: false
      }

    case 'SAVE_ERROR':
      return {
        ...state,
        saving: false,
        error: action.error
      }

    case 'GENERATING_STORY':
      return {
        ...state,
        generating: true,
        error: null
      }

    case 'STORY_GENERATED':
      return {
        ...state,
        currentGame: action.game,
        generating: false,
        hasUnsavedChanges: true
      }

    case 'GENERATION_ERROR':
      return {
        ...state,
        generating: false,
        error: action.error
      }

    case 'GAME_UPDATED':
      return {
        ...state,
        currentGame: action.game,
        hasUnsavedChanges: true
      }

    case 'CLEAR_GAME':
      return {
        ...initialGameState
      }

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      }

    default:
      return state
  }
}

/**
 * Custom hook for managing a single game's state and operations
 */
const useGame = (services, _gameSettings = null) => {
  const [state, dispatch] = useReducer(gameReducer, initialGameState)
  const saveQueueRef = useRef(Promise.resolve())
  const isSavingRef = useRef(false)

  // Define saveGame function with queue to prevent race conditions
  const saveGame = useCallback(async () => {
    if (!state.currentGame) {
      return { isSuccess: false, error: new Error('No game to save') }
    }

    // Add to save queue - ensures saves happen sequentially
    saveQueueRef.current = saveQueueRef.current.then(async () => {
      // Skip if already saving
      if (isSavingRef.current) {
        return { isSuccess: true, skipped: true }
      }

      try {
        isSavingRef.current = true
        dispatch({ type: 'SAVING_GAME' })

        const result = await services.storage.saveGame(state.currentGame)

        if (result.isSuccess) {
          dispatch({ type: 'GAME_SAVED' })
        } else {
          dispatch({ type: 'SAVE_ERROR', error: result.error })
          // Show error toast
          toast.error('Failed to save game: ' + result.error.message, {
            title: 'Save Error',
            icon: '💾'
          })
        }

        isSavingRef.current = false
        return result
      } catch (error) {
        isSavingRef.current = false
        const handledError = ErrorHandler.handle(error, 'useGame.saveGame')
        dispatch({ type: 'SAVE_ERROR', error: handledError.error })
        // Show error toast
        toast.error('Failed to save game: ' + handledError.error.message, {
          title: 'Save Error',
          icon: '💾'
        })
        return { isSuccess: false, error: handledError.error }
      }
    })

    return saveQueueRef.current
  }, [state.currentGame, services.storage])

  // Save on unmount if there are unsaved changes
  useEffect(() => {
    return () => {
      // On unmount, save if needed (synchronous best effort)
      if (state.hasUnsavedChanges && state.currentGame) {
        // Fire and forget - save queue will handle it
        saveGame()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.hasUnsavedChanges])

  const actions = useMemo(() => ({
    async createGame(config) {
      try {
        dispatch({ type: 'LOADING_GAME' })

        // Create new game with initial story
        const game = await Game.createWithInitialStory(config)
        
        // Save immediately
        const saveResult = await services.storage.saveGame(game)
        if (!saveResult.isSuccess) {
          dispatch({ type: 'GAME_ERROR', error: saveResult.error })
          return saveResult
        }

        dispatch({ type: 'GAME_LOADED', game })
        return { isSuccess: true, data: game }
      } catch (error) {
        const handledError = ErrorHandler.handle(error, 'useGame.createGame')
        dispatch({ type: 'GAME_ERROR', error: handledError.error })
        return { isSuccess: false, error: handledError.error }
      }
    },

    async createGameWithAISetup(gameSetup, aiConfig) {
      try {
        dispatch({ type: 'LOADING_GAME' })

        // Create new game with AI-generated initial story
        const game = await Game.createWithAIInitialStory(gameSetup, services.ai, aiConfig)
        
        // Save immediately
        const saveResult = await services.storage.saveGame(game)
        if (!saveResult.isSuccess) {
          dispatch({ type: 'GAME_ERROR', error: saveResult.error })
          return saveResult
        }

        dispatch({ type: 'GAME_LOADED', game })
        return { isSuccess: true, data: game }
      } catch (error) {
        const handledError = ErrorHandler.handle(error, 'useGame.createGameWithAISetup')
        dispatch({ type: 'GAME_ERROR', error: handledError.error })
        return { isSuccess: false, error: handledError.error }
      }
    },

    async loadGame(gameId) {
      try {
        dispatch({ type: 'LOADING_GAME' })
        
        const result = await services.storage.loadGame(gameId)
        
        if (result.isSuccess) {
          dispatch({ type: 'GAME_LOADED', game: result.data })
        } else {
          dispatch({ type: 'GAME_ERROR', error: result.error })
        }
        
        return result
      } catch (error) {
        const handledError = ErrorHandler.handle(error, 'useGame.loadGame')
        dispatch({ type: 'GAME_ERROR', error: handledError.error })
        return { isSuccess: false, error: handledError.error }
      }
    },

    saveGame,

    async makeChoice(choiceIndex) {
      if (!state.currentGame) {
        return { isSuccess: false, error: new Error('No active game') }
      }

      const currentSegment = state.currentGame.story.getCurrentSegment()
      if (!currentSegment || !currentSegment.choices[choiceIndex]) {
        return { isSuccess: false, error: new Error('Invalid choice') }
      }

      try {
        dispatch({ type: 'GENERATING_STORY' })

        const choice = currentSegment.choices[choiceIndex]
        const context = state.currentGame.getAIContext()
        
        // Build prompt using the AI service
        const prompt = services.ai.buildStoryPrompt(choice, context, state.currentGame)
        
        // Retrieve the API key from encrypted storage
        let aiConfigWithKey = { ...state.currentGame.aiConfig }
        if (services.encryption) {
          const decryptResult = await services.encryption.decryptApiKey(state.currentGame.aiConfig.provider)
          if (decryptResult.isSuccess && decryptResult.data) {
            aiConfigWithKey.apiKey = decryptResult.data
          } else {
            dispatch({ type: 'ERROR', error: new Error('API key not found. Please check settings.') })
            return { isSuccess: false, error: new Error('API key not found') }
          }
        }
        
        // Generate story continuation
        const result = await services.ai.generateStory(
          prompt, 
          context, 
          aiConfigWithKey
        )

        if (result.isSuccess) {
          // Add the new story segment
          state.currentGame.addStorySegment(
            result.data.text,
            result.data.choices,
            choice
          )

          dispatch({
            type: 'STORY_GENERATED',
            game: state.currentGame
          })

          // Instant auto-save after story generation (await to ensure it completes)
          await saveGame()
        } else {
          dispatch({ type: 'GENERATION_ERROR', error: result.error })
        }

        return result
      } catch (error) {
        const handledError = ErrorHandler.handle(error, 'useGame.makeChoice')
        dispatch({ type: 'GENERATION_ERROR', error: handledError.error })
        return { isSuccess: false, error: handledError.error }
      }
    },

    async updateCharacter(updates) {
      if (!state.currentGame) return

      Object.keys(updates).forEach(key => {
        if (key in state.currentGame.character) {
          state.currentGame.character[key] = updates[key]
        }
      })

      dispatch({ type: 'GAME_UPDATED', game: state.currentGame })
      await saveGame()
    },

    async addInventoryItem(item) {
      if (!state.currentGame) return

      state.currentGame.character.addItem(item)
      dispatch({ type: 'GAME_UPDATED', game: state.currentGame })
      await saveGame()
    },

    async removeInventoryItem(item) {
      if (!state.currentGame) return

      state.currentGame.character.removeItem(item)
      dispatch({ type: 'GAME_UPDATED', game: state.currentGame })
      await saveGame()
    },

    async setCharacterFlag(key, value) {
      if (!state.currentGame) return

      state.currentGame.character.setFlag(key, value)
      dispatch({ type: 'GAME_UPDATED', game: state.currentGame })
      await saveGame()
    },

    async pauseGame() {
      if (!state.currentGame) return

      state.currentGame.pause()
      dispatch({ type: 'GAME_UPDATED', game: state.currentGame })
      await saveGame()
    },

    resumeGame() {
      if (!state.currentGame) return

      state.currentGame.resume()
      dispatch({ type: 'GAME_UPDATED', game: state.currentGame })
    },

    closeGame() {
      // Save before closing if there are unsaved changes
      if (state.hasUnsavedChanges && state.currentGame) {
        saveGame().then(() => {
          dispatch({ type: 'CLEAR_GAME' })
        })
      } else {
        dispatch({ type: 'CLEAR_GAME' })
      }
    },

    clearError() {
      dispatch({ type: 'CLEAR_ERROR' })
    },

    // Force save (for manual save button)
    async forceSave() {
      return await saveGame()
    }

  }), [state, services, saveGame])

  // Computed values
  const computed = useMemo(() => ({
    canMakeChoice: state.currentGame?.canMakeChoice() || false,
    canSave: state.currentGame?.canSave() || false,
    currentChoices: state.currentGame?.getCurrentChoices() || [],
    gameTitle: state.currentGame?.metadata.title || '',
    characterName: state.currentGame?.character.name || '',
    isPlaying: state.currentGame?.state === 'playing',
    storyText: state.currentGame?.story.getDisplayText() || '',
    storySegments: state.currentGame?.story.segments || [],
    characterStats: state.currentGame?.character.stats || {},
    inventory: state.currentGame?.character.getInventoryList() || [],
    totalTurns: state.currentGame?.story.getTotalTurns() || 0,
    playtime: state.currentGame?.metadata.getFormattedPlaytime() || '0m',
    isValid: state.currentGame?.isValid() || false
  }), [state.currentGame])

  return {
    // State
    ...state,
    
    // Actions
    ...actions,
    
    // Computed values
    ...computed,
    
    // Utility
    hasGame: !!state.currentGame,
    isActive: !state.loading && !state.saving && !state.generating && !!state.currentGame
  }
}

export default useGame