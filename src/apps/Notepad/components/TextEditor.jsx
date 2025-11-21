import { TextAreaContainer, TextArea } from '../styles/StyledComponents'

function TextEditor({ textAreaRef, content, onChange }) {
  return (
    <TextAreaContainer>
      <TextArea
        ref={textAreaRef}
        value={content || ''}
        onChange={onChange}
        placeholder="Type your text here..."
        spellCheck={false}
      />
    </TextAreaContainer>
  )
}

export default TextEditor
