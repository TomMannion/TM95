import { useState } from 'react'
import styled from 'styled-components'
import { useUserStore } from '@/stores'
import { useDesktopStore } from '@/stores'
import { Button } from '../../../components/shared/ui'
import { Input } from '@react95/core'
import { toast } from '@/utils'
import { dialogManager } from '../../../services/ui/dialogManager'
import {
  GroupBox,
  Legend,
  MessageBox,
  MessageIcon,
  MessageText,
  ButtonRow
} from './StyledComponents'

const Description = styled.div`
  font-size: 11px;
  margin-bottom: 12px;
  line-height: 1.4;
  font-family: 'MS Sans Serif', sans-serif;
`

const ConfirmInput = styled(Input)`
  font-size: 11px;
  padding: 4px;
  margin-bottom: 8px;
  font-family: 'Courier New', monospace;
  font-weight: bold;
  letter-spacing: 1px;
  background: ${props => props.value === 'DELETE' ? '#ffe0e0' : 'white'};
`

function AdvancedTab() {
  const { clearAllUserData, currentUser } = useUserStore()
  const { resetDesktopBackground } = useDesktopStore()
  const [deleteConfirmText, setDeleteConfirmText] = useState('')

  const handleResetBackground = () => {
    dialogManager.confirm(
      'Reset Desktop Background',
      'Reset desktop background to the default teal color?\n\nYour current background will be lost.',
      () => {
        try {
          resetDesktopBackground()
          toast.success('Desktop background reset to default')
        } catch (_error) {
          toast.error('Failed to reset background')
        }
      },
      () => {
        // Cancelled
      }
    )
  }

  const handleClearAllData = () => {
    if (deleteConfirmText !== 'DELETE') {
      toast.warning('Please type DELETE to confirm')
      return
    }

    // Custom confirmation dialog
    dialogManager.confirm(
      'Clear All User Data',
      `⚠ FINAL WARNING ⚠\n\nThis will PERMANENTLY DELETE:\n• All files and folders\n• All desktop icons and positions\n• All window settings\n• All application data\n• Recycle Bin contents\n\nFor user: ${currentUser?.name}\n\nYou will be logged out immediately.\n\nThis action CANNOT be undone!\n\nAre you absolutely sure?`,
      () => {
        try {
          toast.info('Clearing all user data...')
          // Wait a moment for the toast to show
          setTimeout(() => {
            clearAllUserData()
            // clearAllUserData should handle logout
          }, 500)
        } catch (_error) {
          toast.error('Failed to clear user data')
        }
      },
      () => {
        setDeleteConfirmText('')
        toast.info('Operation cancelled')
      }
    )
  }

  return (
    <div>
      <GroupBox>
        <Legend>Reset Settings</Legend>
        <Description>
          Reset your desktop background to the default TM95 teal color.
          This will not affect your files or other settings.
        </Description>
        <ButtonRow style={{ borderTop: 'none', marginTop: '0', paddingTop: '0' }}>
          <Button onClick={handleResetBackground}>
            Reset Desktop Background
          </Button>
        </ButtonRow>
      </GroupBox>

      <GroupBox>
        <Legend>⚠ Danger Zone</Legend>

        <MessageBox $type="error">
          <MessageIcon>⚠️</MessageIcon>
          <MessageText>
            <strong>WARNING: DESTRUCTIVE ACTION</strong>
            <br />
            <br />
            Clearing all user data will permanently delete everything for the current user.
            This includes all files, folders, settings, and application data.
            This action is irreversible and cannot be undone.
          </MessageText>
        </MessageBox>

        <Description>
          To clear all data for user <strong>{currentUser?.name}</strong>, type
          <strong> DELETE</strong> in the box below and click the button.
        </Description>

        <ConfirmInput
          value={deleteConfirmText}
          onChange={(e) => setDeleteConfirmText(e.target.value.toUpperCase())}
          placeholder="Type DELETE to confirm"
          maxLength={6}
        />

        <ButtonRow style={{ borderTop: 'none', marginTop: '0', paddingTop: '0' }}>
          <Button
            onClick={handleClearAllData}
            disabled={deleteConfirmText !== 'DELETE'}
            style={{
              background: deleteConfirmText === 'DELETE' ? '#c00000' : undefined,
              color: deleteConfirmText === 'DELETE' ? 'white' : undefined,
              fontWeight: deleteConfirmText === 'DELETE' ? 'bold' : undefined
            }}
          >
            Clear All User Data
          </Button>
        </ButtonRow>
      </GroupBox>

      <GroupBox>
        <Legend>About</Legend>
        <Description style={{ fontSize: '10px', color: '#666' }}>
          <strong>TM95 Desktop Simulator</strong>
          <br />
          Settings Panel v1.0
          <br />
          <br />
          Use these settings to customize your desktop experience
          and manage your user account.
          <br />
          <br />
          © 2025 TM95 Project
        </Description>
      </GroupBox>
    </div>
  )
}

export default AdvancedTab
