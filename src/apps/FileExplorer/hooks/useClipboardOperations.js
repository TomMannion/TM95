import { useState } from "react";
import { useFileSystemStore } from "@/stores";
import { dialogManager } from "../../../services/ui/dialogManager";
import { getItemAtPath, setItemAtPath, joinPath } from "@/utils";

export function useClipboardOperations(
  currentDir,
  files,
  loadDirectory,
  fileSystemHooks
) {
  const [clipboard, setClipboard] = useState(null); // { file, operation: 'copy' | 'cut' }

  const handleCopy = (selectedFile) => {
    if (selectedFile) {
      setClipboard({ file: selectedFile, operation: "copy" });
    }
  };

  const handleCut = (selectedFile) => {
    if (selectedFile) {
      setClipboard({ file: selectedFile, operation: "cut" });
    }
  };

  const handlePaste = async () => {
    if (!clipboard) return;

    const { createFolder, createFile } = fileSystemHooks;
    const { file, operation } = clipboard;

    try {
      // Check if file already exists at target
      const existingFiles = files.map((f) => f.name);
      let finalName = file.name;
      let counter = 1;

      // If copying to same directory, add (Copy) suffix
      if (file.path.startsWith(currentDir) && operation === "copy") {
        const baseName = file.name.replace(/\.[^.]+$/, ""); // Remove extension
        const extension = file.name.includes(".")
          ? file.name.match(/\.[^.]+$/)[0]
          : "";

        finalName = `${baseName} (Copy)${extension}`;
        while (existingFiles.includes(finalName)) {
          counter++;
          finalName = `${baseName} (Copy ${counter})${extension}`;
        }
      } else {
        // If moving or copying to different directory, handle name conflicts
        while (existingFiles.includes(finalName)) {
          const baseName = file.name.replace(/\.[^.]+$/, "");
          const extension = file.name.includes(".")
            ? file.name.match(/\.[^.]+$/)[0]
            : "";
          finalName = `${baseName} (${counter})${extension}`;
          counter++;
        }
      }

      // Perform the operation
      if (file.type === "folder") {
        // Recursively copy the folder with all contents
        const { fileSystem } = useFileSystemStore.getState();
        const sourceFolder = getItemAtPath(fileSystem, file.path);

        if (sourceFolder) {
          // Helper to recursively copy children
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

          // Create the folder structure at target
          const now = new Date().toISOString();
          const targetPath = joinPath(currentDir, finalName);
          const newFolder = {
            type: "folder",
            children: copyChildrenRecursive(sourceFolder.children),
            created: now,
            modified: now,
          };

          // Update file system directly
          const updatedFileSystem = { ...fileSystem };
          setItemAtPath(updatedFileSystem, targetPath, newFolder);

          // Save to user data
          const { useUserStore } = await import("@/stores");
          const currentUser = useUserStore.getState().currentUser;
          if (currentUser) {
            const userDataManager = (
              await import("../../../services/persistence/UserDataManager")
            ).default;
            const userData = await userDataManager.loadUser(currentUser.id);
            userData.fileSystem = updatedFileSystem;
            await userDataManager.saveUser(currentUser.id, userData);
            useFileSystemStore.setState({ fileSystem: updatedFileSystem });
          }
        } else {
          // Fallback: create empty folder if source not found
          await createFolder(currentDir, finalName);
        }
      } else {
        // Load the file content from the source
        const { loadFile } = useFileSystemStore.getState();
        const content = loadFile(file.path) || "";
        await createFile(currentDir, finalName, content);
      }

      // If it was a cut operation, remove the original (permanently, not to recycle bin)
      if (operation === "cut") {
        const { removeItemPermanently } = useFileSystemStore.getState();
        await removeItemPermanently(file.path);
        setClipboard(null); // Clear clipboard after cut
      }

      // Refresh directory
      loadDirectory(currentDir);
    } catch (error) {
      dialogManager.error(
        `${operation === "cut" ? "Move" : "Copy"} Error`,
        `Failed to ${operation === "cut" ? "move" : "copy"} "${file.name}": ${
          error.message
        }`
      );
    }
  };

  return {
    clipboard,
    handleCopy,
    handleCut,
    handlePaste,
  };
}
