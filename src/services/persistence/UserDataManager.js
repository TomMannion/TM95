/**
 * UserDataManager - Centralized storage abstraction for user data
 * Handles validation, serialization, and error recovery
 */

import resumeContent from '../../data/resume.html?raw'

// Data version for future migrations
// Bumped to 1.1.0 to reseed defaults so returning visitors get the updated
// CV, the Cantonese Workbook shortcut, and the corrected email address.
const DATA_VERSION = '1.1.0'

// Storage keys
const STORAGE_KEYS = {
  USER_REGISTRY: 'win95_user_registry',
  USER_DATA: (userId) => `win95_user_${userId}`
}

// Old keys to clean up
const OLD_STORAGE_KEYS = [
  'win95_system',
  'win95_apps_temp'
]

const OLD_KEY_PATTERNS = [
  'win95_fs_',
  'win95_apps_',
  'win95_windows_'
]

class UserDataManager {
  constructor() {
    this.hasCleanedOldData = false
    this.cleanOldDataOnFirstRun()
  }

  /**
   * Clean up old localStorage data from previous implementation
   */
  cleanOldDataOnFirstRun() {
    if (this.hasCleanedOldData) return

    const keysToRemove = []
    
    // Find all old keys
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key) continue

      // Check exact matches
      if (OLD_STORAGE_KEYS.includes(key)) {
        keysToRemove.push(key)
        continue
      }

