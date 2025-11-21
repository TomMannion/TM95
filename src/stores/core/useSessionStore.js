/**
 * Session Store
 * Handles session persistence, auto-save, and component restoration
 * Extracted from useUserStore.js to separate session management concerns
 */

import { create } from 'zustand'
import { createAutoSaver } from '@/utils'
import userDataManager from '../../services/persistence/UserDataManager'
import { useWindowStore } from '../features/useWindowStore'
import { useFileSystemStore } from '../features/useFileSystemStore'
import { useAppInstanceStore } from '../features/useAppInstanceStore'
import { useDesktopStore } from '../features/useDesktopStore'
import { useRecycleBinStore } from '../features/useRecycleBinStore'
import { subscribe, STORE_EVENTS } from '../storeEventBus'

// Import app registry for component resolution
let appRegistry = null
const getAppRegistry = async () => {
  if (!appRegistry) {
    const module = await import('../../apps/AppRegistry')
    appRegistry = module.getAllApps()
  }
  return appRegistry
}

export const useSessionStore = create((set, get) => ({
  // State
  lastSaveTime: null,
  saveInProgress: false,
  autoSaver: null,

  /**
   * Initialize the auto-saver with save function
   * Should be called after login
   */
  initAutoSaver: () => {
    const { autoSaver } = get()

    // Cancel existing auto-saver if any
    if (autoSaver) {
      autoSaver.cancel()
    }

    // Create new auto-saver
    const newAutoSaver = createAutoSaver(
      () => get().saveCurrentSession(),
      {
        delay: 500,           // 500ms debounce
        maxWait: 2000        // Force save after 2 seconds of continuous changes
      }
    )

    set({ autoSaver: newAutoSaver })

    // Subscribe to state change events from other stores
    subscribe(STORE_EVENTS.STATE_CHANGED, () => {
      get().triggerAutoSave()
    })
  },

  /**
   * Trigger auto-save (debounced)
   * Called by other stores after state changes
   */
  triggerAutoSave: () => {
    const { autoSaver } = get()
    if (autoSaver) {
      autoSaver.save()
    }
  },

  /**
   * Force immediate save (for logout or critical operations)
   * @returns {Promise<void>}
   */
  forceSave: async () => {
    const { autoSaver } = get()
    if (autoSaver) {
      await autoSaver.flush()
    } else {
      await get().saveCurrentSession()
    }
  },

  /**
   * Save the current session to persistent storage
   * Collects state from all stores and persists to UserDataManager
   * @returns {Promise<void>}
   */
  saveCurrentSession: async () => {
    const { saveInProgress } = get()

    // Prevent concurrent saves
    if (saveInProgress) {
      return
    }

    set({ saveInProgress: true })

    try {
      // Import stores dynamically to avoid circular dependencies
      const { useUserStore } = await import('./useUserStore')
      const currentUser = useUserStore.getState().currentUser

      if (!currentUser) {
        set({ saveInProgress: false })
        return
      }

      // Collect state from all stores
      const windowState = useWindowStore.getState()
      const fileSystemState = useFileSystemStore.getState()
      const appInstanceState = useAppInstanceStore.getState()
      const desktopState = useDesktopStore.getState()
      const recycleBinState = useRecycleBinStore.getState()

      // Load full user data first
      const userData = await userDataManager.loadUser(currentUser.id)

      // Build session data
      const sessionData = {
        windows: windowState.windows,
        windowOrder: windowState.windowOrder,
        activeWindowId: windowState.activeWindowId,
        nextZIndex: windowState.nextZIndex,
        appInstances: appInstanceState.appInstances,
        fileSystem: fileSystemState.fileSystem,
        openFiles: fileSystemState.openFiles,
        currentPath: fileSystemState.currentPath,
        desktop: {
          background: desktopState.background,
          iconPositions: desktopState.iconPositions
        },
        recycleBin: recycleBinState.recycleBin,
        lastActive: new Date().toISOString()
      }

      // Update user data with current session
      userData.sessions = userData.sessions || {}
      userData.sessions['session-current'] = sessionData

      // Also update top-level data for backward compatibility
      userData.windows = sessionData.windows
      userData.windowOrder = sessionData.windowOrder
      userData.activeWindowId = sessionData.activeWindowId
      userData.nextZIndex = sessionData.nextZIndex
      userData.appInstances = sessionData.appInstances
      userData.fileSystem = sessionData.fileSystem
      userData.recycleBin = sessionData.recycleBin

      // Merge desktop data (preserve shortcuts array for validation)
      userData.desktop = {
        ...userData.desktop,
        background: sessionData.desktop.background,
        iconPositions: sessionData.desktop.iconPositions,
        shortcuts: userData.desktop?.shortcuts || []  // Preserve or default to empty array
      }

      // Save to persistent storage
      await userDataManager.saveUser(currentUser.id, userData)

      set({
        lastSaveTime: Date.now(),
        saveInProgress: false
      })

    } catch (error) {
      set({ saveInProgress: false })
      throw error
    }
  },

  /**
   * Restore window components after page reload
   * React components can't be serialized, so we need to restore them from the app registry
   * @returns {Promise<void>}
   */
  restoreWindowComponents: async () => {
    const { useWindowStore } = await import('../features/useWindowStore')
    const { windows } = useWindowStore.getState()

    if (!windows || Object.keys(windows).length === 0) {
      return
    }

    const appRegistry = await getAppRegistry()
    const restoredWindows = { ...windows }

    // Restore components for each window
    for (const [windowId, window] of Object.entries(restoredWindows)) {
      if (window.appId) {
        const appConfig = appRegistry.find(app => app.id === window.appId)
        if (appConfig) {
          restoredWindows[windowId] = {
            ...window,
            component: appConfig.component
          }
        }
      }
    }

    // Update window store with restored components
    useWindowStore.setState({ windows: restoredWindows })
  },

  /**
   * Clean up session store (called on logout)
   */
  cleanup: () => {
    const { autoSaver } = get()

    // Cancel auto-saver
    if (autoSaver) {
      autoSaver.cancel()
    }

    set({
      lastSaveTime: null,
      saveInProgress: false,
      autoSaver: null
    })
  },

  /**
   * Get last save time
   * @returns {number|null} Timestamp of last save
   */
  getLastSaveTime: () => {
    return get().lastSaveTime
  }
}))

export default useSessionStore
