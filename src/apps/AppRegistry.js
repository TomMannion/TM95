// Eager imports - small, frequently used apps
import Notepad from "./Notepad/Notepad";
import Calculator from "./Calculator/Calculator";
import Find from "./Find/Find";
import Run from "./Run/Run";
import RecycleBin from "./RecycleBin/RecycleBin";

// Lazy imports - large or less frequently used apps
// These will be loaded on-demand when the app is first opened
const FileExplorer = () => import("./FileExplorer/FileExplorer");
const AIAdventure = () => import("./AIAdventure/AIAdventure");
const WordProcessor = () => import("./WordProcessor/WordProcessor");
const Pinball = () => import("./Pinball/Pinball");
const Minesweeper = () => import("./Minesweeper/Minesweeper");
const Settings = () => import("./Settings/Settings");

import { getAppIcon } from "../config/ui/iconRegistry";

// App registry - all available apps
const apps = [
  {
    id: "notepad",
    name: "Notepad",
    component: Notepad,
    isLazy: false,
    defaultSize: { width: 500, height: 400 },
    minSize: { width: 300, height: 200 },
    allowMultiple: true,
    fileAssociations: [".txt", ".log"],
    permissions: ["storage"],
    category: "Accessories",
  },
  {
    id: "calculator",
    name: "Calculator",
    component: Calculator,
    isLazy: false,
    defaultSize: { width: 250, height: 320 },
    minSize: { width: 250, height: 320 },
    allowMultiple: false,
    canResize: false,
    fileAssociations: [],
    permissions: [],
    category: "Accessories",
  },
  {
    id: "my-computer",
    name: "My Computer",
    component: FileExplorer,
    isLazy: true,
    defaultSize: { width: 600, height: 400 },
    minSize: { width: 400, height: 300 },
    allowMultiple: true,
    fileAssociations: [],
    permissions: ["storage"],
    category: "System",
  },
  {
    id: "recycle-bin",
    name: "Recycle Bin",
    component: RecycleBin,
    isLazy: false,
    defaultSize: { width: 500, height: 400 },
    minSize: { width: 400, height: 300 },
    allowMultiple: false,
    fileAssociations: [],
    permissions: ["storage"],
    category: "System",
  },
  {
    id: "aiadventure",
    name: "AI Adventure",
    component: AIAdventure,
    isLazy: true,
    defaultSize: { width: 800, height: 600 },
    minSize: { width: 640, height: 480 },
    allowMultiple: true,
    fileAssociations: [".aiadv"],
    permissions: ["storage"],
    category: "Games",
  },
  {
    id: "word-processor",
    name: "Word Processor",
    component: WordProcessor,
    isLazy: true,
    defaultSize: { width: 800, height: 600 },
    minSize: { width: 600, height: 400 },
    allowMultiple: true,
    fileAssociations: [".doc", ".txt"],
    permissions: ["storage"],
    category: "Accessories",
  },
  {
    id: "find",
    name: "Find",
    component: Find,
    isLazy: false,
    defaultSize: { width: 500, height: 400 },
    minSize: { width: 400, height: 300 },
    allowMultiple: true,
    fileAssociations: [],
    permissions: ["storage"],
    category: "System",
  },
  {
    id: "run",
    name: "Run",
    component: Run,
    isLazy: false,
    defaultSize: { width: 450, height: 280 },
    minSize: { width: 400, height: 260 },
    allowMultiple: false,
    canResize: false,
    fileAssociations: [],
    permissions: ["storage"],
    category: "System",
  },
  {
    id: "pinball",
    name: "3D Pinball",
    component: Pinball,
    isLazy: true,
    defaultSize: { width: 602, height: 700 },
    minSize: { width: 500, height: 600 },
    allowMultiple: false,
    canResize: true,
    canMaximize: false,
    fileAssociations: [],
    permissions: [],
    category: "Games",
  },
  {
    id: "minesweeper",
    name: "Minesweeper",
    component: Minesweeper,
    isLazy: true,
    defaultSize: { width: 500, height: 400 },
    minSize: { width: 200, height: 280 },
    allowMultiple: false,
    canResize: true,
    canMaximize: false,
    fileAssociations: [],
    permissions: [],
    category: "Games",
  },
  {
    id: "settings",
    name: "Settings",
    component: Settings,
    isLazy: true,
    defaultSize: { width: 520, height: 480 },
    minSize: { width: 520, height: 480 },
    allowMultiple: false,
    canResize: false,
    fileAssociations: [],
    permissions: ["storage"],
    category: "System",
  },
];

// Initialize app registry
export const initializeAppRegistry = () => {
  //TODO: Look into maybe removing/refactoring this? - Apps are now managed directly by the unified store
};

// Helper to get app by ID
export const getApp = (appId) => {
  const app = apps.find((app) => app.id === appId);
  if (app) {
    return {
      ...app,
      icon: getAppIcon(appId),
    };
  }
  return null;
};

// Helper to get apps by category
export const getAppsByCategory = (category) => {
  return apps.filter((app) => app.category === category);
};

// Helper to get all apps
export const getAllApps = () => {
  return apps;
};

export default apps;
