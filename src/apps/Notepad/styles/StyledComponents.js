import styled from 'styled-components'

export const NotepadContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

export const TextAreaContainer = styled.div`
  flex: 1;
  padding: 4px;
  background: white;
`

export const TextArea = styled.textarea`
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  font-family: 'MS Sans Serif', monospace;
  font-size: 11px;
  resize: none;
  background: white;
  color: black;
  line-height: 1.2;

  &:focus {
    outline: none;
  }
`

export const StatusBarContainer = styled.div`
  height: 20px;
  background: #c0c0c0;
  border-top: 1px solid #808080;
  display: flex;
  align-items: center;
  padding: 0 8px;
  font-size: 11px;
`
