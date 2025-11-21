/**
 * ContextMenu Component
 * Reusable Windows 95 style context menu
 *
 * @example
 * <ContextMenu
 *   position={{ x: 100, y: 200 }}
 *   items={[
 *     { label: 'Open', icon: ACTION_ICONS.open, onClick: handleOpen },
 *     { divider: true },
 *     { label: 'Delete', icon: ACTION_ICONS.delete, onClick: handleDelete, disabled: true },
 *   ]}
 * />
 */

import React, { forwardRef, useState } from 'react'
import styled from 'styled-components'
import {
  Windows95ContextMenu,
  Windows95ContextMenuItem,
  Windows95ContextMenuDivider
} from '../../../styles/windows95Components'
import { renderIcon } from '@/utils'
import { RightArrow } from '../../shared/ui/Windows95Arrows'

const SubMenuContainer = styled.div`
  position: relative;
`

const Arrow = styled.span`
  margin-left: auto;
  padding-left: 8px;
  font-size: 10px;
  color: ${props => props.$highlighted ? 'white' : '#000'};
`

const FlyoutMenu = styled(Windows95ContextMenu)`
  position: absolute;
  left: calc(100% - 4px);
  top: -4px;
  display: ${props => props.$isOpen ? 'block' : 'none'};
  min-width: 140px;
`

/**
 * SubMenu Item Component - renders a menu item with a flyout submenu
 */
const SubMenuItem = ({ item, onClose }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isHighlighted, setIsHighlighted] = useState(false)

  const handleMouseEnter = () => {
    setIsOpen(true)
    setIsHighlighted(true)
  }

  const handleMouseLeave = () => {
    setIsOpen(false)
    setIsHighlighted(false)
  }

  const handleSubItemClick = (subItem) => {
    if (subItem.disabled) {
      return
    }

    if (subItem.onClick) {
      subItem.onClick()
    }

    // Close entire menu after submenu action
    if (subItem.closeOnClick !== false && onClose) {
      onClose()
    }
  }

  return (
    <SubMenuContainer
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Windows95ContextMenuItem disabled={item.disabled}>
        {item.icon && renderIcon(item.icon, 10)}
        <span>{item.label}</span>
        <Arrow $highlighted={isHighlighted}>
          <RightArrow $color={isHighlighted ? 'white' : '#000'} />
        </Arrow>
      </Windows95ContextMenuItem>

      <FlyoutMenu $isOpen={isOpen}>
        {item.submenu.map((subItem, subIndex) => {
          if (subItem.divider) {
            return <Windows95ContextMenuDivider key={`submenu-divider-${subIndex}`} />
          }

          return (
            <Windows95ContextMenuItem
              key={subItem.key || subItem.label || subIndex}
              onClick={() => handleSubItemClick(subItem)}
              disabled={subItem.disabled}
            >
              {subItem.icon && renderIcon(subItem.icon, 10)}
              {subItem.label}
            </Windows95ContextMenuItem>
          )
        })}
      </FlyoutMenu>
    </SubMenuContainer>
  )
}

/**
 * Context Menu Component
 *
 * @param {Object} props
 * @param {Object} props.position - Position {x, y} for the context menu
 * @param {Array} props.items - Menu items array
 * @param {number} props.minWidth - Minimum width in pixels
 * @param {number} props.zIndex - Z-index for the menu
 * @param {Function} props.onClose - Callback when menu should close
 * @param {React.Ref} ref - Forwarded ref
 */
export const ContextMenu = forwardRef(({
  position,
  items = [],
  minWidth,
  zIndex,
  onClose
}, ref) => {
  if (!position) {
    return null
  }

  const handleItemClick = (item) => {
    if (item.disabled) {
      return
    }

    if (item.onClick) {
      item.onClick()
    }

    // Close menu after action (unless item specifies otherwise)
    if (item.closeOnClick !== false && onClose) {
      onClose()
    }
  }

  return (
    <Windows95ContextMenu
      ref={ref}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`
      }}
      minWidth={minWidth}
      zIndex={zIndex}
    >
      {items.map((item, index) => {
        // Divider
        if (item.divider) {
          return <Windows95ContextMenuDivider key={`divider-${index}`} />
        }

        // Submenu item
        if (item.submenu) {
          return (
            <SubMenuItem
              key={item.key || item.label || index}
              item={item}
              onClose={onClose}
            />
          )
        }

        // Regular menu item
        return (
          <Windows95ContextMenuItem
            key={item.key || item.label || index}
            onClick={() => handleItemClick(item)}
            disabled={item.disabled}
          >
            {item.icon && renderIcon(item.icon, 10)}
            {item.label}
          </Windows95ContextMenuItem>
        )
      })}
    </Windows95ContextMenu>
  )
})

ContextMenu.displayName = 'ContextMenu'

export default ContextMenu
