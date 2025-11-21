import React from 'react'
import { Input } from '@react95/core'
import {
  Section,
  SectionTitle,
  PreviousChoicesContainer,
  PreviousChoice,
  PreviousChoiceLabel,
  Label
} from '../styles/CreateView.styles'
import {
  CharacterCard,
  CharacterName,
  OptionGrid
} from '../styles/SelectionCard.styles'

/**
 * SelectionStep - Reusable wizard step component for option selection
 *
 * Used in steps 2-5 of the Create Game wizard
 * Supports both async (steps 2-4) and sync (step 5) onClick handlers
 *
 * @param {Object} props
 * @param {string} props.title - Step title (e.g., "Choose a Subgenre")
 * @param {string} props.description - Step description text
 * @param {string[]} props.options - Array of options to display as cards
 * @param {string} props.selectedValue - Currently selected value
 * @param {Function} props.onOptionClick - Handler for card clicks (can be async or sync)
 * @param {string} props.customInputLabel - Label for custom input field
 * @param {string} props.customInputPlaceholder - Placeholder for custom input
 * @param {string} props.customInputValue - Current custom input value
 * @param {Function} props.onCustomInputChange - Handler for custom input changes
 * @param {boolean} props.showPreviousChoices - Whether to show previous choices section
 * @param {Array<{label: string, value: string}>} props.previousChoices - Previous choices to display
 * @param {React.ReactNode} props.extraContent - Additional content (e.g., textarea for step 5)
 */
function SelectionStep({
  // Display
  title,
  description,

  // Options & Selection
  options = [],
  selectedValue = '',
  onOptionClick,

  // Custom Input
  customInputLabel,
  customInputPlaceholder = '',
  customInputValue = '',
  onCustomInputChange,

  // Previous Choices
  showPreviousChoices = true,
  previousChoices = [],

  // Extra Content (for Step 5)
  extraContent = null,
}) {
  return (
    <>
      {/* Previous Choices Section */}
      {showPreviousChoices && previousChoices.length > 0 && (
        <PreviousChoicesContainer>
          <SectionTitle>Your Adventure So Far</SectionTitle>
          <Section variant="outside">
            {previousChoices.map((choice, index) => (
              <PreviousChoice key={index}>
                <PreviousChoiceLabel>{choice.label}:</PreviousChoiceLabel> {choice.value}
              </PreviousChoice>
            ))}
          </Section>
        </PreviousChoicesContainer>
      )}

      {/* Main Selection Section */}
      <Section variant="outside">
        <SectionTitle>{title}</SectionTitle>
        <div style={{
          fontSize: '11px',
          marginBottom: '12px',
          color: '#666',
          fontFamily: "'MS Sans Serif', sans-serif"
        }}>
          {description}
        </div>

        {/* Option Cards Grid */}
        <OptionGrid>
          {options.map((option, index) => (
            <CharacterCard
              key={index}
              $selected={selectedValue === option}
              onClick={() => onOptionClick(option)}
            >
              <CharacterName>{option}</CharacterName>
            </CharacterCard>
          ))}
        </OptionGrid>

        {/* Custom Input Field */}
        {customInputLabel && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Label style={{ margin: 0, minWidth: 'auto' }}>{customInputLabel}</Label>
            <Input
              value={customInputValue}
              onChange={(e) => onCustomInputChange(e.target.value)}
              placeholder={customInputPlaceholder}
              style={{ flex: 1, background: '#ffffff' }}
            />
          </div>
        )}
      </Section>

      {/* Extra Content (e.g., additional textarea for step 5) */}
      {extraContent}
    </>
  )
}

export default SelectionStep
