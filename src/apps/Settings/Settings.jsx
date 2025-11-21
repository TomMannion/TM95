import { useState } from 'react'
import styled from 'styled-components'
import DisplayTab from './components/DisplayTab'
import AccountsTab from './components/AccountsTab'
import SystemTab from './components/SystemTab'
import AdvancedTab from './components/AdvancedTab'

const SettingsContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #c0c0c0;
  font-family: 'MS Sans Serif', sans-serif;
`

const TabBar = styled.div`
  display: flex;
  border-bottom: 2px solid #808080;
  background: #c0c0c0;
  padding: 0 4px;
`

const Tab = styled.button`
  padding: 6px 16px;
  border: none;
  background: ${props => props.$active ? '#c0c0c0' : '#a0a0a0'};
  border-top: 2px solid ${props => props.$active ? '#dfdfdf' : '#888'};
  border-left: 2px solid ${props => props.$active ? '#dfdfdf' : '#888'};
  border-right: 2px solid ${props => props.$active ? '#808080' : '#555'};
  border-bottom: ${props => props.$active ? 'none' : '2px solid #808080'};
  margin-right: 2px;
  margin-bottom: ${props => props.$active ? '0' : '-2px'};
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  cursor: pointer;
  position: relative;
  top: ${props => props.$active ? '2px' : '0'};

  &:hover {
    background: ${props => props.$active ? '#c0c0c0' : '#b0b0b0'};
  }

  &:focus {
    outline: 1px dotted #000;
    outline-offset: -4px;
  }
`

const TabContent = styled.div`
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  background: #c0c0c0;
`

function Settings({ windowId: _windowId }) {
  const [activeTab, setActiveTab] = useState('display')

  return (
    <SettingsContainer>
      <TabBar>
        <Tab
          $active={activeTab === 'display'}
          onClick={() => setActiveTab('display')}
        >
          Display
        </Tab>
        <Tab
          $active={activeTab === 'accounts'}
          onClick={() => setActiveTab('accounts')}
        >
          Accounts
        </Tab>
        <Tab
          $active={activeTab === 'system'}
          onClick={() => setActiveTab('system')}
        >
          System
        </Tab>
        <Tab
          $active={activeTab === 'advanced'}
          onClick={() => setActiveTab('advanced')}
        >
          Advanced
        </Tab>
      </TabBar>

      <TabContent>
        {activeTab === 'display' && <DisplayTab />}
        {activeTab === 'accounts' && <AccountsTab />}
        {activeTab === 'system' && <SystemTab />}
        {activeTab === 'advanced' && <AdvancedTab />}
      </TabContent>
    </SettingsContainer>
  )
}

export default Settings
