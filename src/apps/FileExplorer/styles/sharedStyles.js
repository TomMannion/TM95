import styled from "styled-components";

// Main Container
export const FileExplorerContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  font-family: "MS Sans Serif", sans-serif;
  font-size: 11px;
`;

// Toolbar Styles
export const ToolbarContainer = styled.div`
  background: #c0c0c0;
  border-bottom: 1px solid #808080;
  padding: 2px;
  display: flex;
  gap: 2px;
`;

export const ToolbarButton = styled.button`
  padding: 2px 8px;
  background: #c0c0c0;
  border: 1px solid;
  border-color: #ffffff #808080 #808080 #ffffff;
  font-size: 11px;
  font-family: "MS Sans Serif", sans-serif;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;

  &:hover {
    background: #ddd;
  }

  &:active {
    border-color: #808080 #ffffff #ffffff #808080;
    background: #aaa;
  }

  &:disabled {
    color: #808080;
    cursor: default;

    &:hover {
      background: #c0c0c0;
    }
  }

  /* Active/pressed state for view mode buttons */
  ${(props) =>
    props.$active &&
    `
    border-color: #808080 #ffffff #ffffff #808080;
    background: #aaa;
  `}
`;

// Address Bar Styles
export const AddressBar = styled.div`
  background: #c0c0c0;
  border-bottom: 1px solid #808080;
  padding: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
`;

export const AddressLabel = styled.span`
  font-size: 11px;
  font-weight: bold;
`;

// Content Area Styles
export const ContentArea = styled.div`
  flex: 1;
  display: flex;
  background: white;
  border: 1px inset #c0c0c0;
  margin: 2px;
`;

export const LeftPane = styled.div`
  width: 200px;
  background: white;
  border-right: 1px solid #c0c0c0;
  overflow: auto;
  padding: 4px;
`;

export const RightPane = styled.div`
  flex: 1;
  background: white;
  overflow: auto;
`;

// Folder Tree Styles
export const FolderTree = styled.div`
  font-family: "MS Sans Serif", sans-serif;
  font-size: 11px;
  background: #ffffff;
  color: #0a0a0a;
  height: 100%;
  overflow: auto;
`;

export const TreeNode = styled.div`
  display: flex;
  align-items: center;
  padding: 1px 0;
  margin-left: ${(props) => props.$depth * 16}px;
  cursor: pointer;

  &:hover {
    background: #c0c0c0;
  }

  ${(props) =>
    props.$selected &&
    `
    background: #000080;
    color: white;
  `}

  /* Force slightly larger icon size for folder icons */
  svg, img {
    width: 14px !important;
    height: 14px !important;
  }
`;

export const ExpandButton = styled.span`
  width: 12px;
  height: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: 4px;
  cursor: pointer;
  user-select: none;
  font-size: 10px;
  border: 1px solid #808080;
  background: #c0c0c0;

  &:hover {
    background: #ddd;
  }

  ${(props) =>
    !props.$hasChildren &&
    `
    visibility: hidden;
  `}
`;

// File List Styles (Details View)
export const FileListContainer = styled.div`
  flex: 1;
  overflow: visible;
  height: 100%;
  display: flex;
  flex-direction: column;
`;

export const FileListHeader = styled.div`
  background: #c0c0c0;
  border-bottom: 1px solid #808080;
  display: flex;
  font-weight: bold;
  font-size: 11px;
  padding: 2px 0;
  min-width: 100%;
  width: max-content;
`;

export const HeaderColumn = styled.div`
  padding: 2px 8px;
  border-right: 1px solid #808080;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  white-space: nowrap;

  &:hover {
    background: #ddd;
  }

  ${(props) =>
    props.width && `width: ${props.width}px; min-width: ${props.width}px;`}
  ${(props) => props.flex && `flex: ${props.flex}; min-width: 100px;`}
`;

export const ColumnResizer = styled.div`
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  cursor: col-resize;
  background: transparent;
  z-index: 10;

  &:hover {
    background: rgba(0, 0, 0, 0.1);
  }
`;

export const FileListBody = styled.div`
  background: white;
  width: max-content;
  min-width: fit-content;
`;

export const FileRow = styled.div`
  display: flex;
  font-size: 11px;
  cursor: pointer;

  &:hover {
    background: #c0c0c0;
  }

  ${(props) =>
    props.selected &&
    `
    background: #0000ff;
    color: white;
  `}
`;

export const FileCell = styled.div`
  padding: 2px 8px;
  border-right: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;

  ${(props) =>
    props.width && `width: ${props.width}px; min-width: ${props.width}px;`}
  ${(props) => props.flex && `flex: ${props.flex}; min-width: 100px;`}
  
  /* Force small icon size for file icons */
  svg, img {
    width: 12px !important;
    height: 12px !important;
  }
`;

// Icon View Styles
export const IconGridContainer = styled.div`
  flex: 1;
  overflow: auto;
  background: white;
  padding: 8px;
  display: grid;
  grid-template-columns: repeat(
    auto-fill,
    minmax(${(props) => props.iconSize}px, 1fr)
  );
  gap: 8px;
  align-content: start;
`;

export const IconGridItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px;
  cursor: pointer;
  border: 1px solid transparent;
  border-radius: 2px;
  text-align: center;

  ${(props) =>
    props.selected &&
    `
    background: #000080;
    color: white;
    border: 1px dotted #ffffff;
  `}

  &:hover {
    ${(props) =>
      !props.selected &&
      `
      background: #c0c0c0;
    `}
  }

  &:active {
    border: 1px dotted #000080;
  }
`;

export const IconGridIcon = styled.div`
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${(props) => props.iconSize}px;

  svg,
  img {
    width: ${(props) => props.iconSize}px !important;
    height: ${(props) => props.iconSize}px !important;
  }
`;

export const IconGridLabel = styled.div`
  font-size: 11px;
  word-break: break-word;
  max-width: 100%;
  line-height: 1.2;
  text-align: center;
`;

// List View Styles
export const ListContainer = styled.div`
  flex: 1;
  overflow: auto;
  background: white;
  padding: 4px;
`;

export const ListItem = styled.div`
  display: flex;
  align-items: center;
  padding: 2px 8px;
  cursor: pointer;
  font-size: 11px;
  border: 1px solid transparent;

  ${(props) =>
    props.selected &&
    `
    background: #000080;
    color: white;
    border: 1px dotted #ffffff;
  `}

  &:hover {
    ${(props) =>
      !props.selected &&
      `
      background: #c0c0c0;
    `}
  }

  svg,
  img {
    width: 16px !important;
    height: 16px !important;
  }
`;

export const ListItemIcon = styled.div`
  margin-right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

// Context Menu Styles
export const ContextMenu = styled.div`
  position: fixed;
  background: #c0c0c0;
  border: 2px outset #c0c0c0;
  min-width: 140px;
  z-index: 1000;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  font-size: 11px;
  padding: 2px;
  font-family: "MS Sans Serif", sans-serif;
`;

export const ContextMenuItem = styled.div`
  padding: 4px 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;

  &:hover {
    background: #0000ff;
    color: white;
  }

  &:disabled {
    color: #808080;
    cursor: default;

    &:hover {
      background: transparent;
      color: #808080;
    }
  }
`;

export const ContextMenuDivider = styled.div`
  margin: 2px 0;
  height: 1px;
  border-top: 1px solid #808080;
  border-bottom: 1px solid #ffffff;
`;

// Status Bar Styles
export const StatusBar = styled.div`
  background: #c0c0c0;
  border-top: 1px solid #808080;
  padding: 2px 8px;
  font-size: 11px;
  display: flex;
  align-items: center;
  height: 20px;
`;
