/**
 * Responsive React Hooks
 * Production-ready hooks for device detection and responsive behavior
 */

import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  getViewportSize,
  isVirtualKeyboardOpen,
  getDeviceCapabilities,
  isTouchDevice,
  getOrientation,
  DEVICE_TYPES,
  BREAKPOINTS,
  mediaQueries
} from '@/utils'

/**
 * Hook for responsive device detection with automatic updates
 */
export const useDevice = () => {
  const [deviceInfo, setDeviceInfo] = useState(() => getDeviceCapabilities())
  
  const updateDeviceInfo = useCallback(() => {
    setDeviceInfo(getDeviceCapabilities())
  }, [])
  
  useEffect(() => {
    // Update on resize
    window.addEventListener('resize', updateDeviceInfo)
    
    // Update on orientation change
    window.addEventListener('orientationchange', updateDeviceInfo)
    
    // Update on visual viewport changes (keyboard open/close)
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateDeviceInfo)
    }
    
    return () => {
      window.removeEventListener('resize', updateDeviceInfo)
      window.removeEventListener('orientationchange', updateDeviceInfo)
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateDeviceInfo)
      }
    }
  }, [updateDeviceInfo])
  
  return deviceInfo
}

/**
 * Hook for breakpoint matching
 */
export const useBreakpoint = () => {
  const { deviceType, viewport } = useDevice()
  
  return useMemo(() => ({
    isMobile: deviceType === DEVICE_TYPES.MOBILE,
    isTablet: deviceType === DEVICE_TYPES.TABLET,
    isDesktop: deviceType === DEVICE_TYPES.DESKTOP,
    isMobileOrTablet: deviceType === DEVICE_TYPES.MOBILE || deviceType === DEVICE_TYPES.TABLET,
    isTabletOrDesktop: deviceType === DEVICE_TYPES.TABLET || deviceType === DEVICE_TYPES.DESKTOP,
    deviceType,
    width: viewport.width,
    height: viewport.height
  }), [deviceType, viewport])
}

/**
 * Hook for media query matching
 */
export const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => {
    return window.matchMedia(query).matches
  })
  
  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    
    const handleChange = (e) => {
      setMatches(e.matches)
    }
    
    mediaQuery.addEventListener('change', handleChange)
    
    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [query])
  
  return matches
}

/**
 * Hook for virtual keyboard detection
 */
export const useVirtualKeyboard = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [keyboardHeight, setKeyboardHeight] = useState(0)
  
  useEffect(() => {
    const handleViewportChange = () => {
      const isKeyboardOpen = isVirtualKeyboardOpen()
      const viewport = getViewportSize()
      const heightDifference = viewport.height - viewport.visualHeight
      
      setIsOpen(isKeyboardOpen)
      setKeyboardHeight(isKeyboardOpen ? heightDifference : 0)
    }
    
    // Listen for viewport changes
    window.addEventListener('resize', handleViewportChange)
    
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange)
    }
    
    // Initial check
    handleViewportChange()
    
    return () => {
      window.removeEventListener('resize', handleViewportChange)
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportChange)
      }
    }
  }, [])
  
  return { isOpen, keyboardHeight }
}

/**
 * Hook for orientation detection
 */
export const useOrientation = () => {
  const [orientation, setOrientation] = useState(() => getOrientation())
  
  useEffect(() => {
    const handleOrientationChange = () => {
      // Add small delay to ensure dimensions are updated
      setTimeout(() => {
        setOrientation(getOrientation())
      }, 100)
    }
    
    window.addEventListener('orientationchange', handleOrientationChange)
    window.addEventListener('resize', handleOrientationChange)
    
    return () => {
      window.removeEventListener('orientationchange', handleOrientationChange)
      window.removeEventListener('resize', handleOrientationChange)
    }
  }, [])
  
  return {
    orientation,
    isPortrait: orientation === 'portrait',
    isLandscape: orientation === 'landscape'
  }
}

/**
 * Hook for touch device detection
 */
export const useTouch = () => {
  const [isTouch, setIsTouch] = useState(() => isTouchDevice())
  
  useEffect(() => {
    // Touch capability generally doesn't change during session,
    // but we can update if needed for hybrid devices
    const handlePointerChange = () => {
      setIsTouch(isTouchDevice())
    }
    
    // Listen for pointer capability changes (rare but possible)
    window.addEventListener('pointerdown', handlePointerChange, { once: true })
    
    return () => {
      window.removeEventListener('pointerdown', handlePointerChange)
    }
  }, [])
  
  return isTouch
}

/**
 * Hook for responsive window sizing
 */
