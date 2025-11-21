import React from 'react'
import { MenuList, MenuListItem, MenuListDivider } from '../MenuList'
import { useMenuBar } from './useMenuBar'
import { MenuBar as MenuBarContainer, MenuItem, DropdownMenu } from './styles'

/**
 * Centralized MenuBar component with declarative config-based API
 *
 * @example
 * ```jsx
 * const menuConfig = [
 *   {
 *     label: 'File',
 *     items: [
 *       { label: 'New', action: 'new', shortcut: 'Ctrl+N', icon: <Icon /> },
 *       { divider: true },
 *       { label: 'Save', action: 'save', disabled: !hasFile }
 *     ]
 *   }
 * ]
 *
 * <MenuBar
 *   config={menuConfig}
 *   onAction={handleMenuAction}
 *   closeOnResize={true}
 * />
 * ```
 */
export function MenuBar({ config = [], onAction, closeOnResize = false }) {
  const {
    activeMenu,
    menuPosition,
    menuRef,
    dropdownRef,
    handleMenuClick,
    closeMenu
  } = useMenuBar({ closeOnResize })

  const handleAction = (action, data = {}) => {
    closeMenu()
    if (onAction) {
      onAction(action, data)
    }
  }

  // Handle mouse enter for hover-to-open behavior
  const handleMenuHover = (menuName, event) => {
    // Only open on hover if a menu is already active
    if (activeMenu) {
      handleMenuClick(menuName, event)
    }
  }

  const renderMenuItem = (item, index) => {
    // Handle divider
    if (item.divider) {
      return <MenuListDivider key={`divider-${index}`} />
    }

    // Handle regular menu item
    return (
      <MenuListItem
        key={item.action || `item-${index}`}
        onClick={() => handleAction(item.action, item.data)}
        disabled={item.disabled}
        icon={item.icon}
        checked={item.checked}
        shortcut={item.shortcut}
        hasSubmenu={item.hasSubmenu || (item.submenu && item.submenu.length > 0)}
        primary={item.primary}
      >
        {item.label}
      </MenuListItem>
    )
  }

  return (
    <>
      <MenuBarContainer ref={menuRef}>
        {config.map((menu, index) => (
          <MenuItem
            key={menu.label || `menu-${index}`}
            className={activeMenu === menu.label ? 'active' : ''}
            onClick={(e) => handleMenuClick(menu.label, e)}
            onMouseEnter={(e) => handleMenuHover(menu.label, e)}
          >
            {menu.label}
          </MenuItem>
        ))}
      </MenuBarContainer>

      {/* Render active dropdown menu */}
      {config.map((menu) => {
        if (activeMenu !== menu.label) return null

        return (
          <DropdownMenu
            key={menu.label}
            ref={dropdownRef}
            style={{
              left: `${menuPosition.x}px`,
              top: `${menuPosition.y}px`
            }}
          >
            <MenuList variant="flat" fullWidth>
              {menu.items.map((item, index) => renderMenuItem(item, index))}
            </MenuList>
          </DropdownMenu>
        )
      })}
    </>
  )
}

export default MenuBar
