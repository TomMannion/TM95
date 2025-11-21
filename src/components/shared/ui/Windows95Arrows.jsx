import styled from 'styled-components'

/**
 * Windows 95 Arrow Components
 * Custom CSS-drawn arrows for consistent cross-platform rendering
 * Based on authentic Windows 95 proportions
 */

/**
 * Down Arrow - For dropdown menus
 * Wider triangle pointing down (▼ shape)
 * Dimensions: ~7px wide × 4px tall
 */
export const DownArrow = styled.div`
  width: 0;
  height: 0;
  border-left: 3.5px solid transparent;
  border-right: 3.5px solid transparent;
  border-top: 4px solid ${({ $color }) => $color || 'currentColor'};
  display: inline-block;
  vertical-align: middle;
`

/**
 * Right Arrow - For submenus
 * Taller triangle pointing right (▶ shape)
 * Dimensions: ~4px wide × 7px tall
 */
export const RightArrow = styled.div`
  width: 0;
  height: 0;
  border-top: 3.5px solid transparent;
  border-bottom: 3.5px solid transparent;
  border-left: 4px solid ${({ $color }) => $color || 'currentColor'};
  display: inline-block;
  vertical-align: middle;
`

/**
 * Up Arrow - For future use
 * Wider triangle pointing up (▲ shape)
 * Dimensions: ~7px wide × 4px tall
 */
export const UpArrow = styled.div`
  width: 0;
  height: 0;
  border-left: 3.5px solid transparent;
  border-right: 3.5px solid transparent;
  border-bottom: 4px solid ${({ $color }) => $color || 'currentColor'};
  display: inline-block;
  vertical-align: middle;
`

/**
 * Left Arrow - For future use
 * Taller triangle pointing left (◀ shape)
 * Dimensions: ~4px wide × 7px tall
 */
export const LeftArrow = styled.div`
  width: 0;
  height: 0;
  border-top: 3.5px solid transparent;
  border-bottom: 3.5px solid transparent;
  border-right: 4px solid ${({ $color }) => $color || 'currentColor'};
  display: inline-block;
  vertical-align: middle;
`
