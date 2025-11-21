/**
 * Desktop Store
 * Manages desktop configuration (background, icon positions)
 */

import { create } from "zustand";
import userDataManager from "../../services/persistence/UserDataManager";
import { useFileSystemStore } from "./useFileSystemStore";
import { useUserStore } from "../core/useUserStore";
import { emit, STORE_EVENTS } from "../storeEventBus";

export const useDesktopStore = create((set, get) => ({
  // State
  background: {
    type: "color", // 'color' or 'image'
    value: "#008080", // color hex or image data URL
    repeatMode: "cover", // 'cover', 'center', 'tile-small', 'tile-medium', 'tile-large'
  },
  iconPositions: {}, // iconId → { x, y }
  screensaverTimeout: 120000, // Default 2 minutes in milliseconds

  /**
   * Get desktop files
   * @returns {Array} Files in desktop folder
   */
  getDesktopFiles: () => {
    const currentUser = useUserStore.getState().currentUser;
    if (!currentUser) return [];

    try {
      const desktopPath = "C:/Desktop";
      const desktopContents = useFileSystemStore
        .getState()
        .listDirectory(desktopPath);

      return desktopContents.map((item) => ({
        id: `file-${item.name}`,
        name: item.name,
        path: `${desktopPath}/${item.name}`,
        type: item.type,
        size: item.size,
        extension: item.extension,
        modified: item.modified,
      }));
    } catch (_error) {
      return [];
    }
  },

  /**
   * Copy a file to the desktop
   * @param {string} sourcePath - Source file path
   * @returns {Promise<boolean>} Success status
   */
  copyFileToDesktop: async (sourcePath) => {
    const currentUser = useUserStore.getState().currentUser;
    if (!currentUser) throw new Error("No active user");

    // Load source file
    const fileSystemStore = useFileSystemStore.getState();
    const sourceFile = fileSystemStore.loadFile(sourcePath);
    if (!sourceFile) throw new Error("Source file not found");

    // Get file name from path
    const fileName = sourcePath.split("/").pop();

    // Check for existing files on desktop and resolve name conflicts
    const desktopFiles = get().getDesktopFiles();
    const existingNames = desktopFiles.map((f) => f.name);

    let finalName = fileName;
    if (existingNames.includes(fileName)) {
      // Split name and extension
      const lastDotIndex = fileName.lastIndexOf(".");
      const hasExtension = lastDotIndex > 0;
      const baseName = hasExtension
        ? fileName.substring(0, lastDotIndex)
        : fileName;
      const extension = hasExtension ? fileName.substring(lastDotIndex) : "";

      // Find unique name with counter
      let counter = 1;
      finalName = `${baseName} (${counter})${extension}`;
      while (existingNames.includes(finalName)) {
        counter++;
        finalName = `${baseName} (${counter})${extension}`;
      }
    }

    const desktopPath = `C:/Desktop/${finalName}`;

    // Save to desktop
    await fileSystemStore.saveFile(desktopPath, sourceFile);

    return true;
  },

  /**
   * Create a folder on the desktop
   * @param {string} folderName - Folder name
   * @returns {Promise<boolean>} Success status
   */
  createFolderOnDesktop: async (folderName) => {
    const currentUser = useUserStore.getState().currentUser;
    if (!currentUser) throw new Error("No active user");

    const fileSystemStore = useFileSystemStore.getState();

    // Check for existing files/folders on desktop and resolve name conflicts
    const desktopFiles = get().getDesktopFiles();
    const existingNames = desktopFiles.map((f) => f.name);

    let finalName = folderName;
    if (existingNames.includes(folderName)) {
      // Find unique name with counter
      let counter = 1;
      finalName = `${folderName} (${counter})`;
      while (existingNames.includes(finalName)) {
        counter++;
        finalName = `${folderName} (${counter})`;
      }
    }

    // Create folder on desktop
    await fileSystemStore.createFolder("C:/Desktop", finalName);

    return true;
  },

  /**
   * Copy a folder (with all contents) to the desktop
   * @param {string} sourcePath - Source folder path
   * @returns {Promise<boolean>} Success status
   */
  copyFolderToDesktop: async (sourcePath) => {
    const currentUser = useUserStore.getState().currentUser;
    if (!currentUser) throw new Error("No active user");

    const { getItemAtPath, setItemAtPath, joinPath } = await import("@/utils");

    const fileSystemStore = useFileSystemStore.getState();
    const { fileSystem } = fileSystemStore;

    // Get source folder
    const sourceFolder = getItemAtPath(fileSystem, sourcePath);
    if (!sourceFolder || sourceFolder.type !== "folder") {
      throw new Error("Source folder not found");
    }

    // Get folder name from path
    const folderName = sourcePath.split("/").pop();

    // Check for existing items on desktop and resolve name conflicts
    const desktopFiles = get().getDesktopFiles();
    const existingNames = desktopFiles.map((f) => f.name);

    let finalName = folderName;
    if (existingNames.includes(folderName)) {
      // Find unique name with counter
      let counter = 1;
      finalName = `${folderName} (${counter})`;
      while (existingNames.includes(finalName)) {
        counter++;
        finalName = `${folderName} (${counter})`;
      }
    }

    const targetPath = joinPath("C:/Desktop", finalName);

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

    // Create new folder structure with all contents
    const now = new Date().toISOString();
    const newFolder = {
      type: "folder",
      children: copyChildrenRecursive(sourceFolder.children),
      created: now,
      modified: now,
    };

    // Update file system
    const updatedFileSystem = { ...fileSystem };
    setItemAtPath(updatedFileSystem, targetPath, newFolder);

    // Save to user data
    const userData = await userDataManager.loadUser(currentUser.id);
    userData.fileSystem = updatedFileSystem;
    await userDataManager.saveUser(currentUser.id, userData);

    // Update store state
    useFileSystemStore.setState({ fileSystem: updatedFileSystem });

    // Emit state change event
    emit(STORE_EVENTS.STATE_CHANGED, { store: "desktop", action: "update" });

    return true;
  },

  /**
   * Save desktop icon positions
   * @param {Object} positions - Icon positions map
   * @returns {Promise<boolean>} Success status
   */
  saveDesktopIconPositions: async (positions) => {
    const currentUser = useUserStore.getState().currentUser;

    if (!currentUser) throw new Error("No active user");

    const userData = await userDataManager.loadUser(currentUser.id);

    userData.desktop = userData.desktop || {};
    userData.desktop.iconPositions = positions;

    await userDataManager.saveUser(currentUser.id, userData);

    set({ iconPositions: positions });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'desktop', action: 'update' });

    return true;
  },

  /**
   * Get desktop icon positions
   * @returns {Object} Icon positions
   */
  getDesktopIconPositions: () => {
    return get().iconPositions;
  },

  /**
   * Set desktop background
   * @param {string} value - Background value (color hex or image data URL)
   * @param {string} type - Background type ('color' or 'image')
   * @param {string} repeatMode - Repeat mode for images
   * @returns {Promise<boolean>} Success status
   */
  setDesktopBackground: async (value, type = "color", repeatMode = "cover") => {
    const currentUser = useUserStore.getState().currentUser;

    if (!currentUser) throw new Error("No active user");

    const userData = await userDataManager.loadUser(currentUser.id);

    const newBackground = {
      type,
      value,
      repeatMode,
    };

    userData.desktop = userData.desktop || {};
    userData.desktop.background = newBackground;

    await userDataManager.saveUser(currentUser.id, userData);

    set({ background: newBackground });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'desktop', action: 'update' });

    return true;
  },

  /**
   * Get desktop background
   * @returns {Object} Background configuration
   */
  getDesktopBackground: () => {
    return get().background;
  },

  /**
   * Reset desktop background to default
   * @returns {Promise<boolean>} Success status
   */
  resetDesktopBackground: async () => {
    return await get().setDesktopBackground("#008080", "color", "cover");
  },

  /**
   * Set screensaver timeout
   * @param {number} timeout - Timeout in milliseconds (minimum 15000)
   */
  setScreensaverTimeout: async (timeout) => {
    const currentUser = useUserStore.getState().currentUser;
    if (!currentUser) return false;

    // Enforce minimum of 15 seconds
    const validTimeout = Math.max(15000, timeout);

    set({ screensaverTimeout: validTimeout });

    // Save to user data
    const userData = await userDataManager.loadUser(currentUser.id);
    userData.desktop = userData.desktop || {};
    userData.desktop.screensaverTimeout = validTimeout;
    await userDataManager.saveUser(currentUser.id, userData);

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'desktop', action: 'update' });

    return true;
  },

  /**
   * Load desktop configuration from session data
   * Called during login
   * @param {Object} desktopData - Desktop configuration data
   */
  loadDesktop: (desktopData = {}) => {
    const background = desktopData.background || {
      type: "color",
      value: "#008080",
      repeatMode: "cover",
    };

    const iconPositions = desktopData.iconPositions || {};
    const screensaverTimeout = desktopData.screensaverTimeout || 120000; // Default 2 minutes

    set({
      background,
      iconPositions,
      screensaverTimeout,
    });
  },

  /**
   * Clear desktop configuration
   * Called during logout
   */
  clearDesktop: () => {
    set({
      background: {
        type: "color",
        value: "#008080",
        repeatMode: "cover",
      },
      iconPositions: {},
    });
  },
}));

export default useDesktopStore;