export const useResponsiveSize = (baseSize, options = {}) => {
  const { deviceType } = useDevice()
  const { keyboardHeight } = useVirtualKeyboard()
  
  const {
    respectKeyboard = true,
    minSize = { width: 280, height: 200 },
    maxSize = { width: '100vw', height: '100vh' }
  } = options
  
  return useMemo(() => {
    const viewport = getViewportSize()
    let adjustedSize = { ...baseSize }
    
    // Apply device-specific sizing
    switch (deviceType) {
      case DEVICE_TYPES.MOBILE:
        // Mobile: constrain to viewport with padding
        adjustedSize.width = Math.min(baseSize.width, viewport.width - 40)
        adjustedSize.height = Math.min(baseSize.height, viewport.height - 80)
        break
        
      case DEVICE_TYPES.TABLET:
        // Tablet: allow larger sizes but still constrain
        adjustedSize.width = Math.min(baseSize.width, viewport.width - 60)
        adjustedSize.height = Math.min(baseSize.height, viewport.height - 100)
        break
        
      default:
        // Desktop: use base size
        adjustedSize = baseSize
    }
    
    // Adjust for virtual keyboard
    if (respectKeyboard && keyboardHeight > 0) {
      adjustedSize.height = Math.min(
        adjustedSize.height,
        viewport.visualHeight - 40
      )
    }
    
    // Apply min/max constraints
    adjustedSize.width = Math.max(adjustedSize.width, minSize.width)
    adjustedSize.height = Math.max(adjustedSize.height, minSize.height)
    
    if (typeof maxSize.width === 'number') {
      adjustedSize.width = Math.min(adjustedSize.width, maxSize.width)
    }
    if (typeof maxSize.height === 'number') {
      adjustedSize.height = Math.min(adjustedSize.height, maxSize.height)
    }
    
    return adjustedSize
  }, [baseSize, deviceType, keyboardHeight, respectKeyboard, minSize, maxSize])
}

/**
 * Hook for responsive positioning
 */
export const useResponsivePosition = (basePosition, windowSize) => {
  const { deviceType } = useDevice()
  const { keyboardHeight } = useVirtualKeyboard()
  
  return useMemo(() => {
    const viewport = getViewportSize()
    let adjustedPosition = { ...basePosition }
    
    // Ensure window stays within viewport bounds
    const maxX = viewport.width - windowSize.width
    const maxY = (viewport.visualHeight || viewport.height) - windowSize.height - keyboardHeight
    
    adjustedPosition.x = Math.max(0, Math.min(adjustedPosition.x, maxX))
    adjustedPosition.y = Math.max(0, Math.min(adjustedPosition.y, maxY))
    
    // Center on mobile if position would be off-screen
    if (deviceType === DEVICE_TYPES.MOBILE) {
      if (adjustedPosition.x < 0 || adjustedPosition.x > maxX) {
        adjustedPosition.x = Math.max(0, (viewport.width - windowSize.width) / 2)
      }
      if (adjustedPosition.y < 0 || adjustedPosition.y > maxY) {
        adjustedPosition.y = Math.max(0, (viewport.height - windowSize.height - keyboardHeight) / 2)
      }
    }
    
    return adjustedPosition
  }, [basePosition, windowSize, deviceType, keyboardHeight])
}

/**
 * Combined responsive hook with all device information
 */
export const useResponsive = () => {
  const device = useDevice()
  const breakpoint = useBreakpoint()
  const virtualKeyboard = useVirtualKeyboard()
  const orientation = useOrientation()
  const isTouch = useTouch()
  
  // Convenience flags
  const isMobile = breakpoint.isMobile
  const isTablet = breakpoint.isTablet
  const isDesktop = breakpoint.isDesktop
  const isMobileOrTablet = breakpoint.isMobileOrTablet
  
  return {
    // Device information
    device,
    
    // Breakpoint information
    breakpoint,
    isMobile,
    isTablet,
    isDesktop,
    isMobileOrTablet,
    
    // Interaction information
    isTouch,
    
    // Layout information
    orientation,
    virtualKeyboard,
    
    // Helper functions
    getResponsiveSize: useResponsiveSize,
    getResponsivePosition: useResponsivePosition
  }
}

// Pre-built media query hooks for common breakpoints
export const useMobileBreakpoint = () => useMediaQuery(mediaQueries.mobile)
export const useTabletBreakpoint = () => useMediaQuery(mediaQueries.tablet)
export const useDesktopBreakpoint = () => useMediaQuery(mediaQueries.desktop)
export const useTouchMediaQuery = () => useMediaQuery(mediaQueries.touch)
export const useHoverMediaQuery = () => useMediaQuery(mediaQueries.hover)