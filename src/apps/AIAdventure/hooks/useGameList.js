import { useState, useCallback, useEffect, useRef } from 'react'
import ErrorHandler from '../utils/ErrorHandler.js'

/**
 * Custom hook for managing the list of saved games
 */
const useGameList = (services) => {
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastRefresh, setLastRefresh] = useState(null)
  const refreshTimeoutRef = useRef(null)

  const refreshGames = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const result = await services.storage.listGames()

      if (result.isSuccess) {
        setGames(result.data.games || [])
        setLastRefresh(new Date().toISOString())


        // Log any failures but don't fail the whole operation
        // Error silently handled
      } else {
        setError(result.error)
        ErrorHandler.handle(result.error, 'useGameList.refreshGames')
      }
    } catch (error) {
      const handledError = ErrorHandler.handle(error, 'useGameList.refreshGames')
      setError(handledError.error)
    } finally {
      setLoading(false)
    }
  }, [services])

  const deleteGame = useCallback(async (gameId) => {
    try {
      const result = await services.storage.deleteGame(gameId)
      
      if (result.isSuccess) {
        // Remove from local state immediately for better UX
        setGames(prevGames => prevGames.filter(game => game.id !== gameId))
        
        // Refresh the full list to ensure consistency
        setTimeout(refreshGames, 100)
      } else {
        ErrorHandler.handle(result.error, 'useGameList.deleteGame')
        setError(result.error)
      }
      
      return result
    } catch (error) {
      const handledError = ErrorHandler.handle(error, 'useGameList.deleteGame')
      setError(handledError.error)
      return { isSuccess: false, error: handledError.error }
    }
  }, [services, refreshGames])

  const exportGame = useCallback(async (gameId, exportPath) => {
    try {
      const result = await services.storage.exportGame(gameId, exportPath)
      
      if (!result.isSuccess) {
        ErrorHandler.handle(result.error, 'useGameList.exportGame')
        setError(result.error)
      }
      
      return result
    } catch (error) {
      const handledError = ErrorHandler.handle(error, 'useGameList.exportGame')
      setError(handledError.error)
      return { isSuccess: false, error: handledError.error }
    }
  }, [services])

  const importGame = useCallback(async (importPath) => {
    try {
      const result = await services.storage.importGame(importPath)
      
      if (result.isSuccess) {
        // Refresh games list to show the imported game
        await refreshGames()
      } else {
        ErrorHandler.handle(result.error, 'useGameList.importGame')
        setError(result.error)
      }
      
      return result
    } catch (error) {
      const handledError = ErrorHandler.handle(error, 'useGameList.importGame')
      setError(handledError.error)
      return { isSuccess: false, error: handledError.error }
    }
  }, [services, refreshGames])

  const getGameById = useCallback((gameId) => {
    return games.find(game => game.id === gameId) || null
  }, [games])

  const getGamesByGenre = useCallback((genre) => {
    return games.filter(game => 
      game.genre && game.genre.toLowerCase() === genre.toLowerCase()
    )
  }, [games])

  const getRecentGames = useCallback((limit = 5) => {
    return games
      .sort((a, b) => new Date(b.lastPlayed) - new Date(a.lastPlayed))
      .slice(0, limit)
  }, [games])

  const searchGames = useCallback((query) => {
    if (!query || query.trim().length === 0) {
      return games
    }

    const lowerQuery = query.toLowerCase()
    return games.filter(game => 
      game.title.toLowerCase().includes(lowerQuery) ||
      game.character.toLowerCase().includes(lowerQuery) ||
      game.genre.toLowerCase().includes(lowerQuery)
    )
  }, [games])

  const getStorageStats = useCallback(async () => {
    try {
      const result = await services.storage.getStorageStats()
      return result
    } catch (error) {
      const handledError = ErrorHandler.handle(error, 'useGameList.getStorageStats')
      return { isSuccess: false, error: handledError.error }
    }
  }, [services])

  const cleanupOldBackups = useCallback(async () => {
    try {
      const result = await services.storage.cleanupBackups()

      if (!result.isSuccess) {
        ErrorHandler.handle(result.error, 'useGameList.cleanupOldBackups')
      }
      
      return result
    } catch (error) {
      const handledError = ErrorHandler.handle(error, 'useGameList.cleanupOldBackups')
      return { isSuccess: false, error: handledError.error }
    }
  }, [services])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Auto-refresh functionality
  const scheduleRefresh = useCallback((delayMs = 0) => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current)
    }

    refreshTimeoutRef.current = setTimeout(refreshGames, delayMs)
  }, [refreshGames])

  // Initial load
  useEffect(() => {
    refreshGames()

    // Cleanup timeout on unmount
    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Group games by various criteria for display
  const groupedGames = useCallback(() => {
    const grouped = {
      recent: getRecentGames(3),
      byGenre: {},
      all: games
    }

    // Group by genre
    games.forEach(game => {
      const genre = game.genre || 'Unknown'
      if (!grouped.byGenre[genre]) {
        grouped.byGenre[genre] = []
      }
      grouped.byGenre[genre].push(game)
    })

    return grouped
  }, [games, getRecentGames])

  return {
    // State
    games,
    loading,
    error,
    lastRefresh,

    // Actions
    refreshGames,
    deleteGame,
    exportGame,
    importGame,
    clearError,
    scheduleRefresh,
    cleanupOldBackups,

    // Queries
    getGameById,
    getGamesByGenre,
    getRecentGames,
    searchGames,
    getStorageStats,
    groupedGames,

    // Computed values
    totalGames: games.length,
    hasGames: games.length > 0,
    isEmpty: games.length === 0 && !loading,
    genres: [...new Set(games.map(game => game.genre).filter(Boolean))],
    
    // Utility
    isRefreshing: loading,
    needsRefresh: !lastRefresh || (Date.now() - new Date(lastRefresh).getTime()) > 300000 // 5 minutes
  }
}

export default useGameList