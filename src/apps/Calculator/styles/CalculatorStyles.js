import styled from 'styled-components'
import { Button } from '../../../components/shared/ui'

export const CalculatorContainer = styled.div`
  background: #c0c0c0;
  padding: 4px;
  display: flex;
  flex-direction: column;
  height: 100%;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  user-select: none;
`

export const Display = styled.div`
  background: #000080;
  color: white;
  padding: 8px;
  margin-bottom: 4px;
  text-align: right;
  font-size: 18px;
  font-family: 'Courier New', monospace;
  border: 2px inset #c0c0c0;
  min-height: 30px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`

export const ButtonGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2px;
  flex: 1;
`

export const CalcButton = styled(Button)`
  font-size: 14px;
  font-weight: bold;
  padding: 0;
  min-height: 35px;

  &:active {
    border-style: inset;
  }

  ${(props) =>
    props.$type === 'operator' &&
    `
    background: #d4d0c8;
  `}

  ${(props) =>
    props.$type === 'equals' &&
    `
    background: #0000ff;
    color: white;

    &:hover {
      background: #0000cc;
    }
  `}

  ${(props) =>
    props.$type === 'clear' &&
    `
    background: #ff0000;
    color: white;

    &:hover {
      background: #cc0000;
    }
  `}
`
