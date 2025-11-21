/**
 * Recycle Bin Store
 * Manages deleted items and restoration
 */

import { create } from "zustand";
import userDataManager from "../../services/persistence/UserDataManager";
import { emit, STORE_EVENTS } from "../storeEventBus";

export const useRecycleBinStore = create((set, get) => ({
  // State
  recycleBin: [], // Array of deleted items
  lastChanged: Date.now(), // Timestamp for UI updates

  /**
   * Get recycle bin contents
   * @returns {Array} Deleted items
   */
  getRecycleBinContents: () => {
    return get().recycleBin;
  },

  /**
   * Add item to recycle bin
   * Called by FileSystemStore when deleting items
   * @param {Object} deletedItem - Deleted item with metadata
   * @returns {Promise<boolean>} Success status
   */
  addItem: async (deletedItem) => {
    const { useUserStore } = await import("../core/useUserStore");
    const currentUser = useUserStore.getState().currentUser;

    if (!currentUser) throw new Error("No active user");

    const { recycleBin } = get();
    const userData = await userDataManager.loadUser(currentUser.id);

    const updatedRecycleBin = [
      ...recycleBin,
      {
        ...deletedItem,
        deletedAt: deletedItem.deletedAt || new Date().toISOString(),
      },
    ];

    userData.recycleBin = updatedRecycleBin;
    await userDataManager.saveUser(currentUser.id, userData);

    set({
      recycleBin: updatedRecycleBin,
      lastChanged: Date.now(),
    });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'recycleBin', action: 'update' });

    return true;
  },

  /**
   * Restore item from recycle bin
   * @param {string} deletedItemId - ID of deleted item
   * @returns {Promise<Object>} Restoration result
   */
  restoreFromRecycleBin: async (deletedItemId) => {
    const { useUserStore } = await import("../core/useUserStore");
    const { useFileSystemStore } = await import("./useFileSystemStore");
    const currentUser = useUserStore.getState().currentUser;

    if (!currentUser) throw new Error("No active user");

    const { recycleBin } = get();
    const userData = await userDataManager.loadUser(currentUser.id);

    if (!recycleBin || recycleBin.length === 0) {
      throw new Error("Recycle bin is empty");
    }

    // Find the deleted item
    const itemIndex = recycleBin.findIndex(
      (item) => item.id === deletedItemId
    );
    if (itemIndex === -1) {
      throw new Error("Item not found in recycle bin");
    }

    const deletedItem = recycleBin[itemIndex];

    // Navigate to original parent directory and restore
    const pathParts = deletedItem.originalPath.split("/").filter(Boolean);
    let fileSystem = { ...userData.fileSystem };

    let current = fileSystem;
    for (const part of pathParts.slice(0, -1)) {
      if (part === "C:") {
        if (!current["C:"]) {
          current["C:"] = { type: "drive", children: {} };
        }
        current = current["C:"].children;
      } else {
        if (!current[part] || !current[part].children) {
          // Create missing directories if they don't exist
          current[part] = {
            type: "folder",
            created: new Date().toISOString(),
            modified: new Date().toISOString(),
            children: {},
          };
        }
        current = current[part].children;
      }
    }

    // Check if a file with the same name already exists
    let restoredName = deletedItem.originalName;
    let counter = 1;
    while (current[restoredName]) {
      const nameParts = deletedItem.originalName.split(".");
      if (nameParts.length > 1) {
        const extension = nameParts.pop();
        const baseName = nameParts.join(".");
        restoredName = `${baseName} (${counter}).${extension}`;
      } else {
        restoredName = `${deletedItem.originalName} (${counter})`;
      }
      counter++;
    }

    // Restore the item (remove metadata added by recycle bin)
    const { id: _id, deletedAt: _deletedAt, originalPath: _originalPath, originalName: _originalName, ...itemContent } =
      deletedItem;
    current[restoredName] = itemContent;

    // Remove from recycle bin
    const updatedRecycleBin = recycleBin.filter(
      (_, index) => index !== itemIndex
    );

    // Save updated data
    userData.fileSystem = fileSystem;
    userData.recycleBin = updatedRecycleBin;
    await userDataManager.saveUser(currentUser.id, userData);

    // Update local state
    set({
      recycleBin: updatedRecycleBin,
      lastChanged: Date.now(),
    });

    // Update file system store
    useFileSystemStore.setState({ fileSystem });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'recycleBin', action: 'update' });

    return { restoredName, originalName: deletedItem.originalName };
  },

  /**
   * Permanently delete item from recycle bin
   * @param {string} deletedItemId - ID of deleted item
   * @returns {Promise<boolean>} Success status
   */
  permanentlyDeleteFromRecycleBin: async (deletedItemId) => {
    const { useUserStore } = await import("../core/useUserStore");
    const currentUser = useUserStore.getState().currentUser;

    if (!currentUser) throw new Error("No active user");

    const { recycleBin } = get();
    const userData = await userDataManager.loadUser(currentUser.id);

    // Find and remove the item
    const updatedRecycleBin = recycleBin.filter(
      (item) => item.id !== deletedItemId
    );

    userData.recycleBin = updatedRecycleBin;
    await userDataManager.saveUser(currentUser.id, userData);

    set({
      recycleBin: updatedRecycleBin,
      lastChanged: Date.now(),
    });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'recycleBin', action: 'update' });

    return true;
  },

  /**
   * Empty recycle bin (delete all items)
   * @returns {Promise<boolean>} Success status
   */
  emptyRecycleBin: async () => {
    const { useUserStore } = await import("../core/useUserStore");
    const currentUser = useUserStore.getState().currentUser;

    if (!currentUser) throw new Error("No active user");

    const userData = await userDataManager.loadUser(currentUser.id);

    userData.recycleBin = [];
    await userDataManager.saveUser(currentUser.id, userData);

    set({
      recycleBin: [],
      lastChanged: Date.now(),
    });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'recycleBin', action: 'update' });

    return true;
  },

  /**
   * Load recycle bin from session data
   * Called during login
   * @param {Array} recycleBinData - Recycle bin data
   */
  loadRecycleBin: (recycleBinData = []) => {
    set({
      recycleBin: recycleBinData,
      lastChanged: Date.now(),
    });
  },

  /**
   * Clear recycle bin
   * Called during logout
   */
  clearRecycleBin: () => {
    set({
      recycleBin: [],
      lastChanged: Date.now(),
    });
  },
}));

export default useRecycleBinStore;
