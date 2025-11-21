import { useEffect, useRef } from 'react'
import styled from 'styled-components'
import { Frame } from '@react95/core'
import { Button } from '../../../../components/shared/ui'
import { useServices } from '../../contexts/ServiceContext.jsx'
import { useGlobalConfig } from '../../contexts/GlobalConfigContext.jsx'
import useGame from '../../hooks/useGame'
import useGameSettings from '../../hooks/useGameSettings'
import LoadingScreen from '../LoadingScreen.jsx'
import TypingAnimation from '../TypingAnimation.jsx'

// Classic Text Adventure Game Container
const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
`

// Retro Game Header (like old adventure game title bars)
const GameHeader = styled.div`
  background: linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 100%);
  padding: 8px 12px;
  border-bottom: 3px solid #8b4513;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`

const GameTitle = styled.div`
  color: #ffd700;
  font-size: ${({ theme }) => theme.fonts?.medium || '12px'};
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-weight: bold;
  text-shadow: 2px 2px 2px rgba(0, 0, 0, 0.8);
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
`

const HeaderActions = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`

const TypingToggle = styled.button`
  padding: 4px 8px;
  font-size: 10px;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  background: ${({ theme, $active }) =>
    $active ? 'rgba(139, 69, 19, 0.8)' : theme.colors?.surfaceRaised || '#c6c6c6'};
  color: ${({ $active }) => ($active ? '#ffd700' : '#0a0a0a')};
  border: 2px solid;
  border-top-color: ${({ theme, $active }) =>
    $active ? '#3d2817' : theme.colors?.borderLightest || '#fefefe'};
  border-left-color: ${({ theme, $active }) =>
    $active ? '#3d2817' : theme.colors?.borderLightest || '#fefefe'};
  border-bottom-color: ${({ theme, $active }) =>
    $active ? '#a0522d' : theme.colors?.borderDarkest || '#0a0a0a'};
  border-right-color: ${({ theme, $active }) =>
    $active ? '#a0522d' : theme.colors?.borderDarkest || '#0a0a0a'};
  cursor: pointer;
  user-select: none;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all 0.1s;

  &:hover {
    filter: brightness(1.1);
  }

  &:active {
    padding-top: 5px;
    padding-bottom: 3px;
  }

  @media (max-width: 480px) {
    font-size: 9px;
    padding: 3px 6px;
  }
`

// Main story display area (like a classic terminal/text display)
const StoryArea = styled.div`
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  min-height: 0;
  background: ${({ theme }) => theme.colors?.canvas || '#ffffff'};
  border: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-left-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-bottom-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-right-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  margin: 8px;
  box-shadow: inset 2px 2px 4px rgba(0, 0, 0, 0.2);

  @media (max-width: 480px) {
    margin: 4px;
    padding: 12px;
  }
`

const StoryText = styled.div`
  line-height: 1.5;
  margin-bottom: 16px;
  white-space: pre-wrap;
  color: ${({ theme }) => theme.colors?.text || '#0a0a0a'};
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-size: ${({ theme }) => theme.fonts?.medium || '11px'};

  ${({ $isRecent }) => $isRecent && `
    background: linear-gradient(
      to right,
      rgba(255, 215, 0, 0.15) 0%,
      rgba(255, 215, 0, 0.08) 70%,
      transparent 100%
    );
    border-left: 4px solid #ffd700;
    padding: 12px;
    padding-left: 16px;
    margin-left: -4px;
    margin-bottom: 20px;
    box-shadow: 0 2px 8px rgba(139, 69, 19, 0.15);
    animation: recentSegmentPulse 2s ease-out forwards;
  `}

  @keyframes recentSegmentPulse {
    0% {
      background: linear-gradient(to right, rgba(255, 215, 0, 0.3) 0%, rgba(255, 215, 0, 0.15) 70%, transparent 100%);
      box-shadow: 0 2px 12px rgba(139, 69, 19, 0.25);
    }
    100% {
      background: linear-gradient(to right, rgba(255, 215, 0, 0.15) 0%, rgba(255, 215, 0, 0.08) 70%, transparent 100%);
      box-shadow: 0 2px 8px rgba(139, 69, 19, 0.15);
    }
  }
`


const DividerContainer = styled.div`
  margin: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const ChoiceDivider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 12px 0;
`

const DividerLine = styled.div`
  flex: 1;
  height: 2px;
  background: linear-gradient(90deg,
    transparent 0%,
    ${({ theme }) => theme.colors?.borderDark || '#848584'} 50%,
    transparent 100%);
