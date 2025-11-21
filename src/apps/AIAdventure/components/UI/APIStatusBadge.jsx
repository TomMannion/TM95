import React from 'react'
import styled from 'styled-components'
import { useGlobalConfig } from '../../contexts/GlobalConfigContext'

const BadgeButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  font-size: 10px;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-weight: bold;
  cursor: pointer;
  user-select: none;
  transition: all 0.1s;

  background: ${props => {
    if (props.$status === 'valid') return 'rgba(0, 170, 0, 0.9)'
    if (props.$status === 'invalid') return 'rgba(204, 0, 0, 0.9)'
    return 'rgba(255, 136, 0, 0.9)'
  }};
  color: #ffffff;
  text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.5);

  border: 2px solid;
  border-top-color: ${props => {
    if (props.$status === 'valid') return 'rgba(0, 220, 0, 0.9)'
    if (props.$status === 'invalid') return 'rgba(255, 80, 80, 0.9)'
    return 'rgba(255, 180, 0, 0.9)'
  }};
  border-left-color: ${props => {
    if (props.$status === 'valid') return 'rgba(0, 220, 0, 0.9)'
    if (props.$status === 'invalid') return 'rgba(255, 80, 80, 0.9)'
    return 'rgba(255, 180, 0, 0.9)'
  }};
  border-bottom-color: ${props => {
    if (props.$status === 'valid') return 'rgba(0, 100, 0, 0.9)'
    if (props.$status === 'invalid') return 'rgba(140, 0, 0, 0.9)'
    return 'rgba(180, 80, 0, 0.9)'
  }};
  border-right-color: ${props => {
    if (props.$status === 'valid') return 'rgba(0, 100, 0, 0.9)'
    if (props.$status === 'invalid') return 'rgba(140, 0, 0, 0.9)'
    return 'rgba(180, 80, 0, 0.9)'
  }};

  &:hover {
    filter: brightness(1.1);
  }

  &:active {
    border-top-color: ${props => {
      if (props.$status === 'valid') return 'rgba(0, 100, 0, 0.9)'
      if (props.$status === 'invalid') return 'rgba(140, 0, 0, 0.9)'
      return 'rgba(180, 80, 0, 0.9)'
    }};
    border-left-color: ${props => {
      if (props.$status === 'valid') return 'rgba(0, 100, 0, 0.9)'
      if (props.$status === 'invalid') return 'rgba(140, 0, 0, 0.9)'
      return 'rgba(180, 80, 0, 0.9)'
    }};
    border-bottom-color: ${props => {
      if (props.$status === 'valid') return 'rgba(0, 220, 0, 0.9)'
      if (props.$status === 'invalid') return 'rgba(255, 80, 80, 0.9)'
      return 'rgba(255, 180, 0, 0.9)'
    }};
    border-right-color: ${props => {
      if (props.$status === 'valid') return 'rgba(0, 220, 0, 0.9)'
      if (props.$status === 'invalid') return 'rgba(255, 80, 80, 0.9)'
      return 'rgba(255, 180, 0, 0.9)'
    }};
    padding-top: 5px;
    padding-bottom: 3px;
  }

  @media (max-width: 480px) {
    font-size: 9px;
    padding: 3px 6px;
    gap: 4px;
  }
`

const StatusDot = styled.span`
  display: inline-block;
  width: 6px;
  height: 6px;
  background: ${props => {
    if (props.$status === 'valid') return '#00ff00'
    if (props.$status === 'invalid') return '#ff4444'
    return '#ffff00'
  }};
  border: 1px solid rgba(0, 0, 0, 0.3);
  box-shadow: 0 0 3px ${props => {
    if (props.$status === 'valid') return 'rgba(0, 255, 0, 0.6)'
    if (props.$status === 'invalid') return 'rgba(255, 0, 0, 0.6)'
    return 'rgba(255, 255, 0, 0.6)'
  }};
`

const StatusText = styled.span`
  @media (max-width: 480px) {
    display: none;
  }
`

function APIStatusBadge({ compact = false }) {
  const { openPanel, configStatus } = useGlobalConfig()

  const getStatusText = () => {
    if (configStatus === 'valid') return 'API Ready'
    if (configStatus === 'invalid') return 'API Error'
    return 'API Setup'
  }

  const handleClick = () => {
    openPanel('manual')
  }

  return (
    <BadgeButton
      onClick={handleClick}
      $status={configStatus}
      title={getStatusText()}
      aria-label="API Configuration"
    >
      <StatusDot $status={configStatus} />
      {!compact && <StatusText>{getStatusText()}</StatusText>}
    </BadgeButton>
  )
}

export default APIStatusBadge
