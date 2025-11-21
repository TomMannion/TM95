import { useRef, useEffect } from 'react'
import { useApp, useFileSystem } from '../BaseApp'
import FileDialog from '../../components/dialogs/FileDialog/FileDialog'
import { MenuBar, StatusBar, TextEditor } from './components'
import { useContentState, useEditOperations, useFileOperations } from './hooks'
import { NotepadContainer } from './styles/StyledComponents'

function Notepad({ instanceId, windowId }) {
  const { saveState, getState, setTitle } = useApp(instanceId, windowId)
  const fileSystemHooks = useFileSystem()
  const textAreaRef = useRef(null)

  // Content state management
  const {
    content,
    setContent,
    hasUnsavedChanges,
    setHasUnsavedChanges,
    handleContentChange,
    getStatistics
  } = useContentState(getState, saveState, () => editOps.addToHistory())

  // Edit operations (undo/redo, clipboard)
  const editOps = useEditOperations(
    content,
    setContent,
    setHasUnsavedChanges,
    textAreaRef
  )

  // File operations (new, open, save)
  const fileOps = useFileOperations(
    content,
    setContent,
    setHasUnsavedChanges,
    saveState,
    getState,
    fileSystemHooks,
    windowId
  )

  // Update window title
  useEffect(() => {
    const title = `${fileOps.filename}${hasUnsavedChanges ? '*' : ''} - Notepad`
    setTitle(title)
  }, [fileOps.filename, hasUnsavedChanges, setTitle])

  // Check unsaved changes before creating new document
  const handleNewWithConfirm = () => {
    if (hasUnsavedChanges) {
      const confirm = window.confirm(
        'You have unsaved changes. Are you sure you want to create a new document?'
      )
      if (!confirm) return
    }
    fileOps.handleNew()
  }

  // Handle menu actions
  const handleMenuAction = (action) => {
    const actions = {
      new: handleNewWithConfirm,
      open: fileOps.handleOpen,
      save: fileOps.handleSave,
      'save-as': fileOps.handleSaveAs,
      undo: editOps.handleUndo,
      redo: editOps.handleRedo,
      cut: editOps.handleCut,
      copy: editOps.handleCopy,
      paste: editOps.handlePaste,
      delete: editOps.handleDelete,
      'select-all': editOps.handleSelectAll
    }

    const handler = actions[action]
    if (handler) handler()
  }

  const stats = getStatistics()

  return (
    <NotepadContainer>
      <MenuBar onMenuAction={handleMenuAction} />

      <TextEditor
        textAreaRef={textAreaRef}
        content={content}
        onChange={handleContentChange}
      />

      <StatusBar lines={stats.lines} chars={stats.chars} />

      <FileDialog
        isOpen={fileOps.showOpenDialog}
        onClose={() => fileOps.setShowOpenDialog(false)}
        onConfirm={fileOps.handleFileOpen}
        mode="open"
        title="Open"
        fileTypes={[
          { label: 'Text Files (*.txt)', extension: 'txt' },
          { label: 'Log Files (*.log)', extension: 'log' },
          { label: 'All Files (*.*)', extension: '*' }
        ]}
      />

      <FileDialog
        isOpen={fileOps.showSaveDialog}
        onClose={() => fileOps.setShowSaveDialog(false)}
        onConfirm={fileOps.handleFileSave}
        mode="save"
        title="Save As"
        defaultFileName={fileOps.filename === 'Untitled' ? 'Untitled.txt' : fileOps.filename}
        fileTypes={[
          { label: 'Text Files (*.txt)', extension: 'txt' },
          { label: 'Log Files (*.log)', extension: 'log' }
        ]}
      />
    </NotepadContainer>
  )
}

export default Notepad
