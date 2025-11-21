import { useEffect, useRef } from 'react';

/**
 * MatrixRain Component
 * Creates a Matrix-style falling ASCII/number effect
 * Starts timer when visible becomes true
 */
export default function MatrixRain({ onComplete, duration = 2500, visible = true }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);

  useEffect(() => {
    console.log('[MATRIX] 🚀 Component mounted - Starting Matrix rain animation', {
      duration: `${duration}ms`,
      visible
    });

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Set canvas size to window size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Matrix rain configuration
    const fontSize = 16;
    const columns = Math.floor(canvas.width / fontSize);
    const fallSpeed = 0.3; // Characters per frame (slower = more realistic)

    // Character set: numbers, uppercase letters, and some symbols
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$+-*/=@#';

    // Array to track Y position of each column (using floats for smooth movement)
    const drops = Array(columns).fill(0);

    // Initialize drops at random starting positions
    for (let i = 0; i < drops.length; i++) {
      drops[i] = Math.random() * -100; // Start some columns off-screen
    }

    const draw = (currentTime) => {
      // Start timer when visible
      if (visible && !startTimeRef.current) {
        console.log('[MATRIX] ⏱️  Visible - Starting completion timer');
        startTimeRef.current = currentTime;
      }

      const elapsed = startTimeRef.current ? currentTime - startTimeRef.current : 0;

      // Semi-transparent black background for trail effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Set text properties
      ctx.fillStyle = '#0F0'; // Matrix green
      ctx.font = `${fontSize}px monospace`;

      // Draw characters
      for (let i = 0; i < drops.length; i++) {
        // Random character from charset
        const char = chars[Math.floor(Math.random() * chars.length)];

        // Draw the character
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        ctx.fillText(char, x, y);

        // Reset drop to top after it goes off screen or randomly
        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }

        // Move drop down slowly (0.3 characters per frame for smooth, slower fall)
        drops[i] += fallSpeed;
      }

      // Check if duration has elapsed (only if timer has started)
      if (startTimeRef.current && elapsed >= duration) {
        // Animation complete
        console.log('[MATRIX] 🏁 Matrix animation complete - calling onComplete', {
          elapsed: (elapsed / 1000).toFixed(2) + 's'
        });
        if (onComplete) {
          onComplete();
        }
        return; // Stop animating
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    // Start animation immediately
    animationRef.current = requestAnimationFrame(draw);

    // Cleanup
    return () => {
      console.log('[MATRIX] 🗑️  Component unmounting');
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [duration, onComplete, visible]);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 10001,
        background: '#000',
        pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.1s ease-in',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
        }}
      />
    </div>
  );
}
