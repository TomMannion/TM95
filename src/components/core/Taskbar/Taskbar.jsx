import styled from "styled-components";
import { useState, useEffect } from "react";
import { useWindowStore } from "@/stores";
import { useContextMenu } from "@/hooks";
import StartMenu from "../../menus/StartMenu/StartMenu";
import ShutdownDialog from "../../dialogs/ShutdownDialog/ShutdownDialog";
import ContextMenu from "../../menus/ContextMenu/ContextMenu";
import CRTLogo from "../../screens/LoginScreen/CRTLogo";

const TaskbarContainer = styled.div`
  height: ${(props) => props.theme.sizes.taskbarHeight}px;
  width: 100%;
  background: #c0c0c0;

  border-top: 1px solid #ffffff;
  border-left: 1px solid #ffffff;
  border-right: 1px solid #808080;
  border-bottom: 1px solid #808080;
  box-shadow: inset 1px 1px 0px #dfdfdf;

  display: flex;
  align-items: center;
  padding: 1px 2px;
  gap: 2px;
  position: relative;
  z-index: ${(props) => props.theme.zIndex.menu};
  margin: 0;
  box-sizing: border-box;
  user-select: none;
`;

const StartButton = styled.button`
  font-family: "MS Sans Serif", sans-serif;
  font-size: 11px;
  font-weight: bold;
  height: 26px;
  min-width: 58px;
  padding: 2px 8px 2px 5px;
  margin: 2px;
  background: #c0c0c0;
  color: #000000;
  border-width: 1px;
  border-style: solid;
  border-color: #ffffff #808080 #808080 #ffffff;
  box-shadow: inset 1px 1px 0px #dfdfdf, inset -1px -1px 0px #404040;
  display: flex;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  user-select: none;
  outline: none;

  &:hover {
    background: #d4d0c8;
  }

  &:active {
    border-color: #808080 #ffffff #ffffff #808080;
    box-shadow: inset -1px -1px 0px #dfdfdf, inset 1px 1px 0px #404040;
    background: #b8b8b8;
    transform: translate(1px, 1px);
  }

  &:focus {
    outline: 1px dotted #000000;
    outline-offset: -4px;
  }

  .windows-logo {
    display: flex;
    align-items: center;
    font-weight: normal;
    margin-right: 2px;
    color: #000000;
  }
`;

const TaskbarClock = styled.div`
  margin-left: auto;
  margin-right: 2px;
  padding: 2px 6px;
  background: #c0c0c0;
  border: 1px solid;
  border-color: #808080 #ffffff #ffffff #808080;
  box-shadow: inset -1px -1px 0px #dfdfdf, inset 1px 1px 0px #404040;
  height: 20px;
  min-width: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "MS Sans Serif", sans-serif;
  font-size: 11px;
  color: #000000;
  user-select: none;
`;

const WindowButton = styled.button`
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  min-width: 60px;
  max-width: 150px;
  flex-basis: 120px;
  flex-shrink: 1;
  flex-grow: 0;
  height: 22px;
  padding: 1px 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: "MS Sans Serif", sans-serif;
  font-size: 11px;
  color: #000000;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  background: #c0c0c0;
  border: 1px solid;
  border-color: #ffffff #808080 #808080 #ffffff;

  ${(props) =>
    props.$isActive &&
    `
    background: #ffffff;
    border-color: #808080 #ffffff #ffffff #808080;
  `}

  ${(props) =>
    props.$isMinimized &&
    `
    font-style: italic;
    color: #808080;
  `}

  &:hover:not(:active) {
    background: ${(props) => (props.$isActive ? "#ffffff" : "#e0e0e0")};
  }

  &:focus-visible {
    outline: 1px dotted #000000;
    outline-offset: -3px;
  }
`;

function Taskbar({ onStartShutdownAnimation }) {
  const {
    windows,
    activeWindowId,
    focusWindow,
    minimizeWindow,
    maximizeWindow,
    closeWindow,
  } = useWindowStore();
  const { contextMenu, showContextMenu, closeContextMenu, contextMenuRef } =
    useContextMenu();
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [showShutdownDialog, setShowShutdownDialog] = useState(false);
  const [currentTime, setCurrentTime] = useState(
    new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
      );
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const allWindows = Object.values(windows);

  const handleWindowButtonClick = (windowId) => {
    focusWindow(windowId);
  };

  const handleWindowButtonRightClick = (e, windowId) => {
    e.preventDefault();
    e.stopPropagation();

    const buttonRect = e.currentTarget.getBoundingClientRect();
    const estimatedMenuHeight = 120;

    const adjustedEvent = {
      ...e,
      clientX: buttonRect.left,
      clientY: buttonRect.top - estimatedMenuHeight,
      preventDefault: () => {},
      stopPropagation: () => {},
    };

    showContextMenu(adjustedEvent, windowId);
  };

  const getContextMenuItems = (windowId) => {
    const window = windows[windowId];
    if (!window) return [];

    const isMinimized = window.state === "minimized";
    const isMaximized = window.state === "maximized";
    const isNormal = window.state === "normal";

    return [
      {
        label: "Restore",
        onClick: () => focusWindow(windowId),
        disabled: isNormal,
      },
      {
        label: "Minimize",
        onClick: () => minimizeWindow(windowId),
        disabled: isMinimized,
      },
      {
        label: "Maximize",
        onClick: () => maximizeWindow(windowId),
        disabled: isMaximized,
      },
      {
        divider: true,
      },
      {
        label: "Close",
        onClick: () => closeWindow(windowId),
      },
    ];
  };

  const handleShowShutdown = () => {
    setShowShutdownDialog(true);
    setStartMenuOpen(false);
  };

  return (
    <TaskbarContainer>
      <StartButton onClick={() => setStartMenuOpen(!startMenuOpen)}>
        <span className="windows-logo">
          <CRTLogo size={20} />
        </span>
        Start
      </StartButton>

      {allWindows.map((window) => (
        <WindowButton
          key={window.id}
          onClick={() => handleWindowButtonClick(window.id)}
          onContextMenu={(e) => handleWindowButtonRightClick(e, window.id)}
          $isActive={
            window.id === activeWindowId && window.state !== "minimized"
          }
          $isMinimized={window.state === "minimized"}
        >
          {window.title}
        </WindowButton>
      ))}

      <TaskbarClock>{currentTime}</TaskbarClock>

      <StartMenu
        isOpen={startMenuOpen}
        onClose={() => setStartMenuOpen(false)}
        onShowShutdown={handleShowShutdown}
      />

      {showShutdownDialog && (
        <ShutdownDialog
          isOpen={showShutdownDialog}
          onClose={() => setShowShutdownDialog(false)}
          onStartShutdownAnimation={(screenshot) => {
            // Note: Dialog already closed itself in ShutdownDialog component

            // Start animation at App level
            // Delayed for visual reasons - the App will handle logout when animation signals it's ready
            if (onStartShutdownAnimation) {
              onStartShutdownAnimation(screenshot);
            }
          }}
        />
      )}

      {contextMenu && contextMenu.data && (
        <ContextMenu
          ref={contextMenuRef}
          position={contextMenu.position}
          items={getContextMenuItems(contextMenu.data)}
          onClose={closeContextMenu}
        />
      )}
    </TaskbarContainer>
  );
}

export default Taskbar;
