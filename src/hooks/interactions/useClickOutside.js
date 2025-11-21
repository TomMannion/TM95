/**
 * useClickOutside Hook
 * Detects clicks outside of a referenced element and calls a callback
 *
 */

import { useEffect } from "react";

/**
 * Hook to detect clicks outside of a referenced element
 *
 * @param {React.RefObject} ref - React ref to the element
 * @param {Function} callback - Function to call when click outside is detected
 * @param {Object} options - Configuration options
 * @param {boolean} options.enabled - Whether the hook is enabled (default: true)
 * @param {string} options.containerSelector - Optional CSS selector to scope click detection
 * @param {string} options.eventType - Event type to listen for (default: 'mousedown')
 */
export function useClickOutside(ref, callback, options = {}) {
  const {
    enabled = true,
    containerSelector = null,
    eventType = "mousedown",
  } = options;

  useEffect(() => {
    // Don't add listener if not enabled or no ref
    if (!enabled || !ref.current) {
      return;
    }

    const handleClickOutside = (event) => {
      // If containerSelector is provided, check if click is within that container first
      if (containerSelector) {
        const container = event.target.closest(containerSelector);
        // If click is not within the specified container, ignore it
        if (!container) {
          return;
        }
      }

      // Check if click is outside the referenced element
      if (ref.current && !ref.current.contains(event.target)) {
        callback(event);
      }
    };

    // Add event listener
    document.addEventListener(eventType, handleClickOutside);

    // Cleanup
    return () => {
      document.removeEventListener(eventType, handleClickOutside);
    };
  }, [ref, callback, enabled, containerSelector, eventType]);
}

export default useClickOutside;
