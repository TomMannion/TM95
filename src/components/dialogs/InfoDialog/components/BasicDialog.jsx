import React from 'react'
import {
  HeaderSection,
  MainIcon,
  MessageArea,
  MessageTitle,
  MessageText
} from '../styles/InfoDialog.styles'

/**
 * Basic dialog component
 * Simple message dialog with icon and text
 */
export default function BasicDialog({ dialog }) {
  return (
    <HeaderSection>
      <MainIcon>{dialog.icon}</MainIcon>
      <MessageArea>
        {dialog.messageTitle && <MessageTitle>{dialog.messageTitle}</MessageTitle>}
        <MessageText>{dialog.message}</MessageText>
      </MessageArea>
    </HeaderSection>
  )
}
