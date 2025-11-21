import { StatusBarContainer } from '../styles/StyledComponents'

function StatusBar({ lines, chars }) {
  return (
    <StatusBarContainer>
      Lines: {lines} | Characters: {chars}
    </StatusBarContainer>
  )
}

export default StatusBar
