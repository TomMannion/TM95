import React from 'react'
import styled from 'styled-components'

const SelectWrapper = styled.div`
  position: relative;
  display: inline-block;
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};
`

const StyledSelectElement = styled.select`
  box-sizing: border-box;
  width: 100%;
  height: ${({ $size = 'md' }) =>
    $size === 'sm' ? '24px' : $size === 'lg' ? '32px' : '28px'};
  padding: 2px 24px 2px 4px;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-size: ${({ theme }) => theme.fonts?.size?.medium || '11px'};
  color: ${({ theme, disabled }) =>
    disabled
      ? theme.colors?.textDisabled || '#848584'
      : theme.colors?.text || '#0a0a0a'};
  background: ${({ theme, disabled }) =>
    disabled
      ? theme.colors?.surfaceRaised || '#c6c6c6'
      : theme.colors?.canvas || '#ffffff'};
  border: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-left-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-bottom-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-right-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  box-shadow: inset 1px 1px 0px 0px ${({ theme }) =>
    theme.colors?.borderDark || '#848584'},
    inset -1px -1px 0 0px ${({ theme }) => theme.colors?.borderLight || '#dfdfdf'};
  appearance: none;
  cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};

  &:focus {
    outline: 2px dotted ${({ theme }) => theme.colors?.text || '#0a0a0a'};
    outline-offset: -4px;
  }

  &:disabled {
    color: ${({ theme }) => theme.colors?.textDisabled || '#848584'};
    text-shadow: 1px 1px ${({ theme }) =>
      theme.colors?.textDisabledShadow || '#fefefe'};
    -webkit-text-fill-color: ${({ theme }) =>
      theme.colors?.textDisabled || '#848584'};
  }
`

const DropdownArrow = styled.div`
  position: absolute;
  right: 2px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: calc(100% - 4px);
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
  border-left: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-left-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-bottom-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-right-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  box-shadow: inset 1px 1px 0px 0px ${({ theme }) =>
    theme.colors?.borderLight || '#dfdfdf'},
    inset -1px -1px 0 0px ${({ theme }) => theme.colors?.borderDark || '#848584'};
  pointer-events: none;
  font-size: 8px;
  line-height: 1;
  color: ${({ theme, disabled }) =>
    disabled
      ? theme.colors?.textDisabled || '#848584'
      : theme.colors?.text || '#0a0a0a'};

  &:after {
    content: '▼';
  }
`

const StyledSelect = ({
  value,
  onChange,
  options = [],
  disabled = false,
  fullWidth = false,
  size = 'md',
  name,
  className,
  ...otherProps
}) => {
  return (
    <SelectWrapper $fullWidth={fullWidth} className={className}>
      <StyledSelectElement
        value={value}
        onChange={onChange}
        disabled={disabled}
        $size={size}
        name={name}
        {...otherProps}
      >
        {options.map((option) => (
          <option
            key={typeof option === 'string' ? option : option.value}
            value={typeof option === 'string' ? option : option.value}
          >
            {typeof option === 'string' ? option : option.label}
          </option>
        ))}
      </StyledSelectElement>
      <DropdownArrow disabled={disabled} />
    </SelectWrapper>
  )
}

export default StyledSelect
