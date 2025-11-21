import { Folder, Computer3, Notepad2, Wordpad, Doc } from "@react95/icons";

/**
 * Get the appropriate icon for a file or folder
 * @param {Object} item - The file or folder item
 * @returns {Object|string} - The icon component or emoji
 */
export const getFileIcon = (item) => {
  if (item?.isApp) return item.icon;
  if (item?.type === "Desktop") return Computer3;
  if (item?.isParent) return Folder;
  if (item?.type === "folder") return Folder;

  const ext = item?.extension?.toLowerCase();
  switch (ext) {
    case ".txt":
    case ".log":
      return Notepad2;
    case ".doc":
      return Wordpad;
    case ".aiadv":
      return "🎮";
    default:
      return Doc;
  }
};

/**
 * Get human-readable file type description
 * @param {Object} item - The file or folder item
 * @returns {string} - The type description
 */
export const getFileTypeDescription = (item) => {
  if (item?.isApp) return "Application";
  if (item?.type === "Desktop") return "Desktop Folder";

  const ext = item?.extension?.toLowerCase();
  switch (ext) {
    case ".txt":
      return "Text Document";
    case ".doc":
      return "Word Document";
    case ".log":
      return "Log File";
    case ".aiadv":
      return "AI Adventure Save File";
    default:
      return item?.type === "folder" ? "File Folder" : "File";
  }
};

/**
 * Format file size in human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return "0 bytes";
  if (typeof bytes === "number" && bytes < 1024) return `${bytes} bytes`;
  const sizes = ["bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i];
};

/**
 * Format date string to localized format
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date
 */
export const formatDate = (dateString) => {
  if (!dateString) return "Unknown";
  try {
    return new Date(dateString).toLocaleString();
  } catch {
    return "Invalid Date";
  }
};
