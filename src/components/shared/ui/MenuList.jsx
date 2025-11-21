import React, { forwardRef } from "react";
import styled from "styled-components";
import { RightArrow } from "./Windows95Arrows";
import { Checkmark } from "./Windows95Icons";

// theme values
const theme = {
  borderDark: "#848584",
  borderDarkest: "#0a0a0a",
  borderLight: "#dfdfdf",
  borderLightest: "#fefefe",
  material: "#c6c6c6",
  materialText: "#0a0a0a",
  materialTextDisabled: "#848584",
  materialTextDisabledShadow: "#fefefe",
  materialTextInvert: "#fefefe",
  hoverBackground: "#060084",
};

// Utility functions
const createDisabledTextStyles = () => `
  -webkit-text-fill-color: ${theme.materialTextDisabled};
  color: ${theme.materialTextDisabled};
  text-shadow: 1px 1px ${theme.materialTextDisabledShadow};
`;

const createBoxStyles = () => `
  box-sizing: border-box;
  display: inline-block;
  background: ${theme.material};
  color: ${theme.materialText};
`;

const createInnerBorderWithShadow = ({ topLeftInner, bottomRightInner }) =>
  [
    topLeftInner !== null ? `inset 1px 1px 0px 1px ${topLeftInner}` : false,
    bottomRightInner !== null
      ? `inset -1px -1px 0 1px ${bottomRightInner}`
      : false,
  ]
    .filter(Boolean)
    .join(", ");

const createBorderStyles = ({ style: _style = "window" } = {}) => {
  // Window border style
  const borderConfig = {
    topLeftOuter: theme.borderLight,
    topLeftInner: theme.borderLightest,
    bottomRightInner: theme.borderDark,
    bottomRightOuter: theme.borderDarkest,
  };

  return `
    border-style: solid;
    border-width: 2px;
    border-left-color: ${borderConfig.topLeftOuter};
    border-top-color: ${borderConfig.topLeftOuter};
    border-right-color: ${borderConfig.bottomRightOuter};
    border-bottom-color: ${borderConfig.bottomRightOuter};
    box-shadow: ${createInnerBorderWithShadow({
      topLeftInner: borderConfig.topLeftInner,
      bottomRightInner: borderConfig.bottomRightInner,
    })};
  `;
};

export const StyledMenuList = styled.ul`
  box-sizing: border-box;
  width: ${(props) => (props.$fullWidth ? "100%" : "auto")};
  padding: ${(props) => (props.$variant === "flat" ? "2px" : "4px")};
  ${(props) =>
    props.$variant === "flat" ? "" : createBorderStyles({ style: "window" })}
  ${(props) => (props.$variant === "flat" ? "" : createBoxStyles())}
  ${(props) =>
    props.$inline &&
    `
    display: inline-flex;
    align-items: center;
  `}
  list-style: none;
  position: relative;
  margin: 0;
  font-family: ${({ theme }) =>
    theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  background: ${(props) =>
    props.$variant === "flat" ? "transparent" : theme.material};
`;

export const StyledMenuListItem = styled.li`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  position: relative;
  height: 22px;
  width: ${(props) => (props.$square ? "22px" : "auto")};
  padding: ${(props) => {
    if (props.$hasCheckmark || props.$hasIcon) return "0 16px 0 24px";
    return "0 8px";
  }};
  font-size: ${({ theme }) => theme.fonts?.size?.medium || "11px"};
  font-family: ${({ theme }) =>
    theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  white-space: nowrap;
  justify-content: ${(props) =>
    props.$square ? "space-around" : "space-between"};
  text-align: left;
  line-height: 22px;
  color: ${theme.materialText};
  pointer-events: ${({ $disabled }) => ($disabled ? "none" : "auto")};
  font-weight: ${({ $primary }) => ($primary ? "bold" : "normal")};

  &:hover {
    ${({ $disabled }) =>
      !$disabled &&
      `
        color: ${theme.materialTextInvert};
        background: ${theme.hoverBackground};

        /* Invert checkmark and icons on hover */
        .menu-icon, .menu-checkmark {
          filter: invert(1);
        }
      `}
    cursor: default;
  }

  ${(props) => props.$disabled && createDisabledTextStyles()}

  /* Icon styling - position icons properly */
  .menu-icon {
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
  }

  /* Checkmark styling */
  .menu-checkmark {
    position: absolute;
    left: 4px;
    top: 50%;
    transform: translateY(-50%);
    width: 16px;
    height: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: bold;
  }

  /* Text content styling */
  .menu-text {
    flex: 1;
    text-align: inherit;
  }

  /* Keyboard shortcut styling */
  .menu-shortcut {
    margin-left: 16px;
    color: inherit;
    font-size: 11px;
    opacity: 0.8;
  }

  /* Submenu indicator styling */
  .menu-submenu-indicator {
    margin-left: 8px;
    display: flex;
    align-items: center;
    font-size: 8px;
    color: inherit;
  }
`;

const MenuList = forwardRef(
  (
    {
      fullWidth = false,
      shadow = false,
      inline = false,
      variant = "default",
      children,
      ...otherProps
    },
    ref
  ) => {
    return (
      <StyledMenuList
        role="menu"
        $fullWidth={fullWidth}
        $shadow={shadow}
        $inline={inline}
        $variant={variant}
        ref={ref}
        {...otherProps}
      >
        {children}
      </StyledMenuList>
    );
  }
);

const MenuListItem = forwardRef(
  (
    {
      size = "lg",
      disabled = false,
      square = false,
      children,
      onClick,
      primary = false,
      icon = null,
      checked = false,
      shortcut = null,
      hasSubmenu = false,
      ...otherProps
    },
    ref
  ) => {
    const hasIcon = !!icon;
    const hasCheckmark = checked || (checked === false && icon === null);

    return (
      <StyledMenuListItem
        $disabled={disabled}
        $hasIcon={hasIcon}
        $hasCheckmark={hasCheckmark}
        $size={size}
        $square={square}
        onClick={disabled ? undefined : onClick}
        $primary={primary}
        role="menuitem"
        ref={ref}
        aria-disabled={disabled}
        {...otherProps}
      >
        {/* Show checkmark if checked is true */}
        {checked && (
          <span className="menu-checkmark">
            <Checkmark size="12px" />
          </span>
        )}

        {/* Show icon if provided */}
        {icon && <span className="menu-icon">{icon}</span>}

        {/* Main text content */}
        <span className="menu-text">{children}</span>

        {/* Show keyboard shortcut if provided */}
        {shortcut && <span className="menu-shortcut">{shortcut}</span>}

        {/* Show submenu indicator if has submenu */}
        {hasSubmenu && (
          <span className="menu-submenu-indicator">
            <RightArrow />
          </span>
        )}
      </StyledMenuListItem>
    );
  }
);

const MenuListDivider = styled.hr`
  margin: 2px 4px;
  border: none;
  border-top: 1px solid ${theme.borderDark};
  border-bottom: 1px solid ${theme.borderLightest};
  height: 1px;
`;

MenuList.displayName = "MenuList";
MenuListItem.displayName = "MenuListItem";
MenuListDivider.displayName = "MenuListDivider";

export { MenuList, MenuListItem, MenuListDivider };
export default MenuList;
