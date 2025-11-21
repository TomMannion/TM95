/**
 * Window Store
 * Manages window lifecycle, positioning, and state
 */

import { create } from "zustand";
import {
  getDeviceType,
  getViewportSize,
  isVirtualKeyboardOpen,
  DEVICE_TYPES,
} from '@/utils';
import { emit, STORE_EVENTS } from "../storeEventBus";

export const useWindowStore = create((set, get) => ({
  windows: {},
  windowOrder: [],
  activeWindowId: null,
  nextZIndex: 1000,

  /**
   * Create a new window
   * @param {Object} windowConfig - Window configuration
   * @returns {Promise<string>} Window ID
   */
  createWindow: async (windowConfig) => {
    const windowId = `window-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    const now = new Date().toISOString();
    const { nextZIndex, windows, windowOrder } = get();

    const newWindow = {
      id: windowId,
      title: windowConfig.title || "Untitled",
      appId: windowConfig.appId,
      instanceId: windowConfig.instanceId || windowId,
      position: windowConfig.position || { x: 100, y: 100 },
      size: windowConfig.size || { width: 400, height: 300 },
      minSize: windowConfig.minSize || { width: 200, height: 100 },
      zIndex: nextZIndex,
      state: "normal", // 'normal', 'minimized', 'maximized'
      isActive: true,
      canResize: windowConfig.canResize !== false,
      canMinimize: windowConfig.canMinimize !== false,
      canMaximize: windowConfig.canMaximize !== false,
      canClose: windowConfig.canClose !== false,
      component: windowConfig.component,
      created: now,
      ...windowConfig,
    };

    const updatedWindows = Object.keys(windows).reduce((acc, id) => {
      acc[id] = { ...windows[id], isActive: false };
      return acc;
    }, {});

    updatedWindows[windowId] = newWindow;

    set({
      windows: updatedWindows,
      windowOrder: [windowId, ...windowOrder],
      activeWindowId: windowId,
      nextZIndex: nextZIndex + 1,
    });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'window', action: 'create' });

    return windowId;
  },

  /**
   * Close a window
   * @param {string} windowId - Window identifier
   */
  closeWindow: (windowId) => {
    const { windows, windowOrder, activeWindowId } = get();

    const window = windows[windowId];
    if (!window) return;

    const cleanupInstance = async () => {
      if (window.instanceId) {
        const { useAppInstanceStore } = await import("./useAppInstanceStore");
        useAppInstanceStore.getState().removeInstance(window.instanceId);
      }
    };
    cleanupInstance();

    const { [windowId]: _removed, ...remainingWindows } = windows;
    const newOrder = windowOrder.filter((id) => id !== windowId);
    const newActiveId =
      activeWindowId === windowId
        ? newOrder.length > 0
          ? newOrder[0]
          : null
        : activeWindowId;

    set({
      windows: remainingWindows,
      windowOrder: newOrder,
      activeWindowId: newActiveId,
    });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'window', action: 'update' });
  },

  /**
   * Focus a window (bring to front and restore if minimized)
   * @param {string} windowId - Window identifier
   */
  focusWindow: (windowId) => {
    const { windows, windowOrder, nextZIndex } = get();

    const window = windows[windowId];
    if (!window) return;

    const updatedWindows = Object.keys(windows).reduce((acc, id) => {
      acc[id] = {
        ...windows[id],
        isActive: id === windowId,
        zIndex: id === windowId ? nextZIndex : windows[id].zIndex,
        state:
          id === windowId && windows[id].state === "minimized"
            ? "normal"
            : windows[id].state,
      };
      return acc;
    }, {});

    const newOrder = [windowId, ...windowOrder.filter((id) => id !== windowId)];

    set({
      windows: updatedWindows,
      windowOrder: newOrder,
      activeWindowId: windowId,
      nextZIndex: nextZIndex + 1,
    });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'window', action: 'update' });
  },

  /**
   * Minimize a window
   * @param {string} windowId - Window identifier
   */
  minimizeWindow: (windowId) => {
    const { windows, windowOrder, nextZIndex } = get();

    const window = windows[windowId];
    if (!window) return;

    const updatedWindows = Object.keys(windows).reduce((acc, id) => {
      const win = windows[id];
      acc[id] = {
        ...win,
        isActive: id === windowId,
        zIndex: id === windowId ? nextZIndex : win.zIndex,
        ...(id === windowId && {
          state: "minimized",
        }),
      };
      return acc;
    }, {});

    const newWindowOrder = [
      windowId,
      ...windowOrder.filter((id) => id !== windowId),
    ];

    const newActiveId =
      windowOrder.length > 1 ? windowOrder.find((id) => id !== windowId) : null;

    set({
      windows: updatedWindows,
      windowOrder: newWindowOrder,
      activeWindowId: newActiveId,
      nextZIndex: nextZIndex + 1,
    });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'window', action: 'update' });
  },

  /**
   * Maximize/restore a window
   * @param {string} windowId - Window identifier
   */
  maximizeWindow: (windowId) => {
    const { windows, windowOrder, nextZIndex } = get();

    const window = windows[windowId];
    if (!window) return;

    const isMaximized = window.state === "maximized";

    const updatedWindows = Object.keys(windows).reduce((acc, id) => {
      const win = windows[id];
      acc[id] = {
        ...win,
        isActive: id === windowId,
        zIndex: id === windowId ? nextZIndex : win.zIndex,
        ...(id === windowId && {
          state: isMaximized ? "normal" : "maximized",
          previousSize: isMaximized ? win.previousSize : win.size,
          previousPosition: isMaximized ? win.previousPosition : win.position,
        }),
      };
      return acc;
    }, {});

    const newWindowOrder = [
      windowId,
      ...windowOrder.filter((id) => id !== windowId),
    ];

    set({
      windows: updatedWindows,
      windowOrder: newWindowOrder,
      activeWindowId: windowId,
      nextZIndex: nextZIndex + 1,
    });

    // Emit state change event for auto-save
    emit(STORE_EVENTS.STATE_CHANGED, { store: 'window', action: 'update' });
  },

  /**
   * Update window position
   * @param {string} windowId - Window identifier
   * @param {Object} position - New position {x, y}
   */
  updateWindowPosition: (windowId, position) => {
    const { windows } = get();

    const window = windows[windowId];
    if (!window) return;

    const viewport = getViewportSize();
    const deviceType = getDeviceType();
    let constrainedPosition = { ...position };

    if (deviceType !== DEVICE_TYPES.DESKTOP) {
      const keyboardHeight = isVirtualKeyboardOpen()
        ? viewport.height - viewport.visualHeight
        : 0;

      const minVisibleWidth = Math.min(100, window.size.width * 0.3);
      const titleBarHeight = 32;

      const maxX = viewport.width - minVisibleWidth;
      const maxY =
        (viewport.visualHeight || viewport.height) -
        titleBarHeight -
        keyboardHeight;
      const minX = -(window.size.width - minVisibleWidth);
      const minY = 0;

      constrainedPosition.x = Math.max(minX, Math.min(position.x, maxX));
      constrainedPosition.y = Math.max(minY, Math.min(position.y, maxY));
    }

    set({
      windows: {
        ...windows,
        [windowId]: {
          ...window,
          position: constrainedPosition,
        },
      },
    });

    // Emit state change event for auto-save (debounced)
    setTimeout(() => emit(STORE_EVENTS.STATE_CHANGED, { store: 'window', action: 'update' }), 500);
  },

  /**
   * Update window size
   * @param {string} windowId - Window identifier
   * @param {Object} size - New size {width, height}
   */
  updateWindowSize: (windowId, size) => {
    const { windows } = get();

    const window = windows[windowId];
    if (!window) return;

    const viewport = getViewportSize();
    const deviceType = getDeviceType();
    let constrainedSize = { ...size };

    // On mobile, ignore minSize constraints to allow windows to shrink to fit screen
    // On desktop/tablet, enforce minSize
    if (deviceType === DEVICE_TYPES.DESKTOP) {
      constrainedSize.width = Math.max(
        constrainedSize.width,
        window.minSize.width
      );
      constrainedSize.height = Math.max(
        constrainedSize.height,
        window.minSize.height
      );
    }

    if (deviceType !== DEVICE_TYPES.DESKTOP) {
      const padding = deviceType === DEVICE_TYPES.MOBILE ? 20 : 30;
      const keyboardHeight = isVirtualKeyboardOpen()
        ? viewport.height - viewport.visualHeight
        : 0;
      const availableHeight =
        (viewport.visualHeight || viewport.height) -
        padding * 2 -
        keyboardHeight;

      // Allow width to exceed screen (authentic Windows 95 behavior)
      // Only constrain height to prevent overlap with taskbar
      constrainedSize.height = Math.min(
        constrainedSize.height,
        availableHeight
      );

      // Note: We no longer auto-center windows on mobile during resize
      // to allow authentic Windows 95 behavior where windows can be any size
    }

    set({
      windows: {
        ...windows,
        [windowId]: {
          ...window,
          size: constrainedSize,
        },
      },
    });

    setTimeout(() => emit(STORE_EVENTS.STATE_CHANGED, { store: 'window', action: 'update' }), 500);
  },

  /**
   * Get visible (non-minimized) windows
   * @returns {Array} Array of visible windows sorted by z-index
   */
  getVisibleWindows: () => {
    const { windows } = get();

    return Object.values(windows)
      .filter((window) => window.state !== "minimized")
      .sort((a, b) => a.zIndex - b.zIndex);
  },

  /**
   * Get minimized windows
   * @returns {Array} Array of minimized windows
   */
  getMinimizedWindows: () => {
    const { windows } = get();

    return Object.values(windows).filter(
      (window) => window.state === "minimized"
    );
  },

  /**
   * Adjust window positions for virtual keyboard
   * @param {number} keyboardHeight - Height of virtual keyboard
   */
  adjustWindowsForKeyboard: (keyboardHeight) => {
    const { windows } = get();
    const deviceType = getDeviceType();

    if (deviceType !== DEVICE_TYPES.MOBILE) return;

    const viewport = getViewportSize();
    const updatedWindows = {};

    for (const [windowId, window] of Object.entries(windows)) {
      const windowBottom = window.position.y + window.size.height;
      const availableHeight =
        viewport.visualHeight || viewport.height - keyboardHeight;

      if (windowBottom > availableHeight) {
        const newY = Math.max(20, availableHeight - window.size.height - 20);
        updatedWindows[windowId] = {
          ...window,
          position: {
            ...window.position,
            y: newY,
          },
        };
      } else {
        updatedWindows[windowId] = window;
      }
    }

    set({ windows: updatedWindows });
  },

  /**
   * Restore windows from session data
   * @param {Object} windowsData - Windows session data
   */
  restoreWindows: (windowsData = {}) => {
    const {
      windows = {},
      windowOrder = [],
      activeWindowId = null,
      nextZIndex = 1000,
    } = windowsData;

    set({
      windows,
      windowOrder,
      activeWindowId,
      nextZIndex,
    });
  },

  /**
   * Clear all windows
   */
  clearWindows: () => {
    set({
      windows: {},
      windowOrder: [],
      activeWindowId: null,
      nextZIndex: 1000,
    });
  },
}));

export default useWindowStore;
