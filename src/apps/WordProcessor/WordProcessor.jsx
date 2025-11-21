import { useRef, useEffect } from "react";
import { useApp, useFileSystem } from "../BaseApp.jsx";
import {
  MenuBar,
  Toolbar,
  EditorContent,
  StatusBar,
  FileDialogs,
} from "./components";
import {
  useDocument,
  useCursorPosition,
  useEditorContent,
  useFileOperations,
  useEditorInitialization,
} from "./hooks";
import {
  Container,
  MenuBarContainer,
  ToolbarContainer,
  ErrorDisplay,
  ErrorButton,
} from "./styles/StyledComponents";

/**
 * Word Processor - Native HTML editing with TM95 styling
 */
function WordProcessor({ instanceId, windowId, fileToOpen }) {
  const { setTitle, saveState, getState } = useApp(instanceId, windowId);
  const { saveFile, loadFile } = useFileSystem();
  const editorRef = useRef(null);

  // Document state management
  const {
    document: documentState,
    updateDocument,
    hasUnsavedChanges,
    currentFilePath,
    setCurrentFilePath,
    createNewDocument,
    loadDocumentFromHTML,
    saveDocumentToHTML,
    getWordCount,
    sanitizeHTML,
    isLoading: documentLoading,
  } = useDocument();

  // Cursor position management
  const {
    cursorPosition,
    saveCursorPosition,
    restoreCursorPosition,
    handleSelectionChange,
  } = useCursorPosition(editorRef);

  // Editor content management
  const { lastContentRef, isUpdatingRef, updateEditorContent, handleInput } =
    useEditorContent(
      editorRef,
      false, // Will be set by initialization hook
      documentLoading,
      false, // Will be set by file operations hook
      updateDocument,
      getWordCount,
      saveCursorPosition,
      restoreCursorPosition
    );

  // File operations
  const fileOps = useFileOperations(
    editorRef,
    hasUnsavedChanges,
    currentFilePath,
    setCurrentFilePath,
    createNewDocument,
    loadDocumentFromHTML,
    updateDocument,
    sanitizeHTML,
    updateEditorContent,
    isUpdatingRef,
    lastContentRef,
    loadFile,
    saveFile
  );

  // Editor initialization
  const { isInitialized } = useEditorInitialization(
    editorRef,
    getState,
    loadDocumentFromHTML,
    setCurrentFilePath,
    createNewDocument,
    sanitizeHTML,
    isUpdatingRef,
    lastContentRef,
    fileToOpen,
    fileOps.handleOpenFile
  );

  // Auto-save state
  useEffect(() => {
    if (!isInitialized) return;

    const timeoutId = setTimeout(() => {
      try {
        const documentHTML = saveDocumentToHTML();
        saveState({
          document: documentHTML,
          currentFilePath,
          hasUnsavedChanges,
          lastModified: new Date().toISOString(),
        });
      } catch (_error) {
        // Error silently handled
      }
    }, 1000); // Debounce auto-save

    return () => clearTimeout(timeoutId);
  }, [
    isInitialized,
    documentState,
    currentFilePath,
    hasUnsavedChanges,
    saveDocumentToHTML,
    saveState,
  ]);

  // Update window title
  useEffect(() => {
    if (!isInitialized) return;

    try {
      const fileName = currentFilePath
        ? currentFilePath.split("/").pop().replace(".html", "")
        : "Untitled";

      const title = hasUnsavedChanges
        ? `${fileName}* - Word Processor`
        : `${fileName} - Word Processor`;

      setTitle(title);
    } catch (_error) {
      // Error silently handled
    }
  }, [isInitialized, currentFilePath, hasUnsavedChanges, setTitle]);

  // Error display
  if (fileOps.error) {
    return (
      <Container>
        <ErrorDisplay>
          <p>
            <strong>Error:</strong> {fileOps.error}
          </p>
          <ErrorButton onClick={() => fileOps.setError(null)}>
            Close
          </ErrorButton>
        </ErrorDisplay>
      </Container>
    );
  }

  return (
    <Container>
      <MenuBarContainer>
        <MenuBar
          onNew={fileOps.handleNewDocument}
          onOpen={() => fileOps.handleOpenFile()}
          onSave={() => fileOps.handleSaveDocument(false)}
          onSaveAs={() => fileOps.handleSaveDocument(true)}
          hasUnsavedChanges={hasUnsavedChanges}
          disabled={fileOps.isLoading}
        />
      </MenuBarContainer>

      <ToolbarContainer>
        <Toolbar
          editorRef={editorRef}
          disabled={fileOps.isLoading}
          onSelectionChange={handleSelectionChange}
        />
      </ToolbarContainer>

      <EditorContent
        editorRef={editorRef}
        onInput={handleInput}
        onMouseUp={handleSelectionChange}
        onKeyUp={handleSelectionChange}
        onFocus={handleSelectionChange}
      />

      <StatusBar
        cursorPosition={cursorPosition}
        wordCount={getWordCount(documentState.content || "")}
        hasUnsavedChanges={hasUnsavedChanges}
        isLoading={fileOps.isLoading}
      />

      <FileDialogs
        showOpenDialog={fileOps.showOpenDialog}
        setShowOpenDialog={fileOps.setShowOpenDialog}
        handleFileOpen={fileOps.handleFileOpen}
        showSaveDialog={fileOps.showSaveDialog}
        setShowSaveDialog={fileOps.setShowSaveDialog}
        handleFileSave={fileOps.handleFileSave}
        currentFilePath={currentFilePath}
      />
    </Container>
  );
}

export default WordProcessor;
