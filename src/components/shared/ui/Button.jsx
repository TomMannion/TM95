import React, { forwardRef } from "react";
import styled, { css } from "styled-components";

const theme = {
  borderDark: "#848584",
  borderDarkest: "#0a0a0a",
  borderLight: "#dfdfdf",
  borderLightest: "#fefefe",
  material: "#c6c6c6",
  materialText: "#0a0a0a",
  materialTextDisabled: "#848584",
  materialTextDisabledShadow: "#fefefe",
  checkmark: "#0a0a0a",
  flatDark: "#9e9e9e",
  canvas: "#ffffff",
};

// Block sizes
const blockSizes = {
  sm: "28px",
  md: "36px",
  lg: "44px",
};

// Utility functions
const createDisabledTextStyles = () => css`
  -webkit-text-fill-color: ${theme.materialTextDisabled};
  color: ${theme.materialTextDisabled};
  text-shadow: 1px 1px ${theme.materialTextDisabledShadow};
`;

const createBoxStyles = () => css`
  box-sizing: border-box;
  display: inline-block;
  background: ${theme.material};
  color: ${theme.materialText};
`;

const createFlatBoxStyles = () => css`
  position: relative;
  box-sizing: border-box;
  display: inline-block;
  color: ${theme.materialText};
  background: ${({ $disabled }) =>
    $disabled ? theme.flatLight : theme.canvas};
  border: 2px solid ${theme.canvas};
  outline: 2px solid ${theme.flatDark};
  outline-offset: -4px;
`;

const createHatchedBackground = ({
  mainColor = "black",
  secondaryColor = "transparent",
  pixelSize = 2,
}) => css`
  background-image: ${[
    `linear-gradient(
      45deg,
      ${mainColor} 25%,
      transparent 25%,
      transparent 75%,
      ${mainColor} 75%
    )`,
    `linear-gradient(
      45deg,
      ${mainColor} 25%,
      transparent 25%,
      transparent 75%,
      ${mainColor} 75%
    )`,
  ].join(",")};
  background-color: ${secondaryColor};
  background-size: ${`${pixelSize * 2}px ${pixelSize * 2}px`};
  background-position: 0 0, ${`${pixelSize}px ${pixelSize}px`};
`;

const focusOutline = () => css`
  outline: 2px dotted ${theme.materialText};
`;

// Border style definitions
const borderStyles = {
  button: {
    topLeftOuter: theme.borderLightest,
    topLeftInner: theme.borderLight,
    bottomRightInner: theme.borderDark,
    bottomRightOuter: theme.borderDarkest,
  },
  buttonPressed: {
    topLeftOuter: theme.borderDarkest,
    topLeftInner: theme.borderDark,
    bottomRightInner: theme.borderLight,
    bottomRightOuter: theme.borderLightest,
  },
  buttonThin: {
    topLeftOuter: theme.borderLightest,
    topLeftInner: null,
    bottomRightInner: null,
    bottomRightOuter: theme.borderDark,
  },
  buttonThinPressed: {
    topLeftOuter: theme.borderDark,
    topLeftInner: null,
    bottomRightInner: null,
    bottomRightOuter: theme.borderLightest,
  },
  window: {
    topLeftOuter: theme.borderLight,
    topLeftInner: theme.borderLightest,
    bottomRightInner: theme.borderDark,
    bottomRightOuter: theme.borderDarkest,
  },
};

const createInnerBorderWithShadow = ({
  topLeftInner,
  bottomRightInner,
  hasShadow = false,
}) =>
  [
    hasShadow ? "4px 4px 10px 0 rgba(0, 0, 0, 0.35)" : false,
    topLeftInner !== null ? `inset 1px 1px 0px 1px ${topLeftInner}` : false,
    bottomRightInner !== null
      ? `inset -1px -1px 0 1px ${bottomRightInner}`
      : false,
  ]
    .filter(Boolean)
    .join(", ");

const createBorderStyles = ({ invert = false, style = "button" } = {}) => {
  const borders = {
    topLeftOuter: invert ? "bottomRightOuter" : "topLeftOuter",
    topLeftInner: invert ? "bottomRightInner" : "topLeftInner",
    bottomRightInner: invert ? "topLeftInner" : "bottomRightInner",
    bottomRightOuter: invert ? "topLeftOuter" : "bottomRightOuter",
  };

  const styleConfig =
    borderStyles[
      invert ? (style === "button" ? "buttonPressed" : style) : style
    ];

  return css`
    border-style: solid;
    border-width: 2px;
    border-left-color: ${styleConfig[borders.topLeftOuter]};
    border-top-color: ${styleConfig[borders.topLeftOuter]};
    border-right-color: ${styleConfig[borders.bottomRightOuter]};
    border-bottom-color: ${styleConfig[borders.bottomRightOuter]};
    box-shadow: ${createInnerBorderWithShadow({
      topLeftInner: styleConfig[borders.topLeftInner],
      bottomRightInner: styleConfig[borders.bottomRightInner],
    })};
  `;
};

