import React, { useState, useRef } from 'react'
import styled from 'styled-components'
import { useClickOutside } from '@/hooks'
import { useEscapeKey } from '@/hooks'
import { DownArrow } from './Windows95Arrows'

const DropdownContainer = styled.div`
  position: relative;
  display: inline-block;
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};
`

const DropdownInput = styled.div`
  box-sizing: border-box;
  width: 100%;
  height: ${({ $size = 'md' }) =>
    $size === 'sm' ? '24px' : $size === 'lg' ? '32px' : '28px'};
  display: flex;
  align-items: center;
  background: ${({ disabled }) => (disabled ? '#c6c6c6' : '#ffffff')};
  border: 2px solid;
  border-top-color: #848584;
  border-left-color: #848584;
  border-bottom-color: #fefefe;
  border-right-color: #fefefe;
  box-shadow: inset 1px 1px 0px 0px #0a0a0a,
    inset -1px -1px 0 0px #dfdfdf;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
  position: relative;
  user-select: none;

  &:focus-visible {
    outline: 2px dotted #0a0a0a;
    outline-offset: -4px;
  }
`

const SelectedValue = styled.div`
  flex: 1;
  padding: 2px 4px;
  padding-right: 20px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: ${({ disabled, $hasValue }) =>
    disabled ? '#848584' : !$hasValue ? '#808080' : '#0a0a0a'};
`

const DropdownArrowButton = styled.div`
  position: absolute;
  right: 2px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #c0c0c0;
  border: 1px solid;
  border-top-color: ${({ $isOpen }) => ($isOpen ? '#0a0a0a' : '#fefefe')};
  border-left-color: ${({ $isOpen }) => ($isOpen ? '#0a0a0a' : '#fefefe')};
  border-bottom-color: ${({ $isOpen }) => ($isOpen ? '#fefefe' : '#0a0a0a')};
  border-right-color: ${({ $isOpen }) => ($isOpen ? '#fefefe' : '#0a0a0a')};
  color: ${({ disabled }) => (disabled ? '#848584' : '#0a0a0a')};
  pointer-events: none;
`

const DropdownMenu = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  margin-top: 2px;
  background: #ffffff;
  border: 2px solid;
  border-top-color: #fefefe;
  border-left-color: #fefefe;
  border-bottom-color: #0a0a0a;
  border-right-color: #0a0a0a;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  max-height: 200px;
  overflow-y: auto;
  box-sizing: border-box;
`

const MenuItem = styled.div`
  padding: 2px 4px;
  cursor: pointer;
  font-size: 11px;
  font-family: 'MS Sans Serif', sans-serif;
  white-space: nowrap;
  background: transparent;
  color: #0a0a0a;

  &:hover {
    background: #c0c0c0;
    color: #0a0a0a;
  }
`

const Windows95Dropdown = ({
  value,
  onChange,
  options = [],
  disabled = false,
  fullWidth = false,
  size = 'md',
  placeholder = 'Select...',
  name,
  className,
  ...otherProps
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  const menuRef = useRef(null)

  // Close dropdown when clicking outside
  useClickOutside(menuRef, () => setIsOpen(false), { enabled: isOpen })

  // Close dropdown on Escape key
  useEscapeKey(() => setIsOpen(false), isOpen)

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen)
    }
  }

  const handleSelect = (optionValue) => {
    if (!disabled) {
      onChange?.({ target: { value: optionValue, name } })
      setIsOpen(false)
    }
  }

  // Get display label for selected value
  const getSelectedLabel = () => {
    if (!value) return placeholder

    const selectedOption = options.find((opt) => {
      const optValue = typeof opt === 'string' ? opt : opt.value
      return optValue === value
    })

    if (!selectedOption) return placeholder

    return typeof selectedOption === 'string'
      ? selectedOption
      : selectedOption.label
  }

  return (
    <DropdownContainer
      ref={containerRef}
      $fullWidth={fullWidth}
      className={className}
    >
      <DropdownInput
        onClick={handleToggle}
        disabled={disabled}
        $size={size}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleToggle()
          }
        }}
        {...otherProps}
      >
        <SelectedValue disabled={disabled} $hasValue={!!value}>
          {getSelectedLabel()}
        </SelectedValue>
        <DropdownArrowButton disabled={disabled} $isOpen={isOpen}>
          <DownArrow $color={disabled ? '#848584' : '#0a0a0a'} />
        </DropdownArrowButton>
      </DropdownInput>

      {isOpen && !disabled && (
        <DropdownMenu ref={menuRef}>
          {options.map((option) => {
            const optValue = typeof option === 'string' ? option : option.value
            const optLabel = typeof option === 'string' ? option : option.label

            return (
              <MenuItem
                key={optValue}
                onClick={() => handleSelect(optValue)}
              >
                {optLabel}
              </MenuItem>
            )
          })}
        </DropdownMenu>
      )}
    </DropdownContainer>
  )
}

export default Windows95Dropdown
