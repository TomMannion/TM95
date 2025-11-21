import { getAppIcon } from '../../../config/ui/iconRegistry'
import { renderIcon } from '@/utils'
import {
  DialogIcon,
  RunIcon,
  DialogText,
  InputSection,
  InputLabel,
  InputRow,
  CommandInput,
  BrowseButton
} from '../styles/RunStyles'

function RunDialog({
  command,
  onCommandChange,
  onBrowse,
  onKeyPress,
  isExecuting
}) {
  return (
    <>
      <DialogIcon>
        <RunIcon>{renderIcon(getAppIcon('run'), 32)}</RunIcon>
        <DialogText>
          Type the name of a program, folder, document, or Internet resource,
          and Windows will open it for you.
        </DialogText>
      </DialogIcon>

      <InputSection>
        <InputLabel>Open:</InputLabel>
        <InputRow>
          <CommandInput
            value={command}
            onChange={(e) => onCommandChange(e.target.value)}
            onKeyPress={onKeyPress}
            placeholder="Type a command..."
            disabled={isExecuting}
            autoFocus
          />
          <BrowseButton onClick={onBrowse} disabled={isExecuting}>
            Browse...
          </BrowseButton>
        </InputRow>
      </InputSection>
    </>
  )
}

export default RunDialog
