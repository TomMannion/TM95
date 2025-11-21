import React from 'react'
import {
  PropertyGrid,
  PropertyRow,
  PropertyLabel,
  PropertyValue
} from '../../../styles/Properties.styles'
import { Checkmark } from '../../../../../shared/ui/Windows95Icons'

/**
 * Security tab for Properties dialog
 * Shows file permissions and security settings
 */
export default function SecurityTab({ item }) {
  return (
    <PropertyGrid>
      <PropertyRow>
        <PropertyLabel>Owner:</PropertyLabel>
        <PropertyValue>Current User</PropertyValue>
      </PropertyRow>

      <PropertyRow>
        <PropertyLabel>Read:</PropertyLabel>
        <PropertyValue><Checkmark size="12px" /> Allowed</PropertyValue>
      </PropertyRow>

      <PropertyRow>
        <PropertyLabel>Write:</PropertyLabel>
        <PropertyValue>{item?.isApp ? '✗ System File' : <><Checkmark size="12px" /> Allowed</>}</PropertyValue>
      </PropertyRow>

      <PropertyRow>
        <PropertyLabel>Execute:</PropertyLabel>
        <PropertyValue>{item?.isApp ? <><Checkmark size="12px" /> Allowed</> : '✗ Not Executable'}</PropertyValue>
      </PropertyRow>
    </PropertyGrid>
  )
}
