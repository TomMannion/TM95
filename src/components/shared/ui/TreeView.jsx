import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { Plus, Minus } from "./Windows95Icons";

const TreeContainer = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  font-family: "MS Sans Serif", sans-serif;
  font-size: 11px;
  color: #0a0a0a;
  position: relative;

  /* React95 root level vertical line - hide if root items have hideExpandButton */
  &:before {
    content: "";
    position: absolute;
    top: 12px;
    bottom: 0;
    left: 5.5px;
    border-left: 1px dotted #808080;
    z-index: 0;
    display: ${(props) => (props.$hideRootLines ? "none" : "block")};
  }
`;

const TreeList = styled.ul`
  list-style: none;
  margin: 0;
  padding-left: 19.5px;
  position: relative;

  /* React95 nested vertical line */
  &:after {
    content: "";
    position: absolute;
    top: -6px;
    bottom: 0;
    left: 25px;
    border-left: 1px dotted #808080;
    z-index: 0;
  }
`;

const TreeItem = styled.li`
  position: relative;
  margin: 0;
  padding: 0;

  /* React95 horizontal connector line - hide for root level items without expand button */
  &:before {
    content: "";
    position: absolute;
    top: 11.5px;
    left: 5.5px;
    width: 23px;
    border-top: 1px dotted #808080;
    z-index: 0;
    display: ${(props) =>
      props.$isRoot && props.$hideExpandButton ? "none" : "block"};
  }

  /* React95 last child line masking */
  &:last-child:after {
    content: "";
    position: absolute;
    z-index: 1;
    top: ${(props) => (props.$hasChildren ? "17px" : "12.5px")};
    bottom: 0;
    left: ${(props) => (props.$isRoot ? "1px" : "1.5px")};
    width: 10px;
    background: #ffffff;
    pointer-events: none;
  }
`;

const LabelContainer = styled.span`
  white-space: nowrap;
  user-select: none;
  line-height: 1.2;
  padding: 1px 3px;
  background: ${(props) => (props.$selected ? "#0000ff" : "transparent")};
  color: ${(props) => (props.$selected ? "#ffffff" : "#0a0a0a")};
`;

const TreeItemContent = styled.div`
  display: flex;
  align-items: center;
  padding-top: 2px;
  padding-bottom: 2px;
  padding-left: 18px;
  margin: 0;
  position: relative;
  cursor: pointer;
  background: transparent;
  color: #0a0a0a;
  z-index: 1;

  &:hover ${LabelContainer} {
    ${(props) =>
      !props.$selected &&
      `
      outline: 1px dotted #000000;
      outline-offset: -1px;
    `}
  }

  &:focus {
    outline: none;
  }

  &[data-disabled="true"] {
    color: #848584;
    cursor: default;

    &:hover ${LabelContainer} {
      outline: none;
    }
  }
`;

const ExpandButton = styled.div`
  position: absolute;
  left: 2px;
  top: 8px;
  width: 9px;
  height: 9px;
  margin-right: 6px;
  border: 1px solid #808080;
  background-color: #ffffff;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;

  /* Icon sizing handled by Windows95Icons components */

  &[data-disabled="true"] {
    border-color: #c0c0c0;
    cursor: default;
    opacity: 0.5;
  }
`;

const IconContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  margin-right: 3px;
  margin-bottom: ${(props) => (props.$isDrive ? "2px" : "0")};
  flex-shrink: 0;
  position: relative;
  z-index: 2;

  /* White background via pseudo-element to block dotted hierarchy lines */
  &:before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: #ffffff;
    z-index: -1;
  }
`;

const Spacer = styled.div`
  position: absolute;
  left: 2px;
  top: 8px;
  width: 8px;
  height: 8px;
`;

/**
 * Modern TreeView component styling for folder hierarchy
 *
 * @param {Object} props
 * @param {Array} props.tree - Array of tree node objects
 * @param {string|number} props.selected - Currently selected node ID
 * @param {Array} props.expanded - Array of expanded node IDs
 * @param {Function} props.onNodeSelect - Callback when node is selected
 * @param {Function} props.onNodeToggle - Callback when node is expanded/collapsed
 * @param {boolean} props.disabled - Disable entire tree
 * @param {string} props.className - Additional CSS classes
 * @param {Function} props.nodeWrapper - Optional wrapper component for each node (receives node, children)
 */
function TreeView({
  tree = [],
  selected,
  expanded = [],
  onNodeSelect,
  onNodeToggle,
  disabled = false,
  className,
  nodeWrapper,
}) {
  const [internalExpanded, setInternalExpanded] = useState(expanded);
  const isControlled = onNodeToggle !== undefined;
  const expandedState = isControlled ? expanded : internalExpanded;

  const handleToggle = useCallback(
    (event, nodeId) => {
      event.preventDefault();
      event.stopPropagation();

      if (disabled) return;

      const newExpanded = expandedState.includes(nodeId)
        ? expandedState.filter((id) => id !== nodeId)
        : [...expandedState, nodeId];

      if (!isControlled) {
        setInternalExpanded(newExpanded);
      }

      if (onNodeToggle) {
        onNodeToggle(event, newExpanded);
      }
    },
    [expandedState, isControlled, disabled, onNodeToggle]
  );

  const handleSelect = useCallback(
    (event, nodeId, hasChildren) => {
      event.preventDefault();
      event.stopPropagation();

      if (disabled) return;

      if (onNodeSelect) {
        onNodeSelect(event, nodeId);
      }

      // Auto-expand/collapse when selecting a parent node
      if (hasChildren) {
        handleToggle(event, nodeId);
      }
    },
    [disabled, onNodeSelect, handleToggle]
  );

  const renderNode = (node, isRoot = false, siblings = [], index = 0) => {
    const hasChildren = node.items !== undefined;
    const isExpanded = expandedState.includes(node.id);
    const isSelected = selected === node.id;
    const isDisabled = disabled || node.disabled;
    const isLast = index === siblings.length - 1;
    const isFirst = index === 0;
    const hasExpandedChildren = hasChildren && isExpanded;

    const contentElement = (
      <TreeItemContent
        $selected={isSelected}
        $hasChildren={hasChildren}
        $hideExpandButton={node.hideExpandButton}
        data-disabled={isDisabled}
        onClick={(e) => handleSelect(e, node.id, hasChildren)}
        tabIndex={isDisabled ? -1 : 0}
        role="treeitem"
        aria-selected={isSelected}
        aria-expanded={hasChildren ? isExpanded : undefined}
      >
        {hasChildren && !node.hideExpandButton ? (
          <ExpandButton
            $expanded={isExpanded}
            data-disabled={isDisabled}
            onClick={(e) => handleToggle(e, node.id)}
          >
            {isExpanded ? (
              <Minus size="9px" color="#000000" />
            ) : (
              <Plus size="9px" color="#000000" />
            )}
          </ExpandButton>
        ) : (
          <Spacer />
        )}

        {node.icon && (
          <IconContainer $isDrive={node.hideExpandButton}>
            {node.icon}
          </IconContainer>
        )}

        <LabelContainer $selected={isSelected}>
          {node.label || node.id}
        </LabelContainer>
      </TreeItemContent>
    );

    // Wrap content with nodeWrapper if provided (for drag/drop support)
    const wrappedContent = nodeWrapper
      ? nodeWrapper(node, contentElement)
      : contentElement;

    return (
      <TreeItem
        key={node.id}
        $isRoot={isRoot}
        $isLast={isLast}
        $isFirst={isFirst}
        $hasExpandedChildren={hasExpandedChildren}
        $selected={isSelected}
        $hasChildren={hasChildren}
        $hideExpandButton={node.hideExpandButton}
      >
        {wrappedContent}

        {hasChildren && isExpanded && (
          <TreeList role="group">
            {node.items.map((child, childIndex) =>
              renderNode(child, false, node.items, childIndex)
            )}
          </TreeList>
        )}
      </TreeItem>
    );
  };

  // Check if any root items have hideExpandButton
  const hideRootLines = tree.some((node) => node.hideExpandButton);

  return (
    <TreeContainer
      className={className}
      role="tree"
      aria-disabled={disabled}
      $hideRootLines={hideRootLines}
    >
      {tree.map((node, index) => renderNode(node, true, tree, index))}
    </TreeContainer>
  );
}

export default TreeView;
