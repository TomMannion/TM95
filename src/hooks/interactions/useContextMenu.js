/**
 * useContextMenu Hook
 * Manages context menu state, positioning, and interactions
 * Automatically handles click-outside and Escape key to close
 */

import { useState, useRef, useCallback } from "react";
import { useClickOutside } from "./useClickOutside";
import { useEscapeKey } from "./useEscapeKey";

/**
 * Hook to manage context menu state and interactions
 *
 * @param {Object} options - Configuration options
 * @param {string} options.containerSelector - Optional CSS selector to scope click detection
 * @returns {Object} Context menu state and controls
 */
export function useContextMenu(options = {}) {
  const { containerSelector = null } = options;

  // State: { position: { x, y }, data: any } or null
  const [contextMenu, setContextMenu] = useState(null);

  // Ref for the context menu element (for click-outside detection)
  const contextMenuRef = useRef(null);

  /**
   * Show context menu at mouse position with associated data
   * @param {MouseEvent} event - Right-click event
   * @param {any} data - Data to associate with the context menu
   */
  const showContextMenu = useCallback((event, data = null) => {
    event.preventDefault();
    event.stopPropagation();

    setContextMenu({
      position: {
        x: event.clientX,
        y: event.clientY,
      },
      data,
    });
  }, []);

  /**
   * Close the context menu
   */
  const closeContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  // Auto-close on click outside
  useClickOutside(contextMenuRef, closeContextMenu, {
    enabled: contextMenu !== null,
    containerSelector,
  });

  // Auto-close on Escape key
  useEscapeKey(closeContextMenu, contextMenu !== null);

  return {
    /**
     * Context menu state
     * { position: { x, y }, data: any } or null
     */
    contextMenu,

    /**
     * Function to show context menu
     * (event: MouseEvent, data?: any) => void
     */
    showContextMenu,

    /**
     * Function to close context menu
     * () => void
     */
    closeContextMenu,

    /**
     * Ref to attach to context menu element
     * For automatic click-outside detection
     */
    contextMenuRef,
  };
}

export default useContextMenu;
