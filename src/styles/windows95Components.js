/**
 * Windows 95 Shared Styled Components
 * Reusable UI components following Windows 95 design patterns
 * Extracted from duplicate implementations across the codebase
 */

import styled, { keyframes } from 'styled-components'

// =============================================================================
// Animations
// =============================================================================

export const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`

export const fadeOut = keyframes`
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(0.9);
  }
`

export const slideIn = keyframes`
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
`

export const slideOut = keyframes`
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
`

// =============================================================================
// Windows 95 Title Bar
// =============================================================================

/**
 * Windows 95 style title bar with gradient
 * @prop {boolean} $isActive - Whether the window is active (default true)
 * @prop {boolean} $inactive - Deprecated: use $isActive instead
 */
export const Windows95TitleBar = styled.div`
  background: ${props => props.$isActive === false || props.$inactive
    ? 'linear-gradient(90deg, #808080 0%, #c0c0c0 100%)'
    : 'linear-gradient(90deg, #000080 0%, #0000ff 100%)'
  };
  color: ${props => props.$isActive === false || props.$inactive ? '#c0c0c0' : 'white'};
  padding: 2px 4px;
  font-weight: bold;
  font-size: ${props => props.fontSize || '10px'};
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 18px;
  user-select: none;
`

/**
 * Title text container with optional icon
 */
export const Windows95TitleText = styled.span`
  display: flex;
  align-items: center;
  gap: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

/**
 * Title bar icon
 */
export const Windows95TitleIcon = styled.span`
  font-size: ${props => props.size || '12px'};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`

/**
 * Title bar close button (X)
 */
export const Windows95CloseButton = styled.button`
  background: #c0c0c0;
  border: 1px outset #c0c0c0;
  width: ${props => props.size || '16px'};
  height: ${props => props.height || '14px'};
  font-size: ${props => props.fontSize || '8px'};
  cursor: pointer;
  padding: 0;
  line-height: 1;
  color: black;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &:hover {
    background: #e0e0e0;
  }

  &:active {
    border: 1px inset #c0c0c0;
    background: #a0a0a0;
  }

  &:disabled {
    color: #808080;
    cursor: not-allowed;
  }
`

// =============================================================================
// Windows 95 Panels
// =============================================================================

/**
 * Windows 95 style panel with outset or inset border
 * @prop {string} $variant - 'outset' (default) or 'inset' (transient prop)
 * @prop {string} $background - Background color (default #c0c0c0, transient prop)
 * @prop {string} $padding - Padding value (transient prop)
 * @prop {boolean} $shadow - Whether to show shadow (transient prop)
 * @prop {string} $minWidth - Minimum width (transient prop)
 */
export const Windows95Panel = styled.div`
  background: ${props => props.$background || '#c0c0c0'};
  border: 2px ${props => props.$variant === 'inset' ? 'inset' : 'outset'} #c0c0c0;
  padding: ${props => props.$padding || '0'};
  min-width: ${props => props.$minWidth || 'auto'};

  ${props => props.$shadow && `
    box-shadow: 4px 4px 8px rgba(0, 0, 0, 0.3);
  `}
`

/**
 * Windows 95 dialog window (panel with shadow)
 * Mobile-responsive: automatically adjusts to fit mobile screens
 * @prop {string} $minWidth - Minimum width (transient prop)
 * @prop {string} $maxWidth - Maximum width (transient prop)
 * @prop {string} $maxHeight - Maximum height (transient prop)
 * @prop {boolean} $isClosing - Whether dialog is closing (for animation)
 */
export const Windows95Dialog = styled(Windows95Panel)`
  min-width: ${props => props.$minWidth || '300px'};
  max-width: ${props => props.$maxWidth || '500px'};
  max-height: ${props => props.$maxHeight || '80vh'};
  box-shadow: 4px 4px 8px rgba(0, 0, 0, 0.3);
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  display: flex;
  flex-direction: column;
  animation: ${props => props.$isClosing ? fadeOut : fadeIn} 0.2s ease-out;
  animation-fill-mode: forwards;

  /* Mobile responsive: fit dialogs to screen with padding */
  @media (max-width: 768px) {
    min-width: auto;
    max-width: calc(100vw - 40px);
    width: calc(100vw - 40px);
    max-height: calc(100vh - 80px);
    max-height: calc(100dvh - 80px);
  }
`

// =============================================================================
// Windows 95 Overlay (for modals/dialogs)
// =============================================================================

/**
 * Semi-transparent overlay for modal dialogs
 * @prop {boolean} $isClosing - Whether overlay is closing (for animation)
 * @prop {number} $zIndex - Z-index value (uses theme if not provided, transient prop)
 */
