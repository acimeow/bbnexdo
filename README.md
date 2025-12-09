# bbnexdo Chronicles

A browser-based game built with Phaser 3, TypeScript, and Vite.

## Features

- **Phaser 3.80+** - Latest version of the popular HTML5 game framework
- **TypeScript** - Type-safe game development
- **Vite** - Lightning-fast build tool and dev server
- **ESLint** - Code quality and consistency
- **Responsive Canvas** - 800x600 game that scales to fit any screen

## Project Structure

```
bbnexdo-chronicles/
├── index.html              # Entry HTML file
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite configuration
├── src/
│   ├── main.ts            # Game initialization
│   ├── config.ts          # Game configuration
│   ├── scenes/            # Game scenes
│   │   ├── BootScene.ts   # Initial loading scene
│   │   ├── PreloadScene.ts # Asset loading scene
│   │   ├── MenuScene.ts   # Main menu
│   │   └── GameScene.ts   # Main gameplay
│   ├── entities/          # Game entities (future)
│   ├── systems/           # Game systems (future)
│   ├── ui/                # UI components (future)
│   └── data/              # Game data (future)
└── public/
    └── assets/            # Game assets
        ├── sprites/       # Sprite images
        ├── tiles/         # Tileset images
        ├── audio/         # Audio files
        └── ui/            # UI assets
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install
```

### Development

```bash
# Start development server
npm run dev
```

The game will open automatically at `http://localhost:3000`

### Build

```bash
# Build for production
npm run build
```

### Preview Production Build

```bash
# Preview the production build
npm run preview
```

### Linting

```bash
# Run ESLint
npm run lint
```

## Game Scenes

1. **BootScene** - Shows an animated loading bar while initializing the game
2. **PreloadScene** - Loads all game assets with progress indicator
3. **MenuScene** - Main menu with "New Game" and "Continue" buttons
4. **GameScene** - Main gameplay scene with basic mechanics

## Controls

- **Arrow Keys** - Move the player
- **ESC** - Return to main menu (from game scene)

## Development Notes

- Placeholder assets are generated programmatically as colored rectangles
- The game uses localStorage for save data (Continue feature)
- Camera follows the player with smooth interpolation
- Includes particle effects and animations

## Future Enhancements

- Add actual game assets (sprites, tiles, audio)
- Implement game entities and systems
- Add more gameplay mechanics
- Create additional scenes and levels
- Implement sound effects and music
- Add mobile touch controls

## License

MIT
