/**
 * useEscapeKey Hook
 * Calls a callback when the Escape key is pressed
 */

import { useEffect } from "react";

/**
 * Hook to detect Escape key press and call a callback
 *
 * @param {Function} callback - Function to call when Escape is pressed
 * @param {boolean} enabled - Whether the hook is enabled (default: true)
 */
export function useEscapeKey(callback, enabled = true) {
  useEffect(() => {
    // Don't add listener if not enabled
    if (!enabled) {
      return;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        callback(event);
      }
    };

    // Add event listener
    document.addEventListener("keydown", handleKeyDown);

    // Cleanup
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [callback, enabled]);
}

export default useEscapeKey;
