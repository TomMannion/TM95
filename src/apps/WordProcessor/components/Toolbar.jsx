import { useState, useCallback, useEffect } from 'react'
import styled from 'styled-components'

const ToolbarContainer = styled.div`
  display: flex;
  align-items: center;
  padding: 4px;
  background: #c0c0c0;
  border-bottom: 1px solid #808080;
  gap: 2px;
  flex-wrap: wrap;
`

const ToolbarGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  margin-right: 8px;
  
  &:not(:last-child)::after {
    content: '';
    width: 1px;
    height: 20px;
    background: #808080;
    margin-left: 8px;
  }
`

const ToolButton = styled.button`
  width: 24px;
  height: 22px;
  border: 1px outset #c0c0c0;
  background: #c0c0c0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 12px;
  font-weight: bold;
  color: #000;
  
  &:hover {
    background: #d0d0d0;
  }
  
  &:active {
    border: 1px inset #c0c0c0;
    background: #b0b0b0;
  }
  
  &:disabled {
    color: #808080;
    cursor: not-allowed;
    background: #c0c0c0;
  }
  
  ${props => props.$active && `
    border: 1px inset #c0c0c0;
    background: #a0a0a0;
  `}
`

const Select = styled.select`
  height: 22px;
  border: 1px inset #c0c0c0;
  background: white;
  font-family: 'MS Sans Serif', sans-serif;
  font-size: 11px;
  cursor: pointer;
  
  &:disabled {
    color: #808080;
    cursor: not-allowed;
  }
`

const ColorButton = styled.button`
  width: 24px;
  height: 22px;
  border: 1px outset #c0c0c0;
  background: #c0c0c0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  
  &:hover {
    background: #d0d0d0;
  }
  
  &:active {
    border: 1px inset #c0c0c0;
    background: #b0b0b0;
  }
  
  &:disabled {
    cursor: not-allowed;
    background: #c0c0c0;
  }
  
  &::after {
    content: '';
    position: absolute;
    bottom: 2px;
    left: 2px;
    right: 2px;
    height: 3px;
    background: ${props => props.color || '#000'};
  }
