import styled from 'styled-components'
import { Input } from '@react95/core'
import { Button } from '../../../shared/ui'

export const ContentArea = styled.div`
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
`

export const HeaderSection = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 8px;
`

export const MainIcon = styled.div`
  font-size: 32px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`

export const MessageArea = styled.div`
  flex: 1;
  line-height: 1.4;
`

export const MessageTitle = styled.div`
  font-weight: bold;
  margin-bottom: 6px;
  font-size: 12px;
`

export const MessageText = styled.div`
  white-space: pre-wrap;
  word-wrap: break-word;
`

export const TabContainer = styled.div`
  border-bottom: 1px solid #808080;
  margin-bottom: 8px;
  display: flex;
`

export const Tab = styled.button`
  background: ${props => props.$active ? '#c0c0c0' : '#f0f0f0'};
  border: 1px solid #808080;
  border-bottom: ${props => props.$active ? '1px solid #c0c0c0' : '1px solid #808080'};
  padding: 4px 12px;
  font-size: 11px;
  font-family: 'MS Sans Serif', sans-serif;
  cursor: pointer;
  margin-right: 2px;
  position: relative;
  top: ${props => props.$active ? '1px' : '0'};

  &:hover {
    background: ${props => props.$active ? '#c0c0c0' : '#e0e0e0'};
  }
`

export const ButtonRow = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  padding-top: 12px;
  border-top: 1px solid #808080;
  margin-top: 8px;
`

export const DialogButton = styled(Button)`
  min-width: 75px;
  font-size: 11px;
`