      // Check pattern matches
      for (const pattern of OLD_KEY_PATTERNS) {
        if (key.startsWith(pattern)) {
          keysToRemove.push(key)
          break
        }
      }
    }
    
    // Remove old keys
    keysToRemove.forEach(key => {
      try {
        localStorage.removeItem(key)
      } catch (_error) {
        // Silently handle removal errors
      }
    })
    
    this.hasCleanedOldData = true
  }

  /**
   * Get the user registry (list of all users)
   */
  getUserRegistry() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER_REGISTRY)
      if (!data) return []

      const parsed = JSON.parse(data)
      return this.validateUserRegistry(parsed) ? parsed : []
    } catch (_error) {
      return []
    }
  }

  /**
   * Save the user registry
   */
  saveUserRegistry(users) {
    try {
      if (!this.validateUserRegistry(users)) {
        throw new Error('Invalid user registry data')
      }

      localStorage.setItem(STORAGE_KEYS.USER_REGISTRY, JSON.stringify(users))
      return true
    } catch (_error) {
      return false
    }
  }

  /**
   * Load user data by ID
   */
  async loadUser(userId) {
    if (!userId || typeof userId !== 'string') {
      throw new Error('Invalid user ID')
    }

    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER_DATA(userId))
      if (!data) {
        // Return default user structure
        return this.createDefaultUserData(userId)
      }

      const parsed = JSON.parse(data)

      // Validate the data structure
      if (!this.validateUserData(parsed)) {
        return this.createDefaultUserData(userId)
      }

      // Ensure data has current version
      if (parsed.metadata?.version !== DATA_VERSION) {
        return this.createDefaultUserData(userId)
      }

      return parsed
    } catch (_error) {
      // Return default data on error
      return this.createDefaultUserData(userId)
    }
  }

  /**
   * Save user data
   */
  async saveUser(userId, userData) {
    if (!userId || typeof userId !== 'string') {
      throw new Error('Invalid user ID')
    }

    try {
      // Validate data before saving
      if (!this.validateUserData(userData)) {
        throw new Error('Invalid user data structure')
      }

      // Update metadata
      const dataToSave = {
        ...userData,
        metadata: {
          ...userData.metadata,
          version: DATA_VERSION,
          lastSaved: new Date().toISOString()
        }
      }

      localStorage.setItem(STORAGE_KEYS.USER_DATA(userId), JSON.stringify(dataToSave))
      return true
    } catch (_error) {
      return false
    }
  }

  /**
   * Delete user data
   */
  async deleteUser(userId) {
    if (!userId || typeof userId !== 'string') {
      throw new Error('Invalid user ID')
    }

    try {
      localStorage.removeItem(STORAGE_KEYS.USER_DATA(userId))
      
      // Also remove from user registry
      const registry = this.getUserRegistry()
      const updatedRegistry = registry.filter(user => user.id !== userId)
      this.saveUserRegistry(updatedRegistry)

      return true
    } catch (_error) {
      return false
    }
  }

  /**
   * Get responsive default icon positions based on screen size
   */
  getDefaultIconPositions() {
    const width = window.innerWidth
    const height = window.innerHeight
    const isMobile = width < 768

    if (isMobile) {
      // Mobile: Stack contact files on the right side to avoid overlapping with app shortcuts on the left
      // Center the Alien icon in the middle of the screen
      const mobileCenterX = Math.floor(width / 2) - 40
      const mobileCenterY = Math.floor(height / 2) - 40
      const rightColumnX = width - 100 // Right side with padding

      return {
        'file-Resume.doc': { x: rightColumnX, y: 20 },
        'file-LinkedIn.url': { x: rightColumnX, y: 120 },
        'file-GitHub.url': { x: rightColumnX, y: 220 },
        'file-Cantonese Workbook.url': { x: rightColumnX, y: 320 },
        'file-Email.url': { x: rightColumnX, y: 420 },
        'file-Alien.png': { x: mobileCenterX, y: mobileCenterY },
        'file-Welcome.txt': { x: rightColumnX, y: 520 }
      }
    } else {
      // Desktop: Center grid layout
      const centerX = Math.floor(width / 2) - 100
      const centerY = Math.floor(height / 2) - 150

      // Center the Alien icon
      const alienCenterX = Math.floor(width / 2) - 40
      const alienCenterY = Math.floor(height / 2) - 40

      return {
        'file-Resume.doc': { x: centerX, y: centerY },
        'file-LinkedIn.url': { x: centerX + 130, y: centerY },
        'file-GitHub.url': { x: centerX, y: centerY + 100 },
        'file-Email.url': { x: centerX + 130, y: centerY + 100 },
        'file-Cantonese Workbook.url': { x: centerX, y: centerY + 200 },
        'file-Alien.png': { x: alienCenterX, y: alienCenterY },
        'file-Welcome.txt': { x: 120, y: centerY + 200 }
      }
    }
  }

  /**
   * Create default user data structure
   */
  createDefaultUserData(userId) {
    const now = new Date().toISOString()

    return {
      userId,
      desktop: {
        wallpaper: 'default.jpg',
        shortcuts: [],
        iconPositions: this.getDefaultIconPositions(),
        taskbarSettings: {
          autoHide: false,
          position: 'bottom'
        }
      },
      sessions: {
        'session-current': {
          id: 'session-current',
          created: now,
          lastActive: now,
          windows: {},
          appInstances: {},
          windowOrder: [],
          activeWindowId: null,
          nextZIndex: 100
        }
      },
      fileSystem: {
        'C:': {
          type: 'drive',
          name: 'C:',
          children: {
            'Documents': {
              type: 'folder',
              name: 'Documents',
              children: {
                'welcome.txt': {
                  type: 'file',
                  name: 'welcome.txt',
                  content: `Welcome to Windows 95 Desktop!\n\nThis is your personal desktop simulation.\nYou can create files, open applications, and customize your environment.\n\nEnjoy exploring!`,
                  size: 150,
                  extension: '.txt',
                  created: now,
                  modified: now
                },
                'Resume.doc': {
                  type: 'file',
                  name: 'Resume.doc',
                  content: resumeContent,
                  size: resumeContent.length,
                  extension: '.doc',
                  created: now,
                  modified: now
                }
              }
            },
            'Programs': {
              type: 'folder',
              name: 'Programs',
              children: {}
            },
            'Desktop': {
              type: 'folder',
              name: 'Desktop',
              children: {
                'Welcome.txt': {
                  type: 'file',
                  name: 'Welcome.txt',
                  content: 'Welcome to your Windows 95 Desktop!\n\nThis file is on your desktop. You can:\n- Double-click to open files\n- Drag files here from File Explorer\n- Arrange icons as you like\n\nEnjoy your retro computing experience!',
                  size: 200,
                  extension: '.txt',
                  created: now,
                  modified: now
                },
                'Resume.doc': {
                  type: 'file',
                  name: 'Resume.doc',
                  content: resumeContent,
                  size: resumeContent.length,
                  extension: '.doc',
                  created: now,
                  modified: now
                },
                'LinkedIn.url': {
                  type: 'file',
                  name: 'LinkedIn',
                  content: 'https://www.linkedin.com/in/thomas-mannion-/',
                  size: 46,
                  extension: '.url',
                  created: now,
                  modified: now
                },
                'GitHub.url': {
                  type: 'file',
                  name: 'GitHub',
                  content: 'https://github.com/TomMannion',
                  size: 33,
                  extension: '.url',
                  created: now,
                  modified: now
                },
                'Cantonese Workbook.url': {
                  type: 'file',
                  name: 'Cantonese Workbook',
                  content: 'https://cantoneseworkbook.com/',
                  size: 30,
                  extension: '.url',
                  created: now,
                  modified: now
                },
                'Email.url': {
                  type: 'file',
                  name: 'Email',
                  content: 'mailto:t.mannion89@gmail.com',
                  size: 28,
                  extension: '.url',
                  created: now,
                  modified: now
                },
                'Alien.png': {
                  type: 'file',
                  name: 'Alien',
                  content: '',
                  size: 0,
                  extension: '.png',
                  created: now,
                  modified: now
                }
              }
            }
          }
        }
      },
      settings: {
        theme: 'classic',
        soundEnabled: true,
        animations: true
      },
      metadata: {
        version: DATA_VERSION,
        created: now,
        lastLogin: now,
        lastSaved: now
      }
    }
  }

  /**
   * Validate user registry structure
   */
  validateUserRegistry(data) {
    if (!Array.isArray(data)) return false
    
    return data.every(user => 
      user &&
      typeof user.id === 'string' &&
      typeof user.name === 'string' &&
      typeof user.created === 'string'
    )
  }

  /**
   * Validate user data structure
   */
  validateUserData(data) {
    if (!data || typeof data !== 'object') return false

    // Check required top-level properties
    const requiredProps = ['userId', 'desktop', 'sessions', 'fileSystem', 'settings', 'metadata']
    if (!requiredProps.every(prop => prop in data)) return false

    // Validate desktop
    if (!data.desktop || typeof data.desktop !== 'object') return false
    if (!Array.isArray(data.desktop.shortcuts)) return false

    // Validate sessions
    if (!data.sessions || typeof data.sessions !== 'object') return false
    
    // Validate file system
    if (!data.fileSystem || typeof data.fileSystem !== 'object') return false

    // Validate settings
    if (!data.settings || typeof data.settings !== 'object') return false

    // Validate metadata
    if (!data.metadata || typeof data.metadata !== 'object') return false
    if (typeof data.metadata.version !== 'string') return false

    return true
  }

  /**
   * Export user data for backup
   */
  async exportUserData(userId) {
    const userData = await this.loadUser(userId)
    const registry = this.getUserRegistry()
    const userInfo = registry.find(user => user.id === userId)

    return {
      userInfo,
      userData,
      exportedAt: new Date().toISOString(),
      version: DATA_VERSION
    }
  }

  /**
   * Import user data from backup
   */
  async importUserData(exportData) {
    if (!exportData.userInfo || !exportData.userData) {
      throw new Error('Invalid export data structure')
    }

    const { userInfo, userData } = exportData

    // Validate the data
    if (!this.validateUserData(userData)) {
      throw new Error('Invalid user data in export')
    }

    // Save user data
    await this.saveUser(userInfo.id, userData)

    // Add to registry if not exists
    const registry = this.getUserRegistry()
    const existingUser = registry.find(user => user.id === userInfo.id)

    if (!existingUser) {
      registry.push(userInfo)
      this.saveUserRegistry(registry)
    }

    return true
  }

  /**
   * Get storage usage statistics
   */
  getStorageStats() {
    try {
      let totalSize = 0
      let userCount = 0
      const users = this.getUserRegistry()
      userCount = users.length

      // Calculate approximate storage usage
      for (const user of users) {
        const userData = localStorage.getItem(STORAGE_KEYS.USER_DATA(user.id))
        if (userData) {
          totalSize += userData.length
        }
      }

      // Add registry size
      const registryData = localStorage.getItem(STORAGE_KEYS.USER_REGISTRY)
      if (registryData) {
        totalSize += registryData.length
      }

      return {
        userCount,
        totalSizeBytes: totalSize,
        totalSizeKB: Math.round(totalSize / 1024),
        averageSizePerUser: userCount > 0 ? Math.round(totalSize / userCount) : 0
      }
    } catch (_error) {
      return {
        userCount: 0,
        totalSizeBytes: 0,
        totalSizeKB: 0,
        averageSizePerUser: 0
      }
    }
  }
}

// Export singleton instance
export const userDataManager = new UserDataManager()
export default userDataManager