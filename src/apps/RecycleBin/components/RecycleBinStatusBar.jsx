import { StatusBar } from '../styles/RecycleBinStyles'
import { formatDate } from '../../shared/utils'

function RecycleBinStatusBar({ files, selectedFile }) {
  if (files.length === 0) {
    return <StatusBar>Recycle Bin is empty</StatusBar>
  }

  return (
    <StatusBar>
      {files.length} object(s)
      {selectedFile && (
        <>
          {' | '}{selectedFile.originalName}
          {selectedFile.deletedDate && (
            <> (Deleted: {formatDate(selectedFile.deletedDate)})</>
          )}
        </>
      )}
    </StatusBar>
  )
}

export default RecycleBinStatusBar
