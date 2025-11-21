import { useState, useCallback } from 'react'

function calculate(firstValue, secondValue, operation) {
  switch (operation) {
    case '+':
      return firstValue + secondValue
    case '-':
      return firstValue - secondValue
    case '*':
      return firstValue * secondValue
    case '/':
      return secondValue !== 0 ? firstValue / secondValue : 0
    default:
      return secondValue
  }
}

export function useCalculatorLogic() {
  const [display, setDisplay] = useState('0')
  const [previousValue, setPreviousValue] = useState(null)
  const [operation, setOperation] = useState(null)
  const [waitingForNewValue, setWaitingForNewValue] = useState(false)

  const handleNumber = useCallback(
    (num) => {
      if (waitingForNewValue) {
        setDisplay(String(num))
        setWaitingForNewValue(false)
      } else {
        setDisplay(display === '0' ? String(num) : display + num)
      }
    },
    [display, waitingForNewValue]
  )

  const handleDecimal = useCallback(() => {
    if (waitingForNewValue) {
      setDisplay('0.')
      setWaitingForNewValue(false)
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.')
    }
  }, [display, waitingForNewValue])

  const handleOperation = useCallback(
    (nextOperation) => {
      const inputValue = parseFloat(display)

      if (previousValue === null) {
        setPreviousValue(inputValue)
      } else if (operation) {
        const currentValue = previousValue || 0
        const newValue = calculate(currentValue, inputValue, operation)

        setDisplay(String(newValue))
        setPreviousValue(newValue)
      }

      setWaitingForNewValue(true)
      setOperation(nextOperation)
    },
    [display, previousValue, operation]
  )

  const handleEquals = useCallback(() => {
    const inputValue = parseFloat(display)

    if (previousValue !== null && operation) {
      const newValue = calculate(previousValue, inputValue, operation)
      setDisplay(String(newValue))
      setPreviousValue(null)
      setOperation(null)
      setWaitingForNewValue(true)
    }
  }, [display, previousValue, operation])

  const handleClear = useCallback(() => {
    setDisplay('0')
    setPreviousValue(null)
    setOperation(null)
    setWaitingForNewValue(false)
  }, [])

  const handlePercent = useCallback(() => {
    const value = parseFloat(display)
    setDisplay(String(value / 100))
  }, [display])

  const handlePlusMinus = useCallback(() => {
    const value = parseFloat(display)
    setDisplay(String(value * -1))
  }, [display])

  const handleBackspace = useCallback(() => {
    if (!waitingForNewValue && display.length > 1) {
      setDisplay(display.slice(0, -1))
    } else {
      setDisplay('0')
    }
  }, [display, waitingForNewValue])

  return {
    display,
    previousValue,
    operation,
    waitingForNewValue,
    handleNumber,
    handleDecimal,
    handleOperation,
    handleEquals,
    handleClear,
    handlePercent,
    handlePlusMinus,
    handleBackspace,
    setDisplay,
    setPreviousValue,
    setOperation,
    setWaitingForNewValue
  }
}
