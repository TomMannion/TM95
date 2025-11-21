/**
 * Result type for explicit error handling
 * Eliminates the need for try-catch blocks everywhere
 */
class Result {
  constructor(isSuccess, data, error) {
    this.isSuccess = isSuccess
    this.data = data
    this.error = error
  }

  static success(data = null) {
    return new Result(true, data, null)
  }

  static error(error) {
    // Ensure error is always an Error object
    const errorObj = error instanceof Error ? error : new Error(String(error))
    return new Result(false, null, errorObj)
  }

  // Utility methods for chaining operations
  map(fn) {
    if (this.isSuccess) {
      try {
        return Result.success(fn(this.data))
      } catch (error) {
        return Result.error(error)
      }
    }
    return this
  }

  flatMap(fn) {
    if (this.isSuccess) {
      try {
        return fn(this.data)
      } catch (error) {
        return Result.error(error)
      }
    }
    return this
  }

  mapError(fn) {
    if (!this.isSuccess) {
      return Result.error(fn(this.error))
    }
    return this
  }

  // Get data or throw error
  unwrap() {
    if (this.isSuccess) {
      return this.data
    }
    throw this.error
  }

  // Get data or return default
  unwrapOr(defaultValue) {
    return this.isSuccess ? this.data : defaultValue
  }

  // Execute callback based on success/failure
  match(onSuccess, onError) {
    return this.isSuccess ? onSuccess(this.data) : onError(this.error)
  }
}

export default Result