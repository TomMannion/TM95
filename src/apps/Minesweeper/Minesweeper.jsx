import { useState, useEffect, useRef, useCallback } from "react";
import styled from "styled-components";
import { useApp } from "../BaseApp";

/**
 * Minesweeper
 *
 * This component embeds the classic Windows Minesweeper game.
 * Window is resizable so users can adjust to fit different difficulty levels.
 *
 */

const MinesweeperContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #c0c0c0;
  font-family: "MS Sans Serif", sans-serif;
  font-size: 11px;
  user-select: none;
`;

const GameFrame = styled.iframe`
  flex: 1;
  width: 100%;
  border: 2px inset #c0c0c0;
  background: #c0c0c0;
  overflow: hidden;
`;

const StatusBar = styled.div`
  height: 20px;
  background: #c0c0c0;
  border-top: 1px solid #ffffff;
  display: flex;
  align-items: center;
  padding: 0 8px;
  font-size: 11px;
`;

const StatusSection = styled.div`
  display: flex;
  align-items: center;
  padding: 0 8px;
  border-left: 1px solid #808080;
  border-right: 1px solid #ffffff;
  height: 16px;

  &:first-child {
    border-left: none;
  }
`;

function Minesweeper({ instanceId, windowId }) {
  const { setTitle } = useApp(instanceId, windowId);
  const [isLoading, setIsLoading] = useState(true);
  const iframeRef = useRef(null);

  // Use the 98.js.org version as it's reliable
  const MINESWEEPER_URL = "https://98.js.org/programs/minesweeper/";

  // Set title
  useEffect(() => {
    setTitle("Minesweeper");
  }, [setTitle]);

  const handleIframeLoad = useCallback(() => {
    setIsLoading(false);
  }, []);

  return (
    <MinesweeperContainer>
      <GameFrame
        ref={iframeRef}
        src={MINESWEEPER_URL}
        title="Minesweeper"
        onLoad={handleIframeLoad}
        sandbox="allow-scripts allow-same-origin"
      />

      <StatusBar>
        <StatusSection>{isLoading ? "Loading..." : "Ready"}</StatusSection>
        <StatusSection style={{ marginLeft: "auto", borderRight: "none" }}>
          Left Click = Reveal | Right Click = Flag
        </StatusSection>
      </StatusBar>
    </MinesweeperContainer>
  );
}

export default Minesweeper;
