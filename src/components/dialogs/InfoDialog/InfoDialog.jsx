import React, { useState, useEffect, useRef } from 'react'
import {
  Windows95Dialog,
  Windows95Overlay
} from '../../../styles/windows95Components'
import TitleBar from '../../core/Window/TitleBar'
import { dialogManager } from '../../../services/ui/dialogManager'
import {
  ContentArea,
  ButtonRow,
  DialogButton
} from './styles/InfoDialog.styles'
import {
  PropertiesDialog,
  BasicDialog,
  MultiConfirmDialog
} from './components'

function InfoDialog() {
  const [dialogs, setDialogs] = useState([])
  const [dialogTabs, setDialogTabs] = useState({}) // Track active tab for each dialog
  const [multiConfirmSteps, setMultiConfirmSteps] = useState({}) // Track current step for multi-confirm dialogs
  const [dialogPositions, setDialogPositions] = useState({}) // Track dialog positions for dragging
  const dragStatesRef = useRef({}) // Track drag state for each dialog

  useEffect(() => {
    const unsubscribe = dialogManager.addListener(setDialogs)
    return unsubscribe
  }, [])

  const handleClose = (dialog) => {
    if (dialog.onCancel) {
      dialog.onCancel()
    }
    // Clean up all dialog-specific state when dialog closes
    setDialogTabs(prev => {
      const newTabs = { ...prev }
      delete newTabs[dialog.id]
      return newTabs
    })
    setMultiConfirmSteps(prev => {
      const newSteps = { ...prev }
      delete newSteps[dialog.id]
      return newSteps
    })
    setDialogPositions(prev => {
      const newPositions = { ...prev }
      delete newPositions[dialog.id]
      return newPositions
    })
    // Clean up drag state
    if (dragStatesRef.current[dialog.id]) {
      delete dragStatesRef.current[dialog.id]
    }
    dialogManager.close(dialog.id)
  }

  // Multi-confirm step management
  const getCurrentStep = (dialogId) => {
    return multiConfirmSteps[dialogId] || 0
  }

  const advanceStep = (dialogId) => {
    setMultiConfirmSteps(prev => ({
      ...prev,
      [dialogId]: (prev[dialogId] || 0) + 1
    }))
  }

  const setActiveTab = (dialogId, tab) => {
    setDialogTabs(prev => ({
      ...prev,
      [dialogId]: tab
    }))
  }

  const getActiveTab = (dialogId) => {
    return dialogTabs[dialogId] || 'general'
  }

  const renderDialogContent = (dialog) => {
    switch (dialog.type) {
      case 'properties':
        return (
          <PropertiesDialog
            dialog={dialog}
            activeTab={getActiveTab(dialog.id)}
            onTabChange={setActiveTab}
          />
        )
      case 'multiConfirm':
        return (
          <MultiConfirmDialog
            dialog={dialog}
            currentStep={getCurrentStep(dialog.id)}
          />
        )
      default:
        return <BasicDialog dialog={dialog} />
    }
  }

  const renderDialogButtons = (dialog) => {
    switch (dialog.type) {
      case 'multiConfirm': {
        const currentStep = getCurrentStep(dialog.id)
        const isLastStep = currentStep === dialog.steps.length - 1

        return (
          <>
            <DialogButton
              onClick={() => {
                if (isLastStep) {
                  // On last step, execute the confirm action and close
                  if (dialog.onConfirm) dialog.onConfirm()
                  dialogManager.close(dialog.id)
                } else {
                  // Otherwise, advance to next step
                  advanceStep(dialog.id)
                }
              }}
            >
              {isLastStep ? 'Yes' : 'Yes'}
            </DialogButton>
            <DialogButton onClick={() => handleClose(dialog)}>
              No
            </DialogButton>
          </>
        )
      }
      case 'confirm':
        return (
          <>
            <DialogButton
              onClick={() => {
                if (dialog.onConfirm) dialog.onConfirm()
                dialogManager.close(dialog.id)
              }}
            >
              Yes
            </DialogButton>
            <DialogButton onClick={() => handleClose(dialog)}>
              No
            </DialogButton>
          </>
        )
      case 'properties':
        return (
          <DialogButton onClick={() => dialogManager.close(dialog.id)}>
            OK
          </DialogButton>
        )
      default:
        return (
          <DialogButton onClick={() => dialogManager.close(dialog.id)}>
            OK
          </DialogButton>
        )
    }
  }

  // Handle dragging for multiple dialogs
  const handleMouseDown = (dialogId, e) => {
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('select')) {
      return // Don't drag if clicking on interactive elements
    }

    const dialog = document.getElementById(`dialog-${dialogId}`)
    if (!dialog) return

    const rect = dialog.getBoundingClientRect()
    dragStatesRef.current[dialogId] = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      initialX: rect.left,
      initialY: rect.top
    }

    e.preventDefault()
  }

  const handleMouseMove = (e) => {
    Object.keys(dragStatesRef.current).forEach(dialogId => {
      const state = dragStatesRef.current[dialogId]
      if (state && state.isDragging) {
        const dx = e.clientX - state.startX
        const dy = e.clientY - state.startY

        setDialogPositions(prev => ({
          ...prev,
          [dialogId]: {
            x: state.initialX + dx,
            y: state.initialY + dy
          }
        }))
      }
    })
  }

  const handleMouseUp = () => {
    Object.keys(dragStatesRef.current).forEach(dialogId => {
      if (dragStatesRef.current[dialogId]) {
        dragStatesRef.current[dialogId].isDragging = false
      }
    })
  }

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  if (dialogs.length === 0) return null

  return (
    <>
      {dialogs.map(dialog => {
        const position = dialogPositions[dialog.id] || {
          x: window.innerWidth / 2 - 200,
          y: window.innerHeight / 2 - 150
        }

        return (
          <React.Fragment key={dialog.id}>
            <Windows95Overlay onClick={() => handleClose(dialog)} />
            <Windows95Dialog
              id={`dialog-${dialog.id}`}
              style={{
                position: 'fixed',
                left: `${position.x}px`,
                top: `${position.y}px`,
                zIndex: 10000
              }}
            >
              <TitleBar
                title={dialog.title}
                onClose={() => handleClose(dialog)}
                onMouseDown={(e) => handleMouseDown(dialog.id, e)}
              />

              <ContentArea>
                {renderDialogContent(dialog)}

                <ButtonRow>
                  {renderDialogButtons(dialog)}
                </ButtonRow>
              </ContentArea>
            </Windows95Dialog>
          </React.Fragment>
        )
      })}
    </>
  )
}

export default InfoDialog
