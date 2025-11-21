import { useState, useEffect } from 'react'
import { Input } from '@react95/core'
import { Button } from '../../../../components/shared/ui'
import StyledSelect from '../UI/StyledSelect.jsx'
import StyledTextarea from '../UI/StyledTextarea.jsx'
import APIStatusBadge from '../UI/APIStatusBadge.jsx'
import { useServices } from '../../contexts/ServiceContext.jsx'
import { useGlobalConfig } from '../../contexts/GlobalConfigContext.jsx'
import useAIConfiguration from '../../hooks/useAIConfiguration'
import useGame from '../../hooks/useGame'
import useGameSettings from '../../hooks/useGameSettings'
import LoadingScreen from '../LoadingScreen.jsx'
import GameSetup from '../../domain/GameSetup.js'
import SelectionStep from './CreateView/components/SelectionStep.jsx'
import {
  Container,
  GameHeader,
  HeaderContent,
  Title,
  ScrollableContent,
  FixedFooter,
  Section,
  SectionTitle,
  FormRow,
  ButtonGroup
} from './CreateView/styles/CreateView.styles'
import { StepIndicator, StepDot } from './CreateView/styles/StepIndicator.styles'
import {
  ErrorMessage,
  QuotaErrorMessage,
  CountdownTimer
} from './CreateView/styles/ErrorMessage.styles'

/**
 * Enhanced Create new game view with AI-generated setup
 */
