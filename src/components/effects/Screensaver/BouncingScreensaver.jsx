import { useEffect, useState, useRef } from 'react'
import styled from 'styled-components'

const BouncingText = styled.div`
  position: absolute;
  font-family: 'OCR A Std', 'Consolas', 'Courier New', monospace;
  font-size: 80px;
  font-weight: bold;
  color: ${props => props.$color};
  text-shadow: 5px 5px 10px rgba(0, 0, 0, 0.8);
  user-select: none;
  transition: color 0.3s ease;
  letter-spacing: 10px;
  text-transform: uppercase;
`

const BouncingScreensaver = () => {
  const [position, setPosition] = useState({ x: 100, y: 100 })
  const [rotation, setRotation] = useState({ x: 0, y: 0, z: 0 })
  const [color, setColor] = useState('#00FFFF')
  const velocityRef = useRef({ x: 2, y: 2 })
  const rotationVelocityRef = useRef({ x: 0.5, y: 0.3, z: 0.2 })
  const animationRef = useRef()

  // Retro Windows 95 colors
  const colors = ['#00FFFF', '#FF00FF', '#FFFF00', '#00FF00', '#FF0000', '#0080FF']

  useEffect(() => {
    const textWidth = 250
    const textHeight = 80

    const animate = () => {
      setPosition(prev => {
        let newX = prev.x + velocityRef.current.x
        let newY = prev.y + velocityRef.current.y

        if (newX <= 0 || newX >= window.innerWidth - textWidth) {
          velocityRef.current.x *= -1
          newX = newX <= 0 ? 0 : window.innerWidth - textWidth
          setColor(colors[Math.floor(Math.random() * colors.length)])
          // Add slight rotation change on bounce
          rotationVelocityRef.current.x = (Math.random() - 0.5) * 1
          rotationVelocityRef.current.y = (Math.random() - 0.5) * 1
        }

        if (newY <= 0 || newY >= window.innerHeight - textHeight) {
          velocityRef.current.y *= -1
          newY = newY <= 0 ? 0 : window.innerHeight - textHeight
          setColor(colors[Math.floor(Math.random() * colors.length)])
          // Add slight rotation change on bounce
          rotationVelocityRef.current.x = (Math.random() - 0.5) * 1
          rotationVelocityRef.current.y = (Math.random() - 0.5) * 1
        }

        return { x: newX, y: newY }
      })

      // Update rotation for subtle wobble
      setRotation(prev => ({
        x: prev.x + rotationVelocityRef.current.x,
        y: prev.y + rotationVelocityRef.current.y,
        z: prev.z + rotationVelocityRef.current.z
      }))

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
    <BouncingText
      $color={color}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) rotateZ(${rotation.z}deg)`
      }}
    >
      TM95
    </BouncingText>
  )
}

export default BouncingScreensaver
