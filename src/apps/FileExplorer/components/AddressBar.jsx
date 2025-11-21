import { AddressBar as AddressBarContainer, AddressLabel } from '../styles/sharedStyles'
import { AddressInput } from '../styles/StyledComponents'

function AddressBar({ currentDir, setCurrentDir, navigateToPath }) {
  // Display "My Computer" when at root (empty path), otherwise show the actual path
  const displayPath = currentDir === '' ? 'My Computer' : currentDir

  return (
    <AddressBarContainer>
      <AddressLabel>Address:</AddressLabel>
      <AddressInput
        value={displayPath}
        onChange={(e) => {
          // Convert "My Computer" back to empty string
          const newValue = e.target.value === 'My Computer' ? '' : e.target.value
          setCurrentDir(newValue)
        }}
        onKeyPress={(e) => {
          if (e.key === 'Enter') {
            // Convert "My Computer" back to empty string for navigation
            const pathToNavigate = e.target.value === 'My Computer' ? '' : e.target.value
            navigateToPath(pathToNavigate)
          }
        }}
      />
    </AddressBarContainer>
  )
}

export default AddressBar
