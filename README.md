# bbnexdo Chronicles

A farming/life simulation browser game about friendship, built with Phaser 3, TypeScript, and Vite.

## Features

- **Day/Night Cycle** - Real-time progression with 6 seasons (28 days each)
- **Farming Mechanics** - Till, plant, water, grow, and harvest with crop quality system
- **7 Explorable Regions** - Village, Nexdo City, Shelly Island, Misty Jungle, Snowman Kingdom, Underwater Kingdom, and Mine
- **6 Mascot Characters** - Befriendable characters with unique personalities and heart events
- **Fishing & Mining** - Mini-games with quality-based rewards
- **Combat System** - Fight enemies in the mines with weapon progression
- **Story Progression** - 12 collectible memory fragments and 3 distinct endings
- **Cloud Saves** - Supabase integration for cross-device saves
- **Debug Tools** - Built-in debug console and performance monitoring

## Tech Stack

- **Phaser 3.80+** - HTML5 game framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Supabase** - Authentication and cloud storage
- **Vitest** - Testing framework

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Fill in your Supabase credentials in .env (optional - game works offline)
```

### Development

```bash
# Start development server
npm run dev
```

Open http://localhost:3000 in your browser.

### Building

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

### Testing

```bash
# Run tests in watch mode
npm test

# Run tests once
npm run test:run

# Open test UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### Linting

```bash
npm run lint
```

## Controls

- **WASD / Arrow Keys** - Move
- **Space** - Use tool
- **E** - Interact
- **1-6** - Select tool
- **Tab / I** - Inventory
- **M** - Fast travel map
- **Enter** - Confirm action
- **~** - Debug console (development)

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_SUPABASE_URL` | Supabase project URL | No* |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key | No* |

*The game works fully offline without Supabase - saves will use localStorage only.

## Project Structure

```
src/
  auth/         # Authentication (Supabase)
  data/         # Game data (items, crops, maps, mascots, etc.)
  entities/     # Game objects (Player, Crop, MemoryFragment, etc.)
  scenes/       # Phaser scenes (Boot, Game, Mine, Ending, etc.)
  systems/      # Game systems (Time, Farming, Combat, Story, etc.)
  ui/           # UI components (HUD, Shop, Dialogue, etc.)
  utils/        # Utilities (Debug, Performance, ObjectPool, etc.)
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy to Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables (optional)
4. Deploy

## License

All rights reserved.
