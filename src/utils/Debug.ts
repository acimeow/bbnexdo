/**
 * Debug Console for bbnexdo Chronicles
 * Toggle with ~ (tilde) key
 *
 * Commands:
 *   addMoney [amount]           - Add money to player
 *   addFriendship [mascot] [amount] - Add friendship points
 *   setTime [hour]              - Set game hour (0-23)
 *   advanceDay [days]           - Advance time by days
 *   giveItem [itemId] [quantity] - Give item to player
 *   teleport [mapId]            - Teleport to map
 *   unlockAll                   - Unlock all regions
 *   resetGame                   - Reset game state
 *   help                        - Show all commands
 *   clear                       - Clear console
 *   fps                         - Toggle FPS display
 *   stats                       - Show game statistics
 */

import Phaser from 'phaser';
import { MapId } from '../data/maps';

interface DebugContext {
  scene: Phaser.Scene;
  playerStats?: { addMoney: (amount: number) => void; energy: number; money: number };
  timeSystem?: {
    setHour?: (hour: number) => void;
    advanceDay?: (days: number) => void;
    hour: number;
    day: number;
    season: string;
  };
  mapManager?: {
    transitionToMap?: (mapId: MapId) => void;
    setCurrentMap: (mapId: MapId) => void;
    currentMapId: MapId;
  };
  friendshipSystem?: {
    addFriendship: (mascotId: string, amount: number) => void;
    getFriendshipLevel: (mascotId: string) => number;
  };
  inventorySystem?: {
    addItem: (itemId: string, quantity: number) => boolean;
  };
}

interface CommandResult {
  success: boolean;
  message: string;
}

type CommandHandler = (args: string[], context: DebugContext) => CommandResult;

export class DebugConsole {
  private static instance: DebugConsole | null = null;

  private scene: Phaser.Scene | null = null;
  private isVisible: boolean = false;
  private container: Phaser.GameObjects.Container | null = null;
  private background: Phaser.GameObjects.Rectangle | null = null;
  private inputText: Phaser.GameObjects.Text | null = null;
  private outputText: Phaser.GameObjects.Text | null = null;
  private inputBuffer: string = '';
  private commandHistory: string[] = [];
  private historyIndex: number = -1;
  private outputLines: string[] = [];
  private maxOutputLines: number = 15;
  private context: DebugContext | null = null;
  private keyboardListener: ((event: KeyboardEvent) => void) | null = null;
  private showFPS: boolean = false;
  private fpsText: Phaser.GameObjects.Text | null = null;

  private commands: Map<string, CommandHandler> = new Map();

  private constructor() {
    this.registerCommands();
  }

  public static getInstance(): DebugConsole {
    if (!DebugConsole.instance) {
      DebugConsole.instance = new DebugConsole();
    }
    return DebugConsole.instance;
  }

  public static resetInstance(): void {
    if (DebugConsole.instance) {
      DebugConsole.instance.destroy();
      DebugConsole.instance = null;
    }
  }

  public initialize(scene: Phaser.Scene, context: Partial<DebugContext> = {}): void {
    this.scene = scene;
    this.context = { scene, ...context };
    this.createUI();
    this.setupKeyboardListener();
    this.log('Debug console initialized. Press ~ to toggle.');
  }

  private registerCommands(): void {
    this.commands.set('help', this.cmdHelp.bind(this));
    this.commands.set('clear', this.cmdClear.bind(this));
    this.commands.set('addmoney', this.cmdAddMoney.bind(this));
    this.commands.set('addfriendship', this.cmdAddFriendship.bind(this));
    this.commands.set('settime', this.cmdSetTime.bind(this));
    this.commands.set('advanceday', this.cmdAdvanceDay.bind(this));
    this.commands.set('giveitem', this.cmdGiveItem.bind(this));
    this.commands.set('teleport', this.cmdTeleport.bind(this));
    this.commands.set('unlockall', this.cmdUnlockAll.bind(this));
    this.commands.set('resetgame', this.cmdResetGame.bind(this));
    this.commands.set('fps', this.cmdFPS.bind(this));
    this.commands.set('stats', this.cmdStats.bind(this));
    this.commands.set('energy', this.cmdEnergy.bind(this));
    this.commands.set('god', this.cmdGodMode.bind(this));
  }

