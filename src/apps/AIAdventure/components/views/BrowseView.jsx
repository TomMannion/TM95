import { useEffect, useState } from 'react'
import styled from 'styled-components'
import { Frame } from '@react95/core'
import { Button } from '../../../../components/shared/ui'
import ListView, { Icon } from '../UI/ListView.jsx'
import APIStatusBadge from '../UI/APIStatusBadge.jsx'
import { useServices } from '../../contexts/ServiceContext.jsx'
import { useGlobalConfig } from '../../contexts/GlobalConfigContext.jsx'
import useGameList from '../../hooks/useGameList'
import LoadingScreen from '../LoadingScreen.jsx'

// Game Launcher Style Container
const Container = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
`

// Decorative Header with game launcher style
const GameHeader = styled.div`
  background: linear-gradient(90deg, #008080 0%, #20b2aa 100%);
  padding: 12px 16px;
  border-bottom: 3px solid #00ced1;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  flex-shrink: 0;
`

const HeaderContent = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`

const Title = styled.h1`
  font-size: ${({ theme }) => theme.fonts?.large || '14px'};
  margin: 0;
  color: #ffffff;
  text-shadow: 2px 2px 2px rgba(0, 0, 0, 0.5);
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
`

// Toolbar for action buttons
const Toolbar = styled.div`
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
  padding: 8px 12px;
  border-bottom: 2px solid;
  border-bottom-color: ${({ theme }) => theme.colors?.borderDark || '#848584'};
  display: flex;
  gap: 8px;
  flex-shrink: 0;

  @media (max-width: 480px) {
    flex-wrap: wrap;
  }
`

// Content area with list
const ContentArea = styled.div`
  flex: 1;
  padding: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  @media (max-width: 480px) {
    padding: 8px;
  }
`

const Section = styled(Frame)`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`

const SectionHeader = styled.div`
  padding: 8px 12px;
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
  border-bottom: 2px solid ${({ theme }) => theme.colors?.borderDark || '#848584'};
  font-weight: bold;
  font-size: ${({ theme }) => theme.fonts?.size?.medium || '11px'};
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  flex-shrink: 0;
`

const ListWrapper = styled.div`
  flex: 1;
  overflow: hidden;
`

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
  color: ${({ theme }) => theme.colors?.textDisabled || '#848584'};
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-size: ${({ theme }) => theme.fonts?.size?.medium || '11px'};
`

const EmptyIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
`

const StatusBar = styled.div`
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
  padding: 4px 8px;
  border-top: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  font-size: ${({ theme }) => theme.fonts?.size?.small || '10px'};
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  display: flex;
  gap: 16px;
  flex-shrink: 0;
`

const StatusItem = styled.div`
  padding: 2px 8px;
  border: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-left-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-bottom-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-right-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  background: ${({ theme }) => theme.colors?.canvas || '#ffffff'};
`

/**
 * Browse saved games view with Windows Explorer-style list
 */
function BrowseView({ onCreateNew, onLoadGame, onOpenSettings }) {
  const services = useServices()
  const gameList = useGameList(services)
  const { openPanel } = useGlobalConfig()
  const [selectedGameId, setSelectedGameId] = useState(null)

  // Refresh game list whenever this view becomes visible
  useEffect(() => {
    gameList.refreshGames()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (gameList.loading && gameList.isEmpty) {
    return <LoadingScreen message="Loading saved games..." />
  }

  const handleCreateNew = () => {
    // Check if API is configured
    if (!services.apiConfig.isConfigured()) {
      openPanel('first-run')
      return
    }

    // API is configured, proceed to create view
    onCreateNew()
  }

  const handleRowClick = (game) => {
    setSelectedGameId(game.id)
  }

  const handleRowDoubleClick = (game) => {
    onLoadGame(game.id)
  }

  const handleDeleteSelected = async () => {
    if (!selectedGameId) return

    if (window.confirm('Are you sure you want to delete this adventure?')) {
      await gameList.deleteGame(selectedGameId)
      setSelectedGameId(null)
    }
  }

  const handleLoadSelected = () => {
    if (!selectedGameId) return
    onLoadGame(selectedGameId)
  }

  // Define columns for the list view
  const columns = [
    {
      key: 'icon',
      label: '',
      width: '40px',
      sortable: false,
      hideMobile: false
    },
    {
      key: 'title',
      label: 'Title',
      width: '2fr',
      sortable: true,
      hideMobile: false
    },
    {
      key: 'genre',
      label: 'Genre',
      width: '1fr',
      sortable: true,
      hideMobile: true
    },
    {
      key: 'turns',
      label: 'Turns',
      width: '80px',
      sortable: true,
      hideMobile: true
    },
    {
      key: 'lastPlayed',
      label: 'Last Played',
      width: '120px',
      sortable: true,
      hideMobile: false
    }
  ]

  // Mobile columns (simplified)
  const mobileColumns = [
    {
      key: 'icon',
      label: '',
      width: '40px'
    },
    {
      key: 'title',
      label: 'Title',
      width: '1fr'
    },
    {
      key: 'lastPlayed',
      label: 'Last Played',
      width: '100px'
    }
  ]

  const renderCell = (columnKey, game) => {
    switch (columnKey) {
      case 'icon':
        return <Icon>🎮</Icon>
      case 'title':
        return game.title
      case 'genre':
        return game.genre
      case 'turns':
        return `${game.turnsPlayed || 0}`
      case 'lastPlayed':
        return game.lastPlayed
      default:
        return game[columnKey]
    }
  }

  const selectedGame = gameList.games.find(g => g.id === selectedGameId)

  return (
    <Container>
      {/* Fixed Game Launcher Header */}
      <GameHeader>
        <HeaderContent>
          <Title>
            <span>🎮</span>
            <span>AI Text Adventure</span>
          </Title>
          <APIStatusBadge />
        </HeaderContent>
      </GameHeader>

      {/* Toolbar with action buttons */}
      <Toolbar>
        <Button onClick={handleCreateNew}>
          Create New Adventure
        </Button>
        <Button
          onClick={handleLoadSelected}
          disabled={!selectedGameId}
        >
          Load Adventure
        </Button>
        <Button
          onClick={handleDeleteSelected}
          disabled={!selectedGameId}
        >
          Delete
        </Button>
        <Button onClick={onOpenSettings} style={{ marginLeft: 'auto' }}>
          Settings
        </Button>
      </Toolbar>

      {/* Content Area */}
      <ContentArea>
        <Section variant="outside">
          <SectionHeader>
            Saved Adventures ({gameList.totalGames})
          </SectionHeader>

          <ListWrapper>
            {gameList.isEmpty ? (
              <EmptyState>
                <EmptyIcon>📁</EmptyIcon>
                <div>No saved adventures yet.</div>
                <div style={{ marginTop: '8px', fontSize: '10px' }}>
                  Create your first adventure to get started!
                </div>
              </EmptyState>
            ) : (
              <ListView
                columns={columns}
                data={gameList.games}
                selectedId={selectedGameId}
                onRowClick={handleRowClick}
                onRowDoubleClick={handleRowDoubleClick}
                renderCell={renderCell}
                mobileColumns={mobileColumns}
              />
            )}
          </ListWrapper>
        </Section>
      </ContentArea>

      {/* Status Bar */}
      <StatusBar>
        <StatusItem>
          {selectedGame
            ? `Selected: ${selectedGame.title}`
            : 'No selection'}
        </StatusItem>
        <StatusItem>
          {gameList.totalGames} adventure{gameList.totalGames !== 1 ? 's' : ''}
        </StatusItem>
      </StatusBar>
    </Container>
  )
}

export default BrowseView
