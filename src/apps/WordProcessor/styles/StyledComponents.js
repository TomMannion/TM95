import styled from 'styled-components'

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  background: #c0c0c0;
  overflow: hidden;
`

export const MenuBarContainer = styled.div`
  flex-shrink: 0;
  border-bottom: 1px solid #808080;
`

export const ToolbarContainer = styled.div`
  flex-shrink: 0;
  border-bottom: 1px solid #808080;
  background: #c0c0c0;
`

export const EditorContainer = styled.div`
  flex: 1;
  background: white;
  border: 2px inset #c0c0c0;
  margin: 2px;
  overflow: auto;
  position: relative;
`

export const EditorContentStyled = styled.div`
  min-height: 100%;
  padding: 16px;
  outline: none;
  font-family: 'Times New Roman', serif;
  font-size: 12px;
  line-height: 1.6;
  color: #000;
  background: white;

  &:focus {
    outline: none;
  }

  p {
    margin: 0 0 12px 0;
  }

  h1, h2, h3, h4, h5, h6 {
    margin: 16px 0 8px 0;
    font-weight: bold;
  }

  h1 { font-size: 24px; }
  h2 { font-size: 20px; }
  h3 { font-size: 18px; }
  h4 { font-size: 16px; }
  h5 { font-size: 14px; }
  h6 { font-size: 12px; }

  ul, ol {
    margin: 8px 0;
    padding-left: 32px;
  }

  li {
    margin: 4px 0;
  }

  strong, b {
    font-weight: bold;
  }

  em, i {
    font-style: italic;
  }

  u {
    text-decoration: underline;
  }

  s {
    text-decoration: line-through;
  }

  .text-left { text-align: left; }
  .text-center { text-align: center; }
  .text-right { text-align: right; }
  .text-justify { text-align: justify; }

  .font-times { font-family: 'Times New Roman', serif; }
  .font-arial { font-family: Arial, sans-serif; }
  .font-courier { font-family: 'Courier New', monospace; }

  .text-red { color: #ff0000; }
  .text-blue { color: #0000ff; }
  .text-green { color: #008000; }
  .text-black { color: #000000; }

  &[data-placeholder]:empty::before {
    content: attr(data-placeholder);
    color: #999;
    font-style: italic;
    pointer-events: none;
  }
`

export const StatusBarStyled = styled.div`
  flex-shrink: 0;
  height: 22px;
  background: #c0c0c0;
  border-top: 1px solid #808080;
  display: flex;
  align-items: center;
  padding: 0 8px;
  font-size: 10px;
  color: #000000;

  span {
    margin-right: 16px;
  }
`

export const ErrorDisplay = styled.div`
  padding: 20px;
  text-align: center;
  color: #800000;
  background: #ffe0e0;
  border: 1px solid #ff0000;
  margin: 20px;
`

export const ErrorButton = styled.button`
  padding: 4px 12px;
  border: 1px outset #c0c0c0;
  background: #c0c0c0;
  cursor: pointer;
`
