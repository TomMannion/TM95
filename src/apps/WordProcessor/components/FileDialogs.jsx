import FileDialog from '../../../components/dialogs/FileDialog/FileDialog'

function FileDialogs({
  showOpenDialog,
  setShowOpenDialog,
  handleFileOpen,
  showSaveDialog,
  setShowSaveDialog,
  handleFileSave,
  currentFilePath
}) {
  return (
    <>
      <FileDialog
        isOpen={showOpenDialog}
        onClose={() => setShowOpenDialog(false)}
        onConfirm={handleFileOpen}
        mode="open"
        title="Open"
        fileTypes={[
          { label: 'Word Documents (*.doc)', extension: 'doc' },
          { label: 'Text Files (*.txt)', extension: 'txt' },
          { label: 'All Files (*.*)', extension: '*' }
        ]}
      />

      <FileDialog
        isOpen={showSaveDialog}
        onClose={() => setShowSaveDialog(false)}
        onConfirm={handleFileSave}
        mode="save"
        title="Save As"
        defaultFileName={
          currentFilePath ? currentFilePath.split('/').pop() : 'Untitled.doc'
        }
        fileTypes={[
          { label: 'Word Documents (*.doc)', extension: 'doc' },
          { label: 'Text Files (*.txt)', extension: 'txt' }
        ]}
      />
    </>
  )
}

export default FileDialogs
