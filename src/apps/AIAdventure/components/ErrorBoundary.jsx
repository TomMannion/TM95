import { Component } from 'react'
import styled from 'styled-components'
import { Frame } from '@react95/core'
import { Button } from '../../../components/shared/ui'
import ErrorHandler from '../utils/ErrorHandler.js'

const ErrorContainer = styled(Frame)`
  padding: 24px;
  margin: 16px;
  text-align: center;
  max-width: 500px;
  margin: 16px auto;
`

const ErrorIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
`

const ErrorTitle = styled.h2`
  font-size: ${({ theme }) => theme.fonts.title};
  color: ${({ theme }) => theme.colors.error};
  margin: 0 0 12px 0;
`

const ErrorMessage = styled.p`
  font-size: ${({ theme }) => theme.fonts.large};
  margin: 0 0 16px 0;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.text};
`

const ErrorDetails = styled.details`
  margin: 16px 0;
  text-align: left;
  
  summary {
    font-size: ${({ theme }) => theme.fonts.medium};
    cursor: pointer;
    margin-bottom: 8px;
  }
  
  pre {
    font-size: ${({ theme }) => theme.fonts.small};
    background: ${({ theme }) => theme.colors.surfaceRaised};
    color: ${({ theme }) => theme.colors.text};
    padding: 8px;
    border: 1px inset ${({ theme }) => theme.colors.borderDark};
    overflow: auto;
    max-height: 200px;
    font-family: 'Courier New', monospace;
  }
`

const ButtonGroup = styled.div`
  display: flex;
  gap: 8px;
  justify-content: center;
`

/**
 * Error boundary component that catches JavaScript errors and displays a user-friendly message
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorId: null
    }
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { 
      hasError: true, 
      error,
      errorId: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }
  }

  componentDidCatch(error, errorInfo) {
    // Log the error with our error handler
    ErrorHandler.handle(error, 'ErrorBoundary')
    
    // Store error info for debugging
    this.setState({ errorInfo })
    
    // Report to error tracking service if available
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
  }

  handleRetry = () => {
    this.setState({ 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorId: null
    })
    
    // Call retry callback if provided
    if (this.props.onRetry) {
      this.props.onRetry()
    }
  }

  handleReload = () => {
    window.location.reload()
  }

  getUserFriendlyMessage() {
    if (!this.state.error) {
      return 'An unexpected error occurred.'
    }

    const message = ErrorHandler.createUserFriendlyMessage(this.state.error, 'Application Error')
    return message || 'Something went wrong. Please try again.'
  }

  getErrorCategory() {
    if (!this.state.error) {
      return 'SYSTEM'
    }

    return ErrorHandler.categorizeError(this.state.error)
  }

  render() {
    if (this.state.hasError) {
      const category = this.getErrorCategory()
      const userMessage = this.getUserFriendlyMessage()
      const showDetails = category === 'SYSTEM' || this.props.showDetails
      
      return (
        <ErrorContainer variant="outside">
          <ErrorIcon>⚠️</ErrorIcon>
          
          <ErrorTitle>
            {category === 'USER_ACTIONABLE' ? 'Configuration Error' : 'Application Error'}
          </ErrorTitle>
          
          <ErrorMessage>
            {userMessage}
          </ErrorMessage>
          
          {showDetails && this.state.error && (
            <ErrorDetails>
              <summary>Technical Details</summary>
              <pre>
                Error: {this.state.error.message}
                {this.state.error.stack && `\n\nStack trace:\n${this.state.error.stack}`}
                {this.state.errorInfo && `\n\nComponent stack:\n${this.state.errorInfo.componentStack}`}
                {this.state.errorId && `\n\nError ID: ${this.state.errorId}`}
              </pre>
            </ErrorDetails>
          )}
          
          <ButtonGroup>
            <Button onClick={this.handleRetry} size="sm">
              Try Again
            </Button>
            
            {category === 'SYSTEM' && (
              <Button onClick={this.handleReload} size="sm">
                Reload Page
              </Button>
            )}
            
            {this.props.onGoBack && (
              <Button onClick={this.props.onGoBack} size="sm">
                Go Back
              </Button>
            )}
          </ButtonGroup>
          
          {category === 'USER_ACTIONABLE' && (
            <ErrorMessage style={{ marginTop: '16px', fontSize: '11px' }}>
              This error can usually be fixed by updating your settings or configuration.
            </ErrorMessage>
          )}
        </ErrorContainer>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary