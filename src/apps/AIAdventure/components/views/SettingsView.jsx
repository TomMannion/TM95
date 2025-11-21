import { useState } from 'react'
import { Input } from '@react95/core'
import { Button } from '../../../../components/shared/ui'
import { useServices } from '../../contexts/ServiceContext.jsx'
import useAIConfiguration from '../../hooks/useAIConfiguration'
import useGameSettings from '../../hooks/useGameSettings'
import LoadingScreen from '../LoadingScreen.jsx'
import { fontFamilies } from '../../themes/themes.js'
import {
  Container,
  Title,
  Section,
  SectionTitle,
  FormRow,
  StatusIndicator,
  TestButton,
  ButtonGroup,
  ProviderCard,
  ProviderName,
  ProviderDescription,
  ErrorMessage,
  SuccessMessage,
  RadioGroup,
  RadioOption,
  RangeSlider,
  RangeInputs,
  RangeInput,
  InfoBox,
  DiversityPreview
} from './SettingsView.styles'

/**
 * Comprehensive Settings view with AI configuration
 */
function SettingsView({ onClose }) {
  const services = useServices()
  const aiConfig = useAIConfiguration(services, services.encryption)
  const gameSettings = useGameSettings(services)
  
  const [activeTab, setActiveTab] = useState('diversity')
  const [saveMessage, setSaveMessage] = useState(null)

  const handleProviderSelect = (provider) => {
    aiConfig.updateProvider(provider)
  }

  const handleTestConnection = async () => {
    const result = await aiConfig.testConnection()
    
    if (result.isSuccess) {
      setSaveMessage({ type: 'success', text: 'Connection successful! Models loaded.' })
      setTimeout(() => setSaveMessage(null), 3000)
    }
  }

  const handleSaveSettings = async () => {
    const result = await aiConfig.saveConfiguration()
    
    if (result.isSuccess) {
      setSaveMessage({ type: 'success', text: 'Settings saved successfully!' })
      setTimeout(() => setSaveMessage(null), 3000)
    } else {
      setSaveMessage({ type: 'error', text: `Failed to save: ${result.error.message}` })
    }
  }

  const handleClearApiKey = async () => {
    if (window.confirm('Are you sure you want to remove the stored API key?')) {
      await aiConfig.clearApiKey()
      setSaveMessage({ type: 'success', text: 'API key removed.' })
      setTimeout(() => setSaveMessage(null), 3000)
    }
  }

  if (aiConfig.loading) {
    return <LoadingScreen message="Loading settings..." />
  }

  return (
    <Container>
      <Title>
        ⚙️ AI Adventure Settings
      </Title>

      {/* Tab Navigation */}
      <div style={{ marginBottom: '16px' }}>
        <Button 
          onClick={() => setActiveTab('ai')}
          variant={activeTab === 'ai' ? 'default' : 'flat'}
          size="sm"
          style={{ marginRight: '8px' }}
        >
          AI Configuration
        </Button>
        <Button 
          onClick={() => setActiveTab('diversity')}
          variant={activeTab === 'diversity' ? 'default' : 'flat'}
          size="sm"
          style={{ marginRight: '8px' }}
        >
          Response Diversity
        </Button>
        <Button 
          onClick={() => setActiveTab('game')}
          variant={activeTab === 'game' ? 'default' : 'flat'}
          size="sm"
          style={{ marginRight: '8px' }}
        >
          Game Settings
        </Button>
        <Button 
          onClick={() => setActiveTab('storage')}
          variant={activeTab === 'storage' ? 'default' : 'flat'}
          size="sm"
        >
          Storage
        </Button>
      </div>

      {/* AI Configuration Tab */}
      {activeTab === 'ai' && (
        <>
          <Section variant="outside">
            <SectionTitle>AI Provider</SectionTitle>
            
            {aiConfig.availableProviders.map(provider => (
              <ProviderCard
                key={provider.value}
                $selected={aiConfig.config.provider === provider.value}
                onClick={() => handleProviderSelect(provider.value)}
              >
                <ProviderName>{provider.label}</ProviderName>
                <ProviderDescription>{provider.description}</ProviderDescription>
              </ProviderCard>
            ))}
          </Section>

          <Section variant="outside">
            <SectionTitle>API Configuration</SectionTitle>
            
            <FormRow>
              <label>API Key:</label>
              <Input
                type="password"
                value={aiConfig.config.apiKey}
                onChange={(e) => aiConfig.updateApiKey(e.target.value)}
                placeholder={`Enter your ${aiConfig.config.provider} API key...`}
                style={{ flex: 1 }}
              />
              <TestButton 
                onClick={handleTestConnection} 
                disabled={!aiConfig.canTest || aiConfig.testing}
                size="sm"
              >
                {aiConfig.testing ? 'Testing...' : 'Test'}
              </TestButton>
              {aiConfig.config.hasValidKey && (
                <Button onClick={handleClearApiKey} size="sm" variant="flat">
                  Clear
                </Button>
              )}
            </FormRow>

            {aiConfig.testResult && (
              <StatusIndicator $success={aiConfig.testResult.success}>
                {aiConfig.testResult.success ? '✅' : '❌'} {aiConfig.testResult.message}
                {aiConfig.testResult.modelCount && ` (${aiConfig.testResult.modelCount} models)`}
              </StatusIndicator>
            )}

            {aiConfig.hasModels && (
              <FormRow>
                <label>Model:</label>
                <select
                  value={aiConfig.config.model}
                  onChange={(e) => aiConfig.updateModel(e.target.value)}
                  style={{ 
                    flex: 1, 
                    padding: '2px',
                    fontFamily: 'MS Sans Serif',
                    fontSize: '11px'
                  }}
                >
                  {aiConfig.config.availableModels.map(model => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </FormRow>
            )}

          </Section>
        </>
      )}

      {/* Response Diversity Tab */}
      {activeTab === 'diversity' && (
        <>
          <Section variant="outside">
            <SectionTitle>🎲 Response Diversity System</SectionTitle>
            
            <InfoBox>
              <strong>What is Response Diversity?</strong><br/>
              This system prevents AI models from returning identical responses for similar prompts. 
              It's especially important for game creation where you want varied subgenres, settings, and character names.
              <br/><br/>
              <strong>How it works:</strong> The system varies AI parameters like temperature and Top-P within controlled ranges, 
              adds prompt variations, and bypasses caching to ensure fresh, unique responses every time.
            </InfoBox>
            
            <FormRow>
              <label>
                <input 
                  type="checkbox" 
                  checked={aiConfig.config.diversityEnabled}
                  onChange={(e) => aiConfig.updateDiversityEnabled(e.target.checked)}
                  style={{ marginRight: '6px' }} 
                />
                Enable response diversity (recommended for varied game content)
              </label>
            </FormRow>

            {aiConfig.config.diversityEnabled && (
              <>
                <div style={{ margin: '12px 0' }}>
                  <strong>Choose Your Diversity Profile:</strong>
                  <RadioGroup>
                    <RadioOption>
                      <input
                        type="radio"
                        name="diversityProfile"
                        value="controlled"
                        checked={aiConfig.config.diversityProfile === 'controlled'}
                        onChange={(e) => aiConfig.updateDiversityProfile(e.target.value)}
                      />
                      <div>
                        <strong>🎯 Controlled</strong> - Low variation, more consistent responses<br/>
                        <small>Best for: Users who prefer predictable, focused content</small>
                      </div>
                    </RadioOption>
                    <RadioOption>
                      <input
                        type="radio"
                        name="diversityProfile"
                        value="balanced"
                        checked={aiConfig.config.diversityProfile === 'balanced'}
                        onChange={(e) => aiConfig.updateDiversityProfile(e.target.value)}
                      />
                      <div>
                        <strong>⚖️ Balanced</strong> - Moderate variation, good mix of consistency and creativity<br/>
                        <small>Best for: Most users - provides variety without being unpredictable (recommended)</small>
                      </div>
                    </RadioOption>
                    <RadioOption>
                      <input
                        type="radio"
                        name="diversityProfile"
                        value="creative"
                        checked={aiConfig.config.diversityProfile === 'creative'}
                        onChange={(e) => aiConfig.updateDiversityProfile(e.target.value)}
                      />
                      <div>
                        <strong>🎨 Creative</strong> - High variation, expect diverse and unexpected responses<br/>
                        <small>Best for: Users who want maximum variety and don't mind occasional surprises</small>
                      </div>
                    </RadioOption>
                    <RadioOption>
                      <input
                        type="radio"
                        name="diversityProfile"
                        value="custom"
                        checked={aiConfig.config.diversityProfile === 'custom'}
                        onChange={(e) => aiConfig.updateDiversityProfile(e.target.value)}
                      />
                      <div>
                        <strong>🔧 Custom</strong> - Set your own parameter ranges<br/>
                        <small>Best for: Advanced users who want precise control</small>
                      </div>
                    </RadioOption>
                  </RadioGroup>
                </div>

                {aiConfig.config.diversityProfile === 'custom' && (
                  <Section variant="inside" style={{ marginLeft: '16px' }}>
                    <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>🔧 Custom Parameter Ranges:</div>
                    
                    <RangeSlider>
                      <label style={{ minWidth: '90px' }}>Temperature:</label>
                      <RangeInputs>
                        <RangeInput
                          type="number"
                          min="0.1"
                          max="2.0"
                          step="0.1"
                          value={aiConfig.config.customRanges.tempRange.min}
                          onChange={(e) => {
                            const newRanges = {
                              ...aiConfig.config.customRanges,
                              tempRange: { ...aiConfig.config.customRanges.tempRange, min: parseFloat(e.target.value) }
                            }
                            aiConfig.updateCustomRanges(newRanges)
                          }}
                        />
                        <span>to</span>
                        <RangeInput
                          type="number"
                          min="0.1"
                          max="2.0"
                          step="0.1"
                          value={aiConfig.config.customRanges.tempRange.max}
                          onChange={(e) => {
                            const newRanges = {
                              ...aiConfig.config.customRanges,
                              tempRange: { ...aiConfig.config.customRanges.tempRange, max: parseFloat(e.target.value) }
                            }
                            aiConfig.updateCustomRanges(newRanges)
                          }}
                        />
                      </RangeInputs>
                    </RangeSlider>

                    <RangeSlider>
                      <label style={{ minWidth: '90px' }}>Top-P:</label>
                      <RangeInputs>
                        <RangeInput
                          type="number"
                          min="0.1"
                          max="1.0"
                          step="0.05"
                          value={aiConfig.config.customRanges.topPRange.min}
                          onChange={(e) => {
                            const newRanges = {
                              ...aiConfig.config.customRanges,
                              topPRange: { ...aiConfig.config.customRanges.topPRange, min: parseFloat(e.target.value) }
                            }
                            aiConfig.updateCustomRanges(newRanges)
                          }}
                        />
                        <span>to</span>
                        <RangeInput
                          type="number"
                          min="0.1"
                          max="1.0"
                          step="0.05"
                          value={aiConfig.config.customRanges.topPRange.max}
                          onChange={(e) => {
                            const newRanges = {
                              ...aiConfig.config.customRanges,
                              topPRange: { ...aiConfig.config.customRanges.topPRange, max: parseFloat(e.target.value) }
                            }
                            aiConfig.updateCustomRanges(newRanges)
                          }}
                        />
                      </RangeInputs>
                    </RangeSlider>

                    <RangeSlider>
                      <label style={{ minWidth: '90px' }}>Top-K:</label>
                      <RangeInputs>
                        <RangeInput
                          type="number"
                          min="1"
                          max="100"
                          step="1"
                          value={aiConfig.config.customRanges.topKRange.min}
                          onChange={(e) => {
                            const newRanges = {
                              ...aiConfig.config.customRanges,
                              topKRange: { ...aiConfig.config.customRanges.topKRange, min: parseInt(e.target.value) }
                            }
                            aiConfig.updateCustomRanges(newRanges)
                          }}
                        />
                        <span>to</span>
                        <RangeInput
                          type="number"
                          min="1"
                          max="100"
                          step="1"
                          value={aiConfig.config.customRanges.topKRange.max}
                          onChange={(e) => {
                            const newRanges = {
                              ...aiConfig.config.customRanges,
                              topKRange: { ...aiConfig.config.customRanges.topKRange, max: parseInt(e.target.value) }
                            }
                            aiConfig.updateCustomRanges(newRanges)
                          }}
                        />
                      </RangeInputs>
                    </RangeSlider>
                    
                    <div style={{ fontSize: '90%', marginTop: '8px' }}>
                      <strong>Parameter Guide:</strong><br/>
                      • Temperature: Higher = more random, Lower = more focused<br/>
                      • Top-P: Nucleus sampling threshold (0.1-1.0)<br/>
                      • Top-K: Number of top tokens to consider (1-100)
                    </div>
                  </Section>
                )}

                <InfoBox>
                  <strong>📊 Current Configuration:</strong><br/>
                  Status: {aiConfig.config.diversityEnabled ? '🟢 Enabled' : '🔴 Disabled'}<br/>
                  Profile: <strong>{aiConfig.config.diversityProfile.charAt(0).toUpperCase() + aiConfig.config.diversityProfile.slice(1)}</strong><br/>
                  Variety Level: {aiConfig.getVarietyDescription()}<br/>
                  {aiConfig.config.diversityProfile !== 'custom' ? (
                    <>
                      Temperature Range: {aiConfig.getProfileRanges().tempRange.min.toFixed(1)} - {aiConfig.getProfileRanges().tempRange.max.toFixed(1)}<br/>
                      Top-P Range: {aiConfig.getProfileRanges().topPRange.min.toFixed(2)} - {aiConfig.getProfileRanges().topPRange.max.toFixed(2)}<br/>
                      Top-K Range: {aiConfig.getProfileRanges().topKRange.min} - {aiConfig.getProfileRanges().topKRange.max}
                    </>
                  ) : (
                    <>
                      Temperature Range: {aiConfig.config.customRanges.tempRange.min.toFixed(1)} - {aiConfig.config.customRanges.tempRange.max.toFixed(1)}<br/>
                      Top-P Range: {aiConfig.config.customRanges.topPRange.min.toFixed(2)} - {aiConfig.config.customRanges.topPRange.max.toFixed(2)}<br/>
                      Top-K Range: {aiConfig.config.customRanges.topKRange.min} - {aiConfig.config.customRanges.topKRange.max}
                    </>
                  )}
                </InfoBox>

                <DiversityPreview>
                  🔄 Cache Strategy: {aiConfig.config.diversityProfile === 'creative' ? 'Aggressive bypass (70%) for maximum variety' : 
                                     aiConfig.config.diversityProfile === 'balanced' ? 'Moderate bypass (40%) for balanced performance' : 
                                     'Conservative caching for consistency'}<br/>
                  🎯 Prompt Variation: {aiConfig.config.diversityProfile === 'creative' ? 'Creative mode - time context + encouragement phrases' :
                                       aiConfig.config.diversityProfile === 'balanced' ? 'Standard mode - instruction variations' :
                                       'Minimal mode - format changes only'}
                </DiversityPreview>
              </>
            )}
          </Section>

          {/* Save Settings */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
            <Button 
              onClick={handleSaveSettings}
              disabled={!aiConfig.canSave}
              variant="default"
            >
              💾 Save Diversity Settings
            </Button>
            <Button onClick={onClose} variant="flat">
              Cancel
            </Button>
          </div>

          {/* Status Messages */}
          {saveMessage && (
            saveMessage.type === 'success' ? (
              <SuccessMessage>{saveMessage.text}</SuccessMessage>
            ) : (
              <ErrorMessage>{saveMessage.text}</ErrorMessage>
            )
          )}

          {aiConfig.error && (
            <ErrorMessage>
              {aiConfig.error.message}
              <Button 
                size="sm" 
                onClick={aiConfig.clearError}
                style={{ marginLeft: '8px' }}
              >
                Clear
              </Button>
            </ErrorMessage>
          )}
        </>
      )}

      {/* Game Settings Tab */}
      {activeTab === 'game' && (
        <>
          <Section variant="outside">
            <SectionTitle>Gameplay Preferences</SectionTitle>
            
            <FormRow>
              <label>
                <input 
                  type="checkbox" 
                  checked={gameSettings.settings.autoSave}
                  onChange={(e) => gameSettings.updateSetting('autoSave', e.target.checked)}
                  style={{ marginRight: '6px' }} 
                />
                Auto-save games
              </label>
            </FormRow>

            <FormRow>
              <label>Auto-save interval:</label>
              <select 
                value={gameSettings.settings.autoSaveInterval}
                onChange={(e) => gameSettings.updateSetting('autoSaveInterval', parseInt(e.target.value))}
                style={{ padding: '2px', fontFamily: 'MS Sans Serif' }}
              >
                <option value={15000}>15 seconds</option>
                <option value={30000}>30 seconds</option>
                <option value={60000}>1 minute</option>
                <option value={120000}>2 minutes</option>
                <option value={300000}>5 minutes</option>
              </select>
            </FormRow>
            
            <FormRow>
              <label>
                <input 
                  type="checkbox" 
                  checked={gameSettings.settings.animations}
                  onChange={(e) => gameSettings.updateSetting('animations', e.target.checked)}
                  style={{ marginRight: '6px' }} 
                />
                Show typing animation for AI responses
              </label>
            </FormRow>
            
            <FormRow>
              <label>
                <input 
                  type="checkbox" 
                  checked={gameSettings.settings.soundEffects}
                  onChange={(e) => gameSettings.updateSetting('soundEffects', e.target.checked)}
                  style={{ marginRight: '6px' }} 
                />
                Play sound effects
              </label>
            </FormRow>
            
          </Section>

          <Section variant="outside">
            <SectionTitle>Interface Settings</SectionTitle>
            
            <FormRow>
              <label>Theme:</label>
              <select 
                value={gameSettings.settings.theme}
                onChange={(e) => gameSettings.updateSetting('theme', e.target.value)}
                style={{ padding: '2px', fontFamily: 'MS Sans Serif' }}
              >
                <option value="classic">Classic Windows 95</option>
                <option value="dark">Dark Mode</option>
                <option value="high-contrast">High Contrast</option>
              </select>
            </FormRow>
            
            <FormRow>
              <label>Font Size:</label>
              <select 
                value={gameSettings.settings.fontSize}
                onChange={(e) => gameSettings.updateSetting('fontSize', e.target.value)}
                style={{ padding: '2px', fontFamily: 'MS Sans Serif' }}
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </FormRow>
            
            <FormRow>
              <label>Font Choice:</label>
              <select 
                value={gameSettings.settings.fontChoice || 'ms-sans-serif'}
                onChange={(e) => gameSettings.updateSetting('fontChoice', e.target.value)}
                style={{ padding: '2px', fontFamily: 'MS Sans Serif' }}
              >
                {Object.entries(fontFamilies).map(([key, fontFamily]) => (
                  <option key={key} value={key}>
                    {fontFamily.name}
                  </option>
                ))}
              </select>
            </FormRow>
          </Section>
        </>
      )}

      {/* Storage Tab */}
      {activeTab === 'storage' && (
        <>
          <Section variant="outside">
            <SectionTitle>Storage Management</SectionTitle>
            
            <div style={{ marginBottom: '12px' }}>
              Manage your saved games and application data.
            </div>
            
            <ButtonGroup style={{ justifyContent: 'flex-start', marginTop: '0' }}>
              <Button size="sm">Export All Games</Button>
              <Button size="sm">Import Games</Button>
              <Button size="sm">Clear All Data</Button>
            </ButtonGroup>
          </Section>

          <Section variant="outside">
            <SectionTitle>Backup & Security</SectionTitle>
            
            <div style={{ marginBottom: '12px' }}>
              API keys are encrypted and stored securely using your browser's built-in encryption.
            </div>
            
            <StatusIndicator $success={services.encryption?.getStatus().webCryptoSupported}>
              {services.encryption?.getStatus().webCryptoSupported ? '✅' : '❌'} 
              {services.encryption?.getStatus().webCryptoSupported ? 
                'Secure encryption available' : 
                'Using fallback storage (less secure)'
              }
            </StatusIndicator>
            
            <ButtonGroup style={{ justifyContent: 'flex-start', marginTop: '0' }}>
              <Button size="sm">Backup Settings</Button>
              <Button size="sm">Clear All API Keys</Button>
            </ButtonGroup>
          </Section>
        </>
      )}

      {/* Status Messages */}
      {saveMessage && (
        saveMessage.type === 'success' ? (
          <SuccessMessage>{saveMessage.text}</SuccessMessage>
        ) : (
          <ErrorMessage>{saveMessage.text}</ErrorMessage>
        )
      )}

      {aiConfig.error && (
        <ErrorMessage>
          {aiConfig.error.message}
          <Button 
            size="sm" 
            onClick={aiConfig.clearError}
            style={{ marginLeft: '8px' }}
          >
            Dismiss
          </Button>
        </ErrorMessage>
      )}

      <ButtonGroup>
        {aiConfig.canSave && (
          <Button 
            onClick={handleSaveSettings}
            disabled={aiConfig.testing}
          >
            Save Settings
          </Button>
        )}
        <Button onClick={onClose}>
          Close
        </Button>
      </ButtonGroup>
    </Container>
  )
}

export default SettingsView