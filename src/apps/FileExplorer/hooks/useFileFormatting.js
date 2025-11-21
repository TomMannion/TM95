export const useFileFormatting = () => {
  const formatFileSize = (size) => {
    if (size < 1024) return `${size} bytes`;
    if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
    return `${Math.round(size / (1024 * 1024))} MB`;
  };

  const formatFileDate = (date) => {
    if (!date) return "";
    const d = new Date(date);
    return (
      d.toLocaleDateString() +
      " " +
      d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  };

  const getFileType = (file) => {
    if (file.type === "folder") return "File Folder";
    if (file.type === "drive") return "Drive";

    const ext = file.name.split(".").pop().toLowerCase();
    switch (ext) {
      case "txt":
        return "Text Document";
      case "doc":
        return "Word Document";
      case "exe":
        return "Application";
      case "bat":
        return "Batch File";
      case "html":
      case "htm":
        return "HTML Document";
      case "js":
        return "JavaScript File";
      case "json":
        return "JSON File";
      case "css":
        return "CSS File";
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
      case "bmp":
        return "Image";
      case "mp3":
      case "wav":
      case "mid":
        return "Audio File";
      case "avi":
      case "mpg":
        return "Video File";
      case "zip":
      case "rar":
        return "Archive";
      default:
        return "File";
    }
  };

  const getDisplayFileName = (file) => {
    // No conversion needed - files are actually stored as .doc etc...
    return file.name;
  };

  return {
    formatFileSize,
    formatFileDate,
    getFileType,
    getDisplayFileName,
  };
};
