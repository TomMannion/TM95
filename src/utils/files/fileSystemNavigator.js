/**
 * File System Navigator Utility
 * Provides centralized path navigation and manipulation for the virtual file system
 * Eliminates code duplication across 6+ locations in useUserStore
 */

/**
 * Parse and normalize a file system path
 * @param {string} path - Path to parse (e.g., 'C:/Documents/file.txt')
 * @returns {Object} Parsed path information
 */
export const parseFilePath = (path) => {
  if (!path || typeof path !== 'string') {
    throw new Error('Invalid path: must be a non-empty string')
  }

  // Normalize path separators and trim
  const normalized = path.trim().replace(/\\/g, '/')

  // Handle root drive
  if (normalized === 'C:') {
    return {
      drive: 'C:',
      parts: ['C:'],
      directory: '',
      filename: '',
      extension: '',
      isRoot: true
    }
  }

  // Split path and filter empty parts
  const parts = normalized.split('/').filter(Boolean)

  // Extract components
  const drive = parts[0] === 'C:' ? 'C:' : null
  const filename = parts[parts.length - 1] || ''
  const extension = filename.includes('.')
    ? '.' + filename.split('.').pop()
    : ''
  const directory = parts.slice(0, -1).join('/')

  return {
    drive,
    parts,
    directory,
    filename,
    extension,
    isRoot: parts.length === 1 && parts[0] === 'C:'
  }
}

/**
 * Navigate to a specific path in the file system
 * @param {Object} fileSystem - Root file system object
 * @param {string} path - Path to navigate to
 * @returns {Object} The directory/file object at the path
 * @throws {Error} If path is invalid or not found
 */
export const navigateToPath = (fileSystem, path) => {
  if (!fileSystem) {
    throw new Error('File system is null or undefined')
  }

  const { parts } = parseFilePath(path)
  let current = fileSystem

  for (const part of parts) {
    // Handle drive root (C:)
    if (current[part] && current[part].type === 'drive') {
      current = current[part].children || {}
    }
    // Handle regular directories
    else if (current[part] && current[part].children) {
      current = current[part].children
    }
    // Handle files (final part of path)
    else if (current[part]) {
      current = current[part]
    }
    // Path not found
    else {
      throw new Error(`Path not found: ${part} in ${path}`)
    }
  }

  return current
}

/**
 * Get an item (file or folder) at a specific path
 * @param {Object} fileSystem - Root file system object
 * @param {string} path - Full path to the item
 * @returns {Object|null} The item object or null if not found
 */
export const getItemAtPath = (fileSystem, path) => {
  try {
    const { parts, filename } = parseFilePath(path)

    // Navigate to parent directory
    const parentPath = parts.slice(0, -1).join('/')
    const parentDir = parentPath
      ? navigateToPath(fileSystem, parentPath)
      : fileSystem

    // Return the item
    return parentDir[filename] || null
  } catch (_error) {
    return null
  }
}

/**
 * Set/update an item at a specific path
 * @param {Object} fileSystem - Root file system object
 * @param {string} path - Full path where to set the item
 * @param {Object} item - Item object to set
 * @returns {Object} Updated file system
 */
export const setItemAtPath = (fileSystem, path, item) => {
  const { parts, filename } = parseFilePath(path)

  // Navigate to parent directory, creating it if necessary
  let current = fileSystem

  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i]

    if (current[part] && current[part].type === 'drive') {
      if (!current[part].children) {
        current[part].children = {}
      }
      current = current[part].children
    } else if (current[part] && current[part].children) {
      current = current[part].children
    } else {
      // Create missing directory
      current[part] = {
        type: 'folder',
        children: {},
        created: new Date().toISOString(),
        modified: new Date().toISOString()
      }
      current = current[part].children
    }
  }

  // Set the item
  current[filename] = item

  return fileSystem
}

/**
 * Delete an item at a specific path
 * @param {Object} fileSystem - Root file system object
 * @param {string} path - Full path to the item to delete
 * @returns {Object} Object containing updated fileSystem and deleted item
 */
export const deleteItemAtPath = (fileSystem, path) => {
  const { parts, filename } = parseFilePath(path)

  // Navigate to parent directory
  const parentPath = parts.slice(0, -1).join('/')
  const parentDir = parentPath
    ? navigateToPath(fileSystem, parentPath)
    : fileSystem

  // Get the item before deleting
  const deletedItem = parentDir[filename]

  if (!deletedItem) {
    throw new Error(`Item not found at path: ${path}`)
  }

  // Delete the item
  delete parentDir[filename]

  return {
    fileSystem,
    deletedItem: {
      ...deletedItem,
      originalPath: path,
      originalName: filename
    }
  }
}

/**
 * List all items in a directory
 * @param {Object} fileSystem - Root file system object
 * @param {string} path - Directory path to list
 * @returns {Array} Array of items in the directory
 */
export const listDirectory = (fileSystem, path) => {
  try {
    // Handle root level (empty string) - list drives
    if (path === '' || path === null || path === undefined) {
      return Object.entries(fileSystem).map(([name, item]) => ({
        name,
        type: item.type,
        path: name, // Drive path is just the drive name (e.g., 'C:')
        size: item.size,
        extension: item.extension,
        content: item.content,
        created: item.created,
        modified: item.modified,
        children: item.children
      }))
    }

    const directory = navigateToPath(fileSystem, path)

    // Convert object entries to array format
    return Object.entries(directory).map(([name, item]) => ({
      name,
      type: item.type,
      path: path === 'C:'
        ? (item.type === 'drive' ? 'C:' : `C:/${name}`)
        : `${path}/${name}`,
      size: item.size,
      extension: item.extension,
      content: item.content,
      created: item.created,
      modified: item.modified,
      children: item.children
    }))
  } catch (_error) {
    return []
  }
}

/**
 * Check if a path exists in the file system
 * @param {Object} fileSystem - Root file system object
 * @param {string} path - Path to check
 * @returns {boolean} True if path exists
 */
export const pathExists = (fileSystem, path) => {
  try {
    navigateToPath(fileSystem, path)
    return true
  } catch (_error) {
    return false
  }
}

/**
 * Get the parent directory path
 * @param {string} path - Full path
 * @returns {string} Parent directory path
 */
export const getParentPath = (path) => {
  const { parts } = parseFilePath(path)

  if (parts.length <= 1) {
    return 'C:' // Root has no parent
  }

  return parts.slice(0, -1).join('/')
}

/**
 * Join path segments
 * @param {...string} segments - Path segments to join
 * @returns {string} Joined path
 */
export const joinPath = (...segments) => {
  return segments
    .filter(Boolean)
    .join('/')
    .replace(/\/+/g, '/') // Remove duplicate slashes
    .replace(/\\/g, '/') // Normalize backslashes
}
