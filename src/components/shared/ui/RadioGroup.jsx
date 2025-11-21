import React from "react";
import styled from "styled-components";

const RadioContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
`;

const RadioOption = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-family: "MS Sans Serif", sans-serif;
  font-size: 11px;
  color: #0a0a0a;
  padding: 4px 8px;
  border-radius: 2px;

  &:hover {
    background: rgba(0, 0, 128, 0.1);
  }

  &:focus-within {
    outline: 2px dotted #0a0a0a;
    outline-offset: -2px;
  }

  &[data-disabled="true"] {
    cursor: auto;
    color: #848584;
    text-shadow: 1px 1px 0 rgba(255, 255, 255, 0.8);

    &:hover {
      background: transparent;
    }
  }
`;

const RadioInput = styled.input`
  opacity: 0;
  position: absolute;
  z-index: -1;
`;

const RadioButton = styled.div`
  width: 16px;
  height: 16px;
  border-radius: 50%;
  position: relative;
  flex-shrink: 0;
  background: ${(props) => (props.$disabled ? "#c6c6c6" : "#ffffff")};

  /* React95 3D border styling */
  border-top: 1px solid #848584;
  border-left: 1px solid #848584;
  border-bottom: 1px solid #dfdfdf;
  border-right: 1px solid #dfdfdf;

  /* Inner border for depth */
  &::before {
    content: "";
    position: absolute;
    top: 1px;
    left: 1px;
    right: 1px;
    bottom: 1px;
    border-radius: 50%;
    border-top: 1px solid #404040;
    border-left: 1px solid #404040;
    border-bottom: 1px solid #ffffff;
    border-right: 1px solid #ffffff;
  }

  /* Checked dot */
  &::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: ${(props) => (props.$disabled ? "#848584" : "#0a0a0a")};
    opacity: ${(props) => (props.$checked ? 1 : 0)};
    transition: opacity 0.1s ease;
  }
`;

const RadioLabel = styled.span`
  flex: 1;
  user-select: none;
`;

/**
 * Modern RadioGroup component
 *
 * @param {Object} props
 * @param {Array} props.options - Array of {value, label, disabled?} objects
 * @param {string} props.value - Currently selected value
 * @param {Function} props.onChange - Callback when selection changes
 * @param {string} props.name - HTML name attribute for radio group
 * @param {boolean} props.disabled - Disable entire group
 * @param {string} props.className - Additional CSS classes
 */
function RadioGroup({
  options = [],
  value,
  onChange,
  name,
  disabled = false,
  className,
}) {
  const handleChange = (optionValue) => {
    if (disabled) return;
    if (onChange) {
      onChange(optionValue);
    }
  };

  return (
    <RadioContainer className={className}>
      {options.map((option, index) => {
        const isChecked = value === option.value;
        const isDisabled = disabled || option.disabled;
        const radioId = `${name}-${option.value}-${index}`;

        return (
          <RadioOption
            key={radioId}
            htmlFor={radioId}
            data-disabled={isDisabled}
            onClick={() => !isDisabled && handleChange(option.value)}
          >
            <RadioInput
              type="radio"
              id={radioId}
              name={name}
              value={option.value}
              checked={isChecked}
              disabled={isDisabled}
              onChange={() => handleChange(option.value)}
            />
            <RadioButton $checked={isChecked} $disabled={isDisabled} />
            <RadioLabel>{option.label}</RadioLabel>
          </RadioOption>
        );
      })}
    </RadioContainer>
  );
}

export default RadioGroup;
