import React from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { Input } from "@react95/core";
import { getFileIcon, getFolderIcon } from "../../../config/ui/iconRegistry";
import { renderIcon } from "@/utils";
import {
  FileListContainer,
  FileListHeader,
  HeaderColumn,
  ColumnResizer,
  FileListBody,
  FileRow,
  FileCell,
  IconGridContainer,
  IconGridItem,
  IconGridIcon,
  IconGridLabel,
  ListContainer,
  ListItem,
  ListItemIcon,
} from "../styles/sharedStyles";

/**
 * Wrapper component that makes an item draggable
 */
const DraggableItem = ({ file, children, style, ...props }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `drag-file-${file.path}`,
    data: { file },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        opacity: isDragging ? 0.5 : 1,
        cursor: isDragging ? "grabbing" : "pointer",
      }}
      {...listeners}
      {...attributes}
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * Wrapper component that makes a folder droppable
 */
const DroppableFolderItem = ({
  folder,
  draggedFile,
  isValidDrop,
  children,
  style,
  ...props
}) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `drop-folder-${folder.path}`,
    data: {
      type: "folder",
      path: folder.path,
      isDroppable: true,
    },
  });

  // Check if this is a valid drop target
  const isValidTarget = draggedFile
    ? isValidDrop?.(draggedFile, folder.path)?.valid !== false
    : true;

  // Determine highlight style
  const highlightStyle =
    isOver && isValidTarget
      ? { backgroundColor: "#000080", color: "white" }
      : isOver && !isValidTarget
        ? { backgroundColor: "#808080", opacity: 0.5 }
        : {};

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        ...highlightStyle,
        transition: "background-color 0.15s ease",
      }}
      {...props}
    >
      {children}
    </div>
  );
};