`

/**
 * Windows 95 styled toolbar for Word Processor v3
 * Provides formatting controls using document.execCommand
 */
function Toolbar({ editorRef, disabled = false, onSelectionChange }) {
  const [activeFormats, setActiveFormats] = useState({})

  // Update active format states
  const updateActiveFormats = useCallback(() => {
    if (!editorRef.current) return

    try {
      const formats = {
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikeThrough: document.queryCommandState('strikeThrough'),
        justifyLeft: document.queryCommandState('justifyLeft'),
        justifyCenter: document.queryCommandState('justifyCenter'),
        justifyRight: document.queryCommandState('justifyRight'),
        justifyFull: document.queryCommandState('justifyFull'),
        insertOrderedList: document.queryCommandState('insertOrderedList'),
        insertUnorderedList: document.queryCommandState('insertUnorderedList')
      }

      setActiveFormats(formats)
    } catch (_error) {
      // Error silently handled
    }
  }, [editorRef])

  // Execute formatting command
  const execCommand = useCallback((command, value = null) => {
    if (disabled || !editorRef.current) return

    // Focus editor first
    editorRef.current.focus()

    // Execute command
    try {
      document.execCommand(command, false, value)

      // Update active formats and notify parent
      updateActiveFormats()
      if (onSelectionChange) {
        onSelectionChange()
      }
    } catch (_error) {
      // Error silently handled
    }
  }, [disabled, editorRef, onSelectionChange, updateActiveFormats])
  
  // Update active formats when editor ref changes
  useEffect(() => {
    if (editorRef.current) {
      updateActiveFormats()
    }
  }, [editorRef, updateActiveFormats])

  // Font family options
  const fontFamilies = [
    { value: 'Times New Roman', label: 'Times New Roman' },
    { value: 'Arial', label: 'Arial' },
    { value: 'Courier New', label: 'Courier New' },
    { value: 'Georgia', label: 'Georgia' },
    { value: 'Verdana', label: 'Verdana' }
  ]
  
  // Font size options
  const fontSizes = [
    { value: '1', label: '8' },
    { value: '2', label: '10' },
    { value: '3', label: '12' },
    { value: '4', label: '14' },
    { value: '5', label: '18' },
    { value: '6', label: '24' },
    { value: '7', label: '36' }
  ]

  return (
    <ToolbarContainer>
      {/* File operations */}
      <ToolbarGroup>
        <ToolButton 
          onClick={() => execCommand('undo')}
          disabled={disabled}
          title="Undo"
        >
          ↶
        </ToolButton>
        <ToolButton 
          onClick={() => execCommand('redo')}
          disabled={disabled}
          title="Redo"
        >
          ↷
        </ToolButton>
      </ToolbarGroup>
      
      {/* Font controls */}
      <ToolbarGroup>
        <Select 
          disabled={disabled}
          onChange={(e) => execCommand('fontName', e.target.value)}
          title="Font Family"
        >
          {fontFamilies.map(font => (
            <option key={font.value} value={font.value}>
              {font.label}
            </option>
          ))}
        </Select>
        
        <Select 
          disabled={disabled}
          onChange={(e) => execCommand('fontSize', e.target.value)}
          title="Font Size"
        >
          {fontSizes.map(size => (
            <option key={size.value} value={size.value}>
              {size.label}
            </option>
          ))}
        </Select>
      </ToolbarGroup>
      
      {/* Text formatting */}
      <ToolbarGroup>
        <ToolButton 
          onClick={() => execCommand('bold')}
          onMouseDown={(e) => e.preventDefault()}
          disabled={disabled}
          $active={activeFormats.bold}
          title="Bold"
        >
          B
        </ToolButton>
        <ToolButton
          onClick={() => execCommand('italic')}
          onMouseDown={(e) => e.preventDefault()}
          disabled={disabled}
          $active={activeFormats.italic}
          title="Italic"
        >
          <span style={{ fontStyle: 'italic', fontFamily: 'serif' }}>I</span>
        </ToolButton>
        <ToolButton
          onClick={() => execCommand('underline')}
          onMouseDown={(e) => e.preventDefault()}
          disabled={disabled}
          $active={activeFormats.underline}
          title="Underline"
        >
          <span style={{ textDecoration: 'underline' }}>U</span>
        </ToolButton>
        <ToolButton
          onClick={() => execCommand('strikeThrough')}
          onMouseDown={(e) => e.preventDefault()}
          disabled={disabled}
          $active={activeFormats.strikeThrough}
          title="Strikethrough"
        >
          <span style={{ textDecoration: 'line-through' }}>S</span>
        </ToolButton>
      </ToolbarGroup>
      
      {/* Text alignment */}
      <ToolbarGroup>
        <ToolButton
          onClick={() => execCommand('justifyLeft')}
          onMouseDown={(e) => e.preventDefault()}
          disabled={disabled}
          $active={activeFormats.justifyLeft}
          title="Align Left"
        >
          ◧
        </ToolButton>
        <ToolButton
          onClick={() => execCommand('justifyCenter')}
          onMouseDown={(e) => e.preventDefault()}
          disabled={disabled}
          $active={activeFormats.justifyCenter}
          title="Center"
        >
          ▬
        </ToolButton>
        <ToolButton
          onClick={() => execCommand('justifyRight')}
          onMouseDown={(e) => e.preventDefault()}
          disabled={disabled}
          $active={activeFormats.justifyRight}
          title="Align Right"
        >
          ◨
        </ToolButton>
        <ToolButton
          onClick={() => execCommand('justifyFull')}
          onMouseDown={(e) => e.preventDefault()}
          disabled={disabled}
          $active={activeFormats.justifyFull}
          title="Justify"
        >
          ▣
        </ToolButton>
      </ToolbarGroup>
      
      {/* Lists */}
      <ToolbarGroup>
        <ToolButton 
          onClick={() => execCommand('insertUnorderedList')}
          onMouseDown={(e) => e.preventDefault()}
          disabled={disabled}
          $active={activeFormats.insertUnorderedList}
          title="Bullet List"
        >
          •
        </ToolButton>
        <ToolButton 
          onClick={() => execCommand('insertOrderedList')}
          onMouseDown={(e) => e.preventDefault()}
          disabled={disabled}
          $active={activeFormats.insertOrderedList}
          title="Numbered List"
        >
          1.
        </ToolButton>
      </ToolbarGroup>
      
      {/* Colors */}
      <ToolbarGroup>
        <ColorButton 
          onClick={() => {
            const color = prompt('Enter color (hex, rgb, or name):', '#000000')
            if (color) execCommand('foreColor', color)
          }}
          disabled={disabled}
          color="#000000"
          title="Text Color"
        >
          A
        </ColorButton>
        <ColorButton 
          onClick={() => {
            const color = prompt('Enter background color (hex, rgb, or name):', '#ffff00')
            if (color) execCommand('backColor', color)
          }}
          disabled={disabled}
          color="#ffff00"
          title="Highlight Color"
        >
          A
        </ColorButton>
      </ToolbarGroup>
      
      {/* Paragraph formatting */}
      <ToolbarGroup>
        <Select 
          disabled={disabled}
          onChange={(e) => execCommand('formatBlock', e.target.value)}
          title="Paragraph Style"
        >
          <option value="p">Normal</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="h4">Heading 4</option>
          <option value="h5">Heading 5</option>
          <option value="h6">Heading 6</option>
        </Select>
      </ToolbarGroup>
    </ToolbarContainer>
  )
}

export default Toolbar