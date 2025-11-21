import { useEffect } from 'react'
import { useApp } from '../BaseApp'
import { useCalculatorLogic } from './hooks/useCalculatorLogic'
import { useKeyboardInput } from './hooks/useKeyboardInput'
import CalculatorDisplay from './components/CalculatorDisplay'
import CalculatorButtons from './components/CalculatorButtons'
import { CalculatorContainer } from './styles/CalculatorStyles'

function Calculator({ instanceId, windowId }) {
  const { setTitle, saveState, getState } = useApp(instanceId, windowId)

  const {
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
  } = useCalculatorLogic()

  // Set title
  useEffect(() => {
    setTitle('Calculator')
  }, [setTitle])

  // Load state on mount
  useEffect(() => {
    const state = getState()
    if (state.display !== undefined) {
      setDisplay(state.display)
      setPreviousValue(state.previousValue)
      setOperation(state.operation)
      setWaitingForNewValue(state.waitingForNewValue)
    }
  }, [getState, setDisplay, setPreviousValue, setOperation, setWaitingForNewValue])

  // Save state on changes
  useEffect(() => {
    saveState({
      display,
      previousValue,
      operation,
      waitingForNewValue
    })
  }, [display, previousValue, operation, waitingForNewValue, saveState])

  // Keyboard input
  useKeyboardInput({
    handleNumber,
    handleDecimal,
    handleOperation,
    handleEquals,
    handleClear,
    handleBackspace,
    handlePercent
  })

  return (
    <CalculatorContainer>
      <CalculatorDisplay value={display} />
      <CalculatorButtons
        onNumber={handleNumber}
        onDecimal={handleDecimal}
        onOperation={handleOperation}
        onEquals={handleEquals}
        onClear={handleClear}
        onPlusMinus={handlePlusMinus}
        onPercent={handlePercent}
      />
    </CalculatorContainer>
  )
}

export default Calculator
