import styled from 'styled-components'

// Menu Bar Container
export const MenuBar = styled.div`
  background: #c0c0c0;
  border-bottom: 1px solid #808080;
  padding: 2px 4px;
  display: flex;
  font-size: 11px;
  font-family: 'MS Sans Serif', sans-serif;
`

// Top-level Menu Item Button
export const MenuItem = styled.div`
  padding: 4px 8px;
  cursor: pointer;
  position: relative;
  border: 1px solid transparent;
  background: #c0c0c0;

  &:hover {
    /* Raised 3D effect on hover */
    border-top: 1px solid #ffffff;
    border-left: 1px solid #ffffff;
    border-right: 1px solid #808080;
    border-bottom: 1px solid #808080;
    background: #c0c0c0;
  }

  &:active,
  &.active {
    /* Pressed/inset effect when active */
    border-top: 1px solid #808080;
    border-left: 1px solid #808080;
    border-right: 1px solid #ffffff;
    border-bottom: 1px solid #ffffff;
    background: #c0c0c0;
    padding-top: 5px;
    padding-left: 9px;
    padding-right: 7px;
    padding-bottom: 3px;
  }
`

// Dropdown Menu Container
export const DropdownMenu = styled.div`
  position: fixed;
  background: #c0c0c0;
  border-width: 1px;
  border-style: solid;
  border-top-color: #ffffff;
  border-left-color: #ffffff;
  border-right-color: #808080;
  border-bottom-color: #808080;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  min-width: 140px;
  z-index: 1000;
  font-size: 11px;
  padding: 2px;
  font-family: 'MS Sans Serif', sans-serif;
`

// Keyboard Shortcut Text (right-aligned)
export const Shortcut = styled.span`
  margin-left: auto;
  padding-left: 16px;
  color: inherit;
  font-size: 11px;
`

// Checkmark indicator
export const Checkmark = styled.span`
  position: absolute;
  left: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
`

// Submenu indicator (right arrow)
export const SubmenuIndicator = styled.span`
  margin-left: auto;
  padding-left: 8px;
  display: flex;
  align-items: center;
  font-size: 8px;
  color: inherit;
`