  private createUI(): void {
    if (!this.scene) return;

    const width = this.scene.cameras.main.width;
    const height = 300;

    this.container = this.scene.add.container(0, 0);
    this.container.setDepth(10000);
    this.container.setScrollFactor(0);
    this.container.setVisible(false);

    // Background
    this.background = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0.85);
    this.background.setOrigin(0, 0);
    this.container.add(this.background);

    // Output area
    this.outputText = this.scene.add.text(10, 10, '', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#00ff00',
      wordWrap: { width: width - 20 }
    });
    this.container.add(this.outputText);

    // Input line
    this.inputText = this.scene.add.text(10, height - 25, '> ', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#ffffff'
    });
    this.container.add(this.inputText);

    // Separator line
    const separator = this.scene.add.rectangle(0, height - 30, width, 1, 0x00ff00);
    separator.setOrigin(0, 0);
    this.container.add(separator);

    // FPS text (separate from console)
    this.fpsText = this.scene.add.text(10, 10, '', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#ffff00',
      backgroundColor: '#000000',
      padding: { x: 4, y: 2 }
    });
    this.fpsText.setDepth(9999);
    this.fpsText.setScrollFactor(0);
    this.fpsText.setVisible(false);
  }

  private setupKeyboardListener(): void {
    if (!this.scene) return;

    this.keyboardListener = (event: KeyboardEvent) => {
      // Toggle console with ~ key
      if (event.key === '`' || event.key === '~') {
        this.toggle();
        event.preventDefault();
        return;
      }

      if (!this.isVisible) return;

      event.preventDefault();
      event.stopPropagation();

      if (event.key === 'Enter') {
        this.executeCommand();
      } else if (event.key === 'Backspace') {
        this.inputBuffer = this.inputBuffer.slice(0, -1);
        this.updateInputDisplay();
      } else if (event.key === 'ArrowUp') {
        this.navigateHistory(-1);
      } else if (event.key === 'ArrowDown') {
        this.navigateHistory(1);
      } else if (event.key === 'Escape') {
        this.hide();
      } else if (event.key.length === 1) {
        this.inputBuffer += event.key;
        this.updateInputDisplay();
      }
    };

    window.addEventListener('keydown', this.keyboardListener);
  }

  private updateInputDisplay(): void {
    if (this.inputText) {
      this.inputText.setText(`> ${this.inputBuffer}_`);
    }
  }

  private navigateHistory(direction: number): void {
    if (this.commandHistory.length === 0) return;

    this.historyIndex += direction;

    if (this.historyIndex < 0) {
      this.historyIndex = 0;
    } else if (this.historyIndex >= this.commandHistory.length) {
      this.historyIndex = this.commandHistory.length - 1;
      this.inputBuffer = '';
    } else {
      this.inputBuffer = this.commandHistory[this.historyIndex];
    }

    this.updateInputDisplay();
  }

  private executeCommand(): void {
    const input = this.inputBuffer.trim();
    if (!input) return;

    // Add to history
    this.commandHistory.unshift(input);
    if (this.commandHistory.length > 50) {
      this.commandHistory.pop();
    }
    this.historyIndex = -1;

    // Parse command
    const parts = input.toLowerCase().split(/\s+/);
    const commandName = parts[0];
    const args = parts.slice(1);

    this.log(`> ${input}`, '#aaaaaa');

    // Execute command
    const handler = this.commands.get(commandName);
    if (handler && this.context) {
      const result = handler(args, this.context);
      this.log(result.message, result.success ? '#00ff00' : '#ff6666');
    } else {
      this.log(`Unknown command: ${commandName}. Type 'help' for commands.`, '#ff6666');
    }

    this.inputBuffer = '';
    this.updateInputDisplay();
  }

  public log(message: string, color: string = '#00ff00'): void {
    this.outputLines.push(`[color=${color}]${message}[/color]`);

    while (this.outputLines.length > this.maxOutputLines) {
      this.outputLines.shift();
    }

    this.updateOutput();
  }

  private updateOutput(): void {
    if (!this.outputText) return;

    // Simple color stripping for now (Phaser text doesn't support inline colors)
    const text = this.outputLines
      .map(line => line.replace(/\[color=[^\]]+\]/g, '').replace(/\[\/color\]/g, ''))
      .join('\n');

    this.outputText.setText(text);
  }

  public toggle(): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  public show(): void {
    this.isVisible = true;
    if (this.container) {
      this.container.setVisible(true);
    }
    this.inputBuffer = '';
    this.updateInputDisplay();
  }

  public hide(): void {
    this.isVisible = false;
    if (this.container) {
      this.container.setVisible(false);
    }
  }

  public update(): void {
    if (this.showFPS && this.fpsText && this.scene) {
      const fps = Math.round(this.scene.game.loop.actualFps);
      const delta = this.scene.game.loop.delta.toFixed(2);
      this.fpsText.setText(`FPS: ${fps} | Delta: ${delta}ms`);
    }
  }

  public destroy(): void {
    if (this.keyboardListener) {
      window.removeEventListener('keydown', this.keyboardListener);
      this.keyboardListener = null;
    }

    if (this.container) {
      this.container.destroy();
      this.container = null;
    }

    if (this.fpsText) {
      this.fpsText.destroy();
      this.fpsText = null;
    }

    this.scene = null;
    this.context = null;
  }

  public isOpen(): boolean {
    return this.isVisible;
  }

  // Command implementations
  private cmdHelp(): CommandResult {
    const helpText = [
      'Available commands:',
      '  addmoney [amount] - Add money',
      '  addfriendship [mascot] [amount] - Add friendship',
      '  settime [hour] - Set hour (0-23)',
      '  advanceday [days] - Advance days',
      '  giveitem [id] [qty] - Give item',
      '  teleport [mapId] - Teleport to map',
      '  unlockall - Unlock all regions',
      '  resetgame - Reset game state',
      '  fps - Toggle FPS display',
      '  stats - Show game stats',
      '  energy [amount] - Set energy',
      '  god - Toggle god mode',
      '  clear - Clear console',
      '  help - Show this help'
    ];
    helpText.forEach(line => this.log(line, '#88ccff'));
    return { success: true, message: '' };
  }

  private cmdClear(): CommandResult {
    this.outputLines = [];
    this.updateOutput();
    return { success: true, message: 'Console cleared.' };
  }

  private cmdAddMoney(args: string[], context: DebugContext): CommandResult {
    const amount = parseInt(args[0]) || 1000;

    if (context.playerStats?.addMoney) {
      context.playerStats.addMoney(amount);
      return { success: true, message: `Added ${amount} money.` };
    }
    return { success: false, message: 'PlayerStats not available.' };
  }

  private cmdAddFriendship(args: string[], context: DebugContext): CommandResult {
    const mascot = args[0] || 'catbbi';
    const amount = parseInt(args[1]) || 100;

    if (context.friendshipSystem?.addFriendship) {
      context.friendshipSystem.addFriendship(mascot, amount);
      return { success: true, message: `Added ${amount} friendship to ${mascot}.` };
    }
    return { success: false, message: 'FriendshipSystem not available.' };
  }

  private cmdSetTime(args: string[], context: DebugContext): CommandResult {
    const hour = parseInt(args[0]);

    if (isNaN(hour) || hour < 0 || hour > 23) {
      return { success: false, message: 'Invalid hour. Use 0-23.' };
    }

    if (context.timeSystem?.setHour) {
      context.timeSystem.setHour(hour);
      return { success: true, message: `Time set to ${hour}:00.` };
    }
    return { success: false, message: 'TimeSystem not available or setHour not implemented.' };
  }

  private cmdAdvanceDay(args: string[], context: DebugContext): CommandResult {
    const days = parseInt(args[0]) || 1;

    if (context.timeSystem?.advanceDay) {
      context.timeSystem.advanceDay(days);
      return { success: true, message: `Advanced ${days} day(s).` };
    }
    return { success: false, message: 'TimeSystem not available or advanceDay not implemented.' };
  }

  private cmdGiveItem(args: string[], context: DebugContext): CommandResult {
    const itemId = args[0];
    const quantity = parseInt(args[1]) || 1;

    if (!itemId) {
      return { success: false, message: 'Usage: giveitem [itemId] [quantity]' };
    }

    if (context.inventorySystem?.addItem) {
      const added = context.inventorySystem.addItem(itemId, quantity);
      if (added) {
        return { success: true, message: `Added ${quantity}x ${itemId}.` };
      }
      return { success: false, message: 'Failed to add item (inventory full?).' };
    }
    return { success: false, message: 'InventorySystem not available.' };
  }

  private cmdTeleport(args: string[], context: DebugContext): CommandResult {
    const mapIdStr = args[0]?.toUpperCase();

    if (!mapIdStr) {
      const maps = Object.values(MapId).join(', ');
      return { success: false, message: `Usage: teleport [mapId]. Available: ${maps}` };
    }

    const mapId = MapId[mapIdStr as keyof typeof MapId];
    if (!mapId) {
      return { success: false, message: `Unknown map: ${mapIdStr}` };
    }

    if (context.mapManager?.transitionToMap) {
      context.mapManager.transitionToMap(mapId);
      return { success: true, message: `Teleporting to ${mapId}...` };
    }

    // Emit event as fallback
    context.scene.events.emit('debugTeleport', mapId);
    return { success: true, message: `Requested teleport to ${mapId}.` };
  }

  private cmdUnlockAll(_args: string[], context: DebugContext): CommandResult {
    context.scene.events.emit('debugUnlockAll');
    return { success: true, message: 'Unlocking all regions...' };
  }

  private cmdResetGame(_args: string[], context: DebugContext): CommandResult {
    context.scene.events.emit('debugResetGame');
    return { success: true, message: 'Resetting game... (requires confirmation)' };
  }

  private cmdFPS(): CommandResult {
    this.showFPS = !this.showFPS;
    if (this.fpsText) {
      this.fpsText.setVisible(this.showFPS);
    }
    return { success: true, message: `FPS display: ${this.showFPS ? 'ON' : 'OFF'}` };
  }

  private cmdStats(_args: string[], context: DebugContext): CommandResult {
    const stats: string[] = ['Game Statistics:'];

    if (context.playerStats) {
      stats.push(`  Money: ${context.playerStats.money}`);
      stats.push(`  Energy: ${context.playerStats.energy}`);
    }

    if (context.timeSystem) {
      stats.push(`  Day ${context.timeSystem.day}, ${context.timeSystem.season}`);
      stats.push(`  Hour: ${context.timeSystem.hour}:00`);
    }

    if (context.mapManager) {
      stats.push(`  Current Map: ${context.mapManager.currentMapId}`);
    }

    stats.forEach(line => this.log(line, '#ffcc00'));
    return { success: true, message: '' };
  }

  private cmdEnergy(args: string[], context: DebugContext): CommandResult {
    const amount = parseInt(args[0]) || 100;

    if (context.playerStats) {
      context.scene.events.emit('debugSetEnergy', amount);
      return { success: true, message: `Setting energy to ${amount}.` };
    }
    return { success: false, message: 'PlayerStats not available.' };
  }

  private cmdGodMode(_args: string[], context: DebugContext): CommandResult {
    context.scene.events.emit('debugGodMode');
    return { success: true, message: 'God mode toggled.' };
  }
}

export default DebugConsole;
