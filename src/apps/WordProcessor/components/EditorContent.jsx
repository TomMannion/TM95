import ErrorBoundary from './ErrorBoundary'
import { EditorContainer, EditorContentStyled } from '../styles/StyledComponents'

function EditorContent({ editorRef, onInput, onMouseUp, onKeyUp, onFocus }) {
  return (
    <EditorContainer>
      <ErrorBoundary>
        <EditorContentStyled
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning={true}
          onInput={onInput}
          onMouseUp={onMouseUp}
          onKeyUp={onKeyUp}
          onFocus={onFocus}
          data-placeholder="Start typing your document..."
          style={{ minHeight: '100%' }}
        />
      </ErrorBoundary>
    </EditorContainer>
  )
}

export default EditorContent
