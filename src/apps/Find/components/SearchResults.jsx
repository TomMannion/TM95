import {
  ResultsSection,
  ResultItem,
  ResultIcon,
  ResultContent,
  ResultTitle,
  ResultSubtitle,
  ResultType,
  NoResults
} from '../styles/FindStyles'
import { SYSTEM_ICONS } from '@/config'
import { renderIcon } from '@/utils'

function SearchResults({ results, isSearching, searchQuery, onResultClick }) {
  // Show searching state
  if (isSearching) {
    return (
      <ResultsSection>
        <NoResults>Searching...</NoResults>
      </ResultsSection>
    )
  }

  // Show no results state
  if (searchQuery && results.length === 0) {
    return (
      <ResultsSection>
        <NoResults>
          No results found for "{searchQuery}"
        </NoResults>
      </ResultsSection>
    )
  }

  // Show empty state
  if (!searchQuery) {
    return (
      <ResultsSection>
        <NoResults>
          Type in the search box to find applications and files
        </NoResults>
      </ResultsSection>
    )
  }

  // Show results
  return (
    <ResultsSection>
      {results.map((result, index) => (
        <ResultItem
          key={`${result.resultType}-${result.id || result.path || index}`}
          onClick={() => onResultClick(result)}
        >
          <ResultIcon>
            {result.resultType === 'app'
              ? renderIcon(result.icon, 16)
              : result.resultType === 'folder'
              ? renderIcon(SYSTEM_ICONS.FOLDER_OPEN, 16)
              : renderIcon(SYSTEM_ICONS.FILE_TEXT, 16)
            }
          </ResultIcon>
          <ResultContent>
            <ResultTitle>{result.name}</ResultTitle>
            <ResultSubtitle $selected={false}>{result.subtitle}</ResultSubtitle>
          </ResultContent>
          <ResultType $selected={false}>
            {result.resultType}
          </ResultType>
        </ResultItem>
      ))}
    </ResultsSection>
  )
}

export default SearchResults
