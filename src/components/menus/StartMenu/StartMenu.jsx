import React, { useMemo } from 'react'
import styled from 'styled-components'
import { List } from '@react95/core'
import { useUserStore } from '@/stores'
import { getAllApps } from '../../../apps/AppRegistry'
import { dialogManager } from '../../../services/ui/dialogManager'
import { getAppIcon, MENU_ICONS, SYSTEM_ICONS } from '../../../config/ui/iconRegistry'
import { renderIcon } from '@/utils'
import Submenu from './Submenu'
import {
  Windows95Panel,
  Windows95MenuSeparator
} from '../../../styles/windows95Components'
import CRTLogo from '../../screens/LoginScreen/CRTLogo'

const StartMenuContainer = styled(Windows95Panel)`
  position: fixed;
  bottom: ${props => props.theme.sizes.taskbarHeight}px;
  left: 0;
  width: 200px;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  z-index: ${props => props.theme.zIndex.menu + 1};
`

const StartMenuHeader = styled.div`
  background: linear-gradient(90deg, #000080 0%, #0000ff 100%);
  color: white;
  padding: 4px 8px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 4px;
`

const StartMenuContent = styled.div`
  padding: 2px;
`

const MenuItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 8px;
  cursor: pointer;
  font-size: 11px;
  
  &:hover {
    background: #0000ff;
    color: white;
  }
`

const MenuIcon = styled.span`
  font-size: 16px;
  min-width: 20px;
  width: 20px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`

const SubMenuLabel = styled.div`
  padding: 4px 8px;
  font-weight: bold;
  color: #808080;
  font-size: 10px;
  text-transform: uppercase;
`

function StartMenu({ isOpen, onClose, onShowShutdown }) {
  const { launchApp, currentUser, logoutUser } = useUserStore()

  const apps = useMemo(() => getAllApps(), [])

  const categorizedApps = useMemo(() => ({
    Accessories: apps.filter(app => app.category === 'Accessories'),
    System: apps.filter(app => app.category === 'System'),
    Games: apps.filter(app => app.category === 'Games')
  }), [apps])

  const handleAppLaunch = async (appId) => {
    try {
      await launchApp(appId)
      onClose()
    } catch (error) {
      dialogManager.error(
        'Application Error',
        `Failed to launch application: ${error.message || 'Unknown error'}`
      )
      // Keep menu open on error so user can try again
    }
  }

  const handleShutdown = () => {
    onShowShutdown()
    onClose()
  }

  const handleLogout = () => {
    logoutUser()
    onClose()
  }

  if (!isOpen) return null

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 999
        }}
        onClick={onClose}
      />
      
      <StartMenuContainer onClick={(e) => e.stopPropagation()}>
        <StartMenuHeader>
          <CRTLogo size={20} />
          {currentUser?.username || 'TM95'}
        </StartMenuHeader>

        <StartMenuContent role="menu">
          <Submenu
            icon={renderIcon(MENU_ICONS.programs, 16)}
            label="Programs"
            items={categorizedApps.Accessories.map(app => ({
              id: app.id,
              name: app.name,
              icon: renderIcon(getAppIcon(app.id), 16),
              label: app.name
            }))}
            onItemClick={(item) => handleAppLaunch(item.id)}
          />

          <Submenu
            icon={renderIcon(MENU_ICONS.games, 16)}
            label="Games"
            items={categorizedApps.Games.map(app => ({
              id: app.id,
              name: app.name,
              icon: renderIcon(getAppIcon(app.id), 16),
              label: app.name
            }))}
            onItemClick={(item) => handleAppLaunch(item.id)}
          />

          <Windows95MenuSeparator />

          {categorizedApps.System.map(app => (
            <MenuItem
              key={app.id}
              role="menuitem"
              onClick={() => handleAppLaunch(app.id)}
            >
              <MenuIcon>{renderIcon(getAppIcon(app.id), 16)}</MenuIcon>
              {app.name}
            </MenuItem>
          ))}

          <Windows95MenuSeparator />

          <MenuItem
            role="menuitem"
            onClick={() => dialogManager.info('Help', 'TM95 Desktop\n\nUse the Start menu to launch applications, manage files, and customize your desktop.\n\nPress F1 in any application for context-sensitive help.')}
          >
            <MenuIcon>{renderIcon(MENU_ICONS.help, 16)}</MenuIcon>
            Help
          </MenuItem>

          <Windows95MenuSeparator />

          <MenuItem role="menuitem" onClick={handleLogout}>
            <MenuIcon>{renderIcon(MENU_ICONS.logoff, 16)}</MenuIcon>
            Log Off {currentUser?.username}...
          </MenuItem>

          <MenuItem role="menuitem" onClick={handleShutdown}>
            <MenuIcon>{renderIcon(MENU_ICONS.shutdown, 16)}</MenuIcon>
            Shut Down...
          </MenuItem>
        </StartMenuContent>
      </StartMenuContainer>
    </>
  )
}

export default StartMenu