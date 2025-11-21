import { SearchBar as StyledSearchBar, SearchLabel, SearchInput } from '../styles/FindStyles'

function SearchBar({ value, onChange, onKeyPress }) {
  return (
    <StyledSearchBar>
      <SearchLabel>Search:</SearchLabel>
      <SearchInput
        value={value}
        onChange={onChange}
        onKeyPress={onKeyPress}
        placeholder="Type to search..."
        autoFocus
      />
    </StyledSearchBar>
  )
}

export default SearchBar
