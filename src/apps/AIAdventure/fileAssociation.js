/**
 * File association configuration for AI Adventure games
 * This tells the Windows 95 desktop how to handle .aiadv files
 */

export const AIAdventureFileAssociation = {
  extension: '.aiadv',
  mimeType: 'application/x-aiadventure',
  description: 'AI Adventure Game',
  icon: '🎮', // Can be replaced with a custom icon later
  defaultApp: 'AIAdventure',
  
  // File type metadata
  fileType: {
    name: 'AI Adventure Game File',
    extensions: ['.aiadv'],
    description: 'Saved AI text adventure game',
    canOpen: true,
    canEdit: false,
    canPreview: true
  },
  
  // Actions available for this file type
  actions: {
    open: {
      label: 'Play Game',
      handler: 'AIAdventure',
      icon: '▶️'
    },
    preview: {
      label: 'View Details',
      handler: 'AIAdventure',
      icon: '👁️'
    }
  }
}

/**
 * Register the file association with the desktop
 * This would be called when the app is installed/loaded
 */
export function registerAIAdventureFileType(fileAssociationRegistry) {
  if (!fileAssociationRegistry) {
    return false
  }

  try {
    fileAssociationRegistry.register(AIAdventureFileAssociation)
    return true
  } catch (_error) {
    return false
  }
}

/**
 * Get icon for AI Adventure files based on game metadata
 * @param {Object} metadata - Game metadata
 * @returns {string} Icon to display
 */
export function getGameIcon(metadata) {
  // Return different icons based on game genre or state
  if (!metadata) return '🎮'
  
  const genre = metadata.genre?.toLowerCase() || ''
  
  if (genre.includes('fantasy')) return '🏰'
  if (genre.includes('sci-fi') || genre.includes('space')) return '🚀'
  if (genre.includes('mystery')) return '🔍'
  if (genre.includes('horror')) return '👻'
  if (genre.includes('adventure')) return '🗺️'
  if (genre.includes('romance')) return '💕'
  
  // Check game state
  if (metadata.isCompleted) return '🏆'
  if (metadata.inProgress) return '📖'
  
  return '🎮'
}

/**
 * Format file info for display in file explorer
 * @param {Object} gameData - Parsed game data
 * @returns {Object} Formatted file info
 */
export function formatGameFileInfo(gameData) {
  const metadata = gameData?.metadata || {}
  
  return {
    name: metadata.title || 'Untitled Adventure',
    type: 'AI Adventure Game',
    genre: metadata.genre || 'Unknown',
    character: metadata.playerName || 'Unknown Hero',
    lastPlayed: metadata.lastSaved ? new Date(metadata.lastSaved).toLocaleDateString() : 'Never',
    size: JSON.stringify(gameData).length,
    icon: getGameIcon(metadata),
    preview: {
      title: metadata.title,
      genre: metadata.genre,
      character: metadata.playerName,
      turns: gameData.story?.segments?.length || 0,
      created: metadata.created,
      lastSaved: metadata.lastSaved
    }
  }
}