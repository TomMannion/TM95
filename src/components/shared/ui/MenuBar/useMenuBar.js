import { useState, useRef, useEffect } from 'react'
import { useClickOutside } from '@/hooks'
import { useEscapeKey } from '@/hooks'

/**
 * Custom hook for managing MenuBar state and behavior
 * @param {Object} options - Configuration options
 * @param {boolean} options.closeOnResize - Whether to close menu on window resize
 * @returns {Object} MenuBar state and handlers
 */
export function useMenuBar({ closeOnResize = false } = {}) {
  const [activeMenu, setActiveMenu] = useState(null)
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 })

  const menuRef = useRef(null)
  const dropdownRef = useRef(null)

  // Handle click outside menu to close dropdown
  useClickOutside(dropdownRef, () => setActiveMenu(null), {
    enabled: activeMenu !== null
  })

  // Handle escape key to close menu
  useEscapeKey(() => setActiveMenu(null), activeMenu !== null)

  // Handle window resize to close menu dropdown
  useEffect(() => {
    if (!closeOnResize || !activeMenu) return

    const handleResize = () => {
      if (activeMenu) {
        setActiveMenu(null)
      }
    }

    const handleMouseMove = (event) => {
      // Check if we're in a resize operation by seeing if mouse is down
      if (event.buttons === 1) { // Left mouse button is down
        if (activeMenu) {
          setActiveMenu(null)
        }
      }
    }

    window.addEventListener('resize', handleResize)
    document.addEventListener('mousemove', handleMouseMove)

    return () => {
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('mousemove', handleMouseMove)
    }
  }, [activeMenu, closeOnResize])

  /**
   * Handle menu button click to toggle dropdown
   * @param {string} menuName - Name of the menu to toggle
   * @param {MouseEvent} event - Click event
   */
  const handleMenuClick = (menuName, event) => {
    if (activeMenu === menuName) {
      setActiveMenu(null)
    } else {
      const rect = event.currentTarget.getBoundingClientRect()
      // Position dropdown directly below the menu item
      const position = {
        x: rect.left,
        y: rect.bottom
      }
      setMenuPosition(position)
      setActiveMenu(menuName)
    }
  }

  /**
   * Close the active menu
   */
  const closeMenu = () => {
    setActiveMenu(null)
  }

  return {
    activeMenu,
    menuPosition,
    menuRef,
    dropdownRef,
    handleMenuClick,
    closeMenu
  }
}
