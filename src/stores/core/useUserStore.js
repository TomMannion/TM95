/**
 * User Store (Refactored)
 * Orchestrates all other stores and manages user accounts
 */

import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import userDataManager from "../../services/persistence/UserDataManager";
import { useWindowStore } from "../features/useWindowStore";
import { useFileSystemStore } from "../features/useFileSystemStore";
import { useAppInstanceStore } from "../features/useAppInstanceStore";
import { useDesktopStore } from "../features/useDesktopStore";
import { useRecycleBinStore } from "../features/useRecycleBinStore";
import { useSessionStore } from "./useSessionStore";

export const useUserStore = create(
  subscribeWithSelector((set, get, _api) => ({
    currentUser: null,
    userRegistry: [],
    isLoading: false,
    error: null,

    /**
     * Initialize the store
     * Load user registry and restore last logged-in user
     */
    initialize: async () => {
      set({ isLoading: true, error: null });

      try {
        // Load user registry
        const registry = userDataManager.getUserRegistry();

        // Ensure Guest user exists
        const guestUser = registry.find(user => user.id === 'user-guest');
        if (!guestUser) {
          // Create Guest user with fixed ID
          const newGuest = {
            id: 'user-guest',
            name: 'Guest',
            created: new Date().toISOString(),
            lastLogin: null
          };
          registry.push(newGuest);
          userDataManager.saveUserRegistry(registry);
        }

        set({ userRegistry: registry });

        // If there's a stored current user, load them
        const lastUserId = localStorage.getItem("win95_last_user");
        if (lastUserId && registry.find((user) => user.id === lastUserId)) {
          await get().loginUser(lastUserId);
        }

        set({ isLoading: false });
      } catch (_error) {
        set({ error: _error.message, isLoading: false });
      }
    },

    /**
     * Create a new user
     * @param {string} name - User name
     * @returns {Promise<string>} User ID
     */
    createUser: async (name) => {
      if (!name || typeof name !== "string" || name.trim().length === 0) {
        throw new Error("Invalid user name");
      }

      const trimmedName = name.trim();
      const userId = `user-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 5)}`;
      const now = new Date().toISOString();

      // Create user info
      const userInfo = {
        id: userId,
        name: trimmedName,
        created: now,
        lastLogin: now,
      };

      // Create default user data
      const userData = userDataManager.createDefaultUserData(userId);

      // Save user data
      await userDataManager.saveUser(userId, userData);

      // Add to registry
      const currentRegistry = get().userRegistry;
      const newRegistry = [...currentRegistry, userInfo];
      userDataManager.saveUserRegistry(newRegistry);

      set({ userRegistry: newRegistry });

      return userId;
    },

    /**
     * Delete a user
     * @param {string} userId - User ID to delete
     */
    deleteUser: async (userId) => {
      if (!userId) throw new Error("Invalid user ID");

      // Don't delete if it's the current user
      if (get().currentUser?.id === userId) {
        throw new Error("Cannot delete currently logged in user");
      }

      // Delete user data
      await userDataManager.deleteUser(userId);

      // Remove from registry
      const currentRegistry = get().userRegistry;
      const newRegistry = currentRegistry.filter(
        (user) => user.id !== userId
      );
      userDataManager.saveUserRegistry(newRegistry);

      set({ userRegistry: newRegistry });
    },

    /**
     * Login a user
     * Orchestrates loading data into all stores
     * @param {string} userId - User ID to login
     */
    loginUser: async (userId) => {
      if (!userId) throw new Error("Invalid user ID");

      set({ isLoading: true, error: null });

      try {
        // Find user in registry
        const user = get().userRegistry.find((u) => u.id === userId);
        if (!user) {
          throw new Error("User not found");
        }

        // Save current user session if exists (force save before switching)
        if (get().currentUser) {
          await useSessionStore.getState().forceSave();
        }

        // Load user data
        const userData = await userDataManager.loadUser(userId);

        // Update user's last login
        user.lastLogin = new Date().toISOString();
        const updatedRegistry = get().userRegistry.map((u) =>
          u.id === userId ? user : u
        );
        userDataManager.saveUserRegistry(updatedRegistry);

        // Set current user FIRST (stores need this to be set)
        // Keep isLoading true until all stores are loaded
        set({
          currentUser: user,
          userRegistry: updatedRegistry,
          isLoading: true,
        });

        // Store last user
        localStorage.setItem("win95_last_user", userId);

        // NOW distribute data to all stores

        // Restore each store's data
        useWindowStore.getState().restoreWindows({
          windows: userData.windows || {},
          windowOrder: userData.windowOrder || [],
          activeWindowId: userData.activeWindowId || null,
          nextZIndex: userData.nextZIndex || 1000,
        });

        useFileSystemStore.getState().loadFileSystem(userData.fileSystem || {});

        useAppInstanceStore
          .getState()
          .restoreInstances(userData.appInstances || {});

        useDesktopStore.getState().loadDesktop(userData.desktop || {});

        useRecycleBinStore.getState().loadRecycleBin(userData.recycleBin || []);

        // Restore React components for windows (they can't be serialized)
        await useSessionStore.getState().restoreWindowComponents();

        // Initialize auto-saver
        useSessionStore.getState().initAutoSaver();

        // All stores loaded - now safe to render
        set({ isLoading: false });
      } catch (error) {
        set({ error: error.message, isLoading: false });
        throw error;
      }
    },

    /**
     * Logout current user
     * Orchestrates clearing all stores
     */
    logoutUser: async () => {
      // Force save current session before logout
      if (get().currentUser) {
        await useSessionStore.getState().forceSave();
      }

      // Clear all stores
      useWindowStore.getState().clearWindows();
      useFileSystemStore.getState().clearFileSystem();
      useAppInstanceStore.getState().clearInstances();
      useDesktopStore.getState().clearDesktop();
      useRecycleBinStore.getState().clearRecycleBin();
      useSessionStore.getState().cleanup();

      // Clear user state
      set({
        currentUser: null,
        error: null,
      });

      localStorage.removeItem("win95_last_user");
    },

    /**
     * Clear all user data (for testing/reset)
     */
    clearAllUserData: async () => {
      // Logout first
      await get().logoutUser();

      // Clear all data
      localStorage.clear();

      // Reset registry
      userDataManager.saveUserRegistry([]);
      set({ userRegistry: [] });
    },

    /**
     * Launch an app (orchestrates across stores)
     * @param {string} appId - App ID to launch
     * @param {Object} initialData - Initial data for the app
     * @returns {Promise<Object>} Launch result
     */
    launchApp: async (appId, initialData = {}) => {
      const { currentUser } = get();
      if (!currentUser) throw new Error("No active user");

      // Get app registry and find app config
      const { getAllApps } = await import("../../apps/AppRegistry");
      const appRegistry = getAllApps();
      const appConfig = appRegistry.find((app) => app.id === appId);

      if (!appConfig) {
        throw new Error(`App ${appId} not found in registry`);
      }

      // Import stores
      const { useAppInstanceStore } = await import("../features/useAppInstanceStore");
      const { useWindowStore } = await import("../features/useWindowStore");
      const { getMobileWindowSize } = await import(
        "../../utils/window/mobileWindowConstraints"
      );
      const { DEVICE_TYPES } = await import("../../utils/device/deviceUtils");

      // Check if multiple instances are allowed
      const existingInstances = useAppInstanceStore
        .getState()
        .getInstancesByApp(appId);

      if (!appConfig.allowMultiple && existingInstances.length > 0) {
        // Focus existing instance window instead
        const existingInstance = existingInstances[0];
        if (existingInstance.windowId) {
          useWindowStore.getState().focusWindow(existingInstance.windowId);
          return { instanceId: existingInstance.id, alreadyOpen: true };
        }
      }

      // Create new app instance
      const instanceId = useAppInstanceStore
        .getState()
        .createAppInstance(appId, initialData.state || {});

      // Calculate optimal window size and position for current device
      const mobileWindowConfig = getMobileWindowSize(appConfig, null, {
        position: initialData.position || {
          x: 100 + Math.random() * 200,
          y: 100 + Math.random() * 150,
        },
      });

      // Create window for the app
      const windowId = await useWindowStore.getState().createWindow({
        title: initialData.title || `${appConfig.name}`,
        appId,
        instanceId,
        component: appConfig.component,
        position: mobileWindowConfig.position,
        size: mobileWindowConfig.size,
        minSize: mobileWindowConfig.minSize,
        canResize: appConfig.canResize !== false,
        canMinimize: appConfig.canMinimize !== false,
        canMaximize: appConfig.canMaximize !== false,
        // Store device info for later reference
        deviceType: mobileWindowConfig.deviceType,
        mobileOptimized:
          mobileWindowConfig.deviceType !== DEVICE_TYPES.DESKTOP,
      });

      // Link window to instance
      useAppInstanceStore
        .getState()
        .linkWindowToInstance(windowId, instanceId);

      // If initial data includes file info, update the instance state
      if (initialData.filePath) {
        useAppInstanceStore.getState().updateAppInstanceState(instanceId, {
          currentFilePath: initialData.filePath,
          filename:
            initialData.filename || initialData.filePath.split("/").pop(),
          content: initialData.content || "",
        });
      }

      return {
        instanceId,
        windowId,
        appConfig,
        initialData,
      };
    },

    /**
     * Open a file with appropriate app
     * @param {string} filePath - File path to open
     * @param {string} appId - Optional app ID to use
     * @returns {Promise<Object>} Launch result
     */
    openFileWithApp: async (filePath, appId = null) => {
      const { currentUser } = get();
      if (!currentUser) throw new Error("No active user");

      // Import stores
      const { useFileSystemStore } = await import("../features/useFileSystemStore");
      const { useAppInstanceStore } = await import("../features/useAppInstanceStore");

      // Load file content
      const content = useFileSystemStore.getState().loadFile(filePath);
      const fileName = filePath.split("/").pop();

      // Determine app to use
      const targetAppId =
        appId || useFileSystemStore.getState().getAppForFile(filePath);
      if (!targetAppId) {
        throw new Error("No application associated with this file type");
      }

      // Check if this file is already open in an existing instance
      const existingInstances = useAppInstanceStore
        .getState()
        .getInstancesByApp(targetAppId);
      const existingInstance = existingInstances.find(
        (instance) => instance.state?.currentFilePath === filePath
      );

      if (existingInstance && existingInstance.windowId) {
        // File is already open, focus that window
        const { useWindowStore } = await import("../features/useWindowStore");
        useWindowStore.getState().focusWindow(existingInstance.windowId);
        return {
          instanceId: existingInstance.id,
          windowId: existingInstance.windowId,
          alreadyOpen: true,
        };
      }

      // File not open, launch new instance
      const result = await get().launchApp(targetAppId, {
        title: `${fileName} - ${targetAppId}`,
        filePath,
        filename: fileName,
        content,
        state: {
          content,
          filename: fileName,
          currentFilePath: filePath,
          hasUnsavedChanges: false,
        },
      });

      return result;
    },
  }))
);

export default useUserStore;
