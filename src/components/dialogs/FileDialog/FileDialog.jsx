import { useState, useEffect } from 'react'
import styled from 'styled-components'
import { Button, MenuList, MenuListItem, Windows95Dropdown } from '../../shared/ui'
import { useFileSystemStore } from '@/stores'
import { getFileIcon, getFolderIcon, SYSTEM_ICONS } from '../../../config/ui/iconRegistry'
import { renderIcon } from '@/utils'
import {
  Windows95Dialog,
  Windows95Overlay,
  Windows95Input
} from '../../../styles/windows95Components'
import { useManualDrag } from '@/hooks'
import TitleBar from '../../core/Window/TitleBar'

const DialogContent = styled.div`
  padding: 8px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const PathSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const PathToolbar = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`

const UpButton = styled.button`
  padding: 2px 8px;
  background: #c0c0c0;
  border: 1px solid;
  border-color: #ffffff #808080 #808080 #ffffff;
  font-size: 11px;
  font-family: "MS Sans Serif", sans-serif;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  height: 22px;

  &:hover {
    background: #ddd;
  }

  &:active {
    border-color: #808080 #ffffff #ffffff #808080;
    background: #aaa;
  }

  &:disabled {
    color: #808080;
    cursor: default;

    &:hover {
      background: #c0c0c0;
    }
  }
`

const PathBar = styled.div`
  background: white;
  border: 1px inset #c0c0c0;
  padding: 2px 4px;
  font-size: 11px;
  flex: 1;
`

const FileListContainer = styled.div`
  flex: 1;
  border: 1px inset #c0c0c0;
  background: white;
  min-height: 200px;
`

const FileList = styled.div`
  height: 100%;
  overflow-y: auto;
`

const FileItem = styled.div`
  padding: 2px 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-family: 'MS Sans Serif', sans-serif;
  white-space: nowrap;
  overflow: hidden;
  color: #000;

  &:hover {
    background: #0000ff;
    color: white;
  }

  ${props => props.selected && `
    background: #0000ff;
    color: white;
  `}
`

const FileIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;

  svg, img {
    max-width: 16px;
    max-height: 16px;
  }
`

const BottomSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const InputRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`

const Label = styled.label`
  min-width: 80px;
  font-size: 11px;
`

const ButtonRow = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
`

function FileDialog({
  isOpen,
  onClose,
  onConfirm,
  mode = 'open', // 'open' or 'save'
  title = '',
  defaultFileName = '',
  fileTypes = [{ label: 'Text Files (*.txt)', extension: 'txt' }]
}) {
  const {
    listDirectory,
    fileSystem
  } = useFileSystemStore()

  const [currentDir, setCurrentDir] = useState('C:/Desktop')
  const [files, setFiles] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [fileName, setFileName] = useState(defaultFileName)
  const [selectedFileType, setSelectedFileType] = useState(fileTypes[0])

  // Use manual drag hook for dialog dragging
  const { position, dragHandlers, hasPosition } = useManualDrag()

  useEffect(() => {
    if (isOpen) {
      const loadDirectory = (path) => {
        try {
          const dirContents = listDirectory(path)
          setFiles(dirContents)
        } catch (_error) {
          setFiles([])
        }
      }
      loadDirectory(currentDir)
    }
  }, [isOpen, currentDir, listDirectory, fileSystem])
  
  const handleFileClick = (file) => {
    if (file.type === 'folder' || file.type === 'drive') {
      // Navigate to folder or drive
      const newPath = file.path
      setCurrentDir(newPath)
      setSelectedFile(null)
    } else {
      // Select file
      setSelectedFile(file)
      if (mode === 'open') {
        setFileName(file.name)
      }
    }
  }
  
  const handleFileDoubleClick = (file) => {
    if (file.type === 'folder' || file.type === 'drive') {
      handleFileClick(file)
    } else if (mode === 'open') {
      handleConfirm()
    }
  }
  
  const navigateUp = () => {
    // If at root (empty string), can't go up
    if (currentDir === '') return

    const pathParts = currentDir.split('/').filter(Boolean)
    if (pathParts.length > 1) {
      const parentPath = pathParts.slice(0, -1).join('/')
      setCurrentDir(parentPath)
    } else if (pathParts.length === 1 && currentDir === 'C:') {
      // Going from C: back to root
      setCurrentDir('')
    }
  }
  
  const handleConfirm = () => {
    if (mode === 'save') {
      const fullFileName = fileName.includes('.')
        ? fileName
        : `${fileName}.${selectedFileType.extension}`

      const filePath = `${currentDir}/${fullFileName}`
      onConfirm(filePath, fullFileName)
    } else {
      // Open mode: return path and name
      if (selectedFile) {
        onConfirm(selectedFile.path, selectedFile.name)
      }
    }
    onClose()
  }
  
  const getIcon = (file) => {
    if (file.type === 'drive') {
      return renderIcon(getFolderIcon('closed', 'drive'), 16)
    }
    if (file.type === 'folder') {
      return renderIcon(getFolderIcon('closed'), 16)
    }
    return renderIcon(getFileIcon(file.name), 16)
  }

  if (!isOpen) return null
  
  return (
    <Windows95Overlay $zIndex={10000} style={{ pointerEvents: 'auto' }}>
      <Windows95Dialog
        $minWidth="500px"
        $maxWidth="600px"
        style={{
          pointerEvents: 'auto',
          position: hasPosition ? 'fixed' : 'relative',
          left: hasPosition ? `${position.x}px` : 'auto',
          top: hasPosition ? `${position.y}px` : 'auto',
          transform: hasPosition ? 'none' : 'none'
        }}
      >
        <TitleBar
          title={title || (mode === 'save' ? 'Save As' : 'Open')}
          isActive={true}
          canMinimize={false}
          canMaximize={false}
          canClose={true}
          onClose={onClose}
          dragProps={{
            onMouseDown: dragHandlers.onMouseDown
          }}
        />
        
        <DialogContent>
          <PathSection>
            <Label>Look in:</Label>
            <PathToolbar>
              <UpButton
                onClick={navigateUp}
                disabled={currentDir === ''}
              >
                {renderIcon(SYSTEM_ICONS.back, 16)}
              </UpButton>
              <PathBar>{currentDir || 'My Computer'}</PathBar>
            </PathToolbar>
          </PathSection>
          
          <FileListContainer>
            <FileList>
              {files.map((file, index) => (
                <FileItem
                  key={index}
                  selected={selectedFile?.path === file.path}
                  onClick={() => handleFileClick(file)}
                  onDoubleClick={() => handleFileDoubleClick(file)}
                >
                  <FileIcon>{getIcon(file)}</FileIcon>
                  {file.name}
                </FileItem>
              ))}
            </FileList>
          </FileListContainer>
          
          <BottomSection>
            <InputRow>
              <Label>File name:</Label>
              <Windows95Input
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                onKeyPress={(e) => e.stopPropagation()}
                onKeyUp={(e) => e.stopPropagation()}
                autoFocus
                style={{ flex: 1 }}
              />
            </InputRow>

            <InputRow>
              <Label>{mode === 'save' ? 'Save as type:' : 'Files of type:'}</Label>
              <Windows95Dropdown
                value={selectedFileType.extension}
                onChange={(e) => {
                  const fileType = fileTypes.find(ft => ft.extension === e.target.value)
                  setSelectedFileType(fileType)
                }}
                options={fileTypes.map(ft => ({
                  value: ft.extension,
                  label: ft.label
                }))}
                fullWidth
                size="md"
              />
            </InputRow>

            <ButtonRow>
              <Button onClick={handleConfirm} disabled={!fileName.trim()}>
                {mode === 'save' ? 'Save' : 'Open'}
              </Button>
              <Button onClick={onClose}>Cancel</Button>
            </ButtonRow>
          </BottomSection>
        </DialogContent>
      </Windows95Dialog>
    </Windows95Overlay>
  )
}

export default FileDialog