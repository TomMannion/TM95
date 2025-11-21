import { useState, useEffect, useCallback } from 'react'
import { useFileSystemStore } from '@/stores'
import { getAllApps } from '../../AppRegistry'
import { getFileIcon } from '../../shared/utils'

/**
 * Custom hook for searching applications and files
 * @param {string} searchQuery - Search query string
 * @returns {Object} Search results and state
 */
export function useFileSearch(searchQuery) {
  const { getDirectoryContents } = useFileSystemStore()
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)

  // Get all available apps
  const apps = getAllApps()

  // Search files recursively
  const searchFiles = useCallback((query, results = []) => {
    if (!query || query.length < 2) return results

    const searchTerm = query.toLowerCase()

    // Search through file system recursively
    const searchInDirectory = (path, depth = 0, maxDepth = 10) => {
      if (depth >= maxDepth) return // Limit recursion depth

      try {
        const items = getDirectoryContents(path)

        for (const item of items) {
          // Skip drive entries
          if (item.type === 'drive') continue

          // Check if file/folder name matches
          if (item.name.toLowerCase().includes(searchTerm)) {
            results.push({
              ...item,
              type: 'file',
              resultType: item.type === 'folder' ? 'folder' : 'file',
              icon: getFileIcon(item),
              subtitle: item.path
            })
          }

          // Search in subfolders (use consistent depth check)
          if (item.type === 'folder' && depth < maxDepth - 1) {
            searchInDirectory(item.path, depth + 1, maxDepth)
          }
        }
      } catch (error) {
        // Log errors for debugging
        console.warn(`Find: Search failed for path "${path}" at depth ${depth}:`, error)
      }
    }

    // Start search from root
    searchInDirectory('C:')

    return results
  }, [getDirectoryContents])

  // Perform unified search
  const performSearch = useCallback((query) => {
    if (!query || query.trim().length < 2) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    const results = []
    const searchTerm = query.toLowerCase().trim()

    try {
      // Search applications
      apps.forEach(app => {
        if (app.name.toLowerCase().includes(searchTerm)) {
          results.push({
            id: app.id,
            name: app.name,
            type: 'app',
            resultType: 'app',
            icon: app.icon,
            subtitle: `Application - ${app.category}`,
            appId: app.id
          })
        }
      })

      // Search files
      searchFiles(query, results)

      // Sort results: apps first, then files, then by relevance
      results.sort((a, b) => {
        if (a.resultType === 'app' && b.resultType !== 'app') return -1
        if (a.resultType !== 'app' && b.resultType === 'app') return 1

        // Within same type, sort by name
        return a.name.localeCompare(b.name)
      })

      setSearchResults(results.slice(0, 100)) // Limit to 100 results
    } catch (_error) {
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }, [apps, searchFiles])

  // Handle search input change with proper debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery) {
        performSearch(searchQuery)
      } else {
        setSearchResults([])
      }
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchQuery, performSearch])

  return {
    searchResults,
    isSearching
  }
}
