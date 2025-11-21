import styled from 'styled-components'
import { Frame } from '@react95/core'

// Game Launcher Style Container with fixed header/footer
export const Container = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
`

// Decorative Header with game launcher style
export const GameHeader = styled.div`
  background: linear-gradient(90deg, #000080 0%, #1084d0 100%);
  padding: 12px 16px;
  border-bottom: 3px solid #ffd700;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  flex-shrink: 0;
`

export const HeaderContent = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`

export const Title = styled.h1`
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

// Scrollable content area
export const ScrollableContent = styled.div`
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 16px;

  @media (max-width: 480px) {
    padding: 12px;
  }
`

// Fixed footer with buttons
export const FixedFooter = styled.div`
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
  padding: 12px 16px;
  border-top: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  box-shadow: 0 -2px 4px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;

  @media (max-width: 480px) {
    padding: 8px 12px;
  }
`

export const Section = styled(Frame)`
  padding: 12px;
  margin-bottom: 16px;
`

export const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.fonts.large};
  margin: 0 0 8px 0;
`

export const PreviousChoice = styled.div`
  padding: 8px;
  background: ${({ theme }) => theme.colors?.canvas || '#ffffff'};
  border: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-left-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-bottom-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-right-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  margin-bottom: 8px;
  font-size: 11px;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
`

export const PreviousChoiceLabel = styled.span`
  font-weight: bold;
  color: ${({ theme }) => theme.colors?.headerBackground || '#000080'};
`

export const PreviousChoicesContainer = styled.div`
  margin-bottom: 16px;
`

export const FormRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;

  label {
    font-size: 11px;
    font-family: ${({ theme }) => theme.fonts.family};
  }
`

export const ButtonGroup = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 16px;
`

export const EditableField = styled.div`
  margin-bottom: 12px;
`

export const Label = styled.label`
  font-size: 11px;
  font-family: ${({ theme }) => theme.fonts.family};
  display: block;
  margin-bottom: 4px;
`
