import { SYSTEM_ICONS } from '../../config/ui/iconRegistry'
import { renderIcon } from '@/utils'

// Global dialog state management
let dialogId = 0
let dialogListeners = []

export const dialogManager = {
  addListener: (callback) => {
    dialogListeners.push(callback)
    return () => {
      dialogListeners = dialogListeners.filter(listener => listener !== callback)
    }
  },

  notify: (dialogs) => {
    dialogListeners.forEach(listener => listener(dialogs))
  },

  dialogs: [],

  show: (options) => {
    const id = ++dialogId
    const dialog = {
      id,
      ...options,
      timestamp: Date.now()
    }

    dialogManager.dialogs.push(dialog)
    dialogManager.notify([...dialogManager.dialogs])
    return id
  },

  close: (id) => {
    const dialogIndex = dialogManager.dialogs.findIndex(d => d.id === id)
    if (dialogIndex >= 0) {
      dialogManager.dialogs[dialogIndex].isClosing = true
      dialogManager.notify([...dialogManager.dialogs])

      setTimeout(() => {
        dialogManager.dialogs = dialogManager.dialogs.filter(d => d.id !== id)
        dialogManager.notify([...dialogManager.dialogs])
      }, 200)
    }
  },

  // Convenience methods
  info: (title, message, options = {}) => {
    return dialogManager.show({
      type: 'info',
      title,
      message,
      icon: '💡',
      ...options
    })
  },

  properties: (title, item, options = {}) => {
    return dialogManager.show({
      type: 'properties',
      title,
      item,
      icon: '📋',
      ...options
    })
  },

  confirm: (title, message, onConfirm, onCancel, options = {}) => {
    return dialogManager.show({
      type: 'confirm',
      title,
      message,
      icon: renderIcon(SYSTEM_ICONS.question, 32),
      onConfirm,
      onCancel,
      ...options
    })
  },

  multiConfirm: (title, steps, onConfirm, onCancel, options = {}) => {
    return dialogManager.show({
      type: 'multiConfirm',
      title,
      steps, // Array of { message, icon } objects
      currentStep: 0,
      icon: renderIcon(SYSTEM_ICONS.question, 32),
      onConfirm,
      onCancel,
      ...options
    })
  },

  error: (title, message, options = {}) => {
    return dialogManager.show({
      type: 'error',
      title,
      message,
      icon: '❌',
      ...options
    })
  }
}
