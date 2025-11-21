/**
 * File Helper Utilities
 *
 * Shared utilities for working with files across apps
 * Consolidates duplicate file icon and type description logic
 */

/**
 * Get icon for a file or folder
 * @param {Object} item - File or folder item
 * @param {string} item.type - Item type ('folder', 'file', etc.)
 * @param {string} item.extension - File extension (e.g., '.txt')
 * @param {boolean} item.isApp - Whether item is an app shortcut
 * @param {string} item.icon - App icon (if isApp is true)
 * @returns {string} Icon emoji or component
 */
export function getFileIcon(item) {
  // App shortcut - use app's icon
  if (item?.isApp) {
    return item.icon
  }

  // Folder
  if (item?.type === 'folder') {
    return '📁'
  }

  // File - determine by extension
  const ext = item?.extension?.toLowerCase()
  switch (ext) {
    case '.txt':
    case '.log':
      return '📄'
    case '.doc':
      return '📝'
    case '.aiadv':
      return '🎮'
    case '.url':
      return '🔗'
    case '.exe':
      return '⚙️'
    case '.jpg':
    case '.jpeg':
    case '.png':
    case '.gif':
      return '🖼️'
    case '.zip':
    case '.rar':
      return '📦'
    default:
      return '📄'
  }
}

/**
 * Get description of file type
 * @param {Object} item - File or folder item
 * @returns {string} Human-readable file type description
 */
export function getFileTypeDescription(item) {
  // App shortcut
  if (item?.isApp) {
    return 'Application'
  }

  // Folder
  if (item?.type === 'folder') {
    return 'File Folder'
  }

  // File - determine by extension
  const ext = item?.extension?.toLowerCase()
  switch (ext) {
    case '.txt':
      return 'Text Document'
    case '.doc':
      return 'Word Document'
    case '.log':
      return 'Log File'
    case '.aiadv':
      return 'AI Adventure Save File'
    case '.url':
      return 'Internet Shortcut'
    case '.exe':
      return 'Application'
    case '.jpg':
    case '.jpeg':
      return 'JPEG Image'
    case '.png':
      return 'PNG Image'
    case '.gif':
      return 'GIF Image'
    case '.zip':
      return 'ZIP Archive'
    case '.rar':
      return 'RAR Archive'
    default:
      return 'File'
  }
}