function CreateView({ onGameCreated, onCancel }) {
  const services = useServices()
  const aiConfig = useAIConfiguration(services, services.encryption)
  const gameSettings = useGameSettings(services)
  const game = useGame(services, gameSettings)
  const { openPanel } = useGlobalConfig()

  // Multi-step state
  const [currentStep, setCurrentStep] = useState(1) // 1: Basic, 2: Subgenre, 3: Writing Style, 4: Setting, 5: Character, 6: Create
  const [basicInput, setBasicInput] = useState({
    genre: 'Fantasy',
    premise: ''
  })

  const [gameSetup, setGameSetup] = useState(null)

  // Stage-specific loading states
  const [generatingSubgenres, setGeneratingSubgenres] = useState(false)
  const [generatingWritingStyles, setGeneratingWritingStyles] = useState(false)
  const [generatingSettings, setGeneratingSettings] = useState(false)
  const [generatingCharacters, setGeneratingCharacters] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState(null)
  const [quotaError, setQuotaError] = useState(null)
  const [retryCountdown, setRetryCountdown] = useState(0)

  // Auto-open API configuration panel when API errors occur
  useEffect(() => {
    if (error && typeof error === 'string') {
      const errorMsg = error.toLowerCase()
      // Check if error is API-related
      if (errorMsg.includes('api key') || errorMsg.includes('api error') || errorMsg.includes('authentication') || errorMsg.includes('configure ai')) {
        openPanel('error', error)
      }
    }
  }, [error, openPanel])

  // Countdown timer for quota retry
  useEffect(() => {
    let timer
    if (retryCountdown > 0) {
      timer = setInterval(() => {
        setRetryCountdown(prev => {
          if (prev <= 1) {
            setQuotaError(null)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [retryCountdown])

  const handleQuotaError = (error) => {
    if (error.isQuotaError) {
      setQuotaError(error)
      setRetryCountdown(error.retryAfter || 60)
      setError(null)
    } else {
      setError(error.message)
      setQuotaError(null)
      setRetryCountdown(0)
    }
  }

  const handleBasicInputChange = (field, value) => {
    setBasicInput(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleGenerateSubgenres = async () => {
    if (!aiConfig.isValid) {
      setError('Please configure AI settings first')
      return
    }

    setGeneratingSubgenres(true)
    setError(null)
    setQuotaError(null)
    setCurrentStep(2)

    try {
      const setupInput = {
        ...basicInput,
        config: aiConfig.getAIConfig()
      }

      const result = await services.ai.generateSubgenres(setupInput, gameSetup?.subgenreOptions)

      if (result.isSuccess) {
        const setup = new GameSetup(basicInput.genre, basicInput.premise)
        setup.subgenreOptions = result.data.subgenreOptions
        setGameSetup(setup)
      } else {
        handleQuotaError(result.error)
        setCurrentStep(1)
      }
    } catch (err) {
      handleQuotaError(err)
      setCurrentStep(1)
    } finally {
      setGeneratingSubgenres(false)
    }
  }

  const handleSubgenreSelection = async (selectedSubgenre) => {
    if (!gameSetup) return
    
    setGameSetup(prev => {
      const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
      newSetup.selectSubgenre(selectedSubgenre)
      return newSetup
    })
    
    // Generate writing styles based on selected subgenre
    setGeneratingWritingStyles(true)
    setError(null)
    setCurrentStep(3)

    try {
      const setupInput = {
        ...basicInput,
        config: aiConfig.getAIConfig()
      }

      const result = await services.ai.generateWritingStyles(setupInput, selectedSubgenre, gameSetup?.writingStyleOptions)

      if (result.isSuccess) {
        setGameSetup(prev => {
          const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
          newSetup.writingStyleOptions = result.data.writingStyleOptions
          return newSetup
        })
      } else {
        handleQuotaError(result.error)
        setCurrentStep(2)
      }
    } catch (err) {
      handleQuotaError(new Error(`Failed to generate writing styles: ${err.message}`))
      setCurrentStep(2)
    } finally {
      setGeneratingWritingStyles(false)
    }
  }

  const handleWritingStyleSelection = async (selectedWritingStyle) => {
    if (!gameSetup) return
    
    setGameSetup(prev => {
      const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
      newSetup.selectWritingStyle(selectedWritingStyle)
      return newSetup
    })
    
    // Generate settings based on subgenre + writing style
    setGeneratingSettings(true)
    setError(null)
    setCurrentStep(4)

    try {
      const setupInput = {
        ...basicInput,
        config: aiConfig.getAIConfig()
      }

      const result = await services.ai.generateSettings(setupInput, gameSetup.selectedSubgenre, selectedWritingStyle, gameSetup?.settingOptions)

      if (result.isSuccess) {
        setGameSetup(prev => {
          const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
          newSetup.settingOptions = result.data.settingOptions
          return newSetup
        })
      } else {
        handleQuotaError(result.error)
        setCurrentStep(3)
      }
    } catch (err) {
      handleQuotaError(new Error(`Failed to generate settings: ${err.message}`))
      setCurrentStep(3)
    } finally {
      setGeneratingSettings(false)
    }
  }

  const handleSettingSelection = async (selectedSetting) => {
    if (!gameSetup) return
    
    setGameSetup(prev => {
      const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
      newSetup.selectSetting(selectedSetting)
      return newSetup
    })
    
    // Generate character names based on all previous selections
    setGeneratingCharacters(true)
    setError(null)
    setCurrentStep(5)

    try {
      const setupInput = {
        ...basicInput,
        config: aiConfig.getAIConfig()
      }

      const result = await services.ai.generateCharacterNames(
        setupInput, 
        gameSetup.selectedSubgenre, 
        gameSetup.selectedWritingStyle, 
        selectedSetting,
        gameSetup?.characterNameOptions
      )

      if (result.isSuccess) {
        setGameSetup(prev => {
          const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
          newSetup.characterNameOptions = result.data.characterNameOptions
          return newSetup
        })
      } else {
        handleQuotaError(result.error)
        setCurrentStep(4)
      }
    } catch (err) {
      handleQuotaError(new Error(`Failed to generate character names: ${err.message}`))
      setCurrentStep(4)
    } finally {
      setGeneratingCharacters(false)
    }
  }


  const handleCreateGame = async () => {
    if (!gameSetup.isComplete()) {
      setError('Please complete all setup fields')
      return
    }

    setIsCreating(true)
    setError(null)
    setCurrentStep(6)

    try {
      const result = await game.createGameWithAISetup(gameSetup, aiConfig.getAIConfig())

      if (result.isSuccess) {
        onGameCreated(result.data.id)
      } else {
        handleQuotaError(result.error)
        setCurrentStep(5)
      }
    } catch (err) {
      handleQuotaError(new Error(`Failed to create game: ${err.message}`))
      setCurrentStep(5)
    } finally {
      setIsCreating(false)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
      setError(null)
    }
  }

  const handleRegenerateCurrentStage = async () => {
    setError(null)
    
    if (currentStep === 2) {
      await handleGenerateSubgenres()
    } else if (currentStep === 3 && gameSetup?.selectedSubgenre) {
      await handleSubgenreSelection(gameSetup.selectedSubgenre)
    } else if (currentStep === 4 && gameSetup?.selectedWritingStyle) {
      await handleWritingStyleSelection(gameSetup.selectedWritingStyle)
    } else if (currentStep === 5 && gameSetup?.selectedSetting) {
      await handleSettingSelection(gameSetup.selectedSetting)
    }
  }

  // Helper to get previous choices as data array
  const getPreviousChoices = () => {
    if (!gameSetup) return []

    const choices = []

    if (gameSetup.selectedSubgenre) {
      choices.push({ label: 'Subgenre', value: gameSetup.selectedSubgenre })
    }
    if (gameSetup.selectedWritingStyle) {
      choices.push({ label: 'Writing Style', value: gameSetup.selectedWritingStyle })
    }
    if (gameSetup.selectedSetting) {
      choices.push({ label: 'Setting', value: gameSetup.selectedSetting })
    }
    if (gameSetup.characterName) {
      choices.push({ label: 'Character', value: gameSetup.characterName })
    }

    return choices
  }

  // Loading states
  if (currentStep === 2 && generatingSubgenres) {
    return (
      <LoadingScreen 
        message="AI is generating subgenres..." 
        subtext="Creating diverse adventure types for your genre..."
      />
    )
  }

  if (currentStep === 3 && generatingWritingStyles) {
    return (
      <LoadingScreen 
        message="AI is generating writing styles..." 
        subtext="Crafting narrative approaches for your subgenre..."
      />
    )
  }

  if (currentStep === 4 && generatingSettings) {
    return (
      <LoadingScreen 
        message="AI is generating settings..." 
        subtext="Creating atmospheric locations for your story..."
      />
    )
  }

  if (currentStep === 5 && generatingCharacters) {
    return (
      <LoadingScreen 
        message="AI is generating character names..." 
        subtext="Creating fitting characters for your adventure..."
      />
    )
  }

  if (currentStep === 6 && isCreating) {
    return (
      <LoadingScreen 
        message="Creating your adventure..." 
        subtext="Generating the opening story..."
      />
    )
  }

  return (
    <Container>
      {/* Fixed Game Launcher Header */}
      <GameHeader>
        <HeaderContent>
          <Title>
            <span>🎮</span>
            <span>Create New Adventure</span>
          </Title>
          <APIStatusBadge />
        </HeaderContent>
      </GameHeader>

      {/* Step Progress Indicator */}
      <StepIndicator>
        <StepDot $completed={currentStep > 1} $active={currentStep === 1} />
        <StepDot $completed={currentStep > 2} $active={currentStep === 2} />
        <StepDot $completed={currentStep > 3} $active={currentStep === 3} />
        <StepDot $completed={currentStep > 4} $active={currentStep === 4} />
        <StepDot $completed={currentStep > 5} $active={currentStep === 5} />
        <StepDot $completed={currentStep > 6} $active={currentStep === 6} />
      </StepIndicator>

      {/* Scrollable Content */}
      <ScrollableContent>

      {/* Step 1: Basic Input */}
      {currentStep === 1 && (
        <>
          <Section variant="outside">
            <SectionTitle>Basic Adventure Details</SectionTitle>
            
            <FormRow>
              <label>Genre:</label>
              <StyledSelect
                value={basicInput.genre}
                onChange={(e) => handleBasicInputChange('genre', e.target.value)}
                fullWidth
                options={[
                  { value: 'Fantasy', label: '🏰 Fantasy' },
                  { value: 'Sci-Fi', label: '🚀 Sci-Fi' },
                  { value: 'Mystery', label: '🔍 Mystery' },
                  { value: 'Horror', label: '👻 Horror' },
                  { value: 'Romance', label: '💖 Romance' },
                  { value: 'Western', label: '🤠 Western' }
                ]}
              />
            </FormRow>

            <FormRow>
              <label>Story Premise (Optional):</label>
              <StyledTextarea
                value={basicInput.premise}
                onChange={(e) => handleBasicInputChange('premise', e.target.value)}
                placeholder="Describe your adventure idea (AI will enhance this)..."
                minHeight="60px"
                maxLength={500}
                fullWidth
              />
            </FormRow>
          </Section>

          <Section variant="outside">
            <SectionTitle>AI Configuration</SectionTitle>
            
            {aiConfig.isValid ? (
              <div>
                <div style={{ fontSize: '11px', marginBottom: '8px' }}>
                  ✅ {aiConfig.config.provider} - {aiConfig.config.model}
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '11px', color: '#800000', marginBottom: '8px' }}>
                  ⚠️ AI configuration required to create adventures
                </div>
                <div style={{ fontSize: '10px', marginBottom: '8px' }}>
                  Please go to Settings to configure your AI provider and API key.
                </div>
              </div>
            )}
          </Section>
        </>
      )}

      {/* Add similar wrap for all other steps... */}

      {/* Step 2: Subgenre Selection */}
      {currentStep === 2 && gameSetup && gameSetup.subgenreOptions.length > 0 && (
        <SelectionStep
          title="Choose a Subgenre"
          description={`Select the type of ${basicInput.genre.toLowerCase()} adventure you want to experience:`}
          options={gameSetup.subgenreOptions}
          selectedValue={gameSetup.selectedSubgenre}
          onOptionClick={handleSubgenreSelection}
          customInputLabel="Or enter custom subgenre:"
          customInputPlaceholder="Custom subgenre..."
          customInputValue={gameSetup.selectedSubgenre}
          onCustomInputChange={(value) => {
            setGameSetup(prev => {
              const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
              newSetup.selectSubgenre(value)
              return newSetup
            })
          }}
          previousChoices={getPreviousChoices()}
        />
      )}

      {/* Step 3: Writing Style Selection */}
      {currentStep === 3 && gameSetup && gameSetup.writingStyleOptions.length > 0 && (
        <SelectionStep
          title="Choose Writing Style"
          description={`Select the narrative style for your ${gameSetup.selectedSubgenre} adventure:`}
          options={gameSetup.writingStyleOptions}
          selectedValue={gameSetup.selectedWritingStyle}
          onOptionClick={handleWritingStyleSelection}
          customInputLabel="Or enter custom writing style:"
          customInputPlaceholder="Custom writing style..."
          customInputValue={gameSetup.selectedWritingStyle}
          onCustomInputChange={(value) => {
            setGameSetup(prev => {
              const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
              newSetup.selectWritingStyle(value)
              return newSetup
            })
          }}
          previousChoices={getPreviousChoices()}
        />
      )}

      {/* Step 4: Setting Selection */}
      {currentStep === 4 && gameSetup && gameSetup.settingOptions.length > 0 && (
        <SelectionStep
          title="Choose Setting"
          description={`Select the setting for your ${gameSetup.selectedSubgenre} adventure:`}
          options={gameSetup.settingOptions}
          selectedValue={gameSetup.selectedSetting}
          onOptionClick={handleSettingSelection}
          customInputLabel="Or enter custom setting:"
          customInputPlaceholder="Custom setting..."
          customInputValue={gameSetup.selectedSetting}
          onCustomInputChange={(value) => {
            setGameSetup(prev => {
              const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
              newSetup.selectSetting(value)
              return newSetup
            })
          }}
          previousChoices={getPreviousChoices()}
        />
      )}

      {/* Step 5: Character Name Selection */}
      {currentStep === 5 && gameSetup && gameSetup.characterNameOptions.length > 0 && (
        <SelectionStep
          title="Choose Character Name"
          description="Select a character name for your adventure:"
          options={gameSetup.characterNameOptions}
          selectedValue={gameSetup.characterName}
          onOptionClick={(option) => {
            setGameSetup(prev => {
              const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
              newSetup.selectCharacterName(option)
              return newSetup
            })
          }}
          customInputLabel="Or enter custom name:"
          customInputPlaceholder="Custom character name..."
          customInputValue={gameSetup.characterName}
          onCustomInputChange={(value) => {
            setGameSetup(prev => {
              const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
              newSetup.setCustomCharacterName(value)
              return newSetup
            })
          }}
          previousChoices={getPreviousChoices()}
          extraContent={
            <Section variant="outside">
              <SectionTitle>Additional Details (Optional)</SectionTitle>
              <StyledTextarea
                value={gameSetup.customPremise}
                onChange={(e) => {
                  setGameSetup(prev => {
                    const newSetup = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev)
                    newSetup.updateCustomPremise(e.target.value)
                    return newSetup
                  })
                }}
                placeholder="Add any additional details to your adventure premise..."
                minHeight="60px"
                maxLength={300}
                fullWidth
              />
            </Section>
          }
        />
      )}

        {quotaError && (
          <QuotaErrorMessage>
            <div>Google API quota limit reached</div>
            <CountdownTimer>
              Retry in: {Math.floor(retryCountdown / 60)}:{String(retryCountdown % 60).padStart(2, '0')}
            </CountdownTimer>
            <div>The app will automatically retry when the limit resets.</div>
          </QuotaErrorMessage>
        )}

        {error && !quotaError && (
          <ErrorMessage>{error}</ErrorMessage>
        )}
      </ScrollableContent>

      {/* Fixed Footer with Navigation Buttons */}
      <FixedFooter>
        <ButtonGroup>
          {currentStep > 1 && currentStep < 6 && (
            <Button onClick={handleBack}>
              Back
            </Button>
          )}

          {currentStep >= 2 && currentStep <= 5 && (
            <Button
              onClick={handleRegenerateCurrentStage}
              size="sm"
              variant="flat"
              disabled={retryCountdown > 0}
            >
              🔄 Regenerate
            </Button>
          )}

          {currentStep === 1 && (
            <Button
              onClick={handleGenerateSubgenres}
              disabled={!aiConfig.isValid || retryCountdown > 0}
            >
              Generate Adventure Setup
            </Button>
          )}

          {currentStep === 2 && gameSetup?.selectedSubgenre && (
            <Button
              onClick={() => handleSubgenreSelection(gameSetup.selectedSubgenre)}
            >
              Continue
            </Button>
          )}

          {currentStep === 3 && gameSetup?.selectedWritingStyle && (
            <Button
              onClick={() => handleWritingStyleSelection(gameSetup.selectedWritingStyle)}
            >
              Continue
            </Button>
          )}

          {currentStep === 4 && gameSetup?.selectedSetting && (
            <Button
              onClick={() => handleSettingSelection(gameSetup.selectedSetting)}
            >
              Continue
            </Button>
          )}

          {currentStep === 5 && (
            <Button
              onClick={handleCreateGame}
              disabled={!gameSetup?.isComplete() || retryCountdown > 0}
            >
              Create Adventure
            </Button>
          )}

          <Button onClick={onCancel}>
            Cancel
          </Button>
        </ButtonGroup>
      </FixedFooter>
    </Container>
  )
}

export default CreateView