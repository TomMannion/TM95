import styled from 'styled-components'
import { Frame, Input } from '@react95/core'
import { Button } from '../../../components/shared/ui'
import { useGlobalConfig } from '../contexts/GlobalConfigContext'
import { useServices } from '../contexts/ServiceContext'
import useAPIConfigUI from '../hooks/useAPIConfigUI'

// ============================================================================
// Styled Components
// ============================================================================

const DrawerOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 998;
  opacity: ${props => props.$isOpen ? 1 : 0};
  visibility: ${props => props.$isOpen ? 'visible' : 'hidden'};
  transition: opacity 0.3s ease, visibility 0.3s ease;
`

const DrawerContainer = styled.div`
  position: absolute;
  top: 0;
  right: ${props => props.$isOpen ? '0' : '-400px'};
  width: 400px;
  height: 100%;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: -4px 0 8px rgba(0, 0, 0, 0.3);
  z-index: 999;
  transition: right 0.3s ease;
  display: flex;
  flex-direction: column;

  @media (max-width: 480px) {
    width: 100%;
    right: ${props => props.$isOpen ? '0' : '-100%'};
  }
`

const DrawerHeader = styled.div`
  padding: 12px 16px;
  background: linear-gradient(90deg, #000080 0%, #0000ff 100%);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 11px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderDark};
`

const DrawerTitle = styled.div`
  flex: 1;
`

const CloseButton = styled.button`
  background: #c0c0c0;
  border: 1px outset #ffffff;
  color: #000000;
  font-weight: bold;
  font-size: 11px;
  padding: 2px 6px;
  cursor: pointer;
  min-width: 20px;

  &:hover {
    background: #d4d0c8;
  }

  &:active {
    border: 1px inset #808080;
    background: #b8b8b8;
  }
`

const DrawerContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
`

const Section = styled(Frame)`
  padding: 12px;
  margin-bottom: 16px;
`

const SectionTitle = styled.h3`
  font-size: ${({ theme }) => theme.fonts.medium};
  margin: 0 0 12px 0;
  font-weight: bold;
  color: ${({ theme }) => theme.colors.text};
`

const FormRow = styled.div`
  margin-bottom: 12px;

  label {
    display: block;
    font-size: ${({ theme }) => theme.fonts.small};
    margin-bottom: 4px;
    color: ${({ theme }) => theme.colors.text};
    font-weight: bold;
  }
`

const ProviderGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
`

const ProviderCard = styled.div`
  padding: 8px;
  border: 2px solid ${props => props.$selected ? props.theme.colors.selection : props.theme.colors.borderDark};
  background: ${props => props.$selected ? props.theme.colors.selection + '20' : props.theme.colors.surfaceRaised};
  cursor: pointer;
  color: ${({ theme }) => theme.colors.text};
  text-align: center;
  font-size: 10px;
  font-weight: ${props => props.$selected ? 'bold' : 'normal'};
  transition: all 0.2s;

  &:hover {
    background: ${props => props.$selected ? props.theme.colors.selection + '30' : props.theme.colors.surfacePressed};
    border-color: ${props => props.theme.colors.selection};
  }

  &:active {
    transform: translateY(1px);
  }
`

const StatusMessage = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  padding: 8px;
  background: ${props => {
    if (props.$type === 'success') return props.theme.colors.success + '20'
    if (props.$type === 'error') return props.theme.colors.error + '20'
    if (props.$type === 'warning') return props.theme.colors.warning + '20'
    return props.theme.colors.info + '20'
  }};
  border: 1px solid ${props => {
    if (props.$type === 'success') return props.theme.colors.success
    if (props.$type === 'error') return props.theme.colors.error
    if (props.$type === 'warning') return props.theme.colors.warning
    return props.theme.colors.info
  }};
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
  line-height: 1.4;
`

const ButtonGroup = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 12px;
`

const StyledInput = styled(Input)`
  width: 100%;
  font-size: 11px;
`

const StyledSelect = styled.select`
  width: 100%;
  padding: 4px;
  font-size: 11px;
  background: white;
  border: 1px inset #c0c0c0;
  color: black;
  font-family: 'MS Sans Serif', sans-serif;
`

const AdvancedLink = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.selection};
  text-decoration: underline;
  cursor: pointer;
  font-size: 10px;
  padding: 0;
  margin-top: 8px;

  &:hover {
    color: ${({ theme }) => theme.colors.selectionHover};
  }
`

const PrivacyNotice = styled.div`
  font-size: 9px;
  color: ${({ theme }) => theme.colors.textSecondary};
  background: ${({ theme }) => theme.colors.info + '15'};
  border: 1px solid ${({ theme }) => theme.colors.info};
  padding: 8px;
  margin-top: 8px;
  line-height: 1.4;

  strong {
    color: ${({ theme }) => theme.colors.text};
    font-weight: bold;
  }
`

// ============================================================================
// Main Component
// ============================================================================

function APIConfigDrawer({ onNavigateToSettings }) {
  const { isPanelOpen, panelMode, errorMessage, closePanel, updateConfigStatus } = useGlobalConfig()
  const services = useServices()

  // Use the lightweight UI hook
  const {
    provider,
    model,
    localApiKey,
    availableModels,
    testing,
    testResult,
    saving,
    handleProviderChange,
    handleModelChange,
    handleApiKeyChange,
    handleTest,
    handleSave,
    canTest,
    canSave
  } = useAPIConfigUI(services.apiConfig, isPanelOpen)

  const providers = [
    { id: 'openai', name: 'OpenAI', available: true },
    { id: 'anthropic', name: 'Anthropic', available: true },
    { id: 'google', name: 'Google', available: true },
    { id: 'groq', name: 'Groq', available: true }
  ]

  const handleTestClick = async () => {
    await handleTest()
    updateConfigStatus(testResult?.success ? 'valid' : 'invalid')
  }

  const handleSaveClick = async () => {
    const result = await handleSave()
    if (result.isSuccess) {
      updateConfigStatus('valid')
      if (panelMode === 'error' || panelMode === 'first-run') {
        closePanel()
      }
    } else {
      updateConfigStatus('invalid')
    }
  }

  const getHeaderText = () => {
    switch (panelMode) {
      case 'error':
        return 'API Connection Error'
      case 'first-run':
        return 'Welcome! Let\'s Set Up Your AI'
      default:
        return 'API Configuration'
    }
  }

  const getHeaderMessage = () => {
    if (panelMode === 'error' && errorMessage) {
      return (
        <StatusMessage $type="error">
          <span>⚠️</span>
          <span>{errorMessage}</span>
        </StatusMessage>
      )
    }
    if (panelMode === 'first-run') {
      return (
        <StatusMessage $type="info">
          <span>ℹ️</span>
          <span>To create and play AI adventures, you'll need to configure an AI provider and API key.</span>
        </StatusMessage>
      )
    }
    return null
  }

  return (
    <>
      <DrawerOverlay $isOpen={isPanelOpen} onClick={closePanel} />
      <DrawerContainer $isOpen={isPanelOpen}>
        <DrawerHeader>
          <DrawerTitle>{getHeaderText()}</DrawerTitle>
          <CloseButton onClick={closePanel}>✕</CloseButton>
        </DrawerHeader>

        <DrawerContent>
          {getHeaderMessage()}

          <Section>
            <SectionTitle>AI Provider</SectionTitle>
            <ProviderGrid>
              {providers.map(p => (
                <ProviderCard
                  key={p.id}
                  $selected={provider === p.id}
                  onClick={() => handleProviderChange(p.id)}
                >
                  {p.name}
                </ProviderCard>
              ))}
            </ProviderGrid>
          </Section>

          <Section>
            <SectionTitle>API Configuration</SectionTitle>

            <FormRow>
              <label htmlFor="api-key">API Key</label>
              <StyledInput
                id="api-key"
                type="password"
                value={localApiKey}
                onChange={(e) => handleApiKeyChange(e.target.value)}
                placeholder="Enter your API key"
                disabled={testing || saving}
              />
            </FormRow>

            <PrivacyNotice>
              <strong>Privacy Notice:</strong> This is a fully client-side application. Your API key is encrypted and stored locally in your browser's IndexedDB. It never leaves your device and is not sent to any server other than the AI provider you select. Use at your own discretion.
            </PrivacyNotice>

            <ButtonGroup>
              <Button
                onClick={handleTestClick}
                disabled={!canTest || testing || saving}
              >
                {testing ? 'Testing...' : 'Test Connection'}
              </Button>
            </ButtonGroup>

            {testResult && (
              <StatusMessage $type={testResult.success ? 'success' : 'error'}>
                <span>{testResult.success ? '✅' : '❌'}</span>
                <span>{testResult.message}</span>
                {testResult.success && testResult.modelCount > 0 && (
                  <div style={{ marginTop: '4px', fontSize: '10px', opacity: 0.8 }}>
                    Found {testResult.modelCount} available models
                  </div>
                )}
              </StatusMessage>
            )}
          </Section>

          {testResult?.success && availableModels && availableModels.length > 0 && (
            <Section>
              <SectionTitle>Model Selection</SectionTitle>
              <FormRow>
                <label htmlFor="model">Choose Model</label>
                <StyledSelect
                  id="model"
                  value={model}
                  onChange={(e) => handleModelChange(e.target.value)}
                  disabled={saving}
                >
                  {availableModels.map((m, index) => {
                    const modelId = typeof m === 'string' ? m : m.id
                    const modelName = typeof m === 'string' ? m : m.name
                    return (
                      <option key={modelId || index} value={modelId}>
                        {modelName}
                      </option>
                    )
                  })}
                </StyledSelect>
              </FormRow>
            </Section>
          )}

          <ButtonGroup>
            <Button
              onClick={handleSaveClick}
              disabled={!canSave}
              variant="default"
            >
              {saving ? 'Saving...' : 'Save Configuration'}
            </Button>
          </ButtonGroup>

          <AdvancedLink onClick={() => {
            closePanel()
            onNavigateToSettings()
          }}>
            Advanced Settings (Diversity, Themes, Storage) →
          </AdvancedLink>
        </DrawerContent>
      </DrawerContainer>
    </>
  )
}

export default APIConfigDrawer
