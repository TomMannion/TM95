import { useState, useMemo, useCallback } from 'react'
import styled from 'styled-components'

const Container = styled.div`
  height: ${props => props.height}px;
  overflow-y: auto;
  overflow-x: hidden;
`

const InnerContainer = styled.div`
  height: ${props => props.totalHeight}px;
  position: relative;
`

const ItemContainer = styled.div`
  position: absolute;
  top: ${props => props.top}px;
  left: 0;
  right: 0;
  height: ${props => props.height}px;
`

/**
 * Virtual list component for performance with large datasets
 * Only renders visible items to maintain smooth scrolling
 */
function VirtualList({
  items,
  itemHeight,
  height,
  renderItem,
  overscan = 5,
  className
}) {
  const [scrollTop, setScrollTop] = useState(0)

  const totalHeight = items.length * itemHeight

  const visibleItems = useMemo(() => {
    const containerHeight = height
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
    const endIndex = Math.min(
      items.length - 1,
      Math.floor((scrollTop + containerHeight) / itemHeight) + overscan
    )

    const visible = []
    for (let i = startIndex; i <= endIndex; i++) {
      visible.push({
        index: i,
        item: items[i],
        top: i * itemHeight
      })
    }

    return visible
  }, [items, itemHeight, scrollTop, height, overscan])

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop)
  }, [])

  return (
    <Container 
      height={height} 
      onScroll={handleScroll}
      className={className}
    >
      <InnerContainer totalHeight={totalHeight}>
        {visibleItems.map(({ index, item, top }) => (
          <ItemContainer 
            key={index} 
            top={top} 
            height={itemHeight}
          >
            {renderItem({ item, index })}
          </ItemContainer>
        ))}
      </InnerContainer>
    </Container>
  )
}

export default VirtualList