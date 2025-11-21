/**
 * Word Processor App Manifest
 * Native HTML editing with TM95 styling
 */

export const manifest = {
  id: "word-processor-v3",
  name: "Word Processor v3",
  version: "1.0.0",
  description: "Native HTML word processor with TM95 styling",
  author: "TM95 Desktop",

  // App metadata
  executable: "WordProcessorV3.jsx",
  icon: "📝",
  category: "Office",

  // Window configuration
  window: {
    title: "Word Processor v3",
    width: 800,
    height: 600,
    minWidth: 600,
    minHeight: 400,
    resizable: true,
    maximizable: true,
    minimizable: true,
  },

  // File associations
  fileAssociations: [
    {
      extension: ".html",
      description: "HTML Document",
      icon: "🌐",
    },
    {
      extension: ".htm",
      description: "HTML Document",
      icon: "🌐",
    },
    {
      extension: ".txt",
      description: "Text Document",
      icon: "📄",
    },
  ],

  // Permissions
  permissions: [
    "filesystem:read",
    "filesystem:write",
    "clipboard:read",
    "clipboard:write",
  ],

  // Features
  features: [
    "Rich text editing",
    "Native HTML storage",
    "TM95 styling",
    "File operations",
    "Text formatting",
    "Lists and alignment",
    "Color support",
    "Undo/Redo",
    "Keyboard shortcuts",
  ],

  // System requirements
  requirements: {
    browser: "modern",
    localStorage: true,
    contentEditable: true,
  },
};
