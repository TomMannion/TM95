/**
 * AI Adventure Theme Definitions
 * Provides color schemes for Classic, Dark, and High Contrast themes
 * Plus font size scaling system
 */

export const fontSizes = {
  small: {
    base: '10px',
    small: '9px',
    medium: '10px',
    large: '11px',
    title: '12px',
    multiplier: 0.9
  },
  medium: {
    base: '11px',
    small: '10px', 
    medium: '11px',
    large: '12px',
    title: '14px',
    multiplier: 1.0
  },
  large: {
    base: '13px',
    small: '11px',
    medium: '13px', 
    large: '14px',
    title: '16px',
    multiplier: 1.2
  }
}

export const fontFamilies = {
  'ms-sans-serif': {
    name: 'MS Sans Serif (Windows 95)',
    family: "'MS Sans Serif', 'Tahoma', 'Microsoft Sans Serif', sans-serif",
    description: 'Classic Windows 95 system font'
  },
  'system-ui': {
    name: 'System UI',
    family: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    description: 'Native system font (recommended)'
  },
  'times-new-roman': {
    name: 'Times New Roman',
    family: "'Times New Roman', 'Times', serif",
    description: 'Traditional serif font for better readability'
  },
  'courier-new': {
    name: 'Courier New',
    family: "'Courier New', 'Monaco', 'Menlo', monospace",
    description: 'Monospace font for retro terminal feel'
  },
  'arial': {
    name: 'Arial',
    family: "'Arial', 'Helvetica', sans-serif",
    description: 'Clean sans-serif font'
  },
  'georgia': {
    name: 'Georgia',
    family: "'Georgia', 'Times', serif",
    description: 'Elegant serif font designed for screens'
  }
}

export const themes = {
  classic: {
    name: 'Classic Windows 95',
    colors: {
      // Background colors
      background: '#c0c0c0',
      surface: '#c0c0c0',
      surfaceRaised: '#dfdfdf',
      surfacePressed: '#a0a0a0',
      
      // Text colors
      text: '#000000',
      textSecondary: '#404040',
      textDisabled: '#808080',
      
      // Border colors
      borderDark: '#808080',
      borderLight: '#ffffff',
      borderShadow: '#404040',
      
      // Interactive elements
      buttonFace: '#c0c0c0',
      buttonText: '#000000',
      buttonHighlight: '#ffffff',
      buttonShadow: '#808080',
      
      // Input elements
      inputBackground: '#ffffff',
      inputText: '#000000',
      inputBorder: '#808080',
      
      // Status colors
      success: '#008000',
      warning: '#ff8000',
      error: '#ff0000',
      info: '#0000ff',
      
      // Window chrome
      titleBarActive: '#000080',
      titleBarInactive: '#808080',
      titleBarText: '#ffffff',
      
      // Selection and focus
      selection: '#316ac5',
      selectionText: '#ffffff',
      focus: '#000080'
    }
  },

  dark: {
    name: 'Dark Mode',
    colors: {
      // Background colors
      background: '#2d2d30',
      surface: '#3c3c3c',
      surfaceRaised: '#4d4d4d',
      surfacePressed: '#1e1e1e',
      
      // Text colors
      text: '#e5e5e5',
      textSecondary: '#b8b8b8',
      textDisabled: '#666666',
      
      // Border colors
      borderDark: '#1e1e1e',
      borderLight: '#5a5a5a',
      borderShadow: '#000000',
      
      // Interactive elements
      buttonFace: '#404040',
      buttonText: '#e5e5e5',
      buttonHighlight: '#5a5a5a',
      buttonShadow: '#1e1e1e',
      
      // Input elements
      inputBackground: '#1e1e1e',
      inputText: '#e5e5e5',
      inputBorder: '#5a5a5a',
      
      // Status colors
      success: '#4caf50',
      warning: '#ff9800',
      error: '#f44336',
      info: '#2196f3',
      
      // Window chrome
      titleBarActive: '#007acc',
      titleBarInactive: '#4d4d4d',
      titleBarText: '#ffffff',
      
      // Selection and focus
      selection: '#007acc',
      selectionText: '#ffffff',
      focus: '#007acc'
    }
  },

  'high-contrast': {
    name: 'High Contrast',
    colors: {
      // Background colors
      background: '#000000',
      surface: '#000000',
      surfaceRaised: '#000000',
      surfacePressed: '#000000',
      
      // Text colors
      text: '#ffffff',
      textSecondary: '#ffffff',
      textDisabled: '#808080',
      
      // Border colors
      borderDark: '#ffffff',
      borderLight: '#ffffff',
      borderShadow: '#ffffff',
      
      // Interactive elements
      buttonFace: '#000000',
      buttonText: '#ffffff',
      buttonHighlight: '#ffffff',
      buttonShadow: '#ffffff',
      
      // Input elements
      inputBackground: '#000000',
      inputText: '#ffffff',
      inputBorder: '#ffffff',
      
      // Status colors
      success: '#00ff00',
      warning: '#ffff00',
      error: '#ff0000',
      info: '#00ffff',
      
      // Window chrome
      titleBarActive: '#ffffff',
      titleBarInactive: '#808080',
      titleBarText: '#000000',
      
      // Selection and focus
      selection: '#ffff00',
      selectionText: '#000000',
      focus: '#ffff00'
    }
  }
}

export const getTheme = (themeName, fontSize = 'medium', fontChoice = 'ms-sans-serif') => {
  const theme = themes[themeName] || themes.classic
  const fonts = fontSizes[fontSize] || fontSizes.medium
  const fontFamily = fontFamilies[fontChoice] || fontFamilies['ms-sans-serif']
  
  return {
    ...theme,
    fonts: {
      ...fonts,
      family: fontFamily.family,
      familyName: fontFamily.name
    }
  }
}

export const getThemeNames = () => {
  return Object.keys(themes)
}

export const getFontSizeNames = () => {
  return Object.keys(fontSizes)
}

export const getFontChoiceNames = () => {
  return Object.keys(fontFamilies)
}

export const getFontChoice = (fontChoice) => {
  return fontFamilies[fontChoice] || fontFamilies['ms-sans-serif']
}

export default themes