/**
 * Session Auto-Saver Utility
 * Provides debounced auto-save functionality for session persistence
 * Replaces hardcoded setTimeout calls scattered throughout useUserStore
 */

/**
 * Create a debounced saver function
 * @param {Function} saveFunction - The function to call for saving
 * @param {number} delay - Debounce delay in milliseconds (default: 500)
 * @returns {Function} Debounced save function
 */
export const createDebouncedSaver = (saveFunction, delay = 500) => {
  let timeoutId = null

  return (...args) => {
    // Clear existing timeout
    if (timeoutId) {
      clearTimeout(timeoutId)
    }

    // Set new timeout
    timeoutId = setTimeout(() => {
      saveFunction(...args)
      timeoutId = null
    }, delay)
  }
}

/**
 * Create an auto-saver that batches multiple rapid saves
 * @param {Function} saveFunction - The function to call for saving
 * @param {Object} options - Configuration options
 * @returns {Object} Auto-saver with save() and flush() methods
 */
export const createAutoSaver = (saveFunction, options = {}) => {
  const {
    delay = 500,
    maxWait = 2000, // Maximum time to wait before forcing a save
    onError = (_error) => {} // Default error handler - silently handle errors
  } = options

  let timeoutId = null
  let maxWaitTimeoutId = null
  let lastSaveTime = 0

  const flush = async () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
    if (maxWaitTimeoutId) {
      clearTimeout(maxWaitTimeoutId)
      maxWaitTimeoutId = null
    }

    try {
      await saveFunction()
      lastSaveTime = Date.now()
    } catch (error) {
      onError(error)
      throw error
    }
  }

  const save = () => {
    // Clear existing debounce timeout
    if (timeoutId) {
      clearTimeout(timeoutId)
    }

    // Set debounce timeout
    timeoutId = setTimeout(flush, delay)

    // Set max wait timeout if not already set
    if (!maxWaitTimeoutId && maxWait) {
      maxWaitTimeoutId = setTimeout(() => {
        flush()
        maxWaitTimeoutId = null
      }, maxWait)
    }
  }

  const cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
    if (maxWaitTimeoutId) {
      clearTimeout(maxWaitTimeoutId)
      maxWaitTimeoutId = null
    }
  }

  return {
    save,
    flush,
    cancel,
    getLastSaveTime: () => lastSaveTime
  }
}

/**
 * Simple debounce utility
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, wait = 500) => {
  let timeout

  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }

    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Throttle utility - ensures function is called at most once per interval
 * @param {Function} func - Function to throttle
 * @param {number} limit - Minimum time between calls in milliseconds
 * @returns {Function} Throttled function
 */
export const throttle = (func, limit = 500) => {
  let inThrottle

  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}
