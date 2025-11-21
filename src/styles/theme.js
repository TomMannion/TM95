const theme = {
  // Responsive breakpoints (must match deviceUtils.js)
  breakpoints: {
    mobile: '480px',
    tablet: '768px',
    desktop: '1024px'
  },
  
  // Colors from Windows 95
  colors: {
    desktop: '#008080', // Teal desktop background
    windowFrame: '#c0c0c0',
    windowTitleActive: '#000080',
    windowTitleInactive: '#808080',
    buttonFace: '#c0c0c0',
    buttonHighlight: '#ffffff',
    buttonShadow: '#808080',
    buttonDarkShadow: '#000000',
    text: '#000000',
    textDisabled: '#808080',
    textHighlight: '#ffffff',
    selection: '#000080',
    taskbar: '#c0c0c0'
  },
  
  // Spacing with mobile multipliers
  spacing: {
    desktop: 4,
    window: 2,
    icon: 8,
    taskbar: 2,
    // Mobile-specific spacing
    mobile: {
      desktop: 6,
      window: 4,
      icon: 12,
      taskbar: 4,
      touchTarget: 8
    }
  },
  
  // Z-index layers
  zIndex: {
    desktop: 0,
    icon: 10,
    window: 100,
    windowActive: 200,
    modal: 1000,
    menu: 2000,
    tooltip: 3000,
    mobileKeyboard: 1500 // For keyboard-aware components
  },
  
  // Sizes with mobile adaptations
  sizes: {
    // Desktop sizes
    taskbarHeight: 32,
    titleBarHeight: 20,
    iconSize: 32,
    iconSpacing: 75,
    windowMinWidth: 200,
    windowMinHeight: 100,
    
    // Mobile sizes
    mobile: {
      taskbarHeight: 48,
      titleBarHeight: 32,
      iconSize: 48,
      iconSpacing: 90,
      windowMinWidth: 280,
      windowMinHeight: 200,
      touchTarget: 48,
      resizeHandle: 12
    },
    
    // Tablet sizes
    tablet: {
      taskbarHeight: 36,
      titleBarHeight: 26,
      iconSize: 40,
      iconSpacing: 85,
      windowMinWidth: 240,
      windowMinHeight: 150,
      touchTarget: 44,
      resizeHandle: 8
    }
  },
  
  // Font configuration
  fonts: {
    family: "'MS Sans Serif', sans-serif",
    size: {
      small: '10px',
      medium: '11px',
      large: '12px',
      title: '14px'
    }
  },
  
  // Font size multipliers
  fontMultipliers: {
    mobile: 1.2,
    tablet: 1.1,
    desktop: 1.0
  },
  
  // Touch target standards
  touchTargets: {
    minimum: 44, // Apple HIG standard
    recommended: 48, // Material Design standard
    comfortable: 56 // Large touch targets
  },
  
  // Mobile-specific color adjustments (higher contrast for outdoor use)
  mobileColors: {
    // Slightly darker backgrounds for better contrast
    windowFrame: '#b8b8b8',
    buttonFace: '#b8b8b8',
    // Higher contrast text
    text: '#000000',
    textHighlight: '#ffffff'
  },
  
  // Viewport constraints
  viewport: {
    mobile: {
      padding: 20,
      maxWindowWidth: 'calc(100vw - 40px)',
      maxWindowHeight: 'calc(100vh - 80px)'
    },
    tablet: {
      padding: 30,
      maxWindowWidth: 'calc(100vw - 60px)',
      maxWindowHeight: 'calc(100vh - 100px)'
    }
  },
  
  // Transitions
  transitions: {
    window: 'none', // Windows 95 had no animations
    menu: 'none',
    // Mobile-specific transitions for better UX
    mobile: {
      keyboard: 'height 0.3s ease',
      orientation: 'all 0.2s ease'
    }
  },
  
  // Media queries (for styled-components)
  media: {
    mobile: `@media (max-width: 480px)`,
    tablet: `@media (min-width: 481px) and (max-width: 768px)`,
    desktop: `@media (min-width: 769px)`,
    touch: `@media (pointer: coarse)`,
    hover: `@media (hover: hover)`,
    portrait: `@media (orientation: portrait)`,
    landscape: `@media (orientation: landscape)`
  }
}

export default theme