const commonButtonStyles = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: ${({ $size = "md" }) => blockSizes[$size]};
  width: ${({ $fullWidth, $size = "md", $square }) =>
    $fullWidth ? "100%" : $square ? blockSizes[$size] : "auto"};
  padding: ${({ $square }) => ($square ? 0 : `0 10px`)};
  font-size: ${({ theme }) => theme.fonts?.size?.medium || "11px"};
  font-family: ${({ theme }) =>
    theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-weight: normal;
  user-select: none;

  &:active {
    padding-top: ${({ disabled }) => !disabled && "2px"};
  }

  padding-top: ${({ $active, disabled }) => $active && !disabled && "2px"};

  &:after {
    content: "";
    position: absolute;
    display: block;
    top: 0;
    left: 0;
    height: 100%;
    width: 100%;
  }

  &:not(:disabled) {
    cursor: pointer;
  }
`;

export const StyledButton = styled.button`
  ${({ $active, disabled, $primary, $variant }) =>
    $variant === "flat"
      ? css`
          ${createFlatBoxStyles()}
          ${$primary
            ? css`
                border: 2px solid ${theme.checkmark};
                outline: 2px solid ${theme.flatDark};
                outline-offset: -4px;
              `
            : css`
                border: 2px solid ${theme.flatDark};
                outline: 2px solid transparent;
                outline-offset: -4px;
              `}
          &:focus:after, &:active:after {
            ${!$active && !disabled && focusOutline}
            outline-offset: -4px;
          }
        `
      : $variant === "menu" || $variant === "thin"
      ? css`
          ${createBoxStyles()};
          border: 2px solid transparent;
          &:hover,
          &:focus {
            ${!disabled &&
            !$active &&
            createBorderStyles({ style: "buttonThin" })}
          }
          &:active {
            ${!disabled && createBorderStyles({ style: "buttonThinPressed" })}
          }
          ${$active && createBorderStyles({ style: "buttonThinPressed" })}
          ${disabled && createDisabledTextStyles()}
        `
      : css`
          ${createBoxStyles()};
          border: none;
          ${disabled && createDisabledTextStyles()}
          ${$active
            ? createHatchedBackground({
                mainColor: theme.material,
                secondaryColor: theme.borderLightest,
              })
            : ""}
          &:before {
            box-sizing: border-box;
            content: "";
            position: absolute;
            ${$primary
              ? css`
                  left: 2px;
                  top: 2px;
                  width: calc(100% - 4px);
                  height: calc(100% - 4px);
                  outline: 2px solid ${theme.borderDarkest};
                `
              : css`
                  left: 0;
                  top: 0;
                  width: 100%;
                  height: 100%;
                `}

            ${$active
              ? createBorderStyles({
                  style: $variant === "raised" ? "window" : "button",
                  invert: true,
                })
              : createBorderStyles({
                  style: $variant === "raised" ? "window" : "button",
                  invert: false,
                })}
          }
          &:active:before {
            ${!disabled &&
            createBorderStyles({
              style: $variant === "raised" ? "window" : "button",
              invert: true,
            })}
          }
          &:focus:after,
          &:active:after {
            ${!disabled && focusOutline}
            outline-offset: -8px;
          }
          &:active:focus:after,
          &:active:after {
            top: ${$active ? "0" : "1px"};
          }
        `}
  ${commonButtonStyles}
`;

const Button = forwardRef(
  (
    {
      onClick,
      disabled = false,
      children,
      type = "button",
      fullWidth = false,
      size = "md",
      square = false,
      active = false,
      onTouchStart,
      primary = false,
      variant = "default",
      ...otherProps
    },
    ref
  ) => {
    return (
      <StyledButton
        $active={active}
        disabled={disabled}
        $disabled={disabled}
        $fullWidth={fullWidth}
        onClick={disabled ? undefined : onClick}
        onTouchStart={onTouchStart}
        $primary={primary}
        ref={ref}
        $size={size}
        $square={square}
        type={type}
        $variant={variant}
        {...otherProps}
      >
        {children}
      </StyledButton>
    );
  }
);

Button.displayName = "Button";

export default Button;
