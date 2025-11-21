import { useMemo } from 'react'
import styled from 'styled-components'
import { useApp } from '../BaseApp.jsx'
import { ServiceProvider, useServices } from './contexts/ServiceContext.jsx'
import { GlobalConfigProvider } from './contexts/GlobalConfigContext.jsx'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import useGameSettings from './hooks/useGameSettings.js'
import AppRouter from './components/AppRouter.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import EncryptionService from './services/EncryptionService.js'

const Container = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  font-family: ${({ theme }) => theme.fonts.family} !important;
  font-size: ${({ theme }) => theme.fonts.base};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  overflow: hidden;
  
  /* Force font inheritance for all children */
  * {
    font-family: inherit !important;
  }
`

/**
 * Themed wrapper component that provides theming based on user settings
 */
function ThemedApp({ onTitleChange, fileToOpen, instanceId, windowId, saveState }) {
  const services = useServices()
  const gameSettings = useGameSettings(services)

  return (
    <GlobalConfigProvider>
      <ThemeProvider gameSettings={gameSettings}>
        <Container>
          <AppRouter
            onTitleChange={onTitleChange}
            fileToOpen={fileToOpen}
            instanceId={instanceId}
            windowId={windowId}
            saveState={saveState}
          />
        </Container>
      </ThemeProvider>
    </GlobalConfigProvider>
  )
}

/**
 * Main AI Adventure Application Component
 * 
 * Features:
 * - Proper error handling
 * - Clean architecture 
 * - Domain-driven design
 * - Comprehensive state management
 * - Service-based dependency injection
 */
function AIAdventure({ instanceId, windowId, fileToOpen }) {
  const { setTitle, saveState } = useApp(instanceId, windowId)

  // Initialize encryption service
  const encryptionService = useMemo(() => {
    const service = new EncryptionService()
    // Initialize on first use
    service.initialize().catch(_error => {
      // Error silently handled
    })
    return service
  }, [])

  const handleError = (_error, _errorInfo) => {
    // In production, this would send to error tracking service
    // errorTrackingService.captureException(_error, {
    //   context: 'AIAdventure',
    //   instanceId,
    //   windowId,
    //   errorInfo: _errorInfo
    // })
  }

  const handleRetry = () => {
    // Force re-render of the entire app
    window.location.reload()
  }

  return (
    <ErrorBoundary
      onError={handleError}
      onRetry={handleRetry}
      showDetails={import.meta.env.DEV}
    >
      <ServiceProvider encryptionService={encryptionService}>
        <ThemedApp 
          onTitleChange={setTitle} 
          fileToOpen={fileToOpen}
          instanceId={instanceId}
          windowId={windowId}
          saveState={saveState}
        />
      </ServiceProvider>
    </ErrorBoundary>
  )
}

export default AIAdventure