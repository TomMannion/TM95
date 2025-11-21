import { StatusBar } from '../styles/sharedStyles'

function ExplorerStatusBar({ files, selectedFile, formatFileSize }) {
  return (
    <StatusBar>
      {files.length} object(s)
      {selectedFile && (
        <>
          {' | '}
          {selectedFile.name}
          {selectedFile.type === 'file' && selectedFile.size !== undefined && (
            <> ({formatFileSize(selectedFile.size)})</>
          )}
        </>
      )}
    </StatusBar>
  )
}

export default ExplorerStatusBar
