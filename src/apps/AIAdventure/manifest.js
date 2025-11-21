/**
 * AI Adventure App Manifest
 * Contains metadata and configuration for the Windows 95 desktop
 */

export const AIAdventureManifest = {
  // App metadata
  id: 'AIAdventure',
  name: 'AI Adventure',
  version: '2.0.0',
  description: 'Create and play AI-powered text adventures',
  author: 'Claude Assistant',
  
  // Visual properties
  icon: '🎮',
  defaultSize: {
    width: 800,
    height: 600
  },
  minSize: {
    width: 640,
    height: 480
  },
  
  // App capabilities
  capabilities: {
    fileAssociations: ['.aiadv'],
    acceptsDroppedFiles: true,
    multipleInstances: true,
    saveState: true
  },
  
  // File association details
  fileAssociation: {
    extension: '.aiadv',
    mimeType: 'application/x-aiadventure',
    description: 'AI Adventure Game',
    icon: '🎮',
    
    actions: {
      open: {
        label: 'Play Game',
        default: true
      },
      preview: {
        label: 'View Game Info'
      }
    }
  },
  
  // Context menu actions
  contextMenu: {
    file: [
      {
        id: 'play',
        label: 'Play Adventure',
        icon: '▶️',
        extensions: ['.aiadv']
      },
      {
        id: 'info',
        label: 'Game Info',
        icon: '📋',
        extensions: ['.aiadv']
      }
    ]
  },
  
  // Desktop integration
  desktop: {
    createShortcut: true,
    startMenuEntry: {
      category: 'Games',
      name: 'AI Adventure'
    },
    fileExplorerIntegration: {
      showInNewMenu: true,
      newFileLabel: 'AI Adventure Game',
      newFileTemplate: {
        extension: '.aiadv',
        defaultName: 'New Adventure'
      }
    }
  }
}

// Export handler for opening files
export function handleFileOpen(filePath, _appInstance) {
  // The app will receive the filePath as a prop
  return {
    fileToOpen: filePath
  }
}

// Export function to check if a file can be opened by this app
export function canOpenFile(filePath) {
  return filePath.toLowerCase().endsWith('.aiadv')
}

// Export function to get file preview data
export async function getFilePreview(filePath) {
  try {
    // This would read the file and extract metadata
    // For now, return a simple preview
    const fileName = filePath.split('/').pop()
    const gameId = fileName.replace('.aiadv', '')
    
    return {
      title: 'AI Adventure Game',
      subtitle: gameId,
      icon: '🎮',
      details: [
        { label: 'Type', value: 'AI Adventure Save' },
        { label: 'ID', value: gameId }
      ]
    }
  } catch (_error) {
    return {
      title: 'AI Adventure Game',
      subtitle: 'Unable to load preview',
      icon: '🎮',
      error: true
    }
  }
}