export const Windows95Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: transparent;
  z-index: ${props => props.$zIndex || props.theme?.zIndex?.modal || 1000};
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
`

// =============================================================================
// Windows 95 Context Menu
// =============================================================================

/**
 * Windows 95 style context menu
 * Typically used with position: fixed and explicit left/top values
 */
export const Windows95ContextMenu = styled.div`
  position: fixed;
  background: #c0c0c0;
  border: 2px outset #c0c0c0;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  min-width: ${props => props.minWidth || '140px'};
  z-index: ${props => props.zIndex || props.theme?.zIndex?.modal + 5 || 1005};
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  padding: 2px;
  user-select: none;
`

/**
 * Context menu item
 * @prop {boolean} disabled - Whether the item is disabled
 */
export const Windows95ContextMenuItem = styled.div`
  padding: 4px 16px 4px 28px;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${props => props.disabled ? '#808080' : 'inherit'};

  &:hover {
    ${props => !props.disabled && `
      background: #0000ff;
      color: white;
    `}
  }

  /* Icon positioned at left */
  & > *:first-child {
    position: absolute;
    left: 6px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 16px;
  }
`

/**
 * Context menu divider (separator line)
 */
export const Windows95ContextMenuDivider = styled.div`
  height: 1px;
  background: #808080;
  margin: 2px 4px;
  border-top: 1px solid #ffffff;
`

// =============================================================================
// Windows 95 Inputs
// =============================================================================

/**
 * Windows 95 style input field with inset border
 */
export const Windows95Input = styled.input`
  background: white;
  border: 2px inset #c0c0c0;
  padding: 2px 4px;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  outline: none;

  &:focus {
    outline: 1px dotted #000000;
    outline-offset: -3px;
  }

  &:disabled {
    background: #c0c0c0;
    color: #808080;
  }
`

/**
 * Windows 95 style textarea with inset border
 */
export const Windows95TextArea = styled.textarea`
  background: white;
  border: 2px inset #c0c0c0;
  padding: 4px;
  font-family: 'MS Sans Serif', monospace;
  font-size: 11px;
  outline: none;
  resize: none;

  &:focus {
    outline: none;
  }

  &:disabled {
    background: #c0c0c0;
    color: #808080;
  }
`

// =============================================================================
// Windows 95 Status Bar
// =============================================================================

/**
 * Windows 95 style status bar (bottom of window)
 */
export const Windows95StatusBar = styled.div`
  height: ${props => props.height || '20px'};
  background: #c0c0c0;
  border-top: 1px solid #808080;
  display: flex;
  align-items: center;
  padding: 0 8px;
  font-size: 11px;
  font-family: 'MS Sans Serif', sans-serif;
  gap: 8px;
`

/**
 * Status bar section (inset panel)
 */
export const Windows95StatusBarSection = styled.div`
  border: 1px inset #c0c0c0;
  padding: 2px 6px;
  flex: ${props => props.flex || '0 0 auto'};
  display: flex;
  align-items: center;
  gap: 4px;
`

// =============================================================================
// Windows 95 Button
// =============================================================================

/**
 * Windows 95 style button with outset/inset border
 * @prop {boolean} $pressed - Whether button is in pressed state
 * @prop {string} $variant - Button style variant (transient prop)
 */
export const Windows95Button = styled.button`
  background: #c0c0c0;
  border-top: 2px solid ${props => props.$pressed ? '#808080' : '#dfdfdf'};
  border-left: 2px solid ${props => props.$pressed ? '#808080' : '#dfdfdf'};
  border-bottom: 2px solid ${props => props.$pressed ? '#dfdfdf' : '#808080'};
  border-right: 2px solid ${props => props.$pressed ? '#dfdfdf' : '#808080'};
  border-radius: 0;
  padding: 4px 8px;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${props => props.disabled ? '#c0c0c0' : '#ddd'};
  }

  &:active {
    border-top: 2px solid #808080;
    border-left: 2px solid #808080;
    border-bottom: 2px solid #dfdfdf;
    border-right: 2px solid #dfdfdf;
    background: #aaa;
    padding-top: 6px;
    padding-bottom: 2px;
  }

  &:focus {
    outline: none;
  }

  &:disabled {
    color: #808080;
    cursor: not-allowed;
  }
`

// =============================================================================
// Windows 95 Menu Separator
// =============================================================================

/**
 * Menu separator line (for menus, not context menus)
 */
export const Windows95MenuSeparator = styled.div`
  height: 1px;
  background: #808080;
  margin: 2px 8px;
`

// =============================================================================
// Export all components
// =============================================================================

export default {
  // Animations
  fadeIn,
  fadeOut,
  slideIn,
  slideOut,

  // Title Bar
  Windows95TitleBar,
  Windows95TitleText,
  Windows95TitleIcon,
  Windows95CloseButton,

  // Panels
  Windows95Panel,
  Windows95Dialog,
  Windows95Overlay,

  // Context Menu
  Windows95ContextMenu,
  Windows95ContextMenuItem,
  Windows95ContextMenuDivider,

  // Inputs
  Windows95Input,
  Windows95TextArea,

  // Status Bar
  Windows95StatusBar,
  Windows95StatusBarSection,

  // Button
  Windows95Button,

  // Menu
  Windows95MenuSeparator
}
