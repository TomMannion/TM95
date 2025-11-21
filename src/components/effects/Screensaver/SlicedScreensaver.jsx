import styled, { keyframes, css } from 'styled-components'

const slideLeft = keyframes`
  0%, 20% {
    transform: translateX(0);
  }
  40%, 60% {
    transform: translateX(-100vw);
  }
  80%, 100% {
    transform: translateX(0);
  }
`

const slideRight = keyframes`
  0%, 20% {
    transform: translateX(0);
  }
  40%, 60% {
    transform: translateX(100vw);
  }
  80%, 100% {
    transform: translateX(0);
  }
`

const TextContainer = styled.div`
  position: relative;
  font-family: 'OCR A Std', 'Consolas', 'Courier New', monospace;
  font-size: 300px;
  font-weight: bold;
  color: #FFFFFF;
  line-height: 1;
  width: 1000px;
  height: 300px;
  letter-spacing: 30px;
  text-shadow: 8px 8px 12px rgba(0, 0, 0, 0.5);
  text-transform: uppercase;
`

const TextSlice = styled.div`
  position: absolute;
  left: 0;
  width: 100%;
  height: ${props => props.$height}px;
  top: ${props => props.$top}px;
  overflow: hidden;
  white-space: nowrap;

  ${props => props.$direction === 'left' && css`
    animation: ${slideLeft} 8s ease-in-out infinite;
  `}

  ${props => props.$direction === 'right' && css`
    animation: ${slideRight} 8s ease-in-out infinite;
  `}
`

const TextContent = styled.div`
  position: relative;
  top: ${props => props.$offset}px;
`

const SlicedScreensaver = () => {
  const sliceHeight = 10
  const slices = []

  for (let i = 0; i < 30; i++) {
    const top = i * sliceHeight
    const direction = i % 2 === 0 ? 'left' : 'right'

    slices.push(
      <TextSlice
        key={i}
        $height={sliceHeight}
        $top={top}
        $direction={direction}
      >
        <TextContent $offset={-top}>
          TM95
        </TextContent>
      </TextSlice>
    )
  }

  return (
    <TextContainer>
      {slices}
    </TextContainer>
  )
}

export default SlicedScreensaver
