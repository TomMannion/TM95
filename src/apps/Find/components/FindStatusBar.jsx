import { StatusBar, StatusPanel } from '../styles/FindStyles'

function FindStatusBar({ resultCount }) {
  return (
    <StatusBar>
      <StatusPanel>
        {resultCount > 0
          ? `${resultCount} object${resultCount !== 1 ? 's' : ''}`
          : 'Ready'
        }
      </StatusPanel>
    </StatusBar>
  )
}

export default FindStatusBar
