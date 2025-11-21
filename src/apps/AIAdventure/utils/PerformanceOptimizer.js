import { useCallback, useRef, useMemo } from 'react'

/**
 * Performance optimization utilities
 */

// Debounce hook for expensive operations
export function useDebounce(callback, delay) {
  const timeoutRef = useRef(null)

  return useCallback((...args) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current = setTimeout(() => {
      callback(...args)
    }, delay)
  }, [callback, delay])
}

// Throttle hook for frequent events
export function useThrottle(callback, limit) {
  const inThrottle = useRef(false)

  return useCallback((...args) => {
    if (!inThrottle.current) {
      callback(...args)
      inThrottle.current = true
      setTimeout(() => {
        inThrottle.current = false
      }, limit)
    }
  }, [callback, limit])
}

// Memoized expensive calculations
export function useExpensiveComputation(computeFn, deps) {
  return useMemo(() => {
    const result = computeFn()

    return result
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

// Image lazy loading utility
export class LazyImageLoader {
  constructor() {
    this.observer = null
    this.setupIntersectionObserver()
  }

  setupIntersectionObserver() {
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target
            if (img.dataset.src) {
              img.src = img.dataset.src
              img.removeAttribute('data-src')
              this.observer.unobserve(img)
            }
          }
        })
      }, {
        rootMargin: '50px'
      })
    }
  }

  observe(element) {
    if (this.observer && element) {
      this.observer.observe(element)
    }
  }

  disconnect() {
    if (this.observer) {
      this.observer.disconnect()
    }
  }
}

// Component render time profiler
export function withPerformanceProfiler(Component, _componentName) {
  return function ProfiledComponent(props) {
    const result = Component(props)

    return result
  }
}

// Memory usage tracker
export class MemoryTracker {
  static track(_label) {
    if (performance.memory) {
      // Memory tracking disabled
    }
  }

  static checkMemoryPressure() {
    if (performance.memory) {
      const usage = performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit
      return usage > 0.8 // Returns true if using more than 80% of available memory
    }
    return false
  }
}

// Bundle size analyzer
export class BundleAnalyzer {
  static async analyzeChunk(chunkName) {
    const module = await import(chunkName)
    return module
  }
}

// Request deduplication
export class RequestDeduplicator {
  constructor() {
    this.pendingRequests = new Map()
  }

  async dedupe(key, requestFn) {
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)
    }

    const promise = requestFn().finally(() => {
      this.pendingRequests.delete(key)
    })

    this.pendingRequests.set(key, promise)
    return promise
  }

  clear() {
    this.pendingRequests.clear()
  }
}

// Animation frame scheduler
export class FrameScheduler {
  constructor() {
    this.tasks = []
    this.isRunning = false
  }

  schedule(task, priority = 0) {
    this.tasks.push({ task, priority })
    this.tasks.sort((a, b) => b.priority - a.priority)
    
    if (!this.isRunning) {
      this.start()
    }
  }

  start() {
    this.isRunning = true
    this.runTasks()
  }

  runTasks() {
    const deadline = performance.now() + 5 // 5ms budget per frame
    
    while (this.tasks.length > 0 && performance.now() < deadline) {
      const { task } = this.tasks.shift()
      try {
        task()
      } catch (_error) {
        // Error silently handled
      }
    }

    if (this.tasks.length > 0) {
      requestAnimationFrame(() => this.runTasks())
    } else {
      this.isRunning = false
    }
  }

  clear() {
    this.tasks = []
    this.isRunning = false
  }
}

// Global performance monitor
export class PerformanceMonitor {
  constructor() {
    this.metrics = {
      renderTimes: [],
      memoryUsage: [],
      apiCalls: []
    }
    this.startTime = performance.now()
  }

  recordRender(componentName, time) {
    this.metrics.renderTimes.push({
      component: componentName,
      time,
      timestamp: performance.now() - this.startTime
    })

    // Keep only last 100 renders
    if (this.metrics.renderTimes.length > 100) {
      this.metrics.renderTimes.shift()
    }
  }

  recordApiCall(endpoint, duration, success) {
    this.metrics.apiCalls.push({
      endpoint,
      duration,
      success,
      timestamp: performance.now() - this.startTime
    })

    // Keep only last 50 API calls
    if (this.metrics.apiCalls.length > 50) {
      this.metrics.apiCalls.shift()
    }
  }

  getReport() {
    const avgRenderTime = this.metrics.renderTimes.reduce((sum, r) => sum + r.time, 0) / this.metrics.renderTimes.length
    const slowRenders = this.metrics.renderTimes.filter(r => r.time > 16)
    const failedApiCalls = this.metrics.apiCalls.filter(call => !call.success)

    return {
      averageRenderTime: avgRenderTime.toFixed(2),
      slowRenders: slowRenders.length,
      totalApiCalls: this.metrics.apiCalls.length,
      failedApiCalls: failedApiCalls.length,
      uptime: ((performance.now() - this.startTime) / 1000).toFixed(2)
    }
  }

  reset() {
    this.metrics = {
      renderTimes: [],
      memoryUsage: [],
      apiCalls: []
    }
    this.startTime = performance.now()
  }
}

// Global instance
export const performanceMonitor = new PerformanceMonitor()