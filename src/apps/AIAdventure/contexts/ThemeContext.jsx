import { createContext, useContext, useEffect, useState } from 'react'
import { ThemeProvider as StyledThemeProvider } from 'styled-components'
import { getTheme } from '../themes/themes.js'

const ThemeContext = createContext(null)

/**
 * Theme provider that manages the current theme state and provides
 * styled-components theming throughout the AI Adventure app
 */
export function ThemeProvider({ children, gameSettings }) {
  const [currentTheme, setCurrentTheme] = useState('classic')

  // Update theme when gameSettings change
  useEffect(() => {
    if (gameSettings?.settings?.theme) {
      setCurrentTheme(gameSettings.settings.theme)
    }
  }, [gameSettings?.settings?.theme, gameSettings?.settings?.fontSize, gameSettings?.settings?.fontChoice])

  const changeTheme = (themeName) => {
    setCurrentTheme(themeName)
    // Update the game settings
    if (gameSettings?.updateSetting) {
      gameSettings.updateSetting('theme', themeName)
    }
  }

  const themeData = getTheme(
    currentTheme, 
    gameSettings?.settings?.fontSize || 'medium', 
    gameSettings?.settings?.fontChoice || 'ms-sans-serif'
  )
  

  const contextValue = {
    currentTheme,
    theme: themeData,
    changeTheme,
    availableThemes: ['classic', 'dark', 'high-contrast']
  }

  return (
    <ThemeContext.Provider value={contextValue}>
      <StyledThemeProvider theme={themeData}>
        {children}
      </StyledThemeProvider>
    </ThemeContext.Provider>
  )
}

/**
 * Hook to access theme context
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }

  return context
}

export default ThemeContext