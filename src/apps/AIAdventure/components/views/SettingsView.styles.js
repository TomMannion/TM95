import styled from 'styled-components'
import { Frame } from '@react95/core'
import { Button } from '../../../../components/shared/ui'

export const Container = styled.div`
  padding: 16px;
  height: 100%;
  overflow-y: auto;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
`

export const Title = styled.h1`
  font-size: ${({ theme }) => theme.fonts.title};
  margin: 0 0 16px 0;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
`

export const Section = styled(Frame)`
  padding: 12px;
  margin-bottom: 16px;
`

export const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.fonts.large};
  margin: 0 0 12px 0;
  font-weight: bold;
  color: ${({ theme }) => theme.colors.text};
`

export const FormRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;

  label {
    font-size: ${({ theme }) => theme.fonts.medium};
    min-width: 80px;
    color: ${({ theme }) => theme.colors.text};
  }
`

export const StatusIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  padding: 4px 8px;
  background: ${props => props.$success ? props.theme.colors.success + '20' : props.theme.colors.error + '20'};
  border: 1px solid ${props => props.$success ? props.theme.colors.success : props.theme.colors.error};
  color: ${props => props.$success ? props.theme.colors.success : props.theme.colors.error};
  margin-bottom: 8px;
`

export const TestButton = styled(Button)`
  margin-left: 8px;
`

export const ButtonGroup = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 16px;
`

export const ProviderCard = styled.div`
  padding: 8px;
  border: 1px solid ${({ theme }) => theme.colors.borderDark};
  margin-bottom: 8px;
  background: ${props => props.$selected ? props.theme.colors.selection + '30' : props.theme.colors.surfaceRaised};
  cursor: pointer;
  color: ${({ theme }) => theme.colors.text};

  &:hover {
    background: ${props => props.$selected ? props.theme.colors.selection + '40' : props.theme.colors.surfacePressed};
  }
`

export const ProviderName = styled.div`
  font-weight: bold;
  font-size: 11px;
  margin-bottom: 2px;
  color: ${({ theme }) => theme.colors.text};
`

export const ProviderDescription = styled.div`
  font-size: 10px;
  color: ${({ theme }) => theme.colors.textSecondary};
`

export const ErrorMessage = styled.div`
  color: ${({ theme }) => theme.colors.error};
  background: ${({ theme }) => theme.colors.error + '20'};
  border: 1px solid ${({ theme }) => theme.colors.error};
  padding: 8px;
  margin: 8px 0;
`

export const SuccessMessage = styled.div`
  color: ${({ theme }) => theme.colors.success};
  background: ${({ theme }) => theme.colors.success + '20'};
  border: 1px solid ${({ theme }) => theme.colors.success};
  padding: 8px;
  margin: 8px 0;
`

// Diversity settings components
export const RadioGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 8px 0;
`

export const RadioOption = styled.label`
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 4px;
  color: ${({ theme }) => theme.colors.text};

  &:hover {
    background: ${({ theme }) => theme.colors.surfacePressed};
  }
`

export const RangeSlider = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
`

export const RangeInputs = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
  color: ${({ theme }) => theme.colors.text};
`

export const RangeInput = styled.input`
  width: 50px;
  padding: 2px;
  color: ${({ theme }) => theme.colors.inputText};
  background: ${({ theme }) => theme.colors.inputBackground};
  border: 1px solid ${({ theme }) => theme.colors.inputBorder};
`

export const InfoBox = styled.div`
  background: ${({ theme }) => theme.colors.surfaceRaised};
  border: 1px solid ${({ theme }) => theme.colors.borderDark};
  padding: 8px;
  margin: 8px 0;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.text};

  strong {
    font-weight: bold;
    color: ${({ theme }) => theme.colors.text};
  }
`

export const DiversityPreview = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.borderDark};
  padding: 6px;
  margin: 4px 0;
  font-size: ${({ theme }) => theme.fonts.small};
  font-family: 'Courier New', monospace;
  color: ${({ theme }) => theme.colors.text};
`
