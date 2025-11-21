import { useState } from 'react'
import styled from 'styled-components'
import { Frame } from '@react95/core'
import { Button, RadioGroup } from '../../shared/ui'
import { Computer3 } from '@react95/icons'
import { toast } from '@/utils'
import { useUserStore } from '@/stores'
import Window from '../../core/Window/Window'
import { captureDesktopEnhanced } from '@/utils'

const ModalBackdrop = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  pointer-events: none;
  
  /* Allow clicks on modal content */
  > * {
    pointer-events: auto;
  }
`

const DialogContent = styled.div`
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
`

const IconContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
`

const OptionsContainer = styled.div`
  margin-bottom: 20px;
  width: 100%;
`

const ButtonContainer = styled.div`
  display: flex;
  gap: 8px;
  justify-content: center;
`

const ShutdownDialog = ({ isOpen, onClose, onStartShutdownAnimation }) => {
  const [selectedOption, setSelectedOption] = useState('shutdown')
  const { currentUser, logoutUser } = useUserStore()

  const handleOK = async () => {
    if (selectedOption === 'shutdown') {
      // Capture screenshot first, WITH dialog visible
      try {
        const canvas = await captureDesktopEnhanced()

        // Don't close the dialog yet - pass the close callback to parent
        // The dialog will remain visible until the fabric animation's first frame renders
        if (onStartShutdownAnimation) {
          onStartShutdownAnimation(canvas, onClose)
        }
      } catch (error) {
        console.error('Failed to capture screenshot:', error)
        // Fallback: just logout without animation
        toast.info('Shutting down...', { duration: 2000 })
        await logoutUser()
        onClose()
      }
    } else if (selectedOption === 'logoff') {
      const username = currentUser?.name || 'User'
      toast.info(`Logging off ${username}...`, {
        duration: 2000
      })
      await logoutUser()
      onClose()
    }
  }

  if (!isOpen) return null

  const windowData = {
    id: 'shutdown-dialog',
    title: 'Shut Down Windows',
    position: { x: window.innerWidth / 2 - 175, y: window.innerHeight / 2 - 130 },
    size: { width: 350, height: 260 },
    isActive: true,
    state: 'normal',
    zIndex: 3000,
    canMinimize: false,
    canMaximize: false,
    canClose: true,
    canResize: false
  }

  return (
    <ModalBackdrop>
      <Window
        windowData={windowData}
        canMinimize={false}
        canMaximize={false}
        canClose={true}
        onClose={onClose}
        backgroundColor="#c0c0c0"
        overflow="hidden"
      >
        <DialogContent>
          <IconContainer>
            <Computer3 size={32} />
            <span>What do you want the computer to do?</span>
          </IconContainer>

          <Frame variant="field" style={{ width: '100%', padding: '12px' }}>
            <OptionsContainer>
              <RadioGroup
                options={[
                  { value: 'shutdown', label: 'Shut down the computer?' },
                  { value: 'logoff', label: 'Log on as a different user?' }
                ]}
                value={selectedOption}
                onChange={setSelectedOption}
                name="shutdown-options"
              />
            </OptionsContainer>
          </Frame>

          <ButtonContainer>
            <Button onClick={handleOK}>OK</Button>
            <Button onClick={onClose}>Cancel</Button>
          </ButtonContainer>
        </DialogContent>
      </Window>
    </ModalBackdrop>
  )
}

export default ShutdownDialog