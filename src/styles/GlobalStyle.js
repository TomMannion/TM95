import { createGlobalStyle } from 'styled-components'

const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
  }
  
  html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    width: 100%;
    overflow: hidden;
  }
  
  body {
    font-family: 'MS Sans Serif', sans-serif;
    font-size: 11px;
    background-color: ${props => props.theme.colors.desktop};
    color: ${props => props.theme.colors.text};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    image-rendering: pixelated;
    user-select: none;
  }
  
  #root {
    height: 100%;
    width: 100%;
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
  }
  
  /* Scrollbar styling to match Windows 95 */
  ::-webkit-scrollbar {
    width: 16px;
    height: 16px;
  }
  
  ::-webkit-scrollbar-track {
    background: #c0c0c0;
    border: 1px solid;
    border-color: #ffffff #a0a0a0 #a0a0a0 #ffffff;
  }
  
  ::-webkit-scrollbar-thumb {
    background: #c0c0c0;
    border: 2px solid;
    border-color: #ffffff #808080 #808080 #ffffff;
  }
  
  ::-webkit-scrollbar-thumb:hover {
    background: #dfdfdf;
  }
  
  ::-webkit-scrollbar-thumb:active {
    background: #b0b0b0;
    border: 2px solid;
    border-color: #f0f0f0 #909090 #909090 #f0f0f0;
  }
  
  ::-webkit-scrollbar-corner {
    background: #c0c0c0;
  }
  
  /* Custom scrollbar buttons with correct directions */
  ::-webkit-scrollbar-button {
    display: block;
    width: 16px;
    height: 16px;
    background: #c0c0c0;
    border: 2px solid;
    border-color: #ffffff #808080 #808080 #ffffff;
  }
  
  ::-webkit-scrollbar-button:hover {
    background: #dfdfdf;
  }
  
  ::-webkit-scrollbar-button:active {
    border-color: #808080 #ffffff #ffffff #808080;
  }
  
  /* Force hide all native scrollbar buttons */
  ::-webkit-scrollbar-button:single-button {
    display: none !important;
  }
  
  ::-webkit-scrollbar-button:double-button {
    display: none !important;
  }
  
  ::-webkit-scrollbar-button:start:increment {
    display: none !important;
  }
  
  ::-webkit-scrollbar-button:end:decrement {
    display: none !important;
  }
  
  /* Add arrows back to our custom buttons */
  ::-webkit-scrollbar-button:vertical:start:decrement {
    background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Cpath d='m4 1 3 3H1z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: center;
  }
  
  ::-webkit-scrollbar-button:vertical:end:increment {
    background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Cpath d='M1 4 4 7 7 4z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: center;
  }
  
  ::-webkit-scrollbar-button:horizontal:start:decrement {
    background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Cpath d='M4 1 1 4 4 7z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: center;
  }
  
  ::-webkit-scrollbar-button:horizontal:end:increment {
    background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Cpath d='M4 1 7 4 4 7z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: center;
  }
  
  /* CRITICAL: Enable touch dragging for @dnd-kit */
  [data-dnd-draggable="true"],
  .dnd-draggable,
  .dnd-title-bar {
    touch-action: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    -webkit-tap-highlight-color: transparent;
  }
  
  /* Prevent scroll during drag operations */
  .dnd-drag-overlay {
    touch-action: none;
    pointer-events: none;
  }
`

export default GlobalStyle