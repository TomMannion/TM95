import { useState, useEffect, useRef, useCallback } from "react";
import styled from "styled-components";
import { useApp } from "../BaseApp";

/**
 * 3D Pinball - Space Cadet
 *
 * This component embeds the WebAssembly port of the original Windows game.
 *
 */

const PinballContainer = styled.div`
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
  background: #000;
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

function Pinball({ instanceId, windowId }) {
  const { setTitle } = useApp(instanceId, windowId);
  const [isLoading, setIsLoading] = useState(true);
  const iframeRef = useRef(null);

  // Use the 98.js.org version as it's reliable
  const PINBALL_URL = "https://98.js.org/programs/pinball/space-cadet.html";

  // Set title
  useEffect(() => {
    setTitle("3D Pinball - Space Cadet");
  }, [setTitle]);

  const handleIframeLoad = useCallback(() => {
    setIsLoading(false);
  }, []);

  return (
    <PinballContainer>
      <GameFrame
        ref={iframeRef}
        src={PINBALL_URL}
        title="3D Pinball - Space Cadet"
        onLoad={handleIframeLoad}
        allow="fullscreen"
        sandbox="allow-scripts allow-same-origin allow-pointer-lock"
      />

      <StatusBar>
        <StatusSection>{isLoading ? "Loading..." : "Ready"}</StatusSection>
        <StatusSection style={{ marginLeft: "auto", borderRight: "none" }}>
          Controls: Z = Left Flipper | / = Right Flipper | Space = Launch
        </StatusSection>
      </StatusBar>
    </PinballContainer>
  );
}

export default Pinball;
