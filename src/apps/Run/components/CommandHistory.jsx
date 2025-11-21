import { HistorySection, HistoryLabel, HistoryItem } from '../styles/RunStyles'

function CommandHistory({ history, onHistoryClick }) {
  if (history.length === 0) return null

  return (
    <HistorySection>
      <HistoryLabel>Recent commands:</HistoryLabel>
      {history.slice(0, 2).map((histCmd, index) => (
        <HistoryItem key={index} onClick={() => onHistoryClick(histCmd)}>
          {histCmd}
        </HistoryItem>
      ))}
    </HistorySection>
  )
}

export default CommandHistory
