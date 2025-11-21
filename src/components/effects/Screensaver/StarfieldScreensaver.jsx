import { useEffect, useState, useRef } from 'react'
import styled from 'styled-components'

const FlyingText = styled.div`
  position: absolute;
  font-family: 'OCR A Std', 'Consolas', 'Courier New', monospace;
  font-weight: bold;
  color: ${props => props.$color};
  text-shadow: 0 0 10px ${props => props.$color};
  user-select: none;
  white-space: nowrap;
  left: 50%;
  top: 50%;
  transform-origin: center center;
  letter-spacing: 8px;
  text-transform: uppercase;
`

const StarfieldScreensaver = () => {
  const [logos, setLogos] = useState([])
  const animationRef = useRef()
  const logoIdRef = useRef(0)

  // Retro Windows 95 colors
  const colors = ['#00FFFF', '#FF00FF', '#FFFF00', '#00FF00', '#FF0000', '#0080FF']

  useEffect(() => {
    const createLogo = () => {
      const angle = {
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2
      }

      return {
        id: logoIdRef.current++,
        z: 0,
        scale: 0.1,
        x: 0,
        y: 0,
        angle,
        speed: 0.05 + Math.random() * 0.1,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: 0
      }
    }

    // Create initial logos
    const initialLogos = []
    for (let i = 0; i < 30; i++) {
      initialLogos.push(createLogo())
    }
    setLogos(initialLogos)

    const animate = () => {
      setLogos(prevLogos => {
        const updatedLogos = prevLogos.map(logo => {
          const newZ = logo.z + logo.speed
          const newScale = 1 / (10 - newZ)
          const x = logo.angle.x * newZ * 50
          const y = logo.angle.y * newZ * 50

          let opacity = Math.min(1, newZ / 5)
          if (newZ > 7) {
            opacity = Math.max(0, 1 - ((newZ - 7) / 2))
          }

          return {
            ...logo,
            z: newZ,
            scale: newScale,
            x,
            y,
            opacity
          }
        }).filter(logo => logo.z < 8.5)

        if (Math.random() < 0.3) {
          updatedLogos.push(createLogo())
        }

        return updatedLogos
      })

      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
    // colors is a constant array defined in component scope
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      {logos.map((logo) => (
        <FlyingText
          key={logo.id}
          $color={logo.color}
          style={{
            fontSize: `${20 + logo.scale * 100}px`,
            transform: `translate(-50%, -50%) translate(${logo.x}px, ${logo.y}px) scale(${logo.scale})`,
            opacity: logo.opacity
          }}
        >
          TM95
        </FlyingText>
      ))}
    </>
  )
}

export default StarfieldScreensaver
