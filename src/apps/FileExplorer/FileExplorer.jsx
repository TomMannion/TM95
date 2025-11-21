import React, { useEffect, useRef } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  pointerWithin,
} from "@dnd-kit/core";
import { useApp, useFileSystem } from "../BaseApp";
import {
  useUserStore,
  useDesktopStore,
  useFileSystemStore,
  useWindowStore,
} from "@/stores";
import { toast } from "@/utils";
import { ACTION_ICONS } from "../../config/ui/iconRegistry";
import { useContextMenu } from "@/hooks";
import ContextMenu from "../../components/menus/ContextMenu/ContextMenu";
import {
  MenuBar,
  Toolbar,
  AddressBar,
  FolderTree,
  FileViews,
  ExplorerStatusBar,
} from "./components";
import {
  useColumnResize,
  useViewMode,
  useFileFormatting,
  useDirectoryOperations,
  useFileOperations,
  useClipboardOperations,
  useContextMenuHandlers,
  useDragOperations,
  useDropOperations,
  useMenuActions,
} from "./hooks";
import {
  FileExplorerContainer,
  ContentArea,
  LeftPane,
  RightPane,
} from "./styles/sharedStyles";

function FileExplorer({ instanceId, windowId }) {
  const { saveState, getState, setTitle } = useApp(instanceId, windowId);
  const fileSystemHooks = useFileSystem();
  const { listDirectory } = fileSystemHooks;
  const { currentUser, openFileWithApp } = useUserStore();
  const { copyFileToDesktop } = useDesktopStore();
  const { fileSystem } = useFileSystemStore();

  // Get window data to determine if this is "My Computer" (below C drive)
  const { windows } = useWindowStore.getState();
  const windowData = windows[windowId];
  const appId = windowData?.appId;

  // Context menu
  const { contextMenu, showContextMenu, closeContextMenu, contextMenuRef } =
    useContextMenu();

  const containerRef = useRef(null);

  // Custom hooks
  const { viewMode, handleViewModeChange } = useViewMode(currentUser);
  const { columnWidths, handleColumnResizeStart } = useColumnResize();
  const { formatFileSize, formatFileDate, getFileType } = useFileFormatting();

  const directoryOps = useDirectoryOperations(
    fileSystemHooks,
    { saveState, setTitle, getState },
    appId
  );

  const {
    currentDir,
    setCurrentDir,
    files,
    selectedFile,
    setSelectedFile,
    selectedFolder,
    loadDirectory,
    navigateUp,
    navigateToPath,
    handleFolderSelect,
    handleFileClick,
    isRenaming,
    newName,
    setNewName,
    handleRename,
    confirmRename,
    cancelRename,
    setPendingRename,
  } = directoryOps;

  const { handleCreateFolder, handleDelete, handleFileOpen, handleProperties } =
    useFileOperations(fileSystemHooks, currentDir, loadDirectory, files);

  // Clipboard operations
  const clipboardOps = useClipboardOperations(
    currentDir,
    files,
    loadDirectory,
    fileSystemHooks
  );

  // Context menu handlers
  const contextHandlers = useContextMenuHandlers(
    handleFileOpen,
    handleDelete,
    handleRename,
    handleProperties,
    closeContextMenu,
    setCurrentDir
  );

  // Drag operations (pass loadDirectory and currentDir for move-to-desktop)
  const dragOps = useDragOperations(copyFileToDesktop, loadDirectory, currentDir);

  // Drop operations (for moving files between folders)
  const dropOps = useDropOperations(
    currentDir,
    files,
    loadDirectory,
    fileSystemHooks
  );

  // DnD sensor configuration - require 5px movement to start drag
  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: { distance: 5 },
  });
  const sensors = useSensors(pointerSensor);

  // Combined drag end handler - checks for drops first, then clears drag state
  const handleCombinedDragEnd = async (event) => {
    await dropOps.handleDragEnd(event);
    dragOps.handleDragEnd();
  };

  // New folder handler with rename
  const handleCreateFolderWithRename = async () => {
    const folderName = await handleCreateFolder();
    if (folderName) {
      setPendingRename(folderName);
    }
  };

  // Menu actions
  const { handleMenuAction } = useMenuActions(
    handleCreateFolderWithRename,
    handleProperties,
    clipboardOps,
    handleViewModeChange,
    loadDirectory,
    currentDir
  );

  // Load state on mount
  useEffect(() => {
    const state = getState();
    if (state.currentDir) {
      setCurrentDir(state.currentDir);
    }
    if (state.selectedFile) {
      setTimeout(() => {
        const files = listDirectory(state.currentDir || "C:");
        const foundFile = files.find((f) => f.path === state.selectedFile);
        if (foundFile) {
          setSelectedFile(foundFile);
        }
      }, 100);
    }
  }, [getState, listDirectory, setCurrentDir, setSelectedFile]);

  // Load directory contents when path changes
  useEffect(() => {
    loadDirectory(currentDir);
    setTitle(`${currentDir} - Windows Explorer`);

    saveState({
      currentDir,
      selectedFile: selectedFile?.path || null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentDir]);

  // Event handlers
  const handleFileClickWrapper = (file) => {
    handleFileClick(file);
    closeContextMenu();
    contextHandlers.setContextFile(null);
  };

  const handleFileRightClick = (event, file) => {
    setSelectedFile(file);
    contextHandlers.setContextFile(file);
    showContextMenu(event, file);
  };

  const handleFileDoubleClick = async (file) => {
    if (file.type === "folder" || file.type === "drive") {
      handleFolderSelect(file.path);
    } else {
      try {
        await openFileWithApp(file.path);
      } catch (error) {
        toast.error("Could not open file: " + error.message);
      }
    }
  };

  const confirmRenameWrapper = async () => {
    const success = await confirmRename(selectedFile);
    if (success) {
      setSelectedFile(null);
      contextHandlers.setContextFile(null);
    }
  };

  const cancelRenameWrapper = () => {
    cancelRename();
    contextHandlers.setContextFile(null);
  };

  const handleViewClick = () => {
    closeContextMenu();
    contextHandlers.setContextFile(null);
    setSelectedFile(null);
  };

  return (
    <FileExplorerContainer
      ref={containerRef}
      onMouseLeave={dragOps.handleMouseLeave}
      data-app="file-explorer"
      tabIndex={0}
      onFocus={() => {}}
      onMouseDown={() => {}}
    >
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={dragOps.handleDragStart}
        onDragOver={dropOps.handleDragOver}
        onDragEnd={handleCombinedDragEnd}
      >
        <MenuBar
          selectedFile={selectedFile}
          clipboard={clipboardOps.clipboard}
          onMenuAction={(action) => handleMenuAction(action, selectedFile)}
        />

        <Toolbar
          currentDir={currentDir}
          viewMode={viewMode}
          onNavigateUp={navigateUp}
          onCreateFolder={handleCreateFolderWithRename}
          onViewModeChange={handleViewModeChange}
        />

        <AddressBar
          currentDir={currentDir}
          setCurrentDir={setCurrentDir}
          navigateToPath={navigateToPath}
        />

        <ContentArea>
          <LeftPane>
            <FolderTree
              listDirectory={listDirectory}
              fileSystem={fileSystem}
              selectedFolder={selectedFolder}
              onFolderSelect={handleFolderSelect}
              rootPath={appId === "my-computer" ? "" : "C:"}
              draggedFile={dragOps.draggedFile}
              isValidDrop={dropOps.isValidDrop}
            />
          </LeftPane>

          <RightPane>
            <FileViews
              viewMode={viewMode}
              files={files}
              selectedFile={selectedFile}
              isRenaming={isRenaming}
              newName={newName}
              columnWidths={columnWidths}
              onFileClick={handleFileClickWrapper}
              onFileDoubleClick={handleFileDoubleClick}
              onFileRightClick={handleFileRightClick}
              onColumnResizeStart={handleColumnResizeStart}
              onRenameChange={setNewName}
              onRenameConfirm={confirmRenameWrapper}
              onRenameCancel={cancelRenameWrapper}
              onViewClick={handleViewClick}
              formatFileSize={formatFileSize}
              formatFileDate={formatFileDate}
              getFileType={getFileType}
              draggedFile={dragOps.draggedFile}
              isValidDrop={dropOps.isValidDrop}
            />
          </RightPane>
        </ContentArea>

        <ExplorerStatusBar
          files={files}
          selectedFile={selectedFile}
          formatFileSize={formatFileSize}
        />

        {contextMenu && contextHandlers.contextFile && (
          <ContextMenu
            ref={contextMenuRef}
            position={contextMenu.position}
            onClose={() => {
              closeContextMenu();
              contextHandlers.setContextFile(null);
            }}
            items={[
              {
                label: "Open",
                icon: ACTION_ICONS.open,
                onClick: contextHandlers.handleContextOpen,
              },
              { divider: true },
              {
                label: "Rename",
                onClick: () =>
                  contextHandlers.handleContextRename(setSelectedFile),
                closeOnClick: false,
              },
              {
                label: "Delete",
                onClick: () =>
                  contextHandlers.handleContextDelete(setSelectedFile),
              },
              { divider: true },
              {
                label: "Properties",
                icon: ACTION_ICONS.properties,
                onClick: contextHandlers.handleContextProperties,
              },
            ]}
          />
        )}
      </DndContext>
    </FileExplorerContainer>
  );
}

export default FileExplorer;
