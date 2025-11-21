/**
 * Device Detection and Mobile Utilities
 * Production-ready device detection for mobile adaptation
 */

// Breakpoint definitions (must match theme.js)
export const BREAKPOINTS = {
  mobile: 480,
  tablet: 768,
  desktop: 1024
}

// Device type detection
export const DEVICE_TYPES = {
  MOBILE: 'mobile',
  TABLET: 'tablet',
  DESKTOP: 'desktop'
}

/**
 * Get current device type based on screen width
 */
export const getDeviceType = (width = window.innerWidth) => {
  if (width <= BREAKPOINTS.mobile) {
    return DEVICE_TYPES.MOBILE
  } else if (width <= BREAKPOINTS.tablet) {
    return DEVICE_TYPES.TABLET
  } else {
    return DEVICE_TYPES.DESKTOP
  }
}

/**
 * Check if device has touch capability
 */
export const isTouchDevice = () => {
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches
  )
}

/**
 * Check if device is in portrait orientation
 */
export const isPortrait = () => {
  return window.innerHeight > window.innerWidth
}

/**
 * Get screen orientation
 */
export const getOrientation = () => {
  return isPortrait() ? 'portrait' : 'landscape'
}

/**
 * Get device pixel ratio for high-DPI screens
 */
export const getPixelRatio = () => {
  return window.devicePixelRatio || 1
}

/**
 * Check if device is mobile (phone-sized)
 */
export const isMobile = (width = window.innerWidth) => {
  return getDeviceType(width) === DEVICE_TYPES.MOBILE
}

/**
 * Check if device is tablet-sized
 */
export const isTablet = (width = window.innerWidth) => {
  return getDeviceType(width) === DEVICE_TYPES.TABLET
}

/**
 * Check if device is desktop-sized
 */
export const isDesktop = (width = window.innerWidth) => {
  return getDeviceType(width) === DEVICE_TYPES.DESKTOP
}

/**
 * Get current viewport dimensions
 */
export const getViewportSize = () => {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    visualWidth: window.visualViewport?.width || window.innerWidth,
    visualHeight: window.visualViewport?.height || window.innerHeight
  }
}

/**
 * Detect if virtual keyboard is likely open
 * Uses visual viewport API when available, falls back to height comparison
 */
export const isVirtualKeyboardOpen = () => {
  const viewport = getViewportSize()
  
  // If visual viewport is significantly smaller than window, keyboard is likely open
  if (window.visualViewport) {
    const heightDifference = viewport.height - viewport.visualHeight
    return heightDifference > 150 // 150px threshold for keyboard detection
  }
  
  // Fallback: compare current height to stored initial height
  const initialHeight = window.__initialViewportHeight || viewport.height
  const heightDifference = initialHeight - viewport.height
  return heightDifference > 150
}

/**
 * Store initial viewport height for keyboard detection fallback
 */
export const storeInitialViewportHeight = () => {
  if (!window.__initialViewportHeight) {
    window.__initialViewportHeight = window.innerHeight
  }
}

/**
 * Get optimal touch target size for current device
 */
export const getTouchTargetSize = (deviceType = getDeviceType()) => {
  switch (deviceType) {
    case DEVICE_TYPES.MOBILE:
      return 48 // Material Design recommended
    case DEVICE_TYPES.TABLET:
      return 44 // Apple HIG standard
    default:
      return 32 // Desktop fallback
  }
}

/**
 * Get appropriate spacing for current device
 */
export const getDeviceSpacing = (baseSpacing = 8, deviceType = getDeviceType()) => {
  const multipliers = {
    [DEVICE_TYPES.MOBILE]: 1.5,
    [DEVICE_TYPES.TABLET]: 1.2,
    [DEVICE_TYPES.DESKTOP]: 1.0
  }
  
  return Math.round(baseSpacing * multipliers[deviceType])
}

/**
 * Get appropriate font size multiplier for current device
 */
export const getFontSizeMultiplier = (deviceType = getDeviceType()) => {
  const multipliers = {
    [DEVICE_TYPES.MOBILE]: 1.2,
    [DEVICE_TYPES.TABLET]: 1.1,
    [DEVICE_TYPES.DESKTOP]: 1.0
  }
  
  return multipliers[deviceType]
}

/**
 * Check if media query matches
 */
export const matchesMediaQuery = (query) => {
  return window.matchMedia(query).matches
}

/**
 * Get device capabilities summary
 */
export const getDeviceCapabilities = () => {
  const viewport = getViewportSize()
  const deviceType = getDeviceType()
  
  return {
    deviceType,
    isTouch: isTouchDevice(),
    orientation: getOrientation(),
    pixelRatio: getPixelRatio(),
    viewport,
    touchTargetSize: getTouchTargetSize(deviceType),
    fontMultiplier: getFontSizeMultiplier(deviceType),
    isVirtualKeyboardOpen: isVirtualKeyboardOpen(),
    capabilities: {
      hasVisualViewport: !!window.visualViewport,
      hasMatchMedia: !!window.matchMedia,
      hasOrientation: !!window.screen?.orientation,
      hasDevicePixelRatio: !!window.devicePixelRatio
    }
  }
}

/**
 * Media query helper functions
 */
export const mediaQueries = {
  mobile: `(max-width: ${BREAKPOINTS.mobile}px)`,
  tablet: `(min-width: ${BREAKPOINTS.mobile + 1}px) and (max-width: ${BREAKPOINTS.tablet}px)`,
  desktop: `(min-width: ${BREAKPOINTS.tablet + 1}px)`,
  touch: '(pointer: coarse)',
  hover: '(hover: hover)',
  portrait: '(orientation: portrait)',
  landscape: '(orientation: landscape)',
  retina: '(-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi)'
}

/**
 * Safe area insets for devices with notches/rounded corners
 */
export const getSafeAreaInsets = () => {
  const computedStyle = getComputedStyle(document.documentElement)
  
  return {
    top: parseInt(computedStyle.getPropertyValue('env(safe-area-inset-top)') || '0'),
    right: parseInt(computedStyle.getPropertyValue('env(safe-area-inset-right)') || '0'),
    bottom: parseInt(computedStyle.getPropertyValue('env(safe-area-inset-bottom)') || '0'),
    left: parseInt(computedStyle.getPropertyValue('env(safe-area-inset-left)') || '0')
  }
}

/**
 * Debug utility to log device information (no-op in production)
 */
export const logDeviceInfo = () => {
  const capabilities = getDeviceCapabilities()
  return capabilities
}

// Initialize on module load
storeInitialViewportHeight()