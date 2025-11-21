import { ToolbarContainer, ToolbarButton } from '../styles/RecycleBinStyles'
import { ACTION_ICONS } from '@/config'
import { renderIcon } from '@/utils'

function RecycleBinToolbar({
  selectedFile,
  hasFiles,
  onRestore,
  onDelete,
  onEmpty
}) {
  return (
    <ToolbarContainer>
      <ToolbarButton onClick={onRestore} disabled={!selectedFile}>
        {renderIcon(ACTION_ICONS.undo, 16)} Restore
      </ToolbarButton>
      <ToolbarButton onClick={onDelete} disabled={!selectedFile}>
        Delete
      </ToolbarButton>
      <ToolbarButton onClick={onEmpty} disabled={!hasFiles}>
        Empty Recycle Bin
      </ToolbarButton>
    </ToolbarContainer>
  )
}

export default RecycleBinToolbar
