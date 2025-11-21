import { useState, useEffect } from 'react'

export const useViewMode = (currentUser) => {
  const [viewMode, setViewMode] = useState('details')

  // Load user's saved view mode preference
  useEffect(() => {
    if (currentUser) {
      try {
        const userData = JSON.parse(localStorage.getItem(`win95_user_${currentUser.id}`) || '{}')
        const savedViewMode = userData.fileExplorer?.viewMode || 'details'
        setViewMode(savedViewMode)
      } catch (_error) {
        setViewMode('details') // fallback to details view
      }
    }
  }, [currentUser])

  const handleViewModeChange = (newViewMode) => {
    setViewMode(newViewMode)
    
    // Save view mode preference to user data
    if (currentUser) {
      try {
        const userData = JSON.parse(localStorage.getItem(`win95_user_${currentUser.id}`) || '{}')
        if (!userData.fileExplorer) {
          userData.fileExplorer = {}
        }
        userData.fileExplorer.viewMode = newViewMode
        localStorage.setItem(`win95_user_${currentUser.id}`, JSON.stringify(userData))
      } catch (_error) {
        // Error silently handled
      }
    }
  }

  return {
    viewMode,
    handleViewModeChange
  }
}