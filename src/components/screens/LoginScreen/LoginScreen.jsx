import { useState, lazy, Suspense } from 'react'
import styled from 'styled-components'
import { Button } from '../../shared/ui'
import { Input } from '@react95/core'
import { useUserStore } from '@/stores'
import { toast } from '@/utils'
import { dialogManager } from '../../../services/ui/dialogManager'
import {
  Windows95Panel,
  Windows95TitleBar
} from '../../../styles/windows95Components'
import CRTLogo from './CRTLogo'

// Lazy-loaded so the heavy Three.js bundle streams in behind the login
// UI instead of blocking the initial render.
const FallingMonitors3D = lazy(() => import('./FallingMonitors3D'))

const LoginContainer = styled.div`
  height: 100vh;
  width: 100vw;
  background: #008080;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'MS Sans Serif', sans-serif;
  position: relative;
`

const LoginDialog = styled.div`
  position: relative;
  z-index: 1;
  pointer-events: auto;
  width: 90%;
  max-width: 420px;

  @media (max-width: 480px) {
    width: 95%;
    max-width: 360px;
  }
`

const DialogContent = styled.div`
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`

const Logo = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 8px;
`

const LogoIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`

const LogoText = styled.div`
  font-size: 16px;
  font-weight: bold;
  color: #000080;
`

const WelcomeText = styled.div`
  text-align: center;
  font-size: 11px;
  margin-bottom: 8px;
  line-height: 1.4;
`

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const Label = styled.label`
  font-size: 11px;
  font-weight: bold;
`

const StyledInput = styled(Input)`
  font-size: 11px;
  padding: 4px;
  background: white;

  input {
    background: white;
  }
`

const ButtonGroup = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 8px;
`

const UserList = styled.div`
  max-height: 120px;
  overflow-y: auto;
  border: 1px inset #c0c0c0;
  background: white;
  margin-bottom: 8px;
`

const UserItem = styled.div`
  padding: 4px 8px;
  cursor: pointer;
  font-size: 11px;
  display: flex;
  align-items: center;
  gap: 4px;
  justify-content: space-between;
  
  &:hover {
    background: #0000ff;
    color: white;
  }
  
  ${props => props.selected && `
    background: #0000ff;
    color: white;
  `}
`

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
`

const DeleteButton = styled.button`
  background: #c0c0c0;
  border: 1px outset #c0c0c0;
  color: #000000;
  font-size: 10px;
  padding: 2px 6px;
  cursor: pointer;
  visibility: hidden;
  
  &:hover {
    background: #e0e0e0;
  }
  
  &:active {
    border: 1px inset #c0c0c0;
    background: #a0a0a0;
  }
  
  ${UserItem}:hover & {
    visibility: visible;
  }
`

const UserIcon = styled.span`
  font-size: 16px;
`

const CreateUserSection = styled.div`
  border-top: 1px solid #808080;
  padding-top: 12px;
  margin-top: 8px;
`

const InfoText = styled.div`
  font-size: 10px;
  color: #808080;
  text-align: center;
  margin-top: 8px;
  line-height: 1.3;
`

