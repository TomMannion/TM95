/**
 * App Instance Store
 * Manages app instance lifecycle and state
 */

import { create } from "zustand";
import { emit, STORE_EVENTS } from "../storeEventBus";

export const useAppInstanceStore = create((set, get) => ({
  appInstances: {},

  /**
   * Create a new app instance
   * @param {string} appId - App identifier
   * @param {Object} initialState - Initial app state
   * @returns {string} Instance ID
   */
  createAppInstance: (appId, initialState = {}) => {
    const instanceId = `${appId}-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 5)}`;
    const now = new Date().toISOString();

    const newInstance = {
      id: instanceId,
      appId,
      windowId: null, // Will be set when window is created
      state: initialState,
      created: now,
      lastActive: now,
    };

    set((state) => ({
      appInstances: {
        ...state.appInstances,
        [instanceId]: newInstance,
      },
    }));

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'appInstance', action: 'update' });

    return instanceId;
  },

  /**
   * Update app instance state
   * @param {string} instanceId - Instance identifier
   * @param {Object} stateUpdates - State updates to merge
   */
  updateAppInstanceState: (instanceId, stateUpdates) => {
    const { appInstances } = get();

    if (!appInstances[instanceId]) {
      return;
    }

    set((state) => ({
      appInstances: {
        ...state.appInstances,
        [instanceId]: {
          ...state.appInstances[instanceId],
          state: {
            ...state.appInstances[instanceId].state,
            ...stateUpdates,
          },
          lastActive: new Date().toISOString(),
        },
      },
    }));

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'appInstance', action: 'update' });
  },

  /**
   * Get app instance state
   * @param {string} instanceId - Instance identifier
   * @returns {Object} Instance state or empty object
   */
  getAppInstanceState: (instanceId) => {
    const { appInstances } = get();
    return appInstances[instanceId]?.state || {};
  },

  /**
   * Link a window to an app instance
   * @param {string} windowId - Window identifier
   * @param {string} instanceId - Instance identifier
   */
  linkWindowToInstance: (windowId, instanceId) => {
    const { appInstances } = get();

    if (!appInstances[instanceId]) {
      return;
    }

    set((state) => ({
      appInstances: {
        ...state.appInstances,
        [instanceId]: {
          ...state.appInstances[instanceId],
          windowId,
          lastActive: new Date().toISOString(),
        },
      },
    }));
  },

  /**
   * Remove an app instance
   * @param {string} instanceId - Instance identifier
   */
  removeInstance: (instanceId) => {
    const { appInstances } = get();

    if (!appInstances[instanceId]) {
      return;
    }

    const { [instanceId]: _removed, ...remainingInstances } = appInstances;

    set({ appInstances: remainingInstances });

    // Trigger auto-save
    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'appInstance', action: 'update' });
  },

  /**
   * Restore app instances from session data
   * Called during login
   * @param {Object} instancesData - App instances data
   */
  restoreInstances: (instancesData = {}) => {
    set({ appInstances: instancesData });
  },

  /**
   * Clear all app instances
   */
  clearInstances: () => {
    set({ appInstances: {} });
  },

  /**
   * Get all instances for a specific app
   * @param {string} appId - App identifier
   * @returns {Array} Array of instances
   */
  getInstancesByApp: (appId) => {
    const { appInstances } = get();
    return Object.values(appInstances).filter(
      (instance) => instance.appId === appId
    );
  },

  /**
   * Get instance by window ID
   * @param {string} windowId - Window identifier
   * @returns {Object|null} Instance or null
   */
  getInstanceByWindow: (windowId) => {
    const { appInstances } = get();
    return (
      Object.values(appInstances).find(
        (instance) => instance.windowId === windowId
      ) || null
    );
  },
}));

export default useAppInstanceStore;
