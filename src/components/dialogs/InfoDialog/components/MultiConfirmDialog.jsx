import React from 'react'
import {
  HeaderSection,
  MainIcon,
  MessageArea,
  MessageTitle,
  MessageText
} from '../styles/InfoDialog.styles'

/**
 * Multi-step confirmation dialog component
 * Shows a series of confirmation steps
 */
export default function MultiConfirmDialog({ dialog, currentStep }) {
  const step = dialog.steps[currentStep]

  return (
    <HeaderSection>
      <MainIcon>{step.icon || dialog.icon}</MainIcon>
      <MessageArea>
        {step.messageTitle && <MessageTitle>{step.messageTitle}</MessageTitle>}
        <MessageText>{step.message}</MessageText>
      </MessageArea>
    </HeaderSection>
  )
}
