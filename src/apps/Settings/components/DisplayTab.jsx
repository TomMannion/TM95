import styled from 'styled-components'
import { useDesktopStore } from '@/stores'
import BackgroundSettings from '../../../components/settings/BackgroundSettings/BackgroundSettings'

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`

const GroupBox = styled.fieldset`
  border: 2px groove #c0c0c0;
  padding: 8px;
  margin-bottom: 12px;
  background: #c0c0c0;
`

const Legend = styled.legend`
  padding: 0 4px;
  font-weight: bold;
  font-size: 11px;
`

const SettingRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
`

const Label = styled.label`
  font-size: 11px;
  min-width: 100px;
`

const Select = styled.select`
  padding: 2px 4px;
  font-size: 11px;
  font-family: 'MS Sans Serif', Arial, sans-serif;
  border: 2px inset #dfdfdf;
  background: #fff;
  color: #000;
  min-width: 150px;

  &:focus {
    outline: 1px dotted #000;
    outline-offset: -4px;
  }
`

function DisplayTab() {
  // Subscribe to store state
  const background = useDesktopStore((state) => state.background)
  const screensaverTimeout = useDesktopStore((state) => state.screensaverTimeout)
  const setDesktopBackground = useDesktopStore((state) => state.setDesktopBackground)
  const setScreensaverTimeout = useDesktopStore((state) => state.setScreensaverTimeout)

  const handleBackgroundChange = async (backgroundValue, backgroundType = 'color', repeatMode = 'cover') => {
    try {
      await setDesktopBackground(backgroundValue, backgroundType, repeatMode)
    } catch (_error) {
      // Silent failure
    }
  }

  const handleScreensaverTimeoutChange = async (e) => {
    const timeout = parseInt(e.target.value)
    await setScreensaverTimeout(timeout)
  }

  return (
    <Container>
      <BackgroundSettings
        currentBackground={background}
        onBackgroundChange={handleBackgroundChange}
      />

      <GroupBox>
        <Legend>Screensaver</Legend>
        <SettingRow>
          <Label htmlFor="screensaver-timeout">Activate after:</Label>
          <Select
            id="screensaver-timeout"
            value={screensaverTimeout}
            onChange={handleScreensaverTimeoutChange}
          >
            <option value={15000}>15 seconds</option>
            <option value={30000}>30 seconds</option>
            <option value={60000}>1 minute</option>
            <option value={120000}>2 minutes</option>
            <option value={300000}>5 minutes</option>
            <option value={600000}>10 minutes</option>
            <option value={900000}>15 minutes</option>
            <option value={1800000}>30 minutes</option>
          </Select>
        </SettingRow>
      </GroupBox>
    </Container>
  )
}

export default DisplayTab
