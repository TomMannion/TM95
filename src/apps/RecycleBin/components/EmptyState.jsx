import { RecycleEmpty } from '@react95/icons'
import { EmptyMessage } from '../styles/RecycleBinStyles'

function EmptyState() {
  return (
    <EmptyMessage>
      <RecycleEmpty size={48} style={{ marginBottom: '8px' }} />
      <div>Recycle Bin is empty</div>
      <div style={{ fontSize: '11px', marginTop: '8px' }}>
        When you delete files from your computer, they will be moved here.
      </div>
    </EmptyMessage>
  )
}

export default EmptyState
