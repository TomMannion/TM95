import styled, { keyframes } from 'styled-components'
import { Frame } from '@react95/core'

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`

const LoadingContainer = styled(Frame)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px;
  min-height: 200px;
  text-align: center;
`

const Spinner = styled.div`
  width: 32px;
  height: 32px;
  border: 3px solid ${({ theme }) => theme.colors.borderDark};
  border-top: 3px solid ${({ theme }) => theme.colors.info};
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
  margin-bottom: 16px;
`

const LoadingText = styled.div`
  font-size: ${({ theme }) => theme.fonts.large};
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 8px;
`

const LoadingSubtext = styled.div`
  font-size: ${({ theme }) => theme.fonts.small};
  color: ${({ theme }) => theme.colors.textSecondary};
`

/**
 * Loading screen component with Windows 95 styling
 */
function LoadingScreen({ 
  message = 'Loading...', 
  subtext = null,
  showSpinner = true 
}) {
  return (
    <LoadingContainer variant="outside">
      {showSpinner && <Spinner />}
      <LoadingText>{message}</LoadingText>
      {subtext && <LoadingSubtext>{subtext}</LoadingSubtext>}
    </LoadingContainer>
  )
}

export default LoadingScreen