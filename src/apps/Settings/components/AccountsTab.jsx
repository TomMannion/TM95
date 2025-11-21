import { useState } from 'react'
import styled from 'styled-components'
import { useUserStore } from '@/stores'
import { Button } from '../../../components/shared/ui'
import { Input } from '@react95/core'
import { toast } from '@/utils'
import { dialogManager } from '../../../services/ui/dialogManager'
import {
  GroupBox,
  Legend,
  InfoGrid,
  InfoLabel,
  InfoValue,
  ListBox,
  ListItem,
  ButtonRow
} from './StyledComponents'

const InputGroup = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  margin-top: 8px;
`

const StyledInput = styled(Input)`
  flex: 1;
  font-size: 11px;
  padding: 4px;
`

const WarningText = styled.div`
  font-size: 10px;
  color: #800000;
  margin-top: 8px;
  font-style: italic;
  line-height: 1.3;
`

function AccountsTab() {
  const { currentUser, userRegistry, createUser, deleteUser } = useUserStore()
  const [newUsername, setNewUsername] = useState('')
  const [selectedUserId, setSelectedUserId] = useState('')

  const handleCreateUser = async () => {
    if (!newUsername.trim()) {
      toast.warning('Please enter a username')
      return
    }

    if (newUsername.trim().length > 20) {
      toast.warning('Username must be 20 characters or less')
      return
    }

    // Check if username already exists
    const usernameExists = userRegistry.some(
      user => user.name.toLowerCase() === newUsername.trim().toLowerCase()
    )

    if (usernameExists) {
      toast.error('Username already exists')
      return
    }

    try {
      createUser(newUsername.trim())
      toast.success(`User "${newUsername.trim()}" created successfully`)
      setNewUsername('')
    } catch (_error) {
      toast.error('Failed to create user')
    }
  }

  const handleDeleteUser = () => {
    if (!selectedUserId) {
      toast.warning('Please select a user to delete')
      return
    }

    if (selectedUserId === currentUser.id) {
      toast.error('Cannot delete the currently logged-in user')
      return
    }

    const userToDelete = userRegistry.find(u => u.id === selectedUserId)
    if (!userToDelete) {
      toast.error('User not found')
      return
    }

    // Confirmation dialog
    dialogManager.confirm(
      'Delete User',
      `Are you sure you want to delete user "${userToDelete.name}"?\n\nThis will permanently delete all their files, settings, and data.\n\nThis action cannot be undone.`,
      () => {
        try {
          deleteUser(selectedUserId)
          toast.success(`User "${userToDelete.name}" deleted successfully`)
          setSelectedUserId('')
        } catch (_error) {
          toast.error('Failed to delete user')
        }
      },
      () => {
        // Cancelled
      }
    )
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown'
    const date = new Date(dateString)
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
  }

  return (
    <div>
      <GroupBox>
        <Legend>Current User Information</Legend>
        <InfoGrid>
          <InfoLabel>User Name:</InfoLabel>
          <InfoValue>{currentUser?.name || 'Unknown'}</InfoValue>

          <InfoLabel>User ID:</InfoLabel>
          <InfoValue>{currentUser?.id || 'Unknown'}</InfoValue>

          <InfoLabel>Created:</InfoLabel>
          <InfoValue>{formatDate(currentUser?.created)}</InfoValue>

          <InfoLabel>Total Users:</InfoLabel>
          <InfoValue>{userRegistry.filter(user => user.id !== 'user-guest').length}</InfoValue>
        </InfoGrid>
      </GroupBox>

      <GroupBox>
        <Legend>Create New User</Legend>
        <InputGroup>
          <StyledInput
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            placeholder="Enter username..."
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleCreateUser()
              }
            }}
            maxLength={20}
          />
          <Button onClick={handleCreateUser}>Create</Button>
        </InputGroup>
        <WarningText>
          ⓘ Maximum 20 characters. Username must be unique.
        </WarningText>
      </GroupBox>

      <GroupBox>
        <Legend>Delete User Account</Legend>
        <div style={{ marginBottom: '8px', fontSize: '11px' }}>
          Select a user to delete:
        </div>
        <ListBox $height="100px">
          {userRegistry
            .filter(user => user.id !== currentUser?.id && user.id !== 'user-guest')
            .map(user => (
              <ListItem
                key={user.id}
                $selected={selectedUserId === user.id}
                onClick={() => setSelectedUserId(user.id)}
              >
                👤 {user.name}
              </ListItem>
            ))}
          {userRegistry.filter(user => user.id !== currentUser?.id && user.id !== 'user-guest').length === 0 && (
            <div style={{ padding: '8px', color: '#808080', fontSize: '11px', textAlign: 'center' }}>
              No other users to delete
            </div>
          )}
        </ListBox>
        <ButtonRow>
          <Button
            onClick={handleDeleteUser}
            disabled={!selectedUserId}
          >
            Delete
          </Button>
        </ButtonRow>
        <WarningText>
          ⚠ Warning: Deleting a user permanently removes all their files and data. You cannot delete the currently logged-in user.
        </WarningText>
      </GroupBox>
    </div>
  )
}

export default AccountsTab
