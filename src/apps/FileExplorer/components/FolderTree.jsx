import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useDroppable } from "@dnd-kit/core";
import styled from "styled-components";
import { getFolderIcon } from "../../../config/ui/iconRegistry";
import { renderIcon } from "@/utils";
import { TreeView } from "../../../components/shared/ui";
import { FolderTree as FolderTreeContainer } from "../styles/sharedStyles";

// Styled wrapper for drop target highlighting - only highlight the label text
const DroppableTreeNode = styled.div`
  /* Target only the LabelContainer span for highlighting */
  ${(props) =>
    props.$isOver &&
    props.$isValidTarget &&
    `
    /* Target the label span inside TreeItemContent */
    & > div > span:last-child {
      background-color: #0000ff !important;
      color: white !important;
      transition: background-color 0.15s ease;
    }
  `}
  ${(props) =>
    props.$isOver &&
    !props.$isValidTarget &&
    `
    & > div > span:last-child {
      background-color: #808080 !important;
      color: white !important;
      opacity: 0.5;
      transition: background-color 0.15s ease;
    }
  `}
`;

// Component that wraps a tree node with droppable capability
const DroppableNodeWrapper = ({ node, draggedFile, isValidDrop, children }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `drop-tree-${node.id}`,
    data: {
      type: "folder",
      path: node.id,
      isDroppable: true,
    },
  });

  // Check if this is a valid drop target
  const isValidTarget = draggedFile
    ? isValidDrop?.(draggedFile, node.id)?.valid !== false
    : true;

  return (
    <DroppableTreeNode
      ref={setNodeRef}
      $isOver={isOver}
      $isValidTarget={isValidTarget}
    >
      {children}
    </DroppableTreeNode>
  );
};

const FolderTree = ({
  listDirectory,
  selectedFolder,
  onFolderSelect,
  rootPath = "C:", // Allow parent to specify root path
  draggedFile,
  isValidDrop,
}) => {
  const [expandedFolders, setExpandedFolders] = useState([rootPath]);

  // Auto-expand parent folders when selectedFolder changes
  useEffect(() => {
    if (!selectedFolder) return;

    // Get all parent paths
    const getParentPaths = (path) => {
      const parents = [];
      const parts = path.split("/");

      for (let i = 1; i <= parts.length; i++) {
        const parentPath = parts.slice(0, i).join("/");
        if (parentPath && parentPath !== path) {
          parents.push(parentPath);
        }
      }

      return parents;
    };

    const parentPaths = getParentPaths(selectedFolder);

    // Merge with existing expanded folders
    setExpandedFolders((prev) => {
      const newExpanded = new Set([...prev, ...parentPaths]);
      return Array.from(newExpanded);
    });
  }, [selectedFolder]);

  // Memoize tree data to prevent unnecessary rebuilds
  const treeData = useMemo(() => {
    // Helper function to check if a folder has children
    const hasChildren = (path) => {
      try {
        const contents = listDirectory(path);
        return contents.some((item) => item.type === "folder");
      } catch (_error) {
        return false;
      }
    };

    // Build folder tree in TreeView format
    const buildTreeViewData = (path = rootPath, visited = new Set()) => {
      // Prevent infinite recursion
      if (visited.has(path)) {
        return [];
      }
      visited.add(path);

      try {
        const contents = listDirectory(path);
        const folders = contents.filter(
          (item) => item.type === "folder" || item.type === "drive"
        );

        return folders.map((folder) => {
          const hasSubfolders = hasChildren(folder.path);
          const isExpanded = expandedFolders.includes(folder.path);

          // Use drive icon for drives, folder icon for folders
          const iconType =
            folder.type === "drive" ? "drive" : isExpanded ? "open" : "closed";

          return {
            id: folder.path,
            label: folder.name,
            icon: renderIcon(getFolderIcon(iconType), 16),
            items: hasSubfolders
              ? isExpanded
                ? buildTreeViewData(folder.path, new Set(visited))
                : []
              : undefined,
            hideExpandButton: folder.type === "drive", // Drives don't show expand button
          };
        });
      } catch (_error) {
        return [];
      }
    };

    return buildTreeViewData();
  }, [expandedFolders, listDirectory, rootPath]);

  const handleNodeSelect = (event, nodeId) => {
    onFolderSelect(nodeId);
  };

  const handleNodeToggle = (event, expandedNodeIds) => {
    setExpandedFolders(expandedNodeIds);
  };

  // Node wrapper for drag-drop support - wraps each tree node with droppable
  const nodeWrapper = useCallback(
    (node, children) => (
      <DroppableNodeWrapper
        node={node}
        draggedFile={draggedFile}
        isValidDrop={isValidDrop}
      >
        {children}
      </DroppableNodeWrapper>
    ),
    [draggedFile, isValidDrop]
  );

  return (
    <FolderTreeContainer>
      <TreeView
        tree={treeData}
        selected={selectedFolder}
        expanded={expandedFolders}
        onNodeSelect={handleNodeSelect}
        onNodeToggle={handleNodeToggle}
        nodeWrapper={nodeWrapper}
      />
    </FolderTreeContainer>
  );
};

export default FolderTree;
