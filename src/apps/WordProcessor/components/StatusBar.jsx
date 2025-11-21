import { StatusBarStyled } from '../styles/StyledComponents'

function StatusBar({ cursorPosition, wordCount, hasUnsavedChanges, isLoading }) {
  return (
    <StatusBarStyled>
      <span>
        Line {cursorPosition.line}, Column {cursorPosition.column}
      </span>
      <span>Words: {wordCount}</span>
      {hasUnsavedChanges && <span style={{ color: '#800000' }}>Modified</span>}
      {isLoading && <span>Loading...</span>}
    </StatusBarStyled>
  )
}

export default StatusBar
