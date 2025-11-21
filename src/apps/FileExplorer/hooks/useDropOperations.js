import { useState, useCallback } from "react";
import { useFileSystemStore } from "@/stores";
import { getItemAtPath, setItemAtPath, joinPath } from "@/utils";

// System folders that cannot be moved
const PROTECTED_PATHS = ["C:/Desktop", "C:"];

/**
 * Helper to recursively copy children objects (pure utility function)
 */
const copyChildrenRecursive = (children) => {
  if (!children) return {};

  const now = new Date().toISOString();
  const copiedChildren = {};

  Object.entries(children).forEach(([name, item]) => {
    if (item.type === "folder") {
      copiedChildren[name] = {
        type: "folder",
        children: copyChildrenRecursive(item.children),
        created: now,
        modified: now,
      };
    } else {
      copiedChildren[name] = {
        ...item,
        modified: now,
      };
    }
  });

  return copiedChildren;
};

/**
 * Hook to handle drag-and-drop file move operations within FileExplorer
 * @param {string} currentDir - Current directory path
 * @param {Array} files - Files in current directory (for name conflict detection)
 * @param {Function} loadDirectory - Function to refresh directory contents
 * @param {Object} fileSystemHooks - Object containing createFolder, createFile, deleteItem
 */
export function useDropOperations(
  currentDir,
  files,
  loadDirectory,
  fileSystemHooks
) {
  const [dropTargetPath, setDropTargetPath] = useState(null);

  /**
   * Handle drag over event - track which folder is being hovered
   */
  const handleDragOver = useCallback((event) => {
    const { over } = event;

    if (over?.data?.current?.isDroppable) {
      setDropTargetPath(over.data.current.path);
    } else {
      setDropTargetPath(null);
    }
  }, []);

  /**
   * Check if a drop would be valid (prevent dropping folder into itself or descendants)
   */
  const isValidDrop = useCallback((sourceFile, targetPath) => {
    // Can't move system folders
    if (PROTECTED_PATHS.includes(sourceFile.path)) {
      return { valid: false, reason: "Cannot move system folders" };
    }

    // Can't drop onto itself
    if (sourceFile.path === targetPath) {
      return { valid: false, reason: "Cannot drop item onto itself" };
    }

    // Can't drop into current parent (no-op)
    const sourceParent = sourceFile.path.substring(
      0,
      sourceFile.path.lastIndexOf("/")
    );
    if (sourceParent === targetPath) {
      return { valid: false, reason: "Item is already in this folder" };
    }

    // Can't drop a folder into its own descendants
    if (
      sourceFile.type === "folder" &&
      targetPath.startsWith(sourceFile.path + "/")
    ) {
      return {
        valid: false,
        reason: "Cannot move a folder into its own subfolder",
      };
    }

    return { valid: true };
  }, []);

  /**
   * Get files in a target directory for name conflict detection
   */
  const getTargetFiles = useCallback((targetPath) => {
    const { getDirectoryContents } = useFileSystemStore.getState();
    try {
      return getDirectoryContents(targetPath) || [];
    } catch {
      return [];
    }
  }, []);

  /**
   * Generate a unique filename if there's a conflict
   */
  const resolveNameConflict = useCallback((fileName, existingFiles) => {
    const existingNames = existingFiles.map((f) => f.name);

    if (!existingNames.includes(fileName)) {
      return fileName;
    }

    // Split name and extension
    const lastDotIndex = fileName.lastIndexOf(".");
    const hasExtension = lastDotIndex > 0;
    const baseName = hasExtension
      ? fileName.substring(0, lastDotIndex)
      : fileName;
    const extension = hasExtension ? fileName.substring(lastDotIndex) : "";

    // Find unique name with counter
    let counter = 1;
    let newName = `${baseName} (${counter})${extension}`;
    while (existingNames.includes(newName)) {
      counter++;
      newName = `${baseName} (${counter})${extension}`;
    }

    return newName;
  }, []);

  /**
   * Recursively copy a folder and all its contents to a target location
   * @param {string} sourcePath - Full path to source folder
   * @param {string} targetPath - Full path to target folder (including new folder name)
   * @param {Object} fileSystem - Current file system state
   * @returns {Object} Updated file system with copied folder
   */
  const copyFolderRecursive = useCallback((sourcePath, targetPath, fileSystem) => {
    const sourceItem = getItemAtPath(fileSystem, sourcePath);
    if (!sourceItem || sourceItem.type !== "folder") {
      return fileSystem;
    }

    const now = new Date().toISOString();

    // Create the folder structure with recursively copied children
    const newFolder = {
      type: "folder",
      children: copyChildrenRecursive(sourceItem.children),
      created: now,
      modified: now,
    };

    // Set the folder at target path
    setItemAtPath(fileSystem, targetPath, newFolder);
    return fileSystem;
  }, []);

  /**
   * Move a file or folder to a target directory
   */
  const moveItemToFolder = useCallback(
    async (sourceFile, targetPath) => {
      const { createFile } = fileSystemHooks;
      const { loadFile, removeItemPermanently, fileSystem } = useFileSystemStore.getState();

      // Validate the drop
      const validation = isValidDrop(sourceFile, targetPath);
      if (!validation.valid) {
        return false;
      }

      try {
        // Get files in target directory for conflict detection
        const targetFiles = getTargetFiles(targetPath);
        const finalName = resolveNameConflict(sourceFile.name, targetFiles);

        // Perform the move
        if (sourceFile.type === "folder") {
          // For folders, recursively copy entire contents
          const newFolderPath = joinPath(targetPath, finalName);
          const updatedFileSystem = { ...fileSystem };

          // Copy folder and all contents recursively
          copyFolderRecursive(sourceFile.path, newFolderPath, updatedFileSystem);

          // Save the updated file system
          const { useUserStore } = await import("@/stores");
          const currentUser = useUserStore.getState().currentUser;
          if (currentUser) {
            const userDataManager = (await import("../../../services/persistence/UserDataManager")).default;
            const userData = await userDataManager.loadUser(currentUser.id);
            userData.fileSystem = updatedFileSystem;
            await userDataManager.saveUser(currentUser.id, userData);
            useFileSystemStore.setState({ fileSystem: updatedFileSystem });
          }
        } else {
          // For files, copy content then delete original
          const content = loadFile(sourceFile.path) || "";
          await createFile(targetPath, finalName, content);
        }

        // Remove the original (permanently, without recycle bin)
        await removeItemPermanently(sourceFile.path);

        // Refresh current directory
        loadDirectory(currentDir);

        return true;
      } catch (_error) {
        return false;
      }
    },
    [
      currentDir,
      fileSystemHooks,
      loadDirectory,
      isValidDrop,
      getTargetFiles,
      resolveNameConflict,
      copyFolderRecursive,
    ]
  );

  /**
   * Handle drag end event - perform the move if dropped on valid target
   */
  const handleDragEnd = useCallback(
    async (event) => {
      const { active, over } = event;

      // Clear drop target state
      setDropTargetPath(null);

      // Check if we have a valid drop
      if (!over || !active) {
        return;
      }

      const sourceFile = active.data.current?.file;
      const targetData = over.data.current;

      // Ensure we're dropping on a valid folder target
      if (
        !sourceFile ||
        !targetData?.isDroppable ||
        targetData.type !== "folder"
      ) {
        return;
      }

      await moveItemToFolder(sourceFile, targetData.path);
    },
    [moveItemToFolder]
  );

  return {
    dropTargetPath,
    handleDragOver,
    handleDragEnd,
    isValidDrop,
  };
}
