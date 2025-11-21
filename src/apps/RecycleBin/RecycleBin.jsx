import { useEffect } from 'react'
import { useApp } from '../BaseApp'
import {
  RecycleBinContainer,
  ContentArea,
  FileListContainer
} from './styles/RecycleBinStyles'
import RecycleBinToolbar from './components/RecycleBinToolbar'
import FileGridView from './components/FileGridView'
import EmptyState from './components/EmptyState'
import RecycleBinStatusBar from './components/RecycleBinStatusBar'
import { useRecycleBinOperations } from './hooks/useRecycleBinOperations'

function RecycleBin({ instanceId, windowId }) {
  const { saveState, getState, setTitle } = useApp(instanceId, windowId)
  const {
    deletedFiles,
    selectedFile,
    setSelectedFile,
    handleRestore,
    handlePermanentDelete,
    handleEmptyRecycleBin
  } = useRecycleBinOperations()

  // Set title
  useEffect(() => {
    setTitle('Recycle Bin')
  }, [setTitle])

  // Load state on mount
  useEffect(() => {
    const state = getState()
    if (state.selectedFile) {
      setTimeout(() => {
        const foundFile = deletedFiles.find(f => f.id === state.selectedFile)
        if (foundFile) {
          setSelectedFile(foundFile)
        }
      }, 100)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deletedFiles])

  // Save state when selection changes
  useEffect(() => {
    saveState({
      selectedFile: selectedFile?.id || null
    })
  }, [selectedFile, saveState])

  return (
    <RecycleBinContainer>
      <RecycleBinToolbar
        selectedFile={selectedFile}
        hasFiles={deletedFiles.length > 0}
        onRestore={handleRestore}
        onDelete={handlePermanentDelete}
        onEmpty={handleEmptyRecycleBin}
      />

      <ContentArea>
        <FileListContainer>
          {deletedFiles.length === 0 ? (
            <EmptyState />
          ) : (
            <FileGridView
              files={deletedFiles}
              selectedFile={selectedFile}
              onFileClick={setSelectedFile}
              onRestore={handleRestore}
              onClearSelection={() => setSelectedFile(null)}
            />
          )}
        </FileListContainer>
      </ContentArea>

      <RecycleBinStatusBar files={deletedFiles} selectedFile={selectedFile} />
    </RecycleBinContainer>
  )
}

export default RecycleBin
