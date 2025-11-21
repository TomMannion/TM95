import { ButtonGrid, CalcButton } from '../styles/CalculatorStyles'

function CalculatorButtons({
  onNumber,
  onDecimal,
  onOperation,
  onEquals,
  onClear,
  onPlusMinus,
  onPercent
}) {
  return (
    <ButtonGrid>
      <CalcButton $type="clear" onClick={onClear}>
        C
      </CalcButton>
      <CalcButton onClick={onPlusMinus}>+/-</CalcButton>
      <CalcButton onClick={onPercent}>%</CalcButton>
      <CalcButton $type="operator" onClick={() => onOperation('/')}>
        ÷
      </CalcButton>

      <CalcButton onClick={() => onNumber(7)}>7</CalcButton>
      <CalcButton onClick={() => onNumber(8)}>8</CalcButton>
      <CalcButton onClick={() => onNumber(9)}>9</CalcButton>
      <CalcButton $type="operator" onClick={() => onOperation('*')}>
        ×
      </CalcButton>

      <CalcButton onClick={() => onNumber(4)}>4</CalcButton>
      <CalcButton onClick={() => onNumber(5)}>5</CalcButton>
      <CalcButton onClick={() => onNumber(6)}>6</CalcButton>
      <CalcButton $type="operator" onClick={() => onOperation('-')}>
        -
      </CalcButton>

      <CalcButton onClick={() => onNumber(1)}>1</CalcButton>
      <CalcButton onClick={() => onNumber(2)}>2</CalcButton>
      <CalcButton onClick={() => onNumber(3)}>3</CalcButton>
      <CalcButton $type="operator" onClick={() => onOperation('+')}>
        +
      </CalcButton>

      <CalcButton style={{ gridColumn: 'span 2' }} onClick={() => onNumber(0)}>
        0
      </CalcButton>
      <CalcButton onClick={onDecimal}>.</CalcButton>
      <CalcButton $type="equals" onClick={onEquals}>
        =
      </CalcButton>
    </ButtonGrid>
  )
}

export default CalculatorButtons
