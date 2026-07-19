import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react'
import styled, { useTheme } from 'styled-components'
import { getItemIcon } from '@/utils'
import {
  DndContext,
  pointerWithin,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core'
import { useUserStore } from '@/stores'
import { useDesktopStore } from '@/stores'
import { useFileSystemStore } from '@/stores'
import { useRecycleBinStore } from '@/stores'
import { useResponsive } from '@/hooks'
import { useUFOAbduction } from '@/hooks'
import { useDesktopContextActions } from '@/hooks'
import { useDesktopItems } from '@/hooks'
import { useDesktopDragAndDrop } from '@/hooks'
import { toast } from '@/utils'
import { getDesktopBackgroundStyles } from '@/utils'
import WindowManager from '../Window/WindowManager'
import { useContextMenu } from '@/hooks'
import SelectionBox from './SelectionBox'
import Screensaver from '../../effects/Screensaver/Screensaver'
import { useIdleTimer } from '@/hooks'
import { DesktopIcons, DesktopContextMenu } from './components'

// Lazy-loaded so the heavy Three.js bundle only downloads when the
// abduction easter egg is actually triggered.
const UFOAbduction3D = lazy(() => import('../../effects/EasterEggs/UFOAbduction/UFOAbduction3D'))
import { useDesktopSelection, useDesktopDragHandlers, useViewportConstraints } from './hooks'

const DesktopContainer = styled.div`
  flex: 1;
  width: 100%;
  position: relative;
  background-color: ${props => props.theme.colors.desktop};
  overflow: hidden;
  padding: ${props => props.theme.spacing.desktop}px;
  margin: 0;

  /* Allow keyboard focus for Escape and Ctrl+A */
  outline: none;
`

const DropZone = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`

function Desktop() {
  const { launchApp, currentUser, openFileWithApp } = useUserStore()
  const theme = useTheme()
  const { getDesktopFiles, getDesktopIconPositions, saveDesktopIconPositions } = useDesktopStore()
  const desktopBackground = useDesktopStore((state) => state.background)
  const screensaverTimeout = useDesktopStore((state) => state.screensaverTimeout)
  const { loadFile } = useFileSystemStore()
  const { getRecycleBinContents, lastChanged: recycleBinLastChanged } = useRecycleBinStore()
  useResponsive()
  const [recycleBinHasItems, setRecycleBinHasItems] = useState(false)

  // Viewport constraints hook
  const { viewportConstraints, applyConstraintsToPositions } = useViewportConstraints(theme)

  // Screensaver - uses timeout from settings (default 2 minutes)
  const { isIdle, resetTimer } = useIdleTimer(screensaverTimeout)
  const [showScreensaver, setShowScreensaver] = useState(false)

  // UFO Abduction Easter Egg
  const { ufoProps, triggerAbduction, isIconAbducted, isIconDisabled, isIconReturning } = useUFOAbduction()

  // Warm the lazy 3D chunks (and their module-scope GLB preloads) during idle
  // time, so the first easter-egg trigger doesn't stall on downloading the
  // three.js chunk + model + shader compile
  useEffect(() => {
    const warmUp = () => {
      // Failures are fine - the real lazy() load at trigger time retries
      import('../../effects/EasterEggs/UFOAbduction/UFOAbduction3D').catch(() => {})
      import('../../effects/EasterEggs/FabricShutdown').catch(() => {})
    }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(warmUp, { timeout: 10000 })
      return () => window.cancelIdleCallback(id)
    }
    // Safari has no requestIdleCallback
    const id = setTimeout(warmUp, 3000)
    return () => clearTimeout(id)
  }, [])

  useEffect(() => {
    if (isIdle) {
      setShowScreensaver(true)
    }
  }, [isIdle])

  const handleScreensaverExit = () => {
    setShowScreensaver(false)
    resetTimer()
  }

  useEffect(() => {
    const checkRecycleBin = async () => {
      try {
        const items = await getRecycleBinContents()
        setRecycleBinHasItems(items.length > 0)
      } catch (_error) {
        setRecycleBinHasItems(false)
      }
    }

    if (currentUser) {
      checkRecycleBin()
    }
  }, [getRecycleBinContents, currentUser, recycleBinLastChanged])

  const defaultAppShortcuts = useMemo(() => [
    { id: 'app-1', name: 'My Computer', position: { x: 20, y: 20 }, appId: 'my-computer', isApp: true },
    { id: 'app-2', name: 'Recycle Bin', position: { x: 20, y: 100 }, appId: 'recycle-bin', isApp: true },
    { id: 'app-3', name: 'Notepad', position: { x: 20, y: 180 }, appId: 'notepad', isApp: true },
    { id: 'app-4', name: 'AI Adventure', position: { x: 20, y: 260 }, appId: 'aiadventure', isApp: true },
    { id: 'app-5', name: 'Word Processor', position: { x: 20, y: 340 }, appId: 'word-processor', isApp: true }
  ], [])

  const [localPositions, setLocalPositions] = useState(() => {
    return currentUser ? getDesktopIconPositions() : {}
  })

  // Apply constraints to existing positions when viewport changes
  useEffect(() => {
    if (Object.keys(localPositions).length > 0) {
      const constrainedPositions = applyConstraintsToPositions(localPositions)
      // Only update if positions actually changed
      const positionsChanged = Object.keys(constrainedPositions).some(id =>
        constrainedPositions[id].x !== localPositions[id]?.x ||
        constrainedPositions[id].y !== localPositions[id]?.y
      )
      if (positionsChanged) {
        setLocalPositions(constrainedPositions)
        saveDesktopIconPositions(constrainedPositions)
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewportConstraints]) // Only run when constraints change (viewport resize), not on every position change

  const { allItems, setAllItems } = useDesktopItems(
    currentUser,
    defaultAppShortcuts,
    localPositions,
    getDesktopFiles,
    getDesktopIconPositions
  )

  const [contextItem, setContextItem] = useState(null)
  const { contextMenu, showContextMenu, closeContextMenu, contextMenuRef } = useContextMenu()

  // Rename state
  const [renamingItemId, setRenamingItemId] = useState(null)
  const [renameValue, setRenameValue] = useState('')

  // Selection hook
  const {
    selectedIcons,
    selectionBox,
    isSelecting,
    justCompletedSelection,
    clearSelection,
    handleIconClick,
    handleDesktopClick,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleKeyDown
  } = useDesktopSelection(allItems)

  const handleItemDoubleClick = async (item) => {
    try {
      if (triggerAbduction(item)) {
        return
      }

      if (item.isApp) {
        await launchApp(item.appId)
      } else if (item.type === 'folder') {
        await launchApp('my-computer', {
          state: {
            currentDir: item.path
          }
        })
      } else if (item.extension === '.url') {
        const url = await loadFile(item.path)
        if (url) {
          if (url.startsWith('mailto:')) {
            window.location.href = url
          } else {
            window.open(url, '_blank', 'noopener,noreferrer')
          }
        } else {
          toast.error('Invalid URL file')
        }
      } else {
        await openFileWithApp(item.path)
      }
    } catch (_error) {
      toast.error('Error opening item: ' + _error.message)
    }
  }

  // Context menu actions
  const {
    handleDeleteItem,
    handleDropOnRecycleBin,
    handleOpenItem,
    handleItemProperties,
    handleRefreshDesktop,
    handleDesktopSettings,
    handleRenameSubmit,
    handleRenameCancel,
    startRename,
    handleNewFolder,
    handleNewTextDocument
  } = useDesktopContextActions({
    contextItem,
    closeContextMenu,
    allItems,
    localPositions,
    setLocalPositions,
    renamingItemId,
    setRenamingItemId,
    renameValue,
    setRenameValue,
    setRecycleBinHasItems,
    handleItemDoubleClick,
    launchApp,
    getDesktopFiles
  })

  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: {
      distance: 5,
      delay: 0,
      tolerance: 5
    }
  })

  const sensors = useSensors(pointerSensor)

  const { handleDragStart: originalHandleDragStart, handleDragEnd: originalHandleDragEnd } = useDesktopDragAndDrop({
    allItems,
    localPositions,
    setLocalPositions,
    setAllItems,
    saveDesktopIconPositions,
    selectedIcons,
    viewportConstraints,
    onDropToRecycleBin: (items) => {
      handleDropOnRecycleBin(items)
      clearSelection()
    }
  })

  // Drag handlers with multi-drag visual feedback
  const {
    currentDragDelta,
    activelyDraggedId,
    handleDragStart,
    handleDragMove,
    handleDragEnd
  } = useDesktopDragHandlers({
    selectedIcons,
    allItems,
    viewportConstraints,
    onDragStart: originalHandleDragStart,
    onDragEnd: originalHandleDragEnd
  })

  const handleRightClick = (event, item) => {
    setContextItem(item)
    showContextMenu(event, item)
  }

  const handleDesktopRightClick = (event) => {
    if (event.target === event.currentTarget || event.target.classList.contains('drop-zone')) {
      setContextItem(null)
      showContextMenu(event, null)
    }
  }

  const handleCloseContextMenu = () => {
    closeContextMenu()
    setContextItem(null)
  }

  const getIcon = (item) => getItemIcon(item, recycleBinHasItems)

  return (
    <>
    <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragStart={handleDragStart} onDragMove={handleDragMove} onDragEnd={handleDragEnd}>
      <DesktopContainer
        onContextMenu={handleDesktopRightClick}
        onClick={(e) => handleDesktopClick(e, justCompletedSelection)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        className="desktop-container"
      >
        <DropZone className="drop-zone" />

        <style>{getDesktopBackgroundStyles(desktopBackground)}</style>

        <DesktopIcons
          items={allItems}
          onItemDoubleClick={handleItemDoubleClick}
          onItemRightClick={handleRightClick}
          onIconClick={handleIconClick}
          getIcon={getIcon}
          renamingItemId={renamingItemId}
          renameValue={renameValue}
          onRenameChange={setRenameValue}
          onRenameSubmit={handleRenameSubmit}
          onRenameCancel={handleRenameCancel}
          isIconAbducted={isIconAbducted}
          isIconDisabled={isIconDisabled}
          isIconReturning={isIconReturning}
          selectedIcons={selectedIcons}
          currentDragDelta={currentDragDelta}
          activelyDraggedId={activelyDraggedId}
        />

        {isSelecting && <SelectionBox box={selectionBox} />}

        <DesktopContextMenu
          contextMenu={contextMenu}
          contextMenuRef={contextMenuRef}
          contextItem={contextItem}
          selectedIcons={selectedIcons}
          allItems={allItems}
          onClose={handleCloseContextMenu}
          onOpenItem={handleOpenItem}
          onDeleteItem={handleDeleteItem}
          onStartRename={startRename}
          onItemProperties={handleItemProperties}
          onRefreshDesktop={handleRefreshDesktop}
          onNewFolder={handleNewFolder}
          onNewTextDocument={handleNewTextDocument}
          onDesktopSettings={handleDesktopSettings}
          clearSelection={clearSelection}
        />

        <WindowManager />
      </DesktopContainer>

      {showScreensaver && <Screensaver onExit={handleScreensaverExit} />}
    </DndContext>

    {/* UFO Abduction Easter Egg - Rendered outside DndContext like Screensaver */}
    {/* Gated on isActive so the Three.js chunk only loads when triggered */}
    {ufoProps.isActive && (
      <Suspense fallback={null}>
        <UFOAbduction3D {...ufoProps} />
      </Suspense>
    )}
  </>
  )
}

export default Desktop