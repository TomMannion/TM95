import { useEffect, useState } from 'react';
import styled, { keyframes, css } from 'styled-components';

/**
 * CRT Turn-Off Effect
 * Simulates the classic CRT monitor power-down animation:
 * 1. Screen collapses vertically to a horizontal line
 * 2. Line collapses horizontally to a white dot
 * 3. Dot fades out
 */

const verticalCollapse = keyframes`
  0% {
    transform: scaleY(1);
    filter: brightness(1);
  }
  50% {
    transform: scaleY(0.01);
    filter: brightness(1.5);
  }
  100% {
    transform: scaleY(0.01);
    filter: brightness(1.5);
  }
`;

const horizontalCollapse = keyframes`
  0% {
    transform: scaleY(0.01) scaleX(1);
    filter: brightness(1.5);
  }
  70% {
    transform: scaleY(0.01) scaleX(0.01);
    filter: brightness(2);
  }
  100% {
    transform: scaleY(0.01) scaleX(0.01);
    filter: brightness(2);
  }
`;

const dotFade = keyframes`
  0% {
    opacity: 1;
    filter: brightness(2);
  }
  100% {
    opacity: 0;
    filter: brightness(0);
  }
`;

const CRTContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 10002;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
`;

const CRTScreen = styled.div`
  width: 100%;
  height: 100%;
  background: ${props => props.$color || '#fff'};
  transform-origin: center center;
  will-change: transform, filter;
  filter: brightness(1.5); /* Initial bright flash */

  ${props => props.$stage === 'vertical' && css`
    animation: ${verticalCollapse} 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
  `}

  ${props => props.$stage === 'horizontal' && css`
    animation: ${horizontalCollapse} 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
  `}

  ${props => props.$stage === 'fade' && css`
    animation: ${dotFade} 0.2s ease-out forwards;
  `}
`;

export default function CRTShutdown({ onComplete, color = '#fff' }) {
  const [stage, setStage] = useState('vertical'); // vertical → horizontal → fade

  useEffect(() => {
    console.log('[CRT] 🚀 Component mounted - Starting CRT turn-off effect');

    // Stage 1: Vertical collapse (0.3s)
    const verticalTimer = setTimeout(() => {
      console.log('[CRT] ⬇️  Vertical collapse → horizontal collapse');
      setStage('horizontal');
    }, 300);

    // Stage 2: Horizontal collapse (0.3s)
    const horizontalTimer = setTimeout(() => {
      console.log('[CRT] ➡️  Horizontal collapse → fade to dot');
      setStage('fade');
    }, 600);

    // Stage 3: Fade out (0.2s)
    const fadeTimer = setTimeout(() => {
      console.log('[CRT] 🏁 CRT turn-off complete - calling onComplete');
      if (onComplete) {
        onComplete();
      }
    }, 800);

    return () => {
      console.log('[CRT] 🗑️  Component unmounting');
      clearTimeout(verticalTimer);
      clearTimeout(horizontalTimer);
      clearTimeout(fadeTimer);
    };
  }, [onComplete]);

  return (
    <CRTContainer>
      <CRTScreen $stage={stage} $color={color} />
    </CRTContainer>
  );
}
