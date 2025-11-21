import React from 'react'
import styled from 'styled-components'

const ErrorContainer = styled.div`
  padding: 20px;
  background: #ffe0e0;
  border: 1px solid #ff0000;
  color: #800000;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  text-align: center;
  margin: 20px;
`

const ErrorTitle = styled.h3`
  margin: 0 0 10px 0;
  color: #800000;
`

const ErrorMessage = styled.p`
  margin: 0 0 10px 0;
  font-size: 10px;
`

const ErrorButton = styled.button`
  padding: 4px 12px;
  border: 1px outset #c0c0c0;
  background: #c0c0c0;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 10px;
  cursor: pointer;
  
  &:active {
    border: 1px inset #c0c0c0;
  }
`

/**
 * Error boundary for Word Processor v3
 * Catches and displays errors in a Windows 95 styled format
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(_error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    })
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorContainer>
          <ErrorTitle>Word Processor v3 Error</ErrorTitle>
          <ErrorMessage>
            Something went wrong with the editor. Please try refreshing the page or creating a new document.
          </ErrorMessage>
          <ErrorMessage>
            <strong>Error:</strong> {this.state.error && this.state.error.toString()}
          </ErrorMessage>
          {this.state.errorInfo && this.state.errorInfo.componentStack && (
            <details style={{ marginTop: '10px', fontSize: '9px', textAlign: 'left' }}>
              <summary>Technical Details</summary>
              <pre style={{ 
                whiteSpace: 'pre-wrap', 
                fontSize: '9px', 
                background: '#f0f0f0',
                padding: '10px',
                border: '1px inset #c0c0c0',
                marginTop: '5px'
              }}>
                {this.state.errorInfo.componentStack}
              </pre>
            </details>
          )}
          <div style={{ marginTop: '15px' }}>
            <ErrorButton onClick={() => window.location.reload()}>
              Refresh Page
            </ErrorButton>
            <ErrorButton 
              onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
              style={{ marginLeft: '10px' }}
            >
              Try Again
            </ErrorButton>
          </div>
        </ErrorContainer>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary