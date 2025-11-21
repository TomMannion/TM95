import { useState, useEffect, useCallback } from 'react'
import styled from 'styled-components'
import { Button } from '../../shared/ui'
import { renderIcon } from '@/utils'
import {
  Windows95Panel,
  Windows95CloseButton,
  slideIn,
  slideOut
} from '../../../styles/windows95Components'

const ToastContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: ${props => props.theme.zIndex.modal + 10};
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
`

const ToastItem = styled(Windows95Panel)`
  min-width: 300px;
  max-width: 400px;
  pointer-events: auto;
  animation: ${props => props.$isExiting ? slideOut : slideIn} 0.3s ease-out;
  animation-fill-mode: forwards;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);

  &.error {
    border-color: #ff0000;
    background: #ffe0e0;
  }

  &.success {
    border-color: #00ff00;
    background: #e0ffe0;
  }

  &.warning {
    border-color: #ffff00;
    background: #ffffe0;
  }

  &.info {
    border-color: #0000ff;
    background: #e0e0ff;
  }
`

const ToastHeader = styled.div`
  background: linear-gradient(90deg, #000080 0%, #0000ff 100%);
  color: white;
  padding: 2px 6px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10px;
  
  &.error {
    background: linear-gradient(90deg, #800000 0%, #ff0000 100%);
  }
  
  &.success {
    background: linear-gradient(90deg, #008000 0%, #00ff00 100%);
    color: black;
  }
  
  &.warning {
    background: linear-gradient(90deg, #808000 0%, #ffff00 100%);
    color: black;
  }
  
  &.info {
    background: linear-gradient(90deg, #000080 0%, #0000ff 100%);
  }
`

const ToastIcon = styled.span`
  font-size: 12px;
  margin-right: 4px;
`

const ToastTitle = styled.span`
  flex: 1;
`

const ToastContent = styled.div`
  padding: 8px;
  line-height: 1.4;
  word-wrap: break-word;
`

const ToastActions = styled.div`
  padding: 4px 8px;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  border-top: 1px solid #808080;
  background: #f0f0f0;
`

const ToastButton = styled(Button)`
  font-size: 10px;
  padding: 2px 8px;
  min-width: 50px;
`

// Toast types and their configurations
const TOAST_TYPES = {
  info: {
    icon: 'ℹ️',
    title: 'Information',
    duration: 4000
  },
  success: {
    icon: '✅',
    title: 'Success',
    duration: 3000
  },
  warning: {
    icon: '⚠️',
    title: 'Warning',
    duration: 5000
  },
  error: {
    icon: '❌',
    title: 'Error',
    duration: 7000
  }
}

// Global toast state
let toastId = 0
let toastListeners = []

// eslint-disable-next-line react-refresh/only-export-components
export const toastManager = {
  // Add a listener for toast updates
  addListener: (callback) => {
    toastListeners.push(callback)
    return () => {
      toastListeners = toastListeners.filter(listener => listener !== callback)
    }
  },

  // Notify all listeners
  notify: (toasts) => {
    toastListeners.forEach(listener => listener(toasts))
  },

  // Current toasts
  toasts: [],

  // Show a toast
  show: (message, type = 'info', options = {}) => {
    const id = ++toastId
    const config = TOAST_TYPES[type] || TOAST_TYPES.info
    
    const toast = {
      id,
      message,
      type,
      title: options.title || config.title,
      icon: options.icon || config.icon,
      duration: options.duration !== undefined ? options.duration : config.duration,
      actions: options.actions || [],
      persistent: options.persistent || false,
      timestamp: Date.now()
    }

    toastManager.toasts.push(toast)
    toastManager.notify([...toastManager.toasts])

    // Auto-remove if not persistent
    if (!toast.persistent && toast.duration > 0) {
      setTimeout(() => {
        toastManager.remove(id)
      }, toast.duration)
    }

    return id
  },

  // Remove a toast
  remove: (id) => {
    const toastIndex = toastManager.toasts.findIndex(toast => toast.id === id)
    if (toastIndex >= 0) {
      // Mark as exiting first
      toastManager.toasts[toastIndex].isExiting = true
      toastManager.notify([...toastManager.toasts])
      
      // Remove after animation
      setTimeout(() => {
        toastManager.toasts = toastManager.toasts.filter(toast => toast.id !== id)
        toastManager.notify([...toastManager.toasts])
      }, 300)
    }
  },

  // Clear all toasts
  clear: () => {
    toastManager.toasts = []
    toastManager.notify([])
  },

  // Convenience methods
  info: (message, options) => toastManager.show(message, 'info', options),
  success: (message, options) => toastManager.show(message, 'success', options),
  warning: (message, options) => toastManager.show(message, 'warning', options),
  error: (message, options) => toastManager.show(message, 'error', options)
}

function ToastNotifications() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const unsubscribe = toastManager.addListener(setToasts)
    return unsubscribe
  }, [])

  const handleClose = useCallback((id) => {
    toastManager.remove(id)
  }, [])

  const handleAction = useCallback((action, toast) => {
    if (action.onClick) {
      action.onClick(toast)
    }
    if (action.closeOnClick !== false) {
      handleClose(toast.id)
    }
  }, [handleClose])

  return (
    <ToastContainer>
      {toasts.map(toast => (
        <ToastItem 
          key={toast.id} 
          className={toast.type}
          $isExiting={toast.isExiting}
        >
          <ToastHeader className={toast.type}>
            <ToastIcon>{renderIcon(toast.icon, 16)}</ToastIcon>
            <ToastTitle>{toast.title}</ToastTitle>
            <Windows95CloseButton onClick={() => handleClose(toast.id)}>
              ×
            </Windows95CloseButton>
          </ToastHeader>
          
          <ToastContent>
            {toast.message}
          </ToastContent>
          
          {toast.actions && toast.actions.length > 0 && (
            <ToastActions>
              {toast.actions.map((action, index) => (
                <ToastButton
                  key={index}
                  onClick={() => handleAction(action, toast)}
                  variant={action.variant || 'default'}
                >
                  {action.label}
                </ToastButton>
              ))}
            </ToastActions>
          )}
        </ToastItem>
      ))}
    </ToastContainer>
  )
}

export default ToastNotifications