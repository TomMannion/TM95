import styled from 'styled-components'
import { Input } from '@react95/core'

export const FindContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #c0c0c0;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
`

// Toolbar Styles
export const Toolbar = styled.div`
  background: #c0c0c0;
  border-bottom: 1px solid #808080;
  padding: 2px;
  display: flex;
  gap: 2px;
  align-items: center;
`

export const ToolbarButton = styled.button`
  padding: 3px 8px;
  background: #c0c0c0;
  border: 1px solid;
  border-color: #ffffff #808080 #808080 #ffffff;
  font-size: 11px;
  font-family: 'MS Sans Serif', sans-serif;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;

  &:active {
    border-color: #808080 #ffffff #ffffff #808080;
    padding-top: 4px;
    padding-bottom: 2px;
  }

  &:disabled {
    color: #808080;
    cursor: default;
  }
`

export const ToolbarSeparator = styled.div`
  width: 1px;
  height: 20px;
  background: #808080;
  margin: 0 2px;
`

// Search Bar Styles
export const SearchBar = styled.div`
  background: #c0c0c0;
  border-bottom: 1px solid #808080;
  padding: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
`

export const SearchLabel = styled.span`
  font-size: 11px;
  font-weight: bold;
`

export const SearchInput = styled(Input)`
  flex: 1;
  font-size: 11px;
  height: 18px;
  font-family: 'MS Sans Serif', sans-serif;
  background: white;
  padding-left: 4px;
`

// Results Section Styles
export const ResultsSection = styled.div`
  flex: 1;
  overflow-y: auto;
  background: white;
  border: 2px solid;
  border-color: #808080 #ffffff #ffffff #808080;
  margin: 2px;
`

export const ResultItem = styled.div`
  padding: 2px 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;

  &:hover {
    background: #c0c0c0;
  }

  ${props => props.$selected && `
    background: #000080;
    color: white;
  `}
`

export const ResultIcon = styled.span`
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
  }
`

export const ResultContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
`

export const ResultTitle = styled.div`
  font-size: 11px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

export const ResultSubtitle = styled.div`
  font-size: 11px;
  opacity: 0.7;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  ${props => props.$selected && `
    opacity: 1;
  `}
`

export const ResultType = styled.span`
  font-size: 11px;
  color: #808080;
  text-transform: lowercase;
  margin-left: auto;
  flex-shrink: 0;

  ${props => props.$selected && `
    color: white;
  `}
`

export const NoResults = styled.div`
  padding: 40px;
  text-align: center;
  color: #808080;
  font-size: 11px;
`

// Status Bar Styles
export const StatusBar = styled.div`
  background: #c0c0c0;
  border-top: 1px solid #808080;
  padding: 2px 8px;
  font-size: 11px;
  height: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
`

export const StatusPanel = styled.div`
  border: 1px solid;
  border-color: #808080 #ffffff #ffffff #808080;
  padding: 0 4px;
  height: 16px;
  display: flex;
  align-items: center;
`
