import { useEffect } from 'react'

export function useKeyboardInput({
  handleNumber,
  handleDecimal,
  handleOperation,
  handleEquals,
  handleClear,
  handleBackspace,
  handlePercent
}) {
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleNumber(parseInt(e.key))
      } else if (e.key === '.') {
        handleDecimal()
      } else if (
        e.key === '+' ||
        e.key === '-' ||
        e.key === '*' ||
        e.key === '/'
      ) {
        handleOperation(e.key)
      } else if (e.key === 'Enter' || e.key === '=') {
        handleEquals()
      } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
        handleClear()
      } else if (e.key === 'Backspace') {
        handleBackspace()
      } else if (e.key === '%') {
        handlePercent()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [
    handleNumber,
    handleDecimal,
    handleOperation,
    handleEquals,
    handleClear,
    handleBackspace,
    handlePercent
  ])
}
