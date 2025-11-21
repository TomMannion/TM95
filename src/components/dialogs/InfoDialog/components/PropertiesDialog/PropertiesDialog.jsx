import React from 'react'
import {
  TabContainer,
  Tab
} from '../../styles/InfoDialog.styles'
import { GeneralTab, SecurityTab } from './tabs'

/**
 * Properties dialog component
 * Shows file/folder properties with tabbed interface
 */
export default function PropertiesDialog({ dialog, activeTab, onTabChange }) {
  const { item } = dialog

  return (
    <>
      <TabContainer>
        <Tab
          $active={activeTab === 'general'}
          onClick={() => onTabChange(dialog.id, 'general')}
        >
          General
        </Tab>
        <Tab
          $active={activeTab === 'security'}
          onClick={() => onTabChange(dialog.id, 'security')}
        >
          Security
        </Tab>
      </TabContainer>

      {activeTab === 'general' && <GeneralTab item={item} />}
      {activeTab === 'security' && <SecurityTab item={item} />}
    </>
  )
}
