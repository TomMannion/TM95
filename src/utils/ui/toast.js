import { toastManager } from '../../components/system/ToastNotifications/ToastNotifications'
import { dialogManager } from '../../services/ui/dialogManager'
import { TOAST_ICONS } from '../../config/ui/iconRegistry'

/**
 * @typedef {Object} ToastOptions
 * @property {string} [title] - Toast notification title
 * @property {string|React.Component} [icon] - Icon to display in the toast
 * @property {number} [duration] - Duration in milliseconds before auto-dismiss (0 for persistent)
 * @property {boolean} [persistent] - If true, toast won't auto-dismiss
 * @property {Array<ToastAction>} [actions] - Action buttons for the toast
 */

/**
 * @typedef {Object} ToastAction
 * @property {string} label - Button label
 * @property {Function} [onClick] - Click handler
 * @property {string} [variant] - Button variant (e.g., 'primary')
 * @property {boolean} [closeOnClick] - Whether to close toast on click
 */

/**
 * Enhanced toast notification utility with Windows 95 style messages
 * @namespace toast
 */
export const toast = {
  /**
   * Show an informational toast notification
   * @param {string} message - Message to display
   * @param {ToastOptions} [options={}] - Toast configuration options
   */
  info: (message, options = {}) => toastManager.info(message, options),

  /**
   * Show a success toast notification
   * @param {string} message - Success message to display
   * @param {ToastOptions} [options={}] - Toast configuration options
   */
  success: (message, options = {}) => toastManager.success(message, options),

  /**
   * Show a warning toast notification
   * @param {string} message - Warning message to display
   * @param {ToastOptions} [options={}] - Toast configuration options
   */
  warning: (message, options = {}) => toastManager.warning(message, options),

  /**
   * Show an error toast notification
   * @param {string} message - Error message to display
   * @param {ToastOptions} [options={}] - Toast configuration options
   */
  error: (message, options = {}) => toastManager.error(message, options),

  /**
   * Windows 95 style system notification methods
   * @namespace toast.system
   */
  system: {
    /**
     * Show a file operation toast notification
     * @param {string} operation - Operation name (e.g., 'Copy', 'Delete')
     * @param {string} filename - Name of the file
     * @param {boolean} [success=true] - Whether the operation was successful
     */
    fileOperation: (operation, filename, success = true) => {
      if (success) {
        toast.success(`${operation} completed successfully`, {
          title: 'File Manager',
          icon: TOAST_ICONS['file-opened']
        })
      } else {
        toast.error(`Failed to ${operation.toLowerCase()}`, {
          title: 'File Manager Error',
          icon: TOAST_ICONS['file-opened']
        })
      }
    },

    /**
     * Show a file copied notification
     * @param {string} filename - Name of the copied file
     */
    fileCopied: (filename) => {
      toast.success(`${filename} copied to desktop`, {
        title: 'File Manager',
        icon: TOAST_ICONS['file-copied'],
        duration: 2500
      })
    },

    /**
     * Show an application launch notification
     * @param {string} appName - Name of the application being launched
     */
    appLaunched: (appName) => {
      toast.info(`${appName} is starting...`, {
        title: 'System',
        icon: TOAST_ICONS.system,
        duration: 2000
      })
    },

    /**
     * Show a command execution result notification
     * @param {string} command - The command that was executed
     * @param {boolean} [success=true] - Whether the command executed successfully
     */
    commandExecuted: (command, success = true) => {
      if (success) {
        toast.success(`Command '${command}' executed successfully`, {
          title: 'Run',
          icon: TOAST_ICONS.system,
          duration: 2500
        })
      } else {
        toast.error(`Cannot find '${command}'. Make sure the path and filename are correct.`, {
          title: 'Run Error',
          icon: TOAST_ICONS.error,
          duration: 5000
        })
      }
    },

    /**
     * Show a logout confirmation dialog
     * @param {string} username - Username to log out
     * @param {Function} onConfirm - Callback when user confirms logout
     */
    logoutConfirm: (username, onConfirm) => {
      toast.warning(`Log off ${username}?`, {
        title: 'Log Off Windows',
        icon: TOAST_ICONS.logout,
        persistent: true,
        actions: [
          {
            label: 'Yes',
            onClick: onConfirm,
            variant: 'primary'
          },
          {
            label: 'No',
            closeOnClick: true
          }
        ]
      })
    },

    /**
     * Show a shutdown confirmation dialog
     * @param {Function} onConfirm - Callback when user confirms shutdown
     */
    shutdownConfirm: (onConfirm) => {
      toast.warning('Are you sure you want to shut down Windows?', {
        title: 'Shut Down Windows',
        icon: TOAST_ICONS.shutdown,
        persistent: true,
        actions: [
          {
            label: 'Yes',
            onClick: onConfirm,
            variant: 'primary'
          },
          {
            label: 'No',
            closeOnClick: true
          }
        ]
      })
    },

    /**
     * Show a help information notification
     * @param {string} content - Help content to display
     */
    helpInfo: (content) => {
      toast.info(content, {
        title: 'Help',
        icon: TOAST_ICONS.info,
        duration: 8000
      })
    },

    /**
     * Show a settings information notification
     */
    settingsInfo: () => {
      toast.info('Settings panel coming soon!', {
        title: 'Settings',
        icon: TOAST_ICONS.system,
        duration: 3000
      })
    }
  }
}

/**
 * Legacy alert replacement - shows a toast notification
 * @param {string} message - Alert message to display
 * @param {string} [type='info'] - Toast type (info, success, warning, error)
 * @deprecated Use toast.info(), toast.success(), etc. instead
 */
export const showAlert = (message, type = 'info') => {
  toast[type](message)
}

/**
 * Enhanced confirmation dialog with Yes/No buttons
 * @param {string} message - Confirmation message to display
 * @param {Function} onConfirm - Callback when user confirms (clicks OK)
 * @param {Function} onCancel - Callback when user cancels
 */
export const showConfirm = (message, onConfirm, onCancel) => {
  toast.warning(message, {
    title: 'Confirm',
    icon: '❓',
    persistent: true,
    actions: [
      {
        label: 'OK',
        onClick: onConfirm,
        variant: 'primary'
      },
      {
        label: 'Cancel',
        onClick: onCancel,
        closeOnClick: true
      }
    ]
  })
}

/**
 * Modal dialog utilities for more complex interactions
 * @namespace dialog
 */
export const dialog = {
  /**
   * Show an informational modal dialog
   * @param {string} title - Dialog title
   * @param {string} message - Dialog message
   * @param {Object} [options={}] - Additional dialog options
   */
  info: (title, message, options = {}) => dialogManager.info(title, message, options),

  /**
   * Show a properties dialog for an item
   * @param {string} title - Dialog title
   * @param {Object} item - Item to show properties for
   * @param {Object} [options={}] - Additional dialog options
   */
  properties: (title, item, options = {}) => dialogManager.properties(title, item, options),

  /**
   * Show a confirmation modal dialog
   * @param {string} title - Dialog title
   * @param {string} message - Confirmation message
   * @param {Function} onConfirm - Callback when user confirms
   * @param {Function} onCancel - Callback when user cancels
   * @param {Object} [options={}] - Additional dialog options
   */
  confirm: (title, message, onConfirm, onCancel, options = {}) =>
    dialogManager.confirm(title, message, onConfirm, onCancel, options),

  /**
   * Show an error modal dialog
   * @param {string} title - Dialog title
   * @param {string} message - Error message
   * @param {Object} [options={}] - Additional dialog options
   */
  error: (title, message, options = {}) => dialogManager.error(title, message, options)
}

export { dialogManager }
export default toast