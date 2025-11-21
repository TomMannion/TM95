import React from 'react'
import { ACTION_ICONS, SYSTEM_ICONS } from '../../../config/ui/iconRegistry'
import { renderIcon } from '@/utils'
import {
  ToolbarContainer,
  ToolbarButton
} from '../styles/sharedStyles'

const Toolbar = ({ 
  currentDir, 
  viewMode, 
  onNavigateUp, 
  onCreateFolder, 
  onViewModeChange 
}) => {
  return (
    <ToolbarContainer>
      <ToolbarButton onClick={onNavigateUp} disabled={currentDir === 'C:'}>
        {renderIcon(SYSTEM_ICONS.back, 16)} Up
      </ToolbarButton>
      <ToolbarButton onClick={onCreateFolder}>
        New Folder
      </ToolbarButton>
      
      {/* View Mode Buttons */}
      <ToolbarButton 
        $active={viewMode === 'large-icons'}
        onClick={() => onViewModeChange('large-icons')}
        title="Large Icons"
      >
        {renderIcon(ACTION_ICONS['view-large-icons'], 16)}
      </ToolbarButton>
      <ToolbarButton 
        $active={viewMode === 'small-icons'}
        onClick={() => onViewModeChange('small-icons')}
        title="Small Icons"
      >
        {renderIcon(ACTION_ICONS['view-small-icons'], 16)}
      </ToolbarButton>
      <ToolbarButton 
        $active={viewMode === 'list'}
        onClick={() => onViewModeChange('list')}
        title="List"
      >
        {renderIcon(ACTION_ICONS['view-list'], 16)}
      </ToolbarButton>
      <ToolbarButton 
        $active={viewMode === 'details'}
        onClick={() => onViewModeChange('details')}
        title="Details"
      >
        {renderIcon(ACTION_ICONS['view-details'], 16)}
      </ToolbarButton>
    </ToolbarContainer>
  )
}

export default Toolbar