import { useState, useCallback } from "react";
import DOMPurify from "dompurify";

// DOMPurify configuration for Word Processor v3
const SANITIZE_CONFIG = {
  allowedTags: [
    "p",
    "br",
    "div",
    "span",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "strike",
    "del",
    "ul",
    "ol",
    "li",
    "blockquote",
    "pre",
    "code",
    "table",
    "thead",
    "tbody",
    "tr",
    "td",
    "th",
    "hr",
    "a",
    "sub",
    "sup",
    "mark",
  ],
  allowedAttributes: {
    "*": ["style", "class"],
    a: ["href", "title", "target"],
    table: ["cellpadding", "cellspacing", "border"],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan"],
  },
  allowedStyles: {
    "*": {
      color: [
        /^#[0-9a-fA-F]{3,6}$/,
        /^rgb\(\d+,\s*\d+,\s*\d+\)$/,
        /^[a-zA-Z]+$/,
      ],
      "background-color": [
        /^#[0-9a-fA-F]{3,6}$/,
        /^rgb\(\d+,\s*\d+,\s*\d+\)$/,
        /^[a-zA-Z]+$/,
      ],
      "font-size": [/^\d+px$/, /^\d+em$/, /^\d+rem$/, /^\d+%$/],
      "font-family": [/.*/],
      "font-weight": [/^(normal|bold|bolder|lighter|\d+)$/],
      "font-style": [/^(normal|italic|oblique)$/],
      "text-align": [/^(left|right|center|justify)$/],
      "text-decoration": [/^(none|underline|overline|line-through)$/],
      margin: [/^\d+px$/, /^\d+em$/, /^\d+rem$/, /^auto$/],
      padding: [/^\d+px$/, /^\d+em$/, /^\d+rem$/],
      border: [/.*/],
      "border-radius": [/^\d+px$/],
      "line-height": [/^\d+(\.\d+)?$/, /^\d+px$/],
      display: [/^(block|inline|inline-block|flex|none)$/],
      width: [/^\d+px$/, /^\d+%$/],
      height: [/^\d+px$/],
      "max-width": [/^\d+px$/, /^\d+%$/],
    },
  },
};

/**
 * Document management hook for Word Processor
 * Manages HTML document state and operations with sanitization
 */
export function useDocument() {
  const [document, setDocument] = useState({
    content: "<p>Start typing your document...</p>",
    metadata: {
      title: "Untitled",
      created: new Date().toISOString(),
      modified: new Date().toISOString(),
      wordCount: 0,
    },
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentFilePath, setCurrentFilePath] = useState(null);

  // Sanitize HTML content
  const sanitizeHTML = useCallback((htmlContent) => {
    if (!htmlContent || typeof htmlContent !== "string") {
      return "<p>Start typing your document...</p>";
    }

    try {
      const sanitized = DOMPurify.sanitize(htmlContent, SANITIZE_CONFIG);
      return sanitized || "<p>Start typing your document...</p>";
    } catch (_error) {
      return "<p>Start typing your document...</p>";
    }
  }, []);

  // Get word count from HTML content
  const getWordCount = useCallback((htmlContent) => {
    if (!htmlContent) return 0;

    // Strip HTML tags and count words
    const textContent = htmlContent.replace(/<[^>]*>/g, " ");
    const words = textContent
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0);
    return words.length;
  }, []);

  // Update document content
  const updateDocument = useCallback(
    (action) => {
      setDocument((prev) => {
        let newDoc = { ...prev };

        switch (action.type) {
          case "UPDATE_CONTENT": {
            // Content updates are handled by the component's change detection logic

            // Sanitize content before storing
            const sanitizedContent = sanitizeHTML(action.payload.content);
            newDoc.content = sanitizedContent;
            newDoc.metadata = {
              ...prev.metadata,
              modified: new Date().toISOString(),
              wordCount: action.payload.wordCount,
            };
            setHasUnsavedChanges(true);
            break;
          }

          case "MARK_SAVED": {
            // Sanitize content before marking as saved
            const sanitizedSavedContent = sanitizeHTML(
              action.content || prev.content
            );
            newDoc.content = sanitizedSavedContent;
            newDoc.metadata = {
              ...prev.metadata,
              modified: new Date().toISOString(),
            };
            setHasUnsavedChanges(false);
            break;
          }

          case "LOAD_DOCUMENT": {
            // Sanitize loaded document content
            const sanitizedDoc = {
              ...action.payload,
              content: sanitizeHTML(action.payload.content),
            };
            newDoc = sanitizedDoc;
            setHasUnsavedChanges(false);
            setIsLoading(false);
            break;
          }

          case "NEW_DOCUMENT":
            newDoc = {
              content: "<p>Start typing your document...</p>",
              metadata: {
                title: "Untitled",
                created: new Date().toISOString(),
                modified: new Date().toISOString(),
                wordCount: 0,
              },
            };
            setHasUnsavedChanges(false);
            break;
        }

        return newDoc;
      });
    },
    [sanitizeHTML]
  );

  // Create new document
  const createNewDocument = useCallback(() => {
    updateDocument({ type: "NEW_DOCUMENT" });
  }, [updateDocument]);

  // Load document from HTML
  const loadDocumentFromHTML = useCallback(
    (htmlContent) => {
      setIsLoading(true);
      const sanitizedContent = sanitizeHTML(htmlContent);
      const wordCount = getWordCount(sanitizedContent);
      const docData = {
        content: sanitizedContent,
        metadata: {
          title: "Untitled",
          created: new Date().toISOString(),
          modified: new Date().toISOString(),
          wordCount,
        },
      };

      updateDocument({
        type: "LOAD_DOCUMENT",
        payload: docData,
      });
    },
    [updateDocument, sanitizeHTML, getWordCount]
  );

  // Save document to HTML
  const saveDocumentToHTML = useCallback(() => {
    return sanitizeHTML(document.content);
  }, [document.content, sanitizeHTML]);

  // Check if content is effectively empty
  const isContentEmpty = useCallback((htmlContent) => {
    if (!htmlContent) return true;

    const textContent = htmlContent.replace(/<[^>]*>/g, "").trim();
    return (
      textContent === "" ||
      textContent === "Start typing your document..." ||
      textContent === "&nbsp;"
    );
  }, []);

  return {
    document,
    updateDocument,
    hasUnsavedChanges,
    currentFilePath,
    setCurrentFilePath,
    createNewDocument,
    loadDocumentFromHTML,
    saveDocumentToHTML,
    getWordCount,
    isContentEmpty,
    sanitizeHTML,
    isLoading,
  };
}
