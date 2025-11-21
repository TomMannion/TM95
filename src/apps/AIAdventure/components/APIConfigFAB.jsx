import React, { useState } from 'react'
import styled from 'styled-components'
import { useGlobalConfig } from '../contexts/GlobalConfigContext'

// ============================================================================
// Styled Components
// ============================================================================

const FABContainer = styled.button`
  position: absolute;
  top: 12px;
  right: 12px;
  min-width: 44px;
  height: 44px;
  padding: 0 8px;
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
  cursor: pointer;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-weight: bold;
  color: ${({ theme }) => theme.colors?.text || '#0a0a0a'};
  user-select: none;

  /* Windows 95 button borders */
  border: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-left-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-bottom-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-right-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  box-shadow: inset 1px 1px 0px 0px ${({ theme }) => theme.colors?.borderLight || '#dfdfdf'},
    inset -1px -1px 0 0px ${({ theme }) => theme.colors?.borderDark || '#848584'};

  &:hover {
    background: ${({ theme }) => theme.colors?.surfacePressed || '#b0b0b0'};
  }

  &:active {
    border-top-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
    border-left-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
    border-bottom-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
    border-right-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
    box-shadow: inset 1px 1px 0px 0px ${({ theme }) => theme.colors?.borderDark || '#848584'},
      inset -1px -1px 0 0px ${({ theme }) => theme.colors?.borderLight || '#dfdfdf'};
    padding-top: 2px;
  }

  @media (max-width: 480px) {
    top: 8px;
    right: 8px;
    min-width: 40px;
    height: 40px;
    font-size: 8px;
    padding: 0 6px;
  }
`

const StatusIndicator = styled.div`
  position: absolute;
  top: -2px;
  right: -2px;
  width: 10px;
  height: 10px;
  background: ${props => {
    if (props.$status === 'valid') return '#00aa00'
    if (props.$status === 'invalid') return '#cc0000'
    return '#ff8800'
  }};
  border: 2px solid;
  border-top-color: ${props =>
    props.$status === 'valid'
      ? props.theme.colors?.borderDarkest || '#0a0a0a'
      : props.theme.colors?.borderDarkest || '#0a0a0a'};
  border-left-color: ${props =>
    props.$status === 'valid'
      ? props.theme.colors?.borderDarkest || '#0a0a0a'
      : props.theme.colors?.borderDarkest || '#0a0a0a'};
  border-bottom-color: ${props =>
    props.$status === 'valid'
      ? props.theme.colors?.borderLightest || '#fefefe'
      : props.theme.colors?.borderLightest || '#fefefe'};
  border-right-color: ${props =>
    props.$status === 'valid'
      ? props.theme.colors?.borderLightest || '#fefefe'
      : props.theme.colors?.borderLightest || '#fefefe'};
`

const Tooltip = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  padding: 6px 10px;
  background: #ffffe1;
  border: 1px solid #000000;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  font-size: 11px;
  font-family: 'MS Sans Serif', sans-serif;
  white-space: nowrap;
  pointer-events: none;
  opacity: ${props => props.$visible ? 1 : 0};
  visibility: ${props => props.$visible ? 'visible' : 'hidden'};
  transition: opacity 0.2s, visibility 0.2s;
  color: #000000;
  z-index: 10000;
`

// ============================================================================
// Main Component
// ============================================================================

function APIConfigFAB() {
  const { openPanel, configStatus } = useGlobalConfig()
  const [showTooltip, setShowTooltip] = useState(false)

  const getTooltipText = () => {
    if (configStatus === 'valid') return 'API Configuration (Ready ✓)'
    if (configStatus === 'invalid') return 'API Configuration (Error ⚠️)'
    return 'API Configuration'
  }

  const handleClick = () => {
    openPanel('manual')
  }

  return (
    <FABContainer
      onClick={handleClick}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      aria-label="API Configuration"
      title={getTooltipText()}
    >
      API
      <StatusIndicator $status={configStatus} />
      <Tooltip $visible={showTooltip}>
        {getTooltipText()}
      </Tooltip>
    </FABContainer>
  )
}

export default APIConfigFAB
