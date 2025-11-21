import styled from 'styled-components'

export const CharacterCard = styled.div`
  padding: 10px;
  min-height: 44px;
  cursor: pointer;
  user-select: none;
  transition: all 0.1s;
  display: flex;
  flex-direction: column;
  justify-content: center;

  background: ${props =>
    props.$selected
      ? props.theme.colors?.headerBackground || '#000080'
      : props.theme.colors?.surfaceRaised || '#c6c6c6'};
  color: ${props =>
    props.$selected
      ? props.theme.colors?.headerText || '#ffffff'
      : props.theme.colors?.text || '#0a0a0a'};

  border: 2px solid;
  border-top-color: ${props =>
    props.$selected
      ? props.theme.colors?.borderDarkest || '#0a0a0a'
      : props.theme.colors?.borderLightest || '#fefefe'};
  border-left-color: ${props =>
    props.$selected
      ? props.theme.colors?.borderDarkest || '#0a0a0a'
      : props.theme.colors?.borderLightest || '#fefefe'};
  border-bottom-color: ${props =>
    props.$selected
      ? props.theme.colors?.borderLightest || '#fefefe'
      : props.theme.colors?.borderDarkest || '#0a0a0a'};
  border-right-color: ${props =>
    props.$selected
      ? props.theme.colors?.borderLightest || '#fefefe'
      : props.theme.colors?.borderDarkest || '#0a0a0a'};

  &:hover {
    border-top-color: ${props => props.theme.colors?.borderDarkest || '#0a0a0a'};
    border-left-color: ${props => props.theme.colors?.borderDarkest || '#0a0a0a'};
    border-bottom-color: ${props => props.theme.colors?.borderLightest || '#fefefe'};
    border-right-color: ${props => props.theme.colors?.borderLightest || '#fefefe'};
  }

  &:active {
    padding-top: 12px;
    padding-left: 12px;
    padding-bottom: 8px;
    padding-right: 6px;
  }

  @media (max-width: 480px) {
    padding: 8px;
    min-height: 48px;
  }
`

export const CharacterName = styled.div`
  font-weight: bold;
  font-size: 11px;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  margin-bottom: 2px;
`

export const CharacterBackground = styled.div`
  font-size: 10px;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  opacity: 0.8;
`

export const OptionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: 12px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 6px;
  }
`
