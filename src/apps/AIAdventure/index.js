/**
 * AI Adventure - Main export file
 * This file exports everything the Windows 95 desktop needs to integrate the app
 */

// Main app component
export { default as AIAdventure } from './AIAdventure.jsx'

// App manifest with file associations
export { AIAdventureManifest, handleFileOpen, canOpenFile, getFilePreview } from './manifest.js'

// File association utilities
export { 
  AIAdventureFileAssociation, 
  registerAIAdventureFileType,
  getGameIcon,
  formatGameFileInfo 
} from './fileAssociation.js'

// App registration object for the desktop
export const AIAdventureApp = {
  id: 'AIAdventure',
  name: 'AI Adventure',
  icon: '🎮',
  component: 'AIAdventure',
  fileExtensions: ['.aiadv'],
  
  // Launch options
  launch: (options = {}) => {
    return {
      component: 'AIAdventure',
      props: {
        fileToOpen: options.filePath || null
      },
      windowOptions: {
        title: 'AI Adventure',
        width: 800,
        height: 600,
        minWidth: 640,
        minHeight: 480,
        icon: '🎮'
      }
    }
  },
  
  // File handling
  openFile: (filePath) => {
    return {
      component: 'AIAdventure',
      props: {
        fileToOpen: filePath
      },
      windowOptions: {
        title: 'AI Adventure - Loading...',
        width: 800,
        height: 600
      }
    }
  }
}