import React, { useState } from 'react'
import styled from 'styled-components'
import { RightArrow } from '../../shared/ui/Windows95Arrows'

const SubMenuContainer = styled.div`
  position: relative;
`

const SubMenuItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 8px;
  cursor: pointer;
  font-size: 11px;

  &:hover {
    background: #0000ff;
    color: white;

    ${props => props.$hasSubmenu && `
      & > .arrow {
        color: white;
      }
    `}
  }
`

const MenuIcon = styled.span`
  font-size: 16px;
  min-width: 20px;
  width: 20px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`

const MenuLabel = styled.span`
  flex: 1;
`

const Arrow = styled.span`
  font-size: 12px;
  color: #000;
`

const FlyoutMenu = styled.div`
  position: absolute;
  left: 100%;
  top: -2px;
  min-width: 180px;
  background: #c0c0c0;
  border: 2px outset #c0c0c0;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  padding: 2px;
  display: ${props => props.$isOpen ? 'block' : 'none'};
  z-index: 1000;
`

const FlyoutItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 8px;
  cursor: pointer;
  font-size: 11px;

  &:hover {
    background: #0000ff;
    color: white;
  }
`

function Submenu({ icon, label, children, items, onItemClick }) {
  const [isOpen, setIsOpen] = useState(false)

  const handleMouseEnter = () => {
    setIsOpen(true)
  }

  const handleMouseLeave = () => {
    setIsOpen(false)
  }

  const handleItemClick = (item) => {
    if (onItemClick) {
      onItemClick(item)
    }
    setIsOpen(false)
  }

  return (
    <SubMenuContainer
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <SubMenuItem
        $hasSubmenu={true}
        role="menuitem"
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label={label}
      >
        {icon && <MenuIcon>{icon}</MenuIcon>}
        <MenuLabel>{label}</MenuLabel>
        <Arrow className="arrow">
          <RightArrow />
        </Arrow>
      </SubMenuItem>

      <FlyoutMenu
        $isOpen={isOpen}
        role="menu"
        aria-label={`${label} submenu`}
      >
        {items && items.map((item, index) => (
          <FlyoutItem
            key={index}
            onClick={() => handleItemClick(item)}
            role="menuitem"
            aria-label={item.label || item.name}
          >
            {item.icon && <MenuIcon>{item.icon}</MenuIcon>}
            {item.label || item.name}
          </FlyoutItem>
        ))}
        {children}
      </FlyoutMenu>
    </SubMenuContainer>
  )
}

export default Submenu
