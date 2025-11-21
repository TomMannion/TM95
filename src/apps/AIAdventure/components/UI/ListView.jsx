import React, { useState } from 'react'
import styled from 'styled-components'

const ListContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: ${({ theme }) => theme.colors?.canvas || '#ffffff'};
  border: 2px solid;
  border-top-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-left-color: ${({ theme }) => theme.colors?.borderDarkest || '#0a0a0a'};
  border-bottom-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  border-right-color: ${({ theme }) => theme.colors?.borderLightest || '#fefefe'};
  box-shadow: inset 1px 1px 0px 0px ${({ theme }) =>
    theme.colors?.borderDark || '#848584'},
    inset -1px -1px 0 0px ${({ theme }) => theme.colors?.borderLight || '#dfdfdf'};
`

const HeaderRow = styled.div`
  display: grid;
  grid-template-columns: ${({ $columns }) => $columns};
  background: ${({ theme }) => theme.colors?.surfaceRaised || '#c6c6c6'};
  border-bottom: 2px solid ${({ theme }) => theme.colors?.borderDark || '#848584'};
  user-select: none;

  @media (max-width: 768px) {
    grid-template-columns: ${({ $mobileColumns, $columns }) => $mobileColumns || $columns};
  }
`

const HeaderCell = styled.div`
  padding: 4px 8px;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-size: ${({ theme }) => theme.fonts?.size?.medium || '11px'};
  font-weight: bold;
  color: ${({ theme }) => theme.colors?.text || '#0a0a0a'};
  border-right: 2px solid;
  border-right-color: ${({ theme }) => theme.colors?.borderLight || '#dfdfdf'};
  cursor: ${({ $sortable }) => ($sortable ? 'pointer' : 'default')};
  display: flex;
  align-items: center;
  gap: 4px;

  &:last-child {
    border-right: none;
  }

  &:hover {
    background: ${({ $sortable, theme }) =>
      $sortable ? theme.colors?.surfacePressed || '#b0b0b0' : 'transparent'};
  }

  &:active {
    background: ${({ $sortable, theme }) =>
      $sortable ? theme.colors?.surfacePressed || '#a0a0a0' : 'transparent'};
  }
`

const SortIndicator = styled.span`
  font-size: 8px;
  margin-left: auto;
`

const ListBody = styled.div`
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
`

const ListRow = styled.div`
  display: grid;
  grid-template-columns: ${({ $columns }) => $columns};
  padding: 2px 0;
  cursor: pointer;
  background: ${({ $selected, theme }) =>
    $selected
      ? theme.colors?.headerBackground || '#000080'
      : 'transparent'};
  color: ${({ $selected, theme }) =>
    $selected ? theme.colors?.headerText || '#ffffff' : theme.colors?.text || '#0a0a0a'};
  user-select: none;

  &:hover {
    background: ${({ $selected, theme }) =>
      $selected
        ? theme.colors?.headerBackground || '#000080'
        : theme.colors?.hoverHighlight || '#e0e0e0'};
  }

  @media (max-width: 768px) {
    grid-template-columns: ${({ $mobileColumns, $columns }) => $mobileColumns || $columns};
  }
`

const ListCell = styled.div`
  padding: 4px 8px;
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-size: ${({ theme }) => theme.fonts?.size?.medium || '11px'};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;

  @media (max-width: 768px) {
    display: ${({ $hideMobile }) => ($hideMobile ? 'none' : 'flex')};
  }
`

const Icon = styled.span`
  font-size: 16px;
  flex-shrink: 0;
`

const EmptyState = styled.div`
  padding: 32px;
  text-align: center;
  color: ${({ theme }) => theme.colors?.textDisabled || '#848584'};
  font-family: ${({ theme }) => theme.fonts?.family || "'MS Sans Serif', sans-serif"};
  font-size: ${({ theme }) => theme.fonts?.size?.medium || '11px'};
`

const ListView = ({
  columns,
  data = [],
  onRowClick,
  onRowDoubleClick,
  selectedId,
  emptyMessage = 'No items to display',
  renderCell,
  className,
  mobileColumns
}) => {
  const [sortColumn, setSortColumn] = useState(null)
  const [sortDirection, setSortDirection] = useState('asc')

  const handleHeaderClick = (column) => {
    if (!column.sortable) return

    if (sortColumn === column.key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column.key)
      setSortDirection('asc')
    }
  }

  const sortedData = React.useMemo(() => {
    if (!sortColumn) return data

    return [...data].sort((a, b) => {
      const aVal = a[sortColumn]
      const bVal = b[sortColumn]

      let comparison = 0
      if (aVal < bVal) comparison = -1
      if (aVal > bVal) comparison = 1

      return sortDirection === 'asc' ? comparison : -comparison
    })
  }, [data, sortColumn, sortDirection])

  const gridColumns = columns.map((col) => col.width || '1fr').join(' ')
  const mobileGridColumns =
    mobileColumns?.map((col) => col.width || '1fr').join(' ') || gridColumns

  return (
    <ListContainer className={className}>
      <HeaderRow $columns={gridColumns} $mobileColumns={mobileGridColumns}>
        {columns.map((column) => (
          <HeaderCell
            key={column.key}
            $sortable={column.sortable}
            onClick={() => handleHeaderClick(column)}
            $hideMobile={column.hideMobile}
          >
            {column.label}
            {sortColumn === column.key && (
              <SortIndicator>{sortDirection === 'asc' ? '▲' : '▼'}</SortIndicator>
            )}
          </HeaderCell>
        ))}
      </HeaderRow>

      <ListBody>
        {sortedData.length === 0 ? (
          <EmptyState>{emptyMessage}</EmptyState>
        ) : (
          sortedData.map((row) => (
            <ListRow
              key={row.id}
              $selected={selectedId === row.id}
              $columns={gridColumns}
              $mobileColumns={mobileGridColumns}
              onClick={() => onRowClick?.(row)}
              onDoubleClick={() => onRowDoubleClick?.(row)}
            >
              {columns.map((column) => (
                <ListCell key={column.key} $hideMobile={column.hideMobile}>
                  {renderCell ? renderCell(column.key, row) : row[column.key]}
                </ListCell>
              ))}
            </ListRow>
          ))
        )}
      </ListBody>
    </ListContainer>
  )
}

export default ListView
export { Icon, ListCell }