function LoginScreen() {
  const { userRegistry, createUser, loginUser, deleteUser } = useUserStore()

  const [selectedUser, setSelectedUser] = useState(null)
  const [showCreateUser, setShowCreateUser] = useState(false)
  const [newUsername, setNewUsername] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  const handleUserSelect = (user) => {
    setSelectedUser(user)
  }

  const handleLogin = async () => {
    if (selectedUser) {
      try {
        await loginUser(selectedUser.id)
      } catch (error) {
        toast.error('Error logging in: ' + error.message, {
          title: 'Login Error',
          icon: '🚫'
        })
      }
    }
  }

  const handleGuestLogin = async () => {
    try {
      await loginUser('user-guest')
    } catch (error) {
      toast.error('Error logging in as guest: ' + error.message, {
        title: 'Login Error',
        icon: '🚫'
      })
    }
  }

  const handleCreateUser = async () => {
    if (newUsername.trim()) {
      const existingUser = userRegistry.find(u =>
        u.name.toLowerCase() === newUsername.trim().toLowerCase()
      )

      if (existingUser) {
        toast.warning('Username already exists. Please choose a different name.', {
          title: 'Duplicate Username',
          icon: '⚠️'
        })
        return
      }

      setIsCreating(true)
      try {
        const newUserId = await createUser(newUsername.trim())

        setTimeout(async () => {
          await loginUser(newUserId)
          setIsCreating(false)
        }, 500)
      } catch (error) {
        toast.error('Error creating user: ' + error.message, {
          title: 'Creation Error',
          icon: '❌'
        })
        setIsCreating(false)
      }
    }
  }

  const handleShowCreateUser = () => {
    setShowCreateUser(true)
    setSelectedUser(null)
  }

  const handleCancelCreate = () => {
    setShowCreateUser(false)
    setNewUsername('')
  }

  const handleDeleteUser = async (userToDelete, event) => {
    event.stopPropagation()

    dialogManager.confirm(
      'Confirm User Deletion',
      `Are you sure you want to delete user "${userToDelete.name}"?\n\nThis action cannot be undone.`,
      async () => {
        // User clicked Yes
        try {
          await deleteUser(userToDelete.id)

          if (selectedUser?.id === userToDelete.id) {
            setSelectedUser(null)
          }
          // Delete silently - no success notification (Windows 95 style)
        } catch (error) {
          toast.error('Failed to delete user: ' + error.message, {
            title: 'Delete Error',
            icon: '❌'
          })
        }
      },
      () => {
        // User clicked No - do nothing
      }
    )
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      if (showCreateUser) {
        handleCreateUser()
      } else if (selectedUser) {
        handleLogin()
      }
    }
  }

  return (
    <LoginContainer>
      <Suspense fallback={null}>
        <FallingMonitors3D />
      </Suspense>
      <LoginDialog>
        <Windows95Panel $shadow>
          <Windows95TitleBar style={{ justifyContent: 'center' }}>
            Welcome to TM95
          </Windows95TitleBar>

          <DialogContent>
          <Logo>
            <LogoIcon>
              <CRTLogo size={48} />
            </LogoIcon>
            <LogoText>TM95</LogoText>
          </Logo>

          {!showCreateUser ? (
            <>
              <WelcomeText>
                {userRegistry.length > 0
                  ? 'Select your username and click OK to log on:'
                  : 'Welcome! Click "New User" to create your first account:'
                }
              </WelcomeText>

              {userRegistry.filter(user => user.id !== 'user-guest').length > 0 && (
                <UserList>
                  {userRegistry
                    .filter(user => user.id !== 'user-guest')
                    .map(user => (
                      <UserItem
                        key={user.id}
                        selected={selectedUser?.id === user.id}
                        onClick={() => handleUserSelect(user)}
                      >
                        <UserInfo>
                          <UserIcon>👤</UserIcon>
                          {user.name}
                        </UserInfo>
                        <DeleteButton
                          onClick={(e) => handleDeleteUser(user, e)}
                          title={`Delete user ${user.name}`}
                        >
                          ✕
                        </DeleteButton>
                      </UserItem>
                    ))}
                </UserList>
              )}

              <ButtonGroup>
                <Button onClick={handleShowCreateUser}>
                  New User...
                </Button>
                <Button
                  onClick={handleLogin}
                  disabled={!selectedUser}
                  variant="default"
                >
                  OK
                </Button>
              </ButtonGroup>

              {/* Guest Login Button */}
              <ButtonGroup style={{ marginTop: '12px', justifyContent: 'center' }}>
                <Button onClick={handleGuestLogin} style={{ flex: 1 }}>
                  👤 Continue as Guest
                </Button>
              </ButtonGroup>
            </>
          ) : (
            <CreateUserSection>
              <WelcomeText>
                Create a new user account:
              </WelcomeText>

              <InputGroup>
                <Label htmlFor="username">Username:</Label>
                <StyledInput
                  id="username"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter your name"
                  autoFocus
                  disabled={isCreating}
                />
              </InputGroup>

              <ButtonGroup>
                <Button onClick={handleCancelCreate} disabled={isCreating}>
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateUser}
                  disabled={!newUsername.trim() || isCreating}
                >
                  {isCreating ? 'Creating...' : 'Create'}
                </Button>
              </ButtonGroup>
            </CreateUserSection>
          )}

          <InfoText>
            {!showCreateUser
              ? "No password required - use Guest for quick access or create your own account!"
              : "No password required - just choose a username to get started!"
            }
          </InfoText>
        </DialogContent>
      </Windows95Panel>
      </LoginDialog>
    </LoginContainer>
  )
}

export default LoginScreen