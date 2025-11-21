import React from 'react'
import {
  HeaderSection,
  MainIcon,
  MessageArea,
  MessageTitle
} from '../../../styles/InfoDialog.styles'
import {
  PropertyGrid,
  PropertyRow,
  PropertyLabel,
  PropertyValue
} from '../../../styles/Properties.styles'
import {
  getFileIcon,
  getFileTypeDescription,
  formatFileSize,
  formatDate
} from '../../../utils/fileUtils'
import { renderIcon } from '@/utils'

/**
 * General tab for Properties dialog
 * Shows file/folder metadata and properties
 */
export default function GeneralTab({ item }) {
  return (
    <>
      <HeaderSection>
        <MainIcon>{renderIcon(getFileIcon(item), 32)}</MainIcon>
        <MessageArea>
          <MessageTitle>{item?.name}</MessageTitle>
          <div style={{ color: '#666', fontSize: '10px' }}>
            {getFileTypeDescription(item)}
          </div>
        </MessageArea>
      </HeaderSection>

      <PropertyGrid>
        <PropertyRow>
          <PropertyLabel>Type:</PropertyLabel>
          <PropertyValue>{getFileTypeDescription(item)}</PropertyValue>
        </PropertyRow>

        {!item?.isApp && item?.type !== 'Desktop' && (
          <>
            <PropertyRow>
              <PropertyLabel>Location:</PropertyLabel>
              <PropertyValue>{item?.path?.split('/').slice(0, -1).join('/') || 'C:/'}</PropertyValue>
            </PropertyRow>

            <PropertyRow>
              <PropertyLabel>Size:</PropertyLabel>
              <PropertyValue>{formatFileSize(item?.size)}</PropertyValue>
            </PropertyRow>
          </>
        )}

        {item?.type === 'Desktop' && (
          <PropertyRow>
            <PropertyLabel>Items:</PropertyLabel>
            <PropertyValue>{item?.size} files and shortcuts</PropertyValue>
          </PropertyRow>
        )}

        {(item?.created || item?.modified) && (
          <>
            <PropertyRow>
              <PropertyLabel>Created:</PropertyLabel>
              <PropertyValue>{formatDate(item?.created)}</PropertyValue>
            </PropertyRow>

            <PropertyRow>
              <PropertyLabel>Modified:</PropertyLabel>
              <PropertyValue>{formatDate(item?.modified)}</PropertyValue>
            </PropertyRow>
          </>
        )}

        {item?.isApp && (
          <>
            <PropertyRow>
              <PropertyLabel>Category:</PropertyLabel>
              <PropertyValue>{item?.category || 'Unknown'}</PropertyValue>
            </PropertyRow>

            <PropertyRow>
              <PropertyLabel>App ID:</PropertyLabel>
              <PropertyValue>{item?.appId}</PropertyValue>
            </PropertyRow>
          </>
        )}
      </PropertyGrid>
    </>
  )
}
