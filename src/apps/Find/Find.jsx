import { useState, useEffect, useCallback } from 'react'
import { useApp, useAppLauncher } from '../BaseApp'
import { toast } from '@/utils'
import { FindContainer } from './styles/FindStyles'
import SearchToolbar from './components/SearchToolbar'
import SearchBar from './components/SearchBar'
import SearchResults from './components/SearchResults'
import FindStatusBar from './components/FindStatusBar'
import { useFileSearch } from './hooks/useFileSearch'

function Find({ instanceId, windowId }) {
  const { setTitle, saveState, getState } = useApp(instanceId, windowId)
  const { openFileWithApp, launchApp } = useAppLauncher()
  const [searchQuery, setSearchQuery] = useState('')

  // Use custom search hook
  const { searchResults, isSearching } = useFileSearch(searchQuery)

  // Set title
  useEffect(() => {
    setTitle('Find')
  }, [setTitle])

  // Load state on mount
  useEffect(() => {
    const state = getState()
    if (state.searchQuery !== undefined) {
      setSearchQuery(state.searchQuery || '')
    }
  }, [getState])

  // Save state on changes
  useEffect(() => {
    saveState({ searchQuery })
  }, [searchQuery, saveState])

  // Handle search input change
  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value)
  }, [])

  // Handle clear search
  const handleClearSearch = useCallback(() => {
    setSearchQuery('')
  }, [])

  // Handle result click
  const handleResultClick = useCallback(async (result) => {
    try {
      if (result.resultType === 'app') {
        await launchApp(result.appId)
      } else if (result.resultType === 'file') {
        await openFileWithApp(result.path)
      } else if (result.resultType === 'folder') {
        await launchApp('my-computer')
      }
    } catch (err) {
      toast.error('Error opening: ' + err.message)
    }
  }, [launchApp, openFileWithApp])

  // Handle Enter key
  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && searchResults.length > 0) {
      handleResultClick(searchResults[0])
    }
  }, [searchResults, handleResultClick])

  return (
    <FindContainer>
      <SearchToolbar
        searchQuery={searchQuery}
        onClearSearch={handleClearSearch}
        resultCount={searchResults.length}
      />

      <SearchBar
        value={searchQuery}
        onChange={handleSearchChange}
        onKeyPress={handleKeyPress}
      />

      <SearchResults
        results={searchResults}
        isSearching={isSearching}
        searchQuery={searchQuery}
        onResultClick={handleResultClick}
      />

      <FindStatusBar resultCount={searchResults.length} />
    </FindContainer>
  )
}

export default Find
