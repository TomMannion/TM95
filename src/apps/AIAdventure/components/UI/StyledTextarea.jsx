import React from 'react'
import styled from 'styled-components'

const StyledTextareaElement = styled.textarea`
  box-sizing: border-box;
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};
  min-height: ${({ $minHeight }) => $minHeight || '60px'};
  padding: 4px;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-size: ${({ theme }) => theme.fonts?.size?.medium || '11px'};
  line-height: 1.4;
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
  resize: ${({ $resize = 'vertical' }) => $resize};
  cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'text')};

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

  &::placeholder {
    color: ${({ theme }) => theme.colors?.textDisabled || '#848584'};
  }
`

const StyledTextarea = ({
  value,
  onChange,
  disabled = false,
  fullWidth = true,
  minHeight,
  resize = 'vertical',
  placeholder,
  rows = 4,
  name,
  className,
  ...otherProps
}) => {
  return (
    <StyledTextareaElement
      value={value}
      onChange={onChange}
      disabled={disabled}
      $fullWidth={fullWidth}
      $minHeight={minHeight}
      $resize={resize}
      placeholder={placeholder}
      rows={rows}
      name={name}
      className={className}
      {...otherProps}
    />
  )
}

export default StyledTextarea
