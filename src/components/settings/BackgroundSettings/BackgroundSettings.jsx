import { useState, useEffect } from 'react'
import styled from 'styled-components'
import { Button } from '../../shared/ui'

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

const RadioGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const RadioOption = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 11px;

  input[type="radio"] {
    margin: 0;
  }
`

const ColorSwatch = styled.div`
  width: 20px;
  height: 16px;
  border: 1px solid #000;
  background-color: ${props => props.$color};
  flex-shrink: 0;
`

const ButtonRow = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #808080;
`

const PreviewMonitor = styled.div`
  width: 100%;
  height: 100px;
  border: 2px inset #c0c0c0;
  padding: 8px;
  background: #c0c0c0;
  display: flex;
  align-items: center;
  justify-content: center;
`

const PreviewScreen = styled.div`
  width: calc(100% - 16px);
  height: calc(100% - 16px);
  border: 1px solid #000;
  background-color: ${props => props.$backgroundType === 'color' ? props.$backgroundValue : '#000'};
  ${props => props.$backgroundType === 'image' && props.$backgroundValue && `
    background-image: url(${props.$backgroundValue});
    background-size: ${props.$repeatMode === 'cover' ? 'cover' :
                       props.$repeatMode === 'center' ? 'auto' :
                       props.$repeatMode === 'tile-small' ? '50px' :
                       props.$repeatMode === 'tile-medium' ? '100px' :
                       props.$repeatMode === 'tile-large' ? '200px' : 'cover'};
    background-position: center;
    background-repeat: ${props.$repeatMode === 'center' || props.$repeatMode === 'cover' ? 'no-repeat' : 'repeat'};
  `}
`

/**
 * Shared BackgroundSettings component
 * Used by both Settings app and Properties dialog
 *
 * @param {Object} props
 * @param {Object} props.currentBackground - Current background { type, value, repeatMode }
 * @param {Function} props.onBackgroundChange - Callback (value, type, repeatMode) => void
 */
function BackgroundSettings({ currentBackground, onBackgroundChange }) {
  const [selectedColor, setSelectedColor] = useState(
    currentBackground?.type === 'color' ? currentBackground.value : '#008080'
  )
  const [selectedImage, setSelectedImage] = useState(
    currentBackground?.type === 'image' ? currentBackground.value : null
  )
  const [backgroundType, setBackgroundType] = useState(currentBackground?.type || 'color')
  const [imageRepeatMode, setImageRepeatMode] = useState(currentBackground?.repeatMode || 'cover')

  // Update state when currentBackground prop changes
  useEffect(() => {
    if (currentBackground) {
      if (currentBackground.type === 'color') {
        setSelectedColor(currentBackground.value)
        setBackgroundType('color')
      } else if (currentBackground.type === 'image') {
        setSelectedImage(currentBackground.value)
        setBackgroundType('image')
      }
      if (currentBackground.repeatMode) {
        setImageRepeatMode(currentBackground.repeatMode)
      }
    }
  }, [currentBackground])

  const predefinedColors = [
    { name: 'Teal (Default)', value: '#008080' },
    { name: 'Blue', value: '#000080' },
    { name: 'Green', value: '#008000' },
    { name: 'Red', value: '#800000' },
    { name: 'Purple', value: '#800080' },
    { name: 'Black', value: '#000000' },
    { name: 'Gray', value: '#808080' },
    { name: 'White', value: '#ffffff' }
  ]

  const handleColorSelect = (color) => {
    setSelectedColor(color)
    setBackgroundType('color')
    setSelectedImage(null)
    onBackgroundChange(color, 'color')
  }

  const handleImageUpload = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = (event) => {
      const file = event.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const imageDataUrl = e.target.result
          setSelectedImage(imageDataUrl)
          setBackgroundType('image')
          onBackgroundChange(imageDataUrl, 'image', imageRepeatMode)
        }
        reader.readAsDataURL(file)
      }
    }
    input.click()
  }

  const handleRepeatModeChange = (mode) => {
    setImageRepeatMode(mode)
    if (backgroundType === 'image' && selectedImage) {
      onBackgroundChange(selectedImage, 'image', mode)
    }
  }

  return (
    <div>
      <GroupBox>
        <Legend>Background</Legend>

        <RadioGroup>
          {predefinedColors.map((color) => (
            <RadioOption key={color.value}>
              <input
                type="radio"
                name="backgroundColor"
                checked={backgroundType === 'color' && selectedColor === color.value}
                onChange={() => handleColorSelect(color.value)}
              />
              <ColorSwatch $color={color.value} />
              <span>{color.name}</span>
            </RadioOption>
          ))}
        </RadioGroup>

        <ButtonRow>
          <Button onClick={handleImageUpload}>
            Browse...
          </Button>
        </ButtonRow>

        {backgroundType === 'image' && selectedImage && (
          <GroupBox style={{ marginTop: '12px', marginBottom: '0' }}>
            <Legend>Picture Display</Legend>
            <RadioGroup>
              <RadioOption>
                <input
                  type="radio"
                  name="imageMode"
                  checked={imageRepeatMode === 'cover'}
                  onChange={() => handleRepeatModeChange('cover')}
                />
                Stretch (Fill screen)
              </RadioOption>
              <RadioOption>
                <input
                  type="radio"
                  name="imageMode"
                  checked={imageRepeatMode === 'center'}
                  onChange={() => handleRepeatModeChange('center')}
                />
                Center
              </RadioOption>
              <RadioOption>
                <input
                  type="radio"
                  name="imageMode"
                  checked={imageRepeatMode === 'tile-small'}
                  onChange={() => handleRepeatModeChange('tile-small')}
                />
                Tile (Small)
              </RadioOption>
              <RadioOption>
                <input
                  type="radio"
                  name="imageMode"
                  checked={imageRepeatMode === 'tile-medium'}
                  onChange={() => handleRepeatModeChange('tile-medium')}
                />
                Tile (Medium)
              </RadioOption>
              <RadioOption>
                <input
                  type="radio"
                  name="imageMode"
                  checked={imageRepeatMode === 'tile-large'}
                  onChange={() => handleRepeatModeChange('tile-large')}
                />
                Tile (Large)
              </RadioOption>
            </RadioGroup>
          </GroupBox>
        )}
      </GroupBox>

      <GroupBox>
        <Legend>Preview</Legend>
        <PreviewMonitor>
          <PreviewScreen
            $backgroundValue={backgroundType === 'image' ? selectedImage : selectedColor}
            $backgroundType={backgroundType}
            $repeatMode={imageRepeatMode}
          />
        </PreviewMonitor>
      </GroupBox>
    </div>
  )
}

export default BackgroundSettings
