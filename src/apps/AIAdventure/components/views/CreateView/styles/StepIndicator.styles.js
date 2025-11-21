import styled from 'styled-components'

export const StepIndicator = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  padding: 8px;
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
  border: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-left-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-bottom-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-right-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  margin-bottom: 12px;
  flex-shrink: 0;

  @media (max-width: 480px) {
    gap: 4px;
    padding: 6px;
  }
`

export const StepDot = styled.div`
  width: 12px;
  height: 12px;
  background: ${props =>
    props.$active ? '#ffd700' :
    props.$completed ? '#00aa00' :
    props.theme.colors?.canvas || '#ffffff'};
  border: 2px solid;
  border-top-color: ${props =>
    props.$active || props.$completed
      ? props.theme.colors?.borderDarkest || '#0a0a0a'
      : props.theme.colors?.borderLightest || '#fefefe'};
  border-left-color: ${props =>
    props.$active || props.$completed
      ? props.theme.colors?.borderDarkest || '#0a0a0a'
      : props.theme.colors?.borderLightest || '#fefefe'};
  border-bottom-color: ${props =>
    props.$active || props.$completed
      ? props.theme.colors?.borderLightest || '#fefefe'
      : props.theme.colors?.borderDarkest || '#0a0a0a'};
  border-right-color: ${props =>
    props.$active || props.$completed
      ? props.theme.colors?.borderLightest || '#fefefe'
      : props.theme.colors?.borderDarkest || '#0a0a0a'};

  @media (max-width: 480px) {
    width: 10px;
    height: 10px;
  }
`
