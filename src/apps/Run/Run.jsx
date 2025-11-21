import { useState, useEffect, useCallback } from 'react'
import { Button } from '../../components/shared/ui'
import { useApp } from '../BaseApp'
import { useCommandExecution } from './hooks/useCommandExecution'
import { useCommandHistory } from './hooks/useCommandHistory'
import RunDialog from './components/RunDialog'
import CommandHistory from './components/CommandHistory'
import FileDialog from '../../components/dialogs/FileDialog/FileDialog'
import { RunContainer, ButtonRow } from './styles/RunStyles'

function Run({ instanceId, windowId }) {
  const { setTitle, saveState, getState } = useApp(instanceId, windowId)
  const { executeCommand, isExecuting } = useCommandExecution()
  const { commandHistory, addToHistory } = useCommandHistory(getState, saveState)

  const [command, setCommand] = useState('')
  const [showBrowseDialog, setShowBrowseDialog] = useState(false)

  // Set title
  useEffect(() => {
    setTitle('Run')
  }, [setTitle])

  // Handle OK button
  const handleOK = useCallback(async () => {
    const success = await executeCommand(command)
    if (success) {
      addToHistory(command)
      setCommand('')
    }
  }, [command, executeCommand, addToHistory])

  // Handle Cancel button
  const handleCancel = useCallback(() => {
    setCommand('')
  }, [])

  // Handle Browse button
  const handleBrowse = useCallback(() => {
    setShowBrowseDialog(true)
  }, [])

  // Handle file selection from browse dialog
  const handleFileSelect = useCallback((filePath) => {
    setCommand(filePath)
    setShowBrowseDialog(false)
  }, [])

  // Handle Enter key
  const handleKeyPress = useCallback(
    (e) => {
      if (e.key === 'Enter' && !isExecuting) {
        handleOK()
      }
    },
    [handleOK, isExecuting]
  )

  // Handle history click
  const handleHistoryClick = useCallback((historyCommand) => {
    setCommand(historyCommand)
  }, [])

  return (
    <RunContainer>
      <RunDialog
        command={command}
        onCommandChange={setCommand}
        onBrowse={handleBrowse}
        onKeyPress={handleKeyPress}
        isExecuting={isExecuting}
      />

      <CommandHistory
        history={commandHistory}
        onHistoryClick={handleHistoryClick}
      />

      <ButtonRow>
        <Button onClick={handleOK} disabled={isExecuting || !command.trim()}>
          {isExecuting ? 'Running...' : 'OK'}
        </Button>
        <Button onClick={handleCancel} disabled={isExecuting}>
          Cancel
        </Button>
      </ButtonRow>

      <FileDialog
        isOpen={showBrowseDialog}
        onClose={() => setShowBrowseDialog(false)}
        onConfirm={handleFileSelect}
        mode="open"
        title="Browse"
        fileTypes={[{ label: 'All Files (*.*)', extension: '*' }]}
      />
    </RunContainer>
  )
}

export default Run
