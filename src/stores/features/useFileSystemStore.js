/**
 * File System Store
 * Manages virtual file system operations
 */

import { create } from "zustand";
import { emit, STORE_EVENTS } from "../storeEventBus";
import {
  getItemAtPath,
  setItemAtPath,
  deleteItemAtPath,
  listDirectory,
  parseFilePath,
  getParentPath,
  joinPath,
} from '@/utils';
import userDataManager from "../../services/persistence/UserDataManager";

export const useFileSystemStore = create((set, get) => ({
  // State
  fileSystem: {}, // Virtual file system tree
  openFiles: {}, // filePath → { windowId, appId, lastAccess }
  currentPath: "C:", // Working directory

  /**
   * List directory contents
   * @param {string} path - Directory path
   * @returns {Array} Array of items in directory
   */
  listDirectory: (path) => {
    const { fileSystem } = get();

    return listDirectory(fileSystem, path);
  },

  /**
   * Get directory contents (alias for listDirectory)
   * @param {string} path - Directory path
   * @returns {Array} Array of items in directory
   */
  getDirectoryContents: (path) => {
    return get().listDirectory(path);
  },

  /**
   * Save file to file system
   * @param {string} filePath - Full file path
   * @param {string} content - File content
   * @returns {Promise<boolean>} Success status
   */
  saveFile: async (filePath, content) => {
    // Get current user
    const { useUserStore } = await import("../core/useUserStore");
    const currentUser = useUserStore.getState().currentUser;

    if (!currentUser) throw new Error("No active user");

    const { openFiles } = get();
    const userData = await userDataManager.loadUser(currentUser.id);
    const now = new Date().toISOString();

    // Parse file path
    const { extension } = parseFilePath(filePath);

    // Create/update file
    const updatedFileSystem = { ...(userData.fileSystem || {}) };
    setItemAtPath(updatedFileSystem, filePath, {
      type: "file",
      content,
      size: content.length,
      extension: extension || "",
      created: getItemAtPath(updatedFileSystem, filePath)?.created || now,
      modified: now,
    });

    // Track as open file
    const updatedOpenFiles = {
      ...openFiles,
      [filePath]: {
        lastAccess: now,
      },
    };

    // Save to userData
    userData.fileSystem = updatedFileSystem;
    await userDataManager.saveUser(currentUser.id, userData);

    // Update local state
    set({
      fileSystem: updatedFileSystem,
      openFiles: updatedOpenFiles,
    });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'filesystem', action: 'update' });

    return true;
  },

  /**
   * Load file from file system
   * @param {string} filePath - Full file path
   * @returns {string|null} File content or null
   */
  loadFile: (filePath) => {
    const { fileSystem } = get();

    try {
      const file = getItemAtPath(fileSystem, filePath);
      return file?.content || null;
    } catch (_error) {
      return null;
    }
  },

  /**
   * Create a new file
   * @param {string} dirPath - Directory path
   * @param {string} fileName - File name
   * @param {string} content - File content (default: empty)
   * @returns {Promise<boolean>} Success status
   */
  createFile: async (dirPath, fileName, content = "") => {
    const filePath = joinPath(dirPath, fileName);
    return await get().saveFile(filePath, content);
  },

  /**
   * Create a new folder
   * @param {string} parentPath - Parent directory path
   * @param {string} folderName - Folder name
   * @returns {Promise<boolean>} Success status
   */
  createFolder: async (parentPath, folderName) => {
    // Get current user
    const { useUserStore } = await import("../core/useUserStore");
    const currentUser = useUserStore.getState().currentUser;

    if (!currentUser) throw new Error("No active user");

    const userData = await userDataManager.loadUser(currentUser.id);
    const now = new Date().toISOString();

    const folderPath = joinPath(parentPath, folderName);
    const updatedFileSystem = { ...(userData.fileSystem || {}) };

    setItemAtPath(updatedFileSystem, folderPath, {
      type: "folder",
      children: {},
      created: now,
      modified: now,
    });

    // Save to userData
    userData.fileSystem = updatedFileSystem;
    await userDataManager.saveUser(currentUser.id, userData);

    // Update local state
    set({ fileSystem: updatedFileSystem });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'filesystem', action: 'update' });

    return true;
  },

  /**
   * Delete an item (move to recycle bin)
   * @param {string} itemPath - Full item path
   * @returns {Promise<boolean>} Success status
   */
  deleteItem: async (itemPath) => {
    // Get current user
    const { useUserStore } = await import("../core/useUserStore");
    const currentUser = useUserStore.getState().currentUser;

    if (!currentUser) throw new Error("No active user");

    const userData = await userDataManager.loadUser(currentUser.id);
    const updatedFileSystem = { ...(userData.fileSystem || {}) };

    // Delete from file system and get deleted item
    const { deletedItem } = deleteItemAtPath(updatedFileSystem, itemPath);

    // Add to recycle bin
    const { useRecycleBinStore } = await import("./useRecycleBinStore");
    await useRecycleBinStore.getState().addItem({
      ...deletedItem,
      deletedAt: new Date().toISOString(),
      id: `deleted-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    });

    // Save updated file system
    userData.fileSystem = updatedFileSystem;
    await userDataManager.saveUser(currentUser.id, userData);

    // Update local state
    set({ fileSystem: updatedFileSystem });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'filesystem', action: 'update' });

    return true;
  },

  /**
   * Remove an item permanently without sending to recycle bin
   * Used for move operations where we copy then delete the original
   * @param {string} itemPath - Full item path
   * @returns {Promise<boolean>} Success status
   */
  removeItemPermanently: async (itemPath) => {
    // Get current user
    const { useUserStore } = await import("../core/useUserStore");
    const currentUser = useUserStore.getState().currentUser;

    if (!currentUser) throw new Error("No active user");

    const userData = await userDataManager.loadUser(currentUser.id);
    const updatedFileSystem = { ...(userData.fileSystem || {}) };

    // Delete from file system (without recycle bin)
    deleteItemAtPath(updatedFileSystem, itemPath);

    // Save updated file system
    userData.fileSystem = updatedFileSystem;
    await userDataManager.saveUser(currentUser.id, userData);

    // Update local state
    set({ fileSystem: updatedFileSystem });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'filesystem', action: 'update' });

    return true;
  },

  /**
   * Rename an item
   * @param {string} itemPath - Current item path
   * @param {string} newName - New name
   * @returns {Promise<boolean>} Success status
   */
  renameItem: async (itemPath, newName) => {
    // Get current user
    const { useUserStore } = await import("../core/useUserStore");
    const currentUser = useUserStore.getState().currentUser;

    if (!currentUser) throw new Error("No active user");

    const { openFiles } = get();
    const userData = await userDataManager.loadUser(currentUser.id);
    const updatedFileSystem = { ...(userData.fileSystem || {}) };

    // Get current item
    const item = getItemAtPath(updatedFileSystem, itemPath);
    if (!item) throw new Error("Item not found");

    // Get parent path and new path
    const parentPath = getParentPath(itemPath);
    const newPath = joinPath(parentPath, newName);

    // Check if new name already exists
    const existingItem = getItemAtPath(updatedFileSystem, newPath);
    if (existingItem) {
      throw new Error("An item with that name already exists");
    }

    // Remove from old location
    deleteItemAtPath(updatedFileSystem, itemPath);

    // Add to new location with updated modified time
    setItemAtPath(updatedFileSystem, newPath, {
      ...item,
      modified: new Date().toISOString(),
    });

    // Update open files tracking if this file is open
    const updatedOpenFiles = { ...openFiles };
    if (updatedOpenFiles[itemPath]) {
      updatedOpenFiles[newPath] = updatedOpenFiles[itemPath];
      delete updatedOpenFiles[itemPath];
    }

    // Save updated file system
    userData.fileSystem = updatedFileSystem;
    await userDataManager.saveUser(currentUser.id, userData);

    // Update local state
    set({
      fileSystem: updatedFileSystem,
      openFiles: updatedOpenFiles,
    });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'filesystem', action: 'update' });

    return true;
  },

  /**
   * Get the appropriate app for a file based on extension
   * @param {string} filePath - File path
   * @returns {string|null} App ID or null
   */
  getAppForFile: (filePath) => {
    const { extension } = parseFilePath(filePath);

    // Remove leading dot from extension
    const ext = extension.replace(/^\./, "");

    // Simple file associations
    const associations = {
      txt: "notepad",
      log: "notepad",
      json: "notepad",
      doc: "word-processor",
      aiadv: "aiadventure",
    };

    return associations[ext] || null;
  },

  /**
   * Check if a file is currently open
   * @param {string} filePath - File path
   * @returns {boolean} True if file is open
   */
  isFileOpen: (filePath) => {
    // Return synchronously for now (this may need adjustment)
    return get().openFiles[filePath] !== undefined;
  },

  /**
   * Get open file information
   * @param {string} filePath - File path
   * @returns {Object|null} Open file info or null
   */
  getOpenFileInfo: async (filePath) => {
    const { useAppInstanceStore } = await import("./useAppInstanceStore");
    const { useWindowStore } = await import("./useWindowStore");

    const { appInstances } = useAppInstanceStore.getState();
    const { windows } = useWindowStore.getState();

    const instance = Object.values(appInstances).find(
      (instance) => instance.state?.currentFilePath === filePath
    );

    if (instance && instance.windowId) {
      const window = windows[instance.windowId];
      return {
        instanceId: instance.id,
        windowId: instance.windowId,
        appId: instance.appId,
        window,
        instance,
      };
    }

    return null;
  },

  /**
   * Delete file (alias for deleteItem)
   * @param {string} filePath - File path
   * @returns {Promise<boolean>} Success status
   */
  deleteFile: async (filePath) => {
    return await get().deleteItem(filePath);
  },

  /**
   * Set current working directory
   * @param {string} path - Directory path
   */
  setCurrentPath: (path) => {
    set({ currentPath: path });
  },

  /**
   * Get current working directory
   * @returns {string} Current path
   */
  getCurrentPath: () => {
    return get().currentPath;
  },

  /**
   * Load file system from session data
   * Called during login
   * @param {Object} fsData - File system data
   */
  loadFileSystem: (fsData = {}) => {
    set({
      fileSystem: fsData,
      openFiles: {},
      currentPath: "C:",
    });
  },

  /**
   * Clear file system
   * Called during logout
   */
  clearFileSystem: () => {
    set({
      fileSystem: {},
      openFiles: {},
      currentPath: "C:",
    });
  },
}));

export default useFileSystemStore;
