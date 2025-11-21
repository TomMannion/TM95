/**
 * Icon Utilities
 *
 * Utility functions for rendering and resolving icons throughout the application
 */

import React from 'react'
import { getAppIcon, getFileIcon, getFolderIcon } from '../../config/ui/iconRegistry'

/**
 * Render icon - handles both React components and emoji strings
 * @param {Function|string} iconData - React component or emoji string
 * @param {number} size - Icon size in pixels
 * @returns {JSX.Element|string} Rendered icon component or emoji string
 */
export function renderIcon(iconData, size = 16) {
  if (typeof iconData === 'function') {
    // It's a React95 component
    const IconComponent = iconData
    return React.createElement(IconComponent, { size })
  }
  // It's an emoji string or custom component
  return iconData
}

/**
 * Get icon for a desktop item
 * @param {Object} item - Desktop item (app shortcut, folder, or file)
 * @param {boolean} recycleBinHasItems - Whether recycle bin has items (affects icon)
 * @returns {JSX.Element} Rendered icon component
 */
export function getItemIcon(item, recycleBinHasItems = false) {
  // App shortcut icon
  if (item.isApp) {
    const iconData = getAppIcon(item.appId, recycleBinHasItems)
    return renderIcon(iconData, 32)
  }

  // Folder icon
  if (item.type === 'folder') {
    const iconData = getFolderIcon('closed')
    return renderIcon(iconData, 32)
  }

  // File icon (based on extension)
  const iconData = getFileIcon(item.name)
  return renderIcon(iconData, 32)
}
