import styled from 'styled-components'

export const RecycleBinContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
`

export const ToolbarContainer = styled.div`
  background: #c0c0c0;
  border-bottom: 1px solid #808080;
  padding: 2px;
  display: flex;
  gap: 2px;
`

export const ToolbarButton = styled.button`
  padding: 2px 8px;
  background: #c0c0c0;
  border: 1px solid;
  border-color: #ffffff #808080 #808080 #ffffff;
  font-size: 11px;
  font-family: 'MS Sans Serif', sans-serif;
  cursor: pointer;

  &:hover {
    background: #ddd;
  }

  &:active {
    border-color: #808080 #ffffff #ffffff #808080;
    background: #aaa;
  }

  &:disabled {
    color: #808080;
    cursor: default;

    &:hover {
      background: #c0c0c0;
    }
  }
`

export const ContentArea = styled.div`
  flex: 1;
  display: flex;
  background: white;
  border: 1px inset #c0c0c0;
  margin: 2px;
`

export const FileListContainer = styled.div`
  flex: 1;
  overflow: auto;
  padding: 4px;
`

export const FileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 8px;
  padding: 8px;
`

export const FileItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 4px;
  cursor: pointer;
  border: 1px solid transparent;

  ${props => props.selected && `
    background: #0000ff;
    color: white;
    border: 1px dotted #ffffff;
  `}

  &:hover {
    ${props => !props.selected && `
      background: #d4d0c8;
    `}
  }
`

export const FileIcon = styled.div`
  font-size: 32px;
  margin-bottom: 2px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
`

export const FileLabel = styled.div`
  font-size: 11px;
  text-align: center;
  word-break: break-word;
  max-width: 110px;
  line-height: 1.2;
`

export const StatusBar = styled.div`
  background: #c0c0c0;
  border-top: 1px solid #808080;
  padding: 2px 8px;
  font-size: 11px;
  display: flex;
  align-items: center;
  height: 20px;
`

export const EmptyMessage = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #808080;
  font-size: 14px;
  gap: 8px;
`