`

const ChoiceBadge = styled.div`
  padding: 6px 12px;
  background: linear-gradient(180deg, #8b4513 0%, #654321 100%);
  color: #ffd700;
  font-size: ${({ theme }) => theme.fonts?.small || '10px'};
  font-weight: bold;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border: 2px solid;
  border-top-color: #a0522d;
  border-left-color: #a0522d;
  border-bottom-color: #3d2817;
  border-right-color: #3d2817;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;

  &:before {
    content: '⚔️';
    flex-shrink: 0;
  }

  @media (max-width: 768px) {
    white-space: normal;
    text-align: center;
    padding: 6px 8px;
    font-size: 9px;
    letter-spacing: 0.3px;
    max-width: 200px;
  }

  @media (max-width: 480px) {
    max-width: 150px;
    font-size: 8px;
    padding: 4px 6px;
  }
`

// Game interaction panel (like command/choice area in old games)
const GamePanel = styled.div`
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
  border-top: 2px solid ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  padding: 12px;
  max-height: 40vh;
  overflow-y: auto;
  flex-shrink: 0;

  @media (max-width: 480px) {
    max-height: 50vh;
  }
`

const CurrentSegmentSection = styled.div`
  margin-bottom: 12px;
  padding: 12px;
  background: ${({ theme }) => theme.colors?.canvas || '#ffffff'};
  border: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-left-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-bottom-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-right-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  box-shadow: inset 1px 1px 2px rgba(0, 0, 0, 0.1);
`

const SectionLabel = styled.div`
  font-size: ${({ theme }) => theme.fonts?.small || '10px'};
  color: #8b4513;
  margin-bottom: 8px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
`

const CurrentSegmentText = styled.div`
  line-height: 1.5;
  white-space: pre-wrap;
  color: ${({ theme }) => theme.colors?.text || '#0a0a0a'};
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-size: ${({ theme }) => theme.fonts?.medium || '11px'};
`

const ChoicesSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`

const ChoiceButton = styled(Button)`
  text-align: left;
  padding: 8px 12px;
  width: 100%;
  justify-content: flex-start;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};

  &:before {
    content: '▶ ';
    color: #8b4513;
    margin-right: 6px;
  }

  @media (max-width: 480px) {
    min-height: 44px;
  }
`

const GeneratingIndicator = styled.div`
  text-align: center;
  padding: 16px;
  color: #8b4513;
  font-style: italic;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
`

// Retro game-style status bar with recessed panels
const StatusBar = styled.div`
  padding: 4px 8px;
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
  border-top: 2px solid ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: ${({ theme }) => theme.fonts?.small || '10px'};
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  flex-shrink: 0;
  flex-wrap: wrap;

  @media (max-width: 480px) {
    font-size: 9px;
    padding: 4px;
    gap: 4px;
  }
`

const StatusPanel = styled.div`
  padding: 3px 8px;
  background: ${({ theme }) => theme.colors?.canvas || '#ffffff'};
  border: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-left-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-bottom-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-right-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  box-shadow: inset 1px 1px 1px rgba(0, 0, 0, 0.15);
  white-space: nowrap;

  @media (max-width: 480px) {
    padding: 2px 6px;
    font-size: 9px;
  }
`

const StatusPanels = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  flex: 1;

  @media (max-width: 480px) {
    gap: 4px;
  }
`

const ErrorMessage = styled.div`
  color: ${({ theme }) => theme.colors?.error || '#800000'};
  background: rgba(255, 0, 0, 0.1);
  border: 2px solid ${({ theme }) => theme.colors?.error || '#800000'};
  padding: 12px;
  margin: 12px 0;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`

/**
 * Game playing view with retro text adventure aesthetic
 */
function GameView({ gameId, onClose, onTitleChange }) {
  const services = useServices()
  const gameSettings = useGameSettings(services)
  const game = useGame(services, gameSettings)
  const { openPanel } = useGlobalConfig()
  const storyAreaRef = useRef(null)

  useEffect(() => {
    if (gameId) {
      game.loadGame(gameId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId])

  useEffect(() => {
    if (game.gameTitle) {
      onTitleChange(game.gameTitle)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.gameTitle])

  // Auto-open API configuration panel when API errors occur
  useEffect(() => {
    if (game.error && game.error.message) {
      const errorMsg = game.error.message.toLowerCase()
      // Check if error is API-related
      if (errorMsg.includes('api key') || errorMsg.includes('api error') || errorMsg.includes('authentication')) {
        openPanel('error', game.error.message)
      }
    }
  }, [game.error, openPanel])

  // Auto-scroll to bottom when new story segments are added
  useEffect(() => {
    if (!game.generating && game.storySegments.length > 0) {
      const scrollTimer = setTimeout(() => {
        if (storyAreaRef.current) {
          storyAreaRef.current.scrollTo({
            top: storyAreaRef.current.scrollHeight,
            behavior: 'smooth'
          })
        }
      }, 150)

      return () => clearTimeout(scrollTimer)
    }
  }, [game.storySegments.length, game.generating])


  const handleMakeChoice = async (choiceIndex) => {
    await game.makeChoice(choiceIndex)
  }

  const handleCloseGame = () => {
    game.closeGame()
    onClose()
  }

  // Format last saved time
  const getLastSavedText = () => {
    if (!game.lastSavedAt) return '•'

    const savedDate = new Date(game.lastSavedAt)
    const now = new Date()
    const diffSeconds = Math.floor((now - savedDate) / 1000)

    if (diffSeconds < 5) return '✓ Saved'
    if (diffSeconds < 60) return `✓ ${diffSeconds}s`
    if (diffSeconds < 3600) return `✓ ${Math.floor(diffSeconds / 60)}m`
    return `✓ ${Math.floor(diffSeconds / 3600)}h`
  }

  if (game.loading) {
    return <LoadingScreen message="Loading game..." />
  }

  if (game.error && !game.hasGame) {
    return (
      <Container>
        <StoryArea>
          <ErrorMessage>
            <div>Error: {game.error.message}</div>
            <div>
              <Button size="sm" onClick={() => game.clearError()}>
                Try Again
              </Button>
              <Button size="sm" onClick={onClose} style={{ marginLeft: '8px' }}>
                Go Back
              </Button>
            </div>
          </ErrorMessage>
        </StoryArea>
      </Container>
    )
  }

  if (!game.hasGame) {
    return <LoadingScreen message="No game loaded" subtext="Redirecting..." />
  }

  const currentSegment = game.storySegments[game.storySegments.length - 1]

  return (
    <Container>
      {/* Retro Game Header */}
      <GameHeader>
        <GameTitle>
          <span>📖</span>
          <span>{game.gameTitle || 'Adventure'}</span>
        </GameTitle>
        <HeaderActions>
          <TypingToggle
            $active={gameSettings.settings.animations}
            onClick={() => gameSettings.updateSetting('animations', !gameSettings.settings.animations)}
            title={gameSettings.settings.animations ? 'Typing animation ON' : 'Typing animation OFF'}
          >
            {gameSettings.settings.animations ? '📝' : '⚡'}
            <span>{gameSettings.settings.animations ? 'Typing' : 'Instant'}</span>
          </TypingToggle>
          <Button size="sm" onClick={handleCloseGame}>
            Close
          </Button>
        </HeaderActions>
      </GameHeader>

      {/* Story History Area - Scrollable Terminal-like Display */}
      <StoryArea ref={storyAreaRef}>
        {game.storySegments.slice(0, -1).map((segment, index) => {
          const isRecentSegment = index === game.storySegments.length - 2
          const nextSegment = game.storySegments[index + 1]
          const showDivider = index < game.storySegments.length - 2

          return (
            <div key={`${segment.timestamp}-${segment.segmentIndex}`}>
              <StoryText $isRecent={isRecentSegment}>{segment.text}</StoryText>
              {showDivider && (
                <DividerContainer>
                  {nextSegment?.playerChoice ? (
                    <ChoiceDivider>
                      <DividerLine />
                      <ChoiceBadge>{nextSegment.playerChoice}</ChoiceBadge>
                      <DividerLine />
                    </ChoiceDivider>
                  ) : (
                    <DividerLine />
                  )}
                </DividerContainer>
              )}
            </div>
          )
        })}
      </StoryArea>

      {/* Game Interaction Panel */}
      <GamePanel>
        {/* Current Segment Display */}
        {currentSegment && (
          <CurrentSegmentSection>
            <SectionLabel>📜 Current Story</SectionLabel>
            <CurrentSegmentText>
              <TypingAnimation
                text={currentSegment.text}
                enabled={gameSettings.settings.animations}
                speed={25}
              />
            </CurrentSegmentText>
          </CurrentSegmentSection>
        )}

        {/* AI Generating Indicator */}
        {game.generating && (
          <GeneratingIndicator>
            <span>🤖</span>
            <span>The game master is thinking...</span>
          </GeneratingIndicator>
        )}

        {/* Choice Buttons */}
        {game.canMakeChoice && currentSegment && currentSegment.choices && (
          <ChoicesSection>
            <SectionLabel>⚔️ Your Actions</SectionLabel>
            {currentSegment.choices.map((choice, index) => (
              <ChoiceButton
                key={index}
                onClick={() => handleMakeChoice(index)}
                disabled={game.generating}
                size="sm"
              >
                {choice}
              </ChoiceButton>
            ))}
          </ChoicesSection>
        )}

        {/* Error Display */}
        {game.error && (
          <ErrorMessage>
            <div>{game.error.message}</div>
            <Button
              size="sm"
              onClick={() => game.clearError()}
            >
              Dismiss
            </Button>
          </ErrorMessage>
        )}
      </GamePanel>

      {/* Retro Status Bar with Windows 95 Panels */}
      <StatusBar>
        <StatusPanels>
          <StatusPanel>👤 {game.characterName}</StatusPanel>
          <StatusPanel>🎲 Turn {game.totalTurns}</StatusPanel>
          <StatusPanel style={{
            color: game.saving ? '#0000ff' : (game.lastSavedAt ? '#008000' : '#808080')
          }}>
            {game.saving ? '💾 Saving...' : getLastSavedText()}
          </StatusPanel>
        </StatusPanels>
      </StatusBar>
    </Container>
  )
}

export default GameView
