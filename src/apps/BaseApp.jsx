/* eslint-disable react-refresh/only-export-components */
/**
 * BaseApp - Simplified API using specialized stores
 * Updated for refactored multi-store architecture
 */

import { useCallback, useEffect, useRef } from 'react'
import { useUserStore } from '@/stores'
import { useAppInstanceStore } from '@/stores'
import { useWindowStore } from '@/stores'
import { useFileSystemStore } from '@/stores'
import { useSessionStore } from '@/stores'

/**
 * Hook for app components to interact with the app instance store
 * Provides simple state management for app instances
 */
export function useApp(instanceId, windowId) {
  const currentUser = useUserStore(state => state.currentUser)
  const getAppInstanceState = useAppInstanceStore(state => state.getAppInstanceState)
  const updateAppInstanceState = useAppInstanceStore(state => state.updateAppInstanceState)
  const triggerAutoSave = useSessionStore(state => state.triggerAutoSave)

  const debounceRef = useRef(null)

  const getState = useCallback(() => {
    return getAppInstanceState(instanceId)
  }, [getAppInstanceState, instanceId])

  const saveState = useCallback((stateUpdates) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = setTimeout(() => {
      try {
        updateAppInstanceState(instanceId, stateUpdates)
      } catch (_error) {
        // Silently handle state update errors
      }
    }, 50)
  }, [updateAppInstanceState, instanceId])

  const setTitle = useCallback((title) => {
    const currentWindows = useWindowStore.getState().windows
    if (!currentWindows[windowId]) return

    const updatedWindows = {
      ...currentWindows,
      [windowId]: {
        ...currentWindows[windowId],
        title
      }
    }

    useWindowStore.setState({ windows: updatedWindows })

    setTimeout(() => triggerAutoSave(), 100)
  }, [windowId, triggerAutoSave])

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [])

  const { saveFile, loadFile, createFile } = useFileSystemStore()

  return {
    getState,
    saveState,
    setTitle,
    saveFile,
    loadFile,
    createFile,
    currentUser
  }
}

/**
 * Helper function to restore state with defaults
 * Usage: const state = restoreState({ content: '', filename: 'Untitled' })
 */
export function restoreState(defaultState = {}, savedState = {}) {
  return { ...defaultState, ...savedState }
}

/**
 * Hook for apps that need file system operations
 */
export function useFileSystem() {
  const {
    getCurrentPath,
    setCurrentPath,
    listDirectory,
    saveFile,
    loadFile,
    createFile,
    createFolder,
    deleteItem,
    renameItem,
    getAppForFile,
    isFileOpen,
    getOpenFileInfo
  } = useFileSystemStore()

  return {
    getCurrentPath,
    setCurrentPath,
    listDirectory,
    saveFile,
    loadFile,
    createFile,
    createFolder,
    deleteItem,
    renameItem,
    getAppForFile,
    isFileOpen,
    getOpenFileInfo
  }
}

/**
 * Hook for apps that need to launch other apps
 */
export function useAppLauncher() {
  const { launchApp, openFileWithApp } = useUserStore()

  return {
    launchApp,
    openFileWithApp
  }
}

/**
 * Hook for apps that need window management
 */
export function useWindowManager() {
  const {
    createWindow,
    closeWindow,
    focusWindow,
    minimizeWindow,
    maximizeWindow,
    getVisibleWindows,
    getMinimizedWindows
  } = useWindowStore()

  return {
    createWindow,
    closeWindow,
    focusWindow,
    minimizeWindow,
    maximizeWindow,
    getVisibleWindows,
    getMinimizedWindows
  }
}

/**
 * Base component for apps (optional wrapper)
 * Provides common app functionality and error boundaries
 */
export function BaseApp({ children, instanceId, _windowId, onError }) {
  const { currentUser } = useUserStore()

  useEffect(() => {
    const handleError = (error) => {
      if (onError) {
        onError(error)
      }
    }

    window.addEventListener('error', handleError)
    window.addEventListener('unhandledrejection', handleError)

    return () => {
      window.removeEventListener('error', handleError)
      window.removeEventListener('unhandledrejection', handleError)
    }
  }, [instanceId, onError])

  if (!currentUser) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>Please log in to use this application.</p>
      </div>
    )
  }

  return children
}

export default BaseApp