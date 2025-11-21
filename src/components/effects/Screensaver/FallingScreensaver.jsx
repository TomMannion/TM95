import { useEffect, useState, useRef } from 'react'
import styled from 'styled-components'

const FallingText = styled.div`
  position: absolute;
  font-family: 'OCR A Std', 'Consolas', 'Courier New', monospace;
  font-weight: bold;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.8);
  letter-spacing: 8px;
  text-transform: uppercase;
  perspective: 1000px;
  transform-style: preserve-3d;
  user-select: none;
`

const FallingScreensaver = () => {
  const [texts, setTexts] = useState([])
  const animationRef = useRef()
  const textsRef = useRef([])

  // Retro Windows 95 colors
  const colors = ['#00FFFF', '#FF00FF', '#FFFF00', '#00FF00', '#FF0000', '#0080FF']

  useEffect(() => {
    // Initialize falling texts with physics properties
    const initialTexts = []
    for (let i = 0; i < 15; i++) {
      initialTexts.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: -100 - Math.random() * 500,
        vx: (Math.random() - 0.5) * 0.5, // horizontal velocity
        vy: 1 + Math.random() * 2, // falling speed
        rotX: Math.random() * 360,
        rotY: Math.random() * 360,
        rotZ: Math.random() * 360,
        rotVelX: (Math.random() - 0.5) * 3,
        rotVelY: (Math.random() - 0.5) * 3,
        rotVelZ: (Math.random() - 0.5) * 3,
        size: 30 + Math.random() * 40,
        color: colors[Math.floor(Math.random() * colors.length)],
        width: 100,
        height: 50
      })
    }
    textsRef.current = initialTexts
    setTexts(initialTexts)

    const animate = () => {
      textsRef.current = textsRef.current.map(text => {
        let newY = text.y + text.vy
        let newX = text.x + text.vx
        let newVx = text.vx
        let newVy = text.vy

        // Reset if off screen (bottom, left, or right)
        if (newY > window.innerHeight + 100 || newX < -200 || newX > window.innerWidth + 200) {
          newY = -100 - Math.random() * 300
          newX = Math.random() * window.innerWidth
          newVx = (Math.random() - 0.5) * 0.5
          newVy = 1 + Math.random() * 2
        }

        // Bounce off sides with damping
        if (newX <= 0 || newX >= window.innerWidth - text.width) {
          newVx *= -0.6  // More damping to prevent too much bouncing
          newX = newX <= 0 ? 0 : window.innerWidth - text.width
        }

        // Cap horizontal velocity to prevent flying off screen
        newVx = Math.max(-3, Math.min(3, newVx))
        // Ensure minimum downward velocity (gravity)
        newVy = Math.max(0.5, Math.min(5, newVy))

        // Check collisions with other texts
        textsRef.current.forEach(other => {
          if (other.id !== text.id) {
            const dx = newX - other.x
            const dy = newY - other.y
            const distance = Math.sqrt(dx * dx + dy * dy)
            const minDist = (text.width + other.width) / 2

            if (distance < minDist && distance > 0) {
              // Simple collision response with smaller force
              const angle = Math.atan2(dy, dx)
              newVx += Math.cos(angle) * 0.3
              newVy += Math.sin(angle) * 0.2
            }
          }
        })

        return {
          ...text,
          x: newX,
          y: newY,
          vx: newVx,
          vy: newVy,
          rotX: text.rotX + text.rotVelX,
          rotY: text.rotY + text.rotVelY,
          rotZ: text.rotZ + text.rotVelZ
        }
      })

      setTexts([...textsRef.current])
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
      {texts.map((text) => (
        <FallingText
          key={text.id}
          style={{
            left: `${text.x}px`,
            top: `${text.y}px`,
            fontSize: `${text.size}px`,
            color: text.color,
            transform: `rotateX(${text.rotX}deg) rotateY(${text.rotY}deg) rotateZ(${text.rotZ}deg)`
          }}
        >
          TM95
        </FallingText>
      ))}
    </>
  )
}

export default FallingScreensaver
