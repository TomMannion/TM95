/**
 * Centralized Icon Registry
 * All application icons are defined here for easy maintenance and consistency
 */

import React from "react";
import {
  LinkedIn95Icon,
  GitHub95Icon,
  Pinball95Icon,
  CantoneseWorkbook95Icon,
} from "../../components/shared/icons";
import {
  Checkmark,
  Plus,
  Minus,
  Play,
  Pause,
  Stop,
  Record,
  FastForward,
  Rewind,
  Eject,
  Dot,
  Warning,
  Error as ErrorIcon,
  Success,
  Info,
} from "../../components/shared/ui/Windows95Icons";
import {
  RecycleEmpty,
  RecycleFull,
  Computer,
  Computer3,
  Notepad,
  Notepad1,
  Notepad2,
  Calculator,
  ComputerFind,
  FolderOpen,
  Folder,
  FileText,
  Wordpad,
  Open,
  Doc,
  Settings,
  Bat,
  HtmlPage,
  MediaAudio,
  MediaVideo,
  Cut,
  Copy,
  Paste,
  Delete,
  Save,
  Print,
  Help,
  Refresh,
  Back,
  ArrowRight,
  User,
  Lock,
  Key,
  Close,
  PowerOff,
  Mail,
  Phone,
  Mute,
  Network,
  InfoBubble,
  Detlicon,
  LrgIcon,
  Listicon,
  Lst2icon,
  Winmine1,
  Joy102,
  Drvspace4,
} from "@react95/icons";

// App Icons - Used for desktop shortcuts and app windows
export const APP_ICONS = {
  "my-computer": Computer,
  "recycle-bin-empty": RecycleEmpty,
  "recycle-bin-full": RecycleFull,
  notepad: Notepad2,
  aiadventure: "🎮", // Keep emoji for AI Adventure
  "word-processor": Wordpad,
  calculator: Calculator,
  find: ComputerFind,
  run: Bat,
  properties: "📋", // Keep emoji for properties
  settings: Settings,
  pinball: Pinball95Icon, // Custom Windows 95 styled pinball icon
  minesweeper: Winmine1, // Authentic Windows 95 Minesweeper icon
};

// Specific File Icons - Custom icons for specific filenames (checked before extension)
export const SPECIFIC_FILE_ICONS = {
  "LinkedIn.url": LinkedIn95Icon, // Custom Windows 95 styled LinkedIn icon
  "GitHub.url": GitHub95Icon, // Custom Windows 95 styled GitHub icon
  "Cantonese Workbook.url": CantoneseWorkbook95Icon, // Copper 粵 globe for cantoneseworkbook.com
  "Email.url": Mail, // Windows 95 mail icon
  "Alien.png": "👽", // Alien emoji for UFO easter egg trigger
};

// File Type Icons - Based on file extensions
export const FILE_ICONS = {
  ".txt": Notepad2,
  ".log": Notepad2,
  ".doc": Wordpad,
  ".aiadv": "🎮", // Keep emoji for game files
  ".exe": Settings,
  ".ini": Settings,
  ".bat": Bat,
  ".cmd": Bat,
  ".html": HtmlPage,
  ".htm": HtmlPage,
  ".js": "📟", // Keep emoji for now
  ".json": "📊", // Keep emoji for now
  ".css": "🎨", // Keep emoji for now
  ".jpg": "🖼️", // Keep emoji for images
  ".jpeg": "🖼️",
  ".png": "🖼️",
  ".gif": "🖼️",
  ".bmp": "🖼️",
  ".mp3": MediaAudio,
  ".wav": MediaAudio,
  ".mid": MediaAudio,
  ".avi": MediaVideo,
  ".mpg": MediaVideo,
  ".zip": "🗜️", // Keep emoji for archives
  ".rar": "🗜️",
  ".url": "🌐", // Internet shortcut files (default for .url)
  default: Doc,
};

// Folder Icons
export const FOLDER_ICONS = {
  closed: Folder,
  open: FolderOpen,
  drive: Drvspace4, // Authentic Windows 95 hard drive icon
};

// System Icons - For dialogs, toasts, etc.
export const SYSTEM_ICONS = {
  info: InfoBubble,
  warning: Warning,
  error: ErrorIcon,
  success: Success,
  question: Help,
  save: Save,
  open: FolderOpen,
  close: Close,
  settings: Settings,
  help: Help,
  print: Print,
  search: ComputerFind,
  cut: Cut,
  copy: Copy,
  paste: Paste,
  delete: Delete,
  refresh: Refresh,
  back: Back,
  user: User,
  lock: Lock,
  key: Key,
  email: Mail,
  phone: Phone,
  check: Checkmark,
  plus: Plus,
  minus: Minus,
  dot: Dot,
};

// Toast/Dialog Icons
export const TOAST_ICONS = {
  info: InfoBubble,
  success: Success,
  warning: Warning,
  error: ErrorIcon,
  system: Computer,
  logout: User,
  shutdown: Computer3,
  "file-copied": Copy,
  "file-opened": FolderOpen,
};

// Menu Icons
export const MENU_ICONS = {
  programs: Folder,
  help: Help,
  shutdown: Computer3,
  logoff: User,
  games: Joy102,
};

// Action Icons
export const ACTION_ICONS = {
  open: Open,
  save: Save,
  print: Print,
  cut: Cut,
  copy: Copy,
  paste: Paste,
  delete: Delete,
  properties: Copy,
  refresh: Refresh,
  "view-large-icons": LrgIcon,
  "view-small-icons": Listicon,
  "view-list": Lst2icon,
  "view-details": Detlicon,
};

// Helper function to get app icon
export function getAppIcon(appId, hasItems = false) {
  if (appId === "recycle-bin") {
    return hasItems
      ? APP_ICONS["recycle-bin-full"]
      : APP_ICONS["recycle-bin-empty"];
  }
  return APP_ICONS[appId] || "❓";
}

// Helper function to get file icon by extension or specific filename
export function getFileIcon(filename) {
  if (!filename) return FILE_ICONS.default;

  // First check for specific filename matches (for custom icons)
  if (SPECIFIC_FILE_ICONS[filename]) {
    return SPECIFIC_FILE_ICONS[filename];
  }

  // Then fall back to extension-based icons
  const ext = filename.toLowerCase().match(/\.[^.]+$/)?.[0];
  return FILE_ICONS[ext] || FILE_ICONS.default;
}

// Helper function to get folder icon
export function getFolderIcon(type = "closed", specialType = null) {
  if (specialType && FOLDER_ICONS[specialType]) {
    return FOLDER_ICONS[specialType];
  }
  return FOLDER_ICONS[type] || FOLDER_ICONS.closed;
}

// Helper function to get system icon
export function getSystemIcon(iconName) {
  return SYSTEM_ICONS[iconName] || "❓";
}

// Helper function to get toast icon
export function getToastIcon(type) {
  return TOAST_ICONS[type] || TOAST_ICONS.info;
}

// Helper function to get menu icon
export function getMenuIcon(iconName) {
  return MENU_ICONS[iconName] || "❓";
}

// Helper function to get action icon
export function getActionIcon(action) {
  return ACTION_ICONS[action] || "❓";
}

// Export all registries for direct access if needed
export default {
  APP_ICONS,
  FILE_ICONS,
  SPECIFIC_FILE_ICONS,
  FOLDER_ICONS,
  SYSTEM_ICONS,
  TOAST_ICONS,
  MENU_ICONS,
  ACTION_ICONS,
  // Helper functions
  getAppIcon,
  getFileIcon,
  getFolderIcon,
  getSystemIcon,
  getToastIcon,
  getMenuIcon,
  getActionIcon,
};
