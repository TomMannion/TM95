import { FileGrid, FileItem, FileIcon, FileLabel } from '../styles/RecycleBinStyles'
import { getFileIcon, getFolderIcon } from '@/config'
import { renderIcon } from '@/utils'

// Helper function for file icons
function getIcon(file) {
  if (file.type === 'folder') {
    return renderIcon(getFolderIcon('closed'), 32)
  }

  return renderIcon(getFileIcon(file.originalName || 'unknown'), 32)
}

function FileGridView({ files, selectedFile, onFileClick, onRestore, onClearSelection }) {
  return (
    <FileGrid onClick={onClearSelection}>
      {files.map((file) => (
        <FileItem
          key={file.id}
          selected={selectedFile?.id === file.id}
          onClick={(e) => {
            e.stopPropagation()
            onFileClick(file)
          }}
          onDoubleClick={onRestore}
        >
          <FileIcon>{getIcon(file)}</FileIcon>
          <FileLabel>{file.originalName}</FileLabel>
        </FileItem>
      ))}
    </FileGrid>
  )
}

export default FileGridView
