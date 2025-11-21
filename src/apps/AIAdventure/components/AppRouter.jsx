import { useState, useCallback, useEffect, Suspense } from 'react'
import styled from 'styled-components'
import { useApp } from '../../BaseApp.jsx'
import LoadingScreen from './LoadingScreen.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import APIConfigDrawer from './APIConfigDrawer.jsx'

// Lazy load components for better performance
import { lazy } from 'react'

const BrowseView = lazy(() => import('./views/BrowseView.jsx'))
const CreateView = lazy(() => import('./views/CreateView.jsx'))
const GameView = lazy(() => import('./views/GameView.jsx'))
const SettingsView = lazy(() => import('./views/SettingsView.jsx'))

const Container = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.background};
  overflow: hidden;
  position: relative;
`

/**
 * Main router component that manages navigation between different views
 */
function AppRouter({ onTitleChange, fileToOpen, instanceId, windowId, saveState }) {
  const [currentView, setCurrentView] = useState('browse')
  const [currentGameId, setCurrentGameId] = useState(null)
  const [navigationHistory, setNavigationHistory] = useState(['browse'])
  const [isInitialized, setIsInitialized] = useState(false)
  const { getState } = useApp(instanceId, windowId)

  const updateTitle = useCallback((title) => {
    const fullTitle = title ? `${title} - AI Adventure` : 'AI Adventure'
    onTitleChange(fullTitle)
  }, [onTitleChange])

  const navigateTo = useCallback((view, gameId = null, skipTitleUpdate = false) => {
    setNavigationHistory(prev => [...prev, view])
    setCurrentView(view)
    setCurrentGameId(gameId)

    // Update app state with current game ID
    if (view === 'game' && gameId) {
      saveState({ currentGameId: gameId })
    } else if (view !== 'game') {
      // Clear game ID when not in game view
      saveState({ currentGameId: null })
    }

    // Update window title based on view (skip if requested, e.g., during state restoration)
    if (!skipTitleUpdate) {
      switch (view) {
        case 'browse':
          updateTitle('')
          break
        case 'create':
          updateTitle('Create New Adventure')
          break
        case 'game':
          updateTitle('Playing Adventure')
          break
        case 'settings':
          updateTitle('Settings')
          break
        default:
          updateTitle('')
      }
    }
  }, [updateTitle, saveState])

  const navigateBack = useCallback(() => {
    if (navigationHistory.length > 1) {
      const newHistory = [...navigationHistory]
      newHistory.pop() // Remove current view
      const previousView = newHistory[newHistory.length - 1]

      setNavigationHistory(newHistory)
      setCurrentView(previousView)

      // Clear game ID when going back to browse
      if (previousView === 'browse') {
        setCurrentGameId(null)
        saveState({ currentGameId: null })
      }

      // Update title
      switch (previousView) {
        case 'browse':
          updateTitle('')
          break
        case 'create':
          updateTitle('Create New Adventure')
          break
        case 'settings':
          updateTitle('Settings')
          break
        default:
          updateTitle('')
      }
    } else {
      // Default back to browse
      navigateTo('browse')
    }
  }, [navigationHistory, navigateTo, updateTitle, saveState])

  const handleGameCreated = useCallback((gameId) => {
    navigateTo('game', gameId)
  }, [navigateTo])

  const handleGameLoaded = useCallback((gameId) => {
    navigateTo('game', gameId)
  }, [navigateTo])

  // Handle opening a file directly
  useEffect(() => {
    if (fileToOpen) {
      // Extract game ID from file path
      const fileName = fileToOpen.split('/').pop()
      const gameId = fileName.replace('.aiadv', '')
      
      // Navigate directly to game view
      navigateTo('game', gameId)
    }
  }, [fileToOpen, navigateTo])

  // Restore state on mount (after refresh)
  useEffect(() => {
    // Only restore state if no file is being opened directly and we haven't initialized yet
    if (fileToOpen || isInitialized) return

    setIsInitialized(true)

    try {
      const savedState = getState()
      if (savedState && savedState.currentGameId) {
        // Restore game view (skip title update to let GameView set the proper title)
        navigateTo('game', savedState.currentGameId, true)
      }
    } catch (_error) {
      // Fallback to browse view on error
      navigateTo('browse')
    }
  }, [fileToOpen, isInitialized, getState, navigateTo])

  const handleGameClosed = useCallback(() => {
    saveState({ currentGameId: null })
    navigateTo('browse')
  }, [navigateTo, saveState])

  const handleCreateNew = useCallback(() => {
    navigateTo('create')
  }, [navigateTo])

  const handleOpenSettings = useCallback(() => {
    navigateTo('settings')
  }, [navigateTo])

  const renderCurrentView = () => {
    const commonProps = {
      onBack: navigateBack,
      onNavigate: navigateTo
    }

    switch (currentView) {
      case 'browse':
        return (
          <BrowseView
            {...commonProps}
            onCreateNew={handleCreateNew}
            onLoadGame={handleGameLoaded}
            onOpenSettings={handleOpenSettings}
          />
        )

      case 'create':
        return (
          <CreateView
            {...commonProps}
            onGameCreated={handleGameCreated}
            onCancel={() => navigateTo('browse')}
          />
        )

      case 'game':
        if (!currentGameId) {
          // No game ID, redirect to browse
          setTimeout(() => navigateTo('browse'), 0)
          return <LoadingScreen message="Loading game..." />
        }
        return (
          <GameView
            {...commonProps}
            gameId={currentGameId}
            onClose={handleGameClosed}
            onTitleChange={updateTitle}
          />
        )

      case 'settings':
        return (
          <SettingsView
            {...commonProps}
            onClose={() => navigateTo('browse')}
          />
        )

      default:
        return (
          <LoadingScreen 
            message="Unknown view" 
            subtext="Redirecting to main menu..."
          />
        )
    }
  }

  return (
    <Container>
      <ErrorBoundary
        onRetry={() => navigateTo('browse')}
        onGoBack={navigationHistory.length > 1 ? navigateBack : null}
      >
        <Suspense fallback={<LoadingScreen message="Loading..." />}>
          {renderCurrentView()}
        </Suspense>
      </ErrorBoundary>

      {/* Global API Configuration Drawer */}
      <APIConfigDrawer onNavigateToSettings={handleOpenSettings} />
    </Container>
  )
}

export default AppRouter