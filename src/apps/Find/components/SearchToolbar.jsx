import { Toolbar, ToolbarButton, ToolbarSeparator } from '../styles/FindStyles'
import { SYSTEM_ICONS } from '@/config'
import { renderIcon } from '@/utils'

function SearchToolbar({ searchQuery, onClearSearch, resultCount }) {
  return (
    <Toolbar>
      <ToolbarButton
        onClick={onClearSearch}
        disabled={!searchQuery}
        title="Clear search"
      >
        {renderIcon(SYSTEM_ICONS.RECYCLE_EMPTY, 16)}
        Clear
      </ToolbarButton>
      <ToolbarSeparator />
      <span style={{ fontSize: '11px', color: '#000' }}>
        {resultCount > 0
          ? `${resultCount} item${resultCount !== 1 ? 's' : ''} found`
          : 'Ready'
        }
      </span>
    </Toolbar>
  )
}

export default SearchToolbar