const FileViews = ({
  viewMode,
  files,
  selectedFile,
  isRenaming,
  newName,
  columnWidths,
  onFileClick,
  onFileDoubleClick,
  onFileRightClick,
  onColumnResizeStart,
  onRenameChange,
  onRenameConfirm,
  onRenameCancel,
  onViewClick,
  formatFileSize,
  formatFileDate,
  getFileType,
  draggedFile,
  isValidDrop,
}) => {
  // Helper to get the correct icon for files and folders
  const getItemIcon = (item) => {
    if (item.type === "drive") {
      return getFolderIcon("drive");
    }
    if (item.type === "folder") {
      return getFolderIcon("closed");
    }
    return getFileIcon(item.name);
  };

  // Show both folders and files in the right pane
  // Sort drives first, then folders, then files
  const filesList = files.sort((a, b) => {
    if (a.type === "drive" && b.type !== "drive") return -1;
    if (a.type !== "drive" && b.type === "drive") return 1;
    if (a.type === "folder" && b.type !== "folder" && b.type !== "drive")
      return -1;
    if (a.type !== "folder" && a.type !== "drive" && b.type === "folder")
      return 1;
    return a.name.localeCompare(b.name);
  });

  // Helper to check if item is a drop target (folder or drive)
  const isDropTarget = (item) => item.type === "folder" || item.type === "drive";

  const renderDetailsView = () => (
    <FileListContainer>
      <FileListHeader>
        <HeaderColumn width={columnWidths.name}>
          Name
          <ColumnResizer onMouseDown={(e) => onColumnResizeStart("name", e)} />
        </HeaderColumn>
        <HeaderColumn width={columnWidths.size}>
          Size
          <ColumnResizer onMouseDown={(e) => onColumnResizeStart("size", e)} />
        </HeaderColumn>
        <HeaderColumn width={columnWidths.type}>
          Type
          <ColumnResizer onMouseDown={(e) => onColumnResizeStart("type", e)} />
        </HeaderColumn>
        <HeaderColumn
          width={columnWidths.modified}
          style={{ borderRight: "none" }}
        >
          Modified
          <ColumnResizer
            onMouseDown={(e) => onColumnResizeStart("modified", e)}
          />
        </HeaderColumn>
      </FileListHeader>

      <FileListBody onClick={onViewClick}>
        {filesList.map((file) => {
          const rowContent = isRenaming && selectedFile?.path === file.path ? (
            <FileRow
              selected={true}
              onClick={(e) => {
                e.stopPropagation();
                onFileClick(file);
              }}
            >
              <FileCell width={columnWidths.name}>
                {renderIcon(getItemIcon(file), 12)}
                <Input
                  value={newName}
                  onChange={(e) => onRenameChange(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") onRenameConfirm();
                    if (e.key === "Escape") onRenameCancel();
                  }}
                  onBlur={onRenameConfirm}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                  style={{
                    width: "120px",
                    fontSize: "11px",
                    marginLeft: "0px",
                  }}
                />
              </FileCell>
              <FileCell width={columnWidths.size}>
                {file.type === "file" && file.size !== undefined
                  ? formatFileSize(file.size)
                  : ""}
              </FileCell>
              <FileCell width={columnWidths.type}>
                {getFileType(file)}
              </FileCell>
              <FileCell
                width={columnWidths.modified}
                style={{ borderRight: "none" }}
              >
                {formatFileDate(file.modified)}
              </FileCell>
            </FileRow>
          ) : (
            <FileRow
              selected={selectedFile?.path === file.path}
              onClick={(e) => {
                e.stopPropagation();
                onFileClick(file);
              }}
              onDoubleClick={() => onFileDoubleClick(file)}
              onContextMenu={(e) => onFileRightClick(e, file)}
            >
              <FileCell width={columnWidths.name}>
                {renderIcon(getItemIcon(file), 12)}
                <span style={{ marginLeft: "4px" }}>{file.name}</span>
              </FileCell>
              <FileCell width={columnWidths.size}>
                {file.type === "file" && file.size !== undefined
                  ? formatFileSize(file.size)
                  : ""}
              </FileCell>
              <FileCell width={columnWidths.type}>
                {getFileType(file)}
              </FileCell>
              <FileCell
                width={columnWidths.modified}
                style={{ borderRight: "none" }}
              >
                {formatFileDate(file.modified)}
              </FileCell>
            </FileRow>
          );

          // Wrap with draggable, and additionally with droppable if it's a folder/drive
          if (isDropTarget(file)) {
            return (
              <DraggableItem key={file.path} file={file}>
                <DroppableFolderItem
                  folder={file}
                  draggedFile={draggedFile}
                  isValidDrop={isValidDrop}
                >
                  {rowContent}
                </DroppableFolderItem>
              </DraggableItem>
            );
          }

          return (
            <DraggableItem key={file.path} file={file}>
              {rowContent}
            </DraggableItem>
          );
        })}
      </FileListBody>
    </FileListContainer>
  );

  const renderLargeIconsView = () => (
    <IconGridContainer iconSize={80}>
      {filesList.map((file) => {
        const itemContent = (
          <IconGridItem
            selected={selectedFile?.path === file.path}
            onClick={() => onFileClick(file)}
            onDoubleClick={() => onFileDoubleClick(file)}
            onContextMenu={(e) => onFileRightClick(e, file)}
          >
            {isRenaming && selectedFile?.path === file.path ? (
              <>
                <IconGridIcon iconSize={48}>
                  {renderIcon(getItemIcon(file), 48)}
                </IconGridIcon>
                <Input
                  value={newName}
                  onChange={(e) => onRenameChange(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") onRenameConfirm();
                    if (e.key === "Escape") onRenameCancel();
                  }}
                  onBlur={onRenameConfirm}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                  style={{ width: "70px", fontSize: "11px", textAlign: "center" }}
                />
              </>
            ) : (
              <>
                <IconGridIcon iconSize={48}>
                  {renderIcon(getItemIcon(file), 48)}
                </IconGridIcon>
                <IconGridLabel>{file.name}</IconGridLabel>
              </>
            )}
          </IconGridItem>
        );

        if (isDropTarget(file)) {
          return (
            <DraggableItem key={file.path} file={file}>
              <DroppableFolderItem
                folder={file}
                draggedFile={draggedFile}
                isValidDrop={isValidDrop}
              >
                {itemContent}
              </DroppableFolderItem>
            </DraggableItem>
          );
        }

        return (
          <DraggableItem key={file.path} file={file}>
            {itemContent}
          </DraggableItem>
        );
      })}
    </IconGridContainer>
  );

  const renderSmallIconsView = () => (
    <IconGridContainer iconSize={50}>
      {filesList.map((file) => {
        const itemContent = (
          <IconGridItem
            selected={selectedFile?.path === file.path}
            onClick={() => onFileClick(file)}
            onDoubleClick={() => onFileDoubleClick(file)}
            onContextMenu={(e) => onFileRightClick(e, file)}
          >
            {isRenaming && selectedFile?.path === file.path ? (
              <>
                <IconGridIcon iconSize={24}>
                  {renderIcon(getItemIcon(file), 24)}
                </IconGridIcon>
                <Input
                  value={newName}
                  onChange={(e) => onRenameChange(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") onRenameConfirm();
                    if (e.key === "Escape") onRenameCancel();
                  }}
                  onBlur={onRenameConfirm}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                  style={{ width: "60px", fontSize: "11px", textAlign: "center" }}
                />
              </>
            ) : (
              <>
                <IconGridIcon iconSize={24}>
                  {renderIcon(getItemIcon(file), 24)}
                </IconGridIcon>
                <IconGridLabel>{file.name}</IconGridLabel>
              </>
            )}
          </IconGridItem>
        );

        if (isDropTarget(file)) {
          return (
            <DraggableItem key={file.path} file={file}>
              <DroppableFolderItem
                folder={file}
                draggedFile={draggedFile}
                isValidDrop={isValidDrop}
              >
                {itemContent}
              </DroppableFolderItem>
            </DraggableItem>
          );
        }

        return (
          <DraggableItem key={file.path} file={file}>
            {itemContent}
          </DraggableItem>
        );
      })}
    </IconGridContainer>
  );

  const renderListView = () => (
    <ListContainer>
      {filesList.map((file) => {
        const itemContent = (
          <ListItem
            selected={selectedFile?.path === file.path}
            onClick={() => onFileClick(file)}
            onDoubleClick={() => onFileDoubleClick(file)}
            onContextMenu={(e) => onFileRightClick(e, file)}
          >
            {isRenaming && selectedFile?.path === file.path ? (
              <>
                <ListItemIcon>{renderIcon(getItemIcon(file), 16)}</ListItemIcon>
                <Input
                  value={newName}
                  onChange={(e) => onRenameChange(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") onRenameConfirm();
                    if (e.key === "Escape") onRenameCancel();
                  }}
                  onBlur={onRenameConfirm}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                  style={{ fontSize: "11px" }}
                />
              </>
            ) : (
              <>
                <ListItemIcon>{renderIcon(getItemIcon(file), 16)}</ListItemIcon>
                <span>{file.name}</span>
              </>
            )}
          </ListItem>
        );

        if (isDropTarget(file)) {
          return (
            <DraggableItem key={file.path} file={file}>
              <DroppableFolderItem
                folder={file}
                draggedFile={draggedFile}
                isValidDrop={isValidDrop}
              >
                {itemContent}
              </DroppableFolderItem>
            </DraggableItem>
          );
        }

        return (
          <DraggableItem key={file.path} file={file}>
            {itemContent}
          </DraggableItem>
        );
      })}
    </ListContainer>
  );

  switch (viewMode) {
    case "details":
      return renderDetailsView();
    case "large-icons":
      return renderLargeIconsView();
    case "small-icons":
      return renderSmallIconsView();
    case "list":
      return renderListView();
    default:
      return <div>Unknown view mode</div>;
  }
};

export default FileViews;
