import { useEffect, useState, lazy, Suspense } from 'react'
import styled from 'styled-components'
import Desktop from './components/core/Desktop/Desktop'
import Taskbar from './components/core/Taskbar/Taskbar'
import LoginScreen from './components/screens/LoginScreen/LoginScreen'
import ToastNotifications from './components/system/ToastNotifications/ToastNotifications'
import InfoDialog from './components/dialogs/InfoDialog/InfoDialog'
import VirtualKeyboardManager from './components/system/VirtualKeyboardManager/VirtualKeyboardManager'

// Lazy-loaded so the heavy Three.js bundle only downloads when the
// shutdown animation actually plays.
const FabricShutdown = lazy(() => import('./components/effects/EasterEggs/FabricShutdown'))
import { useUserStore } from '@/stores'
import { initializeAppRegistry } from './apps/AppRegistry'

const AppContainer = styled.div`
  height: 100vh;
  height: 100dvh; /* Use dynamic viewport height on supported browsers (excludes browser UI on mobile) */
  width: 100vw;
  display: flex;
  flex-direction: column;
  position: relative;
  margin: 0;
  padding: 0;
`

function App() {
  const currentUser = useUserStore(state => state.currentUser)
  const initialize = useUserStore(state => state.initialize)
  const logoutUser = useUserStore(state => state.logoutUser)

  // Shutdown animation state at App level so it persists across logout
  const [shutdownAnimation, setShutdownAnimation] = useState({
    show: false,
    screenshot: null
  })

  // Store the dialog close callback to call when animation is ready
  const [dialogCloseCallback, setDialogCloseCallback] = useState(null)

  // Initialize new store
  useEffect(() => {
    initialize()
  }, [initialize])

  // Initialize app registry
  useEffect(() => {
    initializeAppRegistry()
  }, [])

  const handleStartShutdownAnimation = (screenshot, closeDialogCallback) => {
    setShutdownAnimation({
      show: true,
      screenshot
    })
    // Store the callback to close the dialog later
    setDialogCloseCallback(() => closeDialogCallback)
  }

  const handleAnimationReady = async () => {
    // Animation's first frame is now rendered - close the dialog
    if (dialogCloseCallback) {
      dialogCloseCallback()
      setDialogCloseCallback(null)
    }

    // Animation is now visible, safe to logout and show login screen behind it
    await logoutUser()
  }

  const handleAnimationComplete = () => {
    setShutdownAnimation({
      show: false,
      screenshot: null
    })
  }

  return (
    <AppContainer>
      {/* Show login screen if no user, otherwise show desktop */}
      {!currentUser ? (
        <LoginScreen />
      ) : (
        <>
          <Desktop />
          <Taskbar onStartShutdownAnimation={handleStartShutdownAnimation} />
        </>
      )}

      {/* Toast system and dialogs are always available */}
      <ToastNotifications />
      <InfoDialog />
      <VirtualKeyboardManager />

      {/* Shutdown animation - rendered at App level so it persists during logout */}
      {/* Use a stable key to prevent unmount/remount during logout */}
      {shutdownAnimation.show && shutdownAnimation.screenshot && (
        <Suspense fallback={null}>
          <FabricShutdown
            key="shutdown-fabric-animation"
            screenshot={shutdownAnimation.screenshot}
            onReady={handleAnimationReady}
            onComplete={handleAnimationComplete}
          />
        </Suspense>
      )}
    </AppContainer>
  )
}

export default App
