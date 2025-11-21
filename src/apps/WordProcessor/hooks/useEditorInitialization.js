import { useState, useEffect, useRef } from "react";

const DEFAULT_CONTENT = "<p>Start typing your document...</p>";

export function useEditorInitialization(
  editorRef,
  getState,
  loadDocumentFromHTML,
  setCurrentFilePath,
  createNewDocument,
  sanitizeHTML,
  isUpdatingRef,
  lastContentRef,
  fileToOpen,
  handleOpenFile
) {
  const [isInitialized, setIsInitialized] = useState(false);
  const fileToOpenRef = useRef(null);

  // Initialize component
  useEffect(() => {
    if (isInitialized) return;

    const initializeEditor = async () => {
      try {
        const state = getState();

        let initialContent = DEFAULT_CONTENT;

        // Check if we have a file to open from the initial state (from File Explorer/Desktop)
        if (state.currentFilePath && state.content) {
          // File was opened from File Explorer/Desktop
          initialContent = state.content || DEFAULT_CONTENT;
          setCurrentFilePath(state.currentFilePath);

          // Sanitize and load the content
          const sanitizedContent = sanitizeHTML(initialContent);
          loadDocumentFromHTML(sanitizedContent);
          initialContent = sanitizedContent;
        } else if (state.document) {
          // Restoring previous session
          loadDocumentFromHTML(state.document);
          initialContent = state.document;

          if (state.currentFilePath) {
            setCurrentFilePath(state.currentFilePath);
          }
        } else {
          // For new documents, create a proper initial state
          createNewDocument();
        }

        // Initialize editor content with proper synchronization
        if (editorRef.current) {
          editorRef.current.innerHTML = initialContent;
          lastContentRef.current = initialContent;

          // Ensure no false change detection on initialization
          isUpdatingRef.current = true;
          // Enable change detection immediately - no delay needed
          isUpdatingRef.current = false;
        }

        setIsInitialized(true);
      } catch (_error) {
        console.error("Failed to initialize editor:", _error);
      }
    };

    initializeEditor();

    // Cleanup function - no timeouts to clean up anymore
    return () => {
      // TODO: - maybe - Future cleanup logic if needed
    };
  }, [
    isInitialized,
    getState,
    loadDocumentFromHTML,
    setCurrentFilePath,
    createNewDocument,
    sanitizeHTML,
    editorRef,
    isUpdatingRef,
    lastContentRef,
  ]);

  // Handle external file opening - avoid circular dependency
  useEffect(() => {
    if (fileToOpen && isInitialized && fileToOpen !== fileToOpenRef.current) {
      fileToOpenRef.current = fileToOpen;
      // Use the existing handleOpenFile function to avoid code duplication
      handleOpenFile(fileToOpen);
    }
    // handleOpenFile is intentionally excluded to prevent infinite loops
    // The ref pattern (fileToOpenRef) ensures we only call it once per fileToOpen change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileToOpen, isInitialized]);

  return {
    isInitialized,
    setIsInitialized,
  };
}
