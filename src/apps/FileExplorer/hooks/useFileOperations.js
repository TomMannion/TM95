import { dialogManager } from "../../../services/ui/dialogManager";
import { useAppLauncher } from "../../BaseApp";

export const useFileOperations = (
  fileSystemHooks,
  currentDir,
  loadDirectory,
  files
) => {
  const { createFolder, deleteItem } = fileSystemHooks;
  const { openFileWithApp } = useAppLauncher();

  const handleCreateFolder = async () => {
    // Find a unique folder name
    let folderNum = 1;
    let folderName = "New Folder";
    const existingNames = (files || []).map((f) => f.name);

    while (existingNames.includes(folderName)) {
      folderName = `New Folder (${folderNum})`;
      folderNum++;
    }

    try {
      await createFolder(currentDir, folderName);
      loadDirectory(currentDir);
      // Return the folder name so caller can trigger rename
      return folderName;
    } catch (error) {
      dialogManager.error(
        "Create Folder Error",
        `Failed to create folder: ${error.message}`
      );
      return null;
    }
  };

  const handleDelete = async (file) => {
    if (!file) return;

    const confirmed = await new Promise((resolve) => {
      dialogManager.confirm(
        "Confirm File Deletion",
        `Are you sure you want to move "${file.name}" to the Recycle Bin?`,
        () => resolve(true),
        () => resolve(false)
      );
    });

    if (confirmed) {
      try {
        await deleteItem(file.path);
        loadDirectory(currentDir);
        return true; // Indicate successful deletion
      } catch (error) {
        dialogManager.error(
          "Delete Error",
          `Failed to delete "${file.name}": ${error.message}`
        );
        return false;
      }
    }
    return false;
  };

  const handleFileOpen = async (file) => {
    if (file.type === "folder" || file.type === "drive") {
      return file.path; // Return path for navigation
    } else {
      try {
        await openFileWithApp(file.path);
        return null;
      } catch (error) {
        dialogManager.error(
          "Open File Error",
          `Could not open "${file.name}": ${error.message}`
        );
        return null;
      }
    }
  };

  const handleProperties = (file) => {
    if (file) {
      dialogManager.properties(`${file.name} Properties`, file);
    }
  };

  return {
    handleCreateFolder,
    handleDelete,
    handleFileOpen,
    handleProperties,
  };
};
