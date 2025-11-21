/**
 * @typedef {Object} MenuItem
 * @property {string} label - The text displayed for the menu item
 * @property {string} [action] - Action identifier sent to onAction callback when item is clicked
 * @property {boolean} [disabled=false] - Whether the menu item is disabled
 * @property {React.ReactNode} [icon] - Icon element to display on the left side
 * @property {boolean} [checked=false] - Whether to show a checkmark (for toggle items)
 * @property {string} [shortcut] - Keyboard shortcut text to display on the right (e.g., "Ctrl+S")
 * @property {boolean} [hasSubmenu=false] - Whether this item has a submenu (shows arrow indicator)
 * @property {MenuItem[]} [submenu] - Array of submenu items (for nested menus)
 * @property {boolean} [primary=false] - Whether to display the item in bold text
 * @property {boolean} [divider=false] - If true, renders as a divider line instead of a menu item
 * @property {any} [data] - Optional data object to pass to the action handler
 */

/**
 * @typedef {Object} MenuConfig
 * @property {string} label - The menu label displayed in the menu bar (e.g., "File", "Edit")
 * @property {MenuItem[]} items - Array of menu items in this menu
 */

/**
 * @typedef {Object} MenuBarProps
 * @property {MenuConfig[]} config - Array of menu configurations
 * @property {(action: string, data?: any) => void} onAction - Callback function called when menu item is clicked
 * @property {boolean} [closeOnResize=false] - Whether to close menu on window resize (useful for resizable windows)
 */

/**
 * Example usage:
 *
 * @example
 * const menuConfig = [
 *   {
 *     label: 'File',
 *     items: [
 *       {
 *         label: 'New Folder',
 *         action: 'new-folder',
 *         icon: renderIcon(ACTION_ICONS.newFolder, 10)
 *       },
 *       { divider: true },
 *       {
 *         label: 'Properties',
 *         action: 'properties',
 *         disabled: !selectedFile,
 *         icon: renderIcon(ACTION_ICONS.properties, 10),
 *         shortcut: 'Alt+Enter'
 *       }
 *     ]
 *   },
 *   {
 *     label: 'View',
 *     items: [
 *       {
 *         label: 'Large Icons',
 *         action: 'view-large-icons',
 *         checked: viewMode === 'large-icons',
 *         icon: renderIcon(ACTION_ICONS['view-large-icons'], 10)
 *       },
 *       {
 *         label: 'Small Icons',
 *         action: 'view-small-icons',
 *         checked: viewMode === 'small-icons',
 *         icon: renderIcon(ACTION_ICONS['view-small-icons'], 10)
 *       }
 *     ]
 *   }
 * ]
 *
 * function handleMenuAction(action, data) {
 *   switch (action) {
 *     case 'new-folder':
 *       createFolder()
 *       break
 *     case 'properties':
 *       showProperties(selectedFile)
 *       break
 *     case 'view-large-icons':
 *       setViewMode('large-icons')
 *       break
 *     // ... etc
 *   }
 * }
 *
 * <MenuBar
 *   config={menuConfig}
 *   onAction={handleMenuAction}
 *   closeOnResize={true}
 * />
 */

export {}
