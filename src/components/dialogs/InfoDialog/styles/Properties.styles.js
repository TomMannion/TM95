import styled from 'styled-components'
import { Input } from '@react95/core'

export const PropertyGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

export const PropertyRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`

export const PropertyLabel = styled.div`
  width: 80px;
  font-weight: bold;
  flex-shrink: 0;
  text-align: right;
`

export const PropertyValue = styled.div`
  flex: 1;
  padding: 2px 4px;
  background: white;
  border: 1px inset #c0c0c0;
  min-height: 16px;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
`

export const PropertyInput = styled(Input)`
  flex: 1;
  font-size: 11px;
`
