/**
 * Formatting Utilities
 *
 * Shared formatting functions for consistent display across apps
 */

/**
 * Format file size in bytes to human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size (e.g., "1.5 MB")
 */
export function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 bytes'

  const sizes = ['bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  const formattedSize = Math.round(bytes / Math.pow(1024, i) * 100) / 100

  return `${formattedSize} ${sizes[i]}`
}

/**
 * Format date string to locale-specific date/time
 * @param {string|Date} dateString - Date string or Date object
 * @returns {string} Formatted date string
 */
export function formatDate(dateString) {
  if (!dateString) return 'Unknown'

  try {
    const date = dateString instanceof Date ? dateString : new Date(dateString)
    return date.toLocaleString()
  } catch {
    return 'Invalid Date'
  }
}

/**
 * Format duration in milliseconds to human-readable format
 * @param {number} milliseconds - Duration in milliseconds
 * @returns {string} Formatted duration (e.g., "2h 34m")
 */
export function formatDuration(milliseconds) {
  if (!milliseconds || milliseconds < 0) return '0s'

  const seconds = Math.floor(milliseconds / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}d ${hours % 24}h`
  if (hours > 0) return `${hours}h ${minutes % 60}m`
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`
  return `${seconds}s`
}
