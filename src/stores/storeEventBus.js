/**
 * Store Event Bus
 *
 * Breaks circular dependencies by allowing stores to communicate
 * through events instead of direct imports.
 */

const eventListeners = new Map();

/**
 * Subscribe to an event
 * @param {string} event - Event name
 * @param {Function} callback - Callback function to execute when event is emitted
 * @returns {Function} Unsubscribe function
 */
export function subscribe(event, callback) {
  if (!eventListeners.has(event)) {
    eventListeners.set(event, new Set());
  }

  eventListeners.get(event).add(callback);

  // Return unsubscribe function
  return () => {
    const listeners = eventListeners.get(event);
    if (listeners) {
      listeners.delete(callback);
      if (listeners.size === 0) {
        eventListeners.delete(event);
      }
    }
  };
}

/**
 * Emit an event
 * @param {string} event - Event name
 * @param {*} data - Event data
 */
export function emit(event, data) {
  const listeners = eventListeners.get(event);
  if (listeners) {
    listeners.forEach((callback) => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in event listener for "${event}":`, error);
      }
    });
  }
}

/**
 * Remove all listeners for an event
 * @param {string} event - Event name
 */
export function removeAllListeners(event) {
  eventListeners.delete(event);
}

/**
 * Remove all event listeners (useful for testing)
 */
export function clear() {
  eventListeners.clear();
}

/**
 * Store event types
 */
export const STORE_EVENTS = {
  STATE_CHANGED: "state:changed",
  SESSION_SAVE: "session:save",
  SESSION_RESTORE: "session:restore",
};
