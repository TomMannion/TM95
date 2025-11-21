import Result from './Result.js'

/**
 * Centralized error handling and categorization
 */
class ErrorHandler {
  static ERROR_CATEGORIES = {
    EXPECTED: 'EXPECTED',           // Normal operation (folder exists, etc.)
    USER_ACTIONABLE: 'USER_ACTIONABLE', // User can fix (API key, etc.)
    SYSTEM: 'SYSTEM',               // System/programming errors
    NETWORK: 'NETWORK',             // Network/API errors
    VALIDATION: 'VALIDATION'        // Data validation errors
  }

  static categorizeError(error) {
    const message = error.message.toLowerCase()
    
    // Expected errors - part of normal operation
    if (message.includes('already exists') || 
        message.includes('folder already exists') ||
        message.includes('directory already exists')) {
      return this.ERROR_CATEGORIES.EXPECTED
    }
    
    // User actionable errors
    if (message.includes('api key') ||
        message.includes('invalid credentials') ||
        message.includes('rate limit') ||
        message.includes('quota exceeded')) {
      return this.ERROR_CATEGORIES.USER_ACTIONABLE
    }
    
    // File not found errors - these are often expected
    if (message.includes('not found') || message.includes('does not exist')) {
      return this.ERROR_CATEGORIES.EXPECTED
    }
    
    // Network errors
    if (message.includes('fetch') ||
        message.includes('network') ||
        message.includes('timeout') ||
        message.includes('connection')) {
      return this.ERROR_CATEGORIES.NETWORK
    }
    
    // Validation errors
    if (message.includes('validation') ||
        message.includes('invalid format') ||
        message.includes('missing required')) {
      return this.ERROR_CATEGORIES.VALIDATION
    }
    
    // Everything else is a system error
    return this.ERROR_CATEGORIES.SYSTEM
  }

  static handle(error, _context = 'Unknown') {
    const category = this.categorizeError(error)
    
    switch (category) {
      case this.ERROR_CATEGORIES.EXPECTED:
        // These are expected, don't log anything
        break

      case this.ERROR_CATEGORIES.USER_ACTIONABLE:
        // User can fix these
        break

      case this.ERROR_CATEGORIES.NETWORK:
        // Network issues
        break

      case this.ERROR_CATEGORIES.VALIDATION:
        // Data validation issues
        break

      case this.ERROR_CATEGORIES.SYSTEM:
        // These are bugs
        break
    }
    
    return { category, error }
  }

  static createUserFriendlyMessage(error, _context = '') {
    const category = this.categorizeError(error)
    
    switch (category) {
      case this.ERROR_CATEGORIES.EXPECTED:
        return null // Don't show message for expected errors
        
      case this.ERROR_CATEGORIES.USER_ACTIONABLE:
        if (error.message.includes('api key')) {
          return 'Please check your API key in settings.'
        }
        if (error.message.includes('rate limit')) {
          return 'API rate limit reached. Please wait a moment and try again.'
        }
        if (error.message.includes('not found')) {
          return 'The requested item could not be found.'
        }
        return error.message
        
      case this.ERROR_CATEGORIES.NETWORK:
        return 'Network error. Please check your connection and try again.'
        
      case this.ERROR_CATEGORIES.VALIDATION:
        return `Invalid data: ${error.message}`
        
      case this.ERROR_CATEGORIES.SYSTEM:
        return 'An unexpected error occurred. Please try again.'
        
      default:
        return 'An error occurred. Please try again.'
    }
  }

  // Wrapper for async operations with automatic error handling
  static async withErrorHandling(operation, context) {
    try {
      const result = await operation()
      return result instanceof Result ? result : Result.success(result)
    } catch (error) {
      this.handle(error, context)
      return Result.error(error)
    }
  }

  // Wrapper for sync operations
  static withErrorHandlingSync(operation, context) {
    try {
      const result = operation()
      return result instanceof Result ? result : Result.success(result)
    } catch (error) {
      this.handle(error, context)
      return Result.error(error)
    }
  }
}

export default ErrorHandler