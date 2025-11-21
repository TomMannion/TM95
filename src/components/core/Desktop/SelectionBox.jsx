import styled from 'styled-components'

const SelectionBoxContainer = styled.div`
  position: absolute;
  border: 1px dotted #ffffff;
  background: rgba(0, 0, 128, 0.2);
  pointer-events: none;
  z-index: 999;
  /* XOR/invert effect simulation for Windows 95 look */
  mix-blend-mode: difference;
`

/**
 * SelectionBox - Windows 95 style marquee selection rectangle
 *
 * @param {Object} box - Selection box coordinates { startX, startY, endX, endY }
 */
function SelectionBox({ box }) {
  if (!box) return null

  const { startX, startY, endX, endY } = box

  // Calculate position and size
  const left = Math.min(startX, endX)
  const top = Math.min(startY, endY)
  const width = Math.abs(endX - startX)
  const height = Math.abs(endY - startY)

  return (
    <SelectionBoxContainer
      style={{
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`
      }}
    />
  )
}

export default SelectionBox
