# Windows 95 Desktop

Started playing with React95, thought "I'll just make a simple desktop"... and then I added a file system... and then window management... and then a UFO that abducts your icons.

[![React](https://img.shields.io/badge/React-19.1.0-61DAFB?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.0-646CFF?logo=vite)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**[Live Demo](https://tommannion.dev)**

<!-- SCREENSHOT 1: Hero shot -->

<img src="screenshots/hero.png" width="700" alt="Windows 95 Desktop">

## Features

### Desktop Environment

Windows 95-inspired desktop with:

- Draggable, resizable windows with proper z-index layering
- Start menu with nested navigation
- Taskbar with window management
- Desktop icons with drag-and-drop repositioning
- Right-click context menus throughout

<!-- SCREENSHOT 2: Desktop with multiple windows open -->

<img src="screenshots/windows.png" width="600" alt="Window Management">

### Built-in Applications

| Application        | Description                                                                |
| ------------------ | -------------------------------------------------------------------------- |
| **File Explorer**  | Full file browser with tree view, multiple view modes, and file operations |
| **Word Processor** | Rich text editor with formatting and document management                   |
| **Notepad**        | Classic text editor with file operations                                   |
| **Calculator**     | Fully functional calculator                                                |
| **Find**           | File search utility                                                        |
| **Run**            | Command dialog                                                             |
| **Recycle Bin**    | Delete and restore files                                                   |
| **Settings**       | System configuration                                                       |
| **AI Adventure**   | Text-based adventure game                                                  |

### 3D Easter Eggs

Hidden throughout the desktop are some fun surprises powered by Three.js:

- **UFO Abduction**: Double-click a certain icon and watch as a UFO descends with a vaporwave tractor beam to abduct your desktop icons
- **3D Login Screen**: Falling monitors animation on the login page

<!-- SCREENSHOT/GIF 4: UFO abducting desktop icons -->

<img src="screenshots/ufo.webp" width="500" alt="UFO Easter Egg">

### Screensavers

Multiple screensavers that auto-trigger after configurable idle time:

- Bouncing logo
- Starfield
- Sliced screen effect
- Falling objects

<!-- SCREENSHOT/GIF 5: Any screensaver in action -->

<img src="screenshots/screensaver.webp" width="500" alt="Screensaver">

### Login Screen

Windows 95-inspired login screen with user sessions and a 3D falling monitors effect.

<!-- SCREENSHOT 6: Login screen with 3D falling monitors -->

<img src="screenshots/login.webp" width="500" alt="Login Screen">

### Additional Features

- **Virtual File System**: Persistent file storage with full CRUD operations
- **Mobile Responsive**: Touch support and virtual keyboard for mobile devices
- **User Sessions**: Per-user data persistence
- **Toast Notifications**: System-wide notification system
- **Shutdown Animation**: Classic shutdown sequence with screen capture

<!-- SCREENSHOT 7: Mobile view showing responsive design -->

<img src="screenshots/mobile.png" width="200" alt="Mobile View">

## Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool with code splitting
- **Zustand** - Lightweight state management
- **styled-components** - CSS-in-JS styling
- **Three.js + React Three Fiber** - 3D graphics and effects
- **@dnd-kit** - Modern drag-and-drop
- **@react95/icons** - Windows 95 icons

_UI components heavily inspired by [React95](https://react95.io/)_

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/TM95.git

# Navigate to project directory
cd TM95

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

<details>
<summary>Click to expand</summary>

```
src/
  apps/                 # Application components
    FileExplorer/       # File browser with tree view
    WordProcessor/      # Rich text editor
    Notepad/            # Text editor
    Calculator/         # Calculator app
    AIAdventure/        # Adventure game
  components/
    core/               # Desktop, Taskbar, Window
    dialogs/            # Modal dialogs
    effects/            # Screensavers, Easter eggs
    menus/              # Context menus, Start menu
    screens/            # Login screen
    shared/             # Reusable UI components
  stores/               # Zustand state management
    features/           # Desktop, FileSystem, Window stores
    storeEventBus.js    # Inter-store communication
  hooks/                # Custom React hooks
  services/             # Business logic
  utils/                # Utility functions
  styles/               # Global styles and theme
```

</details>

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  <i>Built with nostalgia and React</i>
</p>
