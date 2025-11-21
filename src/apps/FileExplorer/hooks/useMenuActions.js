import { toast } from "@/utils";
import { dialogManager } from "../../../services/ui/dialogManager";

export function useMenuActions(
  handleCreateFolderWithRename,
  handleProperties,
  clipboardOps,
  handleViewModeChange,
  loadDirectory,
  currentDir
) {
  const handleMenuAction = async (action, selectedFile) => {
    switch (action) {
      case "new-folder":
        await handleCreateFolderWithRename();
        break;
      case "properties":
        if (selectedFile) {
          handleProperties(selectedFile);
        }
        break;
      case "cut":
        clipboardOps.handleCut(selectedFile);
        break;
      case "copy":
        clipboardOps.handleCopy(selectedFile);
        break;
      case "paste":
        clipboardOps.handlePaste();
        break;
      case "select-all":
        // TODO: Select all in a folder
        break;
      case "view-large-icons":
        handleViewModeChange("large-icons");
        break;
      case "view-small-icons":
        handleViewModeChange("small-icons");
        break;
      case "view-list":
        handleViewModeChange("list");
        break;
      case "view-details":
        handleViewModeChange("details");
        break;
      case "refresh":
        loadDirectory(currentDir);
        break;
      case "about":
        dialogManager.info(
          "About My Computer",
          "TM95 File Explorer\nVersion 1.0"
        );
        break;
      default:
        toast.info(`${action} not implemented yet`);
    }
  };

  return { handleMenuAction };
}
