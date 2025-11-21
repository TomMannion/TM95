import styled from 'styled-components'
import { Input } from '@react95/core'
import { Button } from '../../../components/shared/ui'

export const RunContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #c0c0c0;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  padding: 12px;
  min-height: 150px;
  overflow: hidden;
`

export const DialogIcon = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
`

export const RunIcon = styled.div`
  font-size: 32px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
`

export const DialogText = styled.div`
  flex: 1;
  line-height: 1.4;
`

export const InputSection = styled.div`
  margin-bottom: 12px;
`

export const InputLabel = styled.label`
  display: block;
  margin-bottom: 4px;
  font-weight: normal;
`

export const InputRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`

export const CommandInput = styled(Input)`
  flex: 1;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  background: white;
  padding-left: 4px;
`

export const BrowseButton = styled(Button)`
  min-width: 60px;
`

export const ButtonRow = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: auto;
`

export const HistorySection = styled.div`
  margin-bottom: 8px;
  flex-shrink: 0;
`

export const HistoryLabel = styled.div`
  font-size: 10px;
  color: #666;
  margin-bottom: 4px;
`

export const HistoryItem = styled.div`
  font-size: 10px;
  padding: 2px 4px;
  cursor: pointer;
  color: #0000ff;
  text-decoration: underline;

  &:hover {
    background: #e0e0e0;
  }
`
