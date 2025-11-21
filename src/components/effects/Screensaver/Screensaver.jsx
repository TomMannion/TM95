import { useEffect, useState } from 'react'
import styled from 'styled-components'
import BouncingScreensaver from './BouncingScreensaver'
import FallingScreensaver from './FallingScreensaver'
import StarfieldScreensaver from './StarfieldScreensaver'
import SlicedScreensaver from './SlicedScreensaver'

const ScreensaverContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: ${props => props.$background};
  z-index: 10001;
  overflow: hidden;
  cursor: none;
  animation: fadeIn 2s ease-in;
  display: flex;
  align-items: center;
  justify-content: center;

  @keyframes fadeIn {
    0% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }
`

const screensaverTypes = [
  { component: BouncingScreensaver, background: '#000' },
  { component: FallingScreensaver, background: '#000' },
  { component: StarfieldScreensaver, background: '#000' },
  { component: SlicedScreensaver, background: '#0000AA' }
]

const Screensaver = ({ onExit }) => {
  const [selectedScreensaver, setSelectedScreensaver] = useState(null)

  useEffect(() => {
    // Randomly select a screensaver when component mounts
    const randomIndex = Math.floor(Math.random() * screensaverTypes.length)
    setSelectedScreensaver(screensaverTypes[randomIndex])
  }, [])

  // Exit on any interaction
  useEffect(() => {
    const handleInteraction = () => {
      onExit()
    }

    window.addEventListener('click', handleInteraction)
    window.addEventListener('mousemove', handleInteraction)
    window.addEventListener('keydown', handleInteraction)
    window.addEventListener('touchstart', handleInteraction)

    return () => {
      window.removeEventListener('click', handleInteraction)
      window.removeEventListener('mousemove', handleInteraction)
      window.removeEventListener('keydown', handleInteraction)
      window.removeEventListener('touchstart', handleInteraction)
    }
  }, [onExit])

  if (!selectedScreensaver) return null

  const ScreensaverComponent = selectedScreensaver.component

  return (
    <ScreensaverContainer $background={selectedScreensaver.background}>
      <ScreensaverComponent />
    </ScreensaverContainer>
  )
}

export default Screensaver
