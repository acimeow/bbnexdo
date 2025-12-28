/**
 * Global Error Handler for bbnexdo Chronicles
 *
 * Provides:
 * - Global error catching
 * - User-friendly error messages
 * - Error logging (console + optional remote)
 * - Recovery options
 */

import Phaser from 'phaser';

export enum ErrorSeverity {
  LOW = 'low',           // Non-critical, game continues
  MEDIUM = 'medium',     // Degraded experience, some features may not work
  HIGH = 'high',         // Critical error, recovery recommended
  FATAL = 'fatal'        // Unrecoverable, requires reload
}

export interface GameError {
  code: string;
  message: string;
  severity: ErrorSeverity;
  timestamp: Date;
  stack?: string;
  context?: Record<string, unknown>;
  originalError?: Error;
}

export interface ErrorRecoveryOption {
  label: string;
  action: () => void;
}

type ErrorCallback = (error: GameError) => void;

interface RemoteLogConfig {
  enabled: boolean;
  endpoint?: string;
  apiKey?: string;
}

export class ErrorHandler {
  private static instance: ErrorHandler | null = null;

  private errors: GameError[] = [];
  private maxStoredErrors: number = 100;
  private callbacks: ErrorCallback[] = [];
  private scene: Phaser.Scene | null = null;
  private errorOverlay: Phaser.GameObjects.Container | null = null;
  private remoteConfig: RemoteLogConfig = { enabled: false };

  // Error code definitions
  public static readonly ErrorCodes = {
    // System errors (1xxx)
    INIT_FAILED: 'E1001',
    SCENE_LOAD_FAILED: 'E1002',
    ASSET_LOAD_FAILED: 'E1003',

    // Save/Load errors (2xxx)
    SAVE_FAILED: 'E2001',
    LOAD_FAILED: 'E2002',
    CLOUD_SYNC_FAILED: 'E2003',
    CORRUPT_SAVE: 'E2004',

    // Gameplay errors (3xxx)
    INVALID_MAP: 'E3001',
    INVALID_ITEM: 'E3002',
    INVENTORY_FULL: 'E3003',
    INSUFFICIENT_FUNDS: 'E3004',
    INSUFFICIENT_ENERGY: 'E3005',

    // Network errors (4xxx)
    AUTH_FAILED: 'E4001',
    CONNECTION_LOST: 'E4002',
    REQUEST_TIMEOUT: 'E4003',

    // Unknown errors (9xxx)
    UNKNOWN: 'E9999'
  };

  private constructor() {
    this.setupGlobalHandlers();
  }

  public static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  public static resetInstance(): void {
    if (ErrorHandler.instance) {
      ErrorHandler.instance.destroy();
      ErrorHandler.instance = null;
    }
  }

  public initialize(scene: Phaser.Scene): void {
    this.scene = scene;
  }

  public configureRemoteLogging(config: RemoteLogConfig): void {
    this.remoteConfig = config;
  }

  private setupGlobalHandlers(): void {
    // Handle uncaught errors
    window.addEventListener('error', (event) => {
      this.handleError({
        code: ErrorHandler.ErrorCodes.UNKNOWN,
        message: event.message || 'An unexpected error occurred',
        severity: ErrorSeverity.HIGH,
        timestamp: new Date(),
        stack: event.error?.stack,
        originalError: event.error
      });
    });

    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      const error = event.reason instanceof Error ? event.reason : new Error(String(event.reason));
      this.handleError({
        code: ErrorHandler.ErrorCodes.UNKNOWN,
        message: error.message || 'An unhandled promise rejection occurred',
        severity: ErrorSeverity.MEDIUM,
        timestamp: new Date(),
        stack: error.stack,
        originalError: error
      });
    });
  }

  public handleError(error: GameError): void {
    // Store error
    this.errors.push(error);
    if (this.errors.length > this.maxStoredErrors) {
      this.errors.shift();
    }

    // Console log
    this.logToConsole(error);

    // Remote log if configured
    if (this.remoteConfig.enabled) {
      this.logToRemote(error);
    }

    // Notify callbacks
    this.callbacks.forEach(callback => {
      try {
        callback(error);
      } catch (e) {
        console.error('Error in error callback:', e);
      }
    });

    // Show UI for high/fatal errors
    if (error.severity === ErrorSeverity.HIGH || error.severity === ErrorSeverity.FATAL) {
      this.showErrorUI(error);
    }
  }

  public report(
    code: string,
    message: string,
    severity: ErrorSeverity = ErrorSeverity.LOW,
    context?: Record<string, unknown>
  ): void {
    this.handleError({
      code,
      message,
      severity,
      timestamp: new Date(),
      context
    });
  }

  public reportFromException(
    error: Error,
    code: string = ErrorHandler.ErrorCodes.UNKNOWN,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM,
    context?: Record<string, unknown>
  ): void {
    this.handleError({
      code,
      message: error.message,
      severity,
      timestamp: new Date(),
      stack: error.stack,
      context,
      originalError: error
    });
  }

  private logToConsole(error: GameError): void {
    const prefix = `[${error.code}]`;
    const severityColors = {
      [ErrorSeverity.LOW]: '#888888',
      [ErrorSeverity.MEDIUM]: '#ffaa00',
      [ErrorSeverity.HIGH]: '#ff6600',
      [ErrorSeverity.FATAL]: '#ff0000'
    };

    console.groupCollapsed(
      `%c${prefix} ${error.message}`,
      `color: ${severityColors[error.severity]}; font-weight: bold;`
    );
    console.log('Severity:', error.severity);
    console.log('Timestamp:', error.timestamp.toISOString());
    if (error.context) {
      console.log('Context:', error.context);
    }
    if (error.stack) {
      console.log('Stack:', error.stack);
    }
    console.groupEnd();
  }

  private async logToRemote(error: GameError): Promise<void> {
    if (!this.remoteConfig.endpoint) return;

    try {
      const payload = {
        code: error.code,
        message: error.message,
        severity: error.severity,
        timestamp: error.timestamp.toISOString(),
        stack: error.stack,
        context: error.context,
        userAgent: navigator.userAgent,
        url: window.location.href
      };

      await fetch(this.remoteConfig.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.remoteConfig.apiKey ? { 'Authorization': `Bearer ${this.remoteConfig.apiKey}` } : {})
        },
        body: JSON.stringify(payload)
      });
    } catch (e) {
      // Silently fail - don't create error loops
      console.warn('Failed to log error to remote:', e);
    }
  }

  private showErrorUI(error: GameError): void {
    if (!this.scene) return;

    // Remove existing overlay
    this.hideErrorUI();

    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    this.errorOverlay = this.scene.add.container(0, 0);
    this.errorOverlay.setDepth(20000);
    this.errorOverlay.setScrollFactor(0);

    // Dim background
    const bg = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0.75);
    bg.setOrigin(0, 0);
    this.errorOverlay.add(bg);

    // Error panel
    const panelWidth = 400;
    const panelHeight = 250;
    const panelX = (width - panelWidth) / 2;
    const panelY = (height - panelHeight) / 2;

    const panel = this.scene.add.rectangle(panelX, panelY, panelWidth, panelHeight, 0x1a1a2e);
    panel.setOrigin(0, 0);
    panel.setStrokeStyle(2, error.severity === ErrorSeverity.FATAL ? 0xff0000 : 0xff6600);
    this.errorOverlay.add(panel);

    // Error icon
    const icon = this.scene.add.text(panelX + 20, panelY + 20, '⚠️', {
      fontSize: '32px'
    });
    this.errorOverlay.add(icon);

    // Title
    const title = this.scene.add.text(panelX + 70, panelY + 25, 'An Error Occurred', {
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold'
    });
    this.errorOverlay.add(title);

    // Error message
    const message = this.scene.add.text(panelX + 20, panelY + 70, this.getUserFriendlyMessage(error), {
      fontSize: '14px',
      color: '#cccccc',
      wordWrap: { width: panelWidth - 40 }
    });
    this.errorOverlay.add(message);

    // Error code (small)
    const codeText = this.scene.add.text(panelX + 20, panelY + 130, `Error Code: ${error.code}`, {
      fontSize: '11px',
      color: '#888888'
    });
    this.errorOverlay.add(codeText);

    // Recovery buttons
    const recoveryOptions = this.getRecoveryOptions(error);
    const buttonY = panelY + panelHeight - 50;

    recoveryOptions.forEach((option, index) => {
      if (!this.scene) return;
      const buttonX = panelX + 20 + (index * 130);
      const button = this.scene.add.rectangle(buttonX, buttonY, 120, 35, 0x3498db);
      button.setOrigin(0, 0);
      button.setInteractive({ useHandCursor: true });

      button.on('pointerover', () => button.setFillStyle(0x5dade2));
      button.on('pointerout', () => button.setFillStyle(0x3498db));
      button.on('pointerdown', () => {
        this.hideErrorUI();
        option.action();
      });

      const buttonText = this.scene.add.text(buttonX + 60, buttonY + 17, option.label, {
        fontSize: '12px',
        color: '#ffffff'
      });
      buttonText.setOrigin(0.5, 0.5);

      this.errorOverlay!.add(button);
      this.errorOverlay!.add(buttonText);
    });
  }

  private hideErrorUI(): void {
    if (this.errorOverlay) {
      this.errorOverlay.destroy();
      this.errorOverlay = null;
    }
  }

  private getUserFriendlyMessage(error: GameError): string {
    const messages: Record<string, string> = {
      [ErrorHandler.ErrorCodes.INIT_FAILED]: 'The game failed to initialize. Please try refreshing the page.',
      [ErrorHandler.ErrorCodes.SCENE_LOAD_FAILED]: 'Failed to load game area. Please try again.',
      [ErrorHandler.ErrorCodes.ASSET_LOAD_FAILED]: 'Some game assets failed to load. The game may not display correctly.',
      [ErrorHandler.ErrorCodes.SAVE_FAILED]: 'Failed to save your game. Please try again or check your connection.',
      [ErrorHandler.ErrorCodes.LOAD_FAILED]: 'Failed to load your save. The save file might be corrupted.',
      [ErrorHandler.ErrorCodes.CLOUD_SYNC_FAILED]: 'Cloud sync failed. Your local save is still available.',
      [ErrorHandler.ErrorCodes.CORRUPT_SAVE]: 'Your save file appears to be corrupted. You may need to start fresh.',
      [ErrorHandler.ErrorCodes.INVALID_MAP]: 'Failed to load the requested area.',
      [ErrorHandler.ErrorCodes.AUTH_FAILED]: 'Authentication failed. Please try logging in again.',
      [ErrorHandler.ErrorCodes.CONNECTION_LOST]: 'Lost connection to the server. Please check your internet.',
      [ErrorHandler.ErrorCodes.REQUEST_TIMEOUT]: 'The request timed out. Please try again.'
    };

    return messages[error.code] || error.message;
  }

  private getRecoveryOptions(error: GameError): ErrorRecoveryOption[] {
    const options: ErrorRecoveryOption[] = [];

    switch (error.severity) {
      case ErrorSeverity.FATAL:
        options.push({
          label: 'Reload Game',
          action: () => window.location.reload()
        });
        break;

      case ErrorSeverity.HIGH:
        options.push({
          label: 'Try Again',
          action: () => this.scene?.events.emit('errorRetry', error)
        });
        options.push({
          label: 'Return to Menu',
          action: () => this.scene?.scene.start('MenuScene')
        });
        break;

      default:
        options.push({
          label: 'Continue',
          action: () => { /* Just close the dialog */ }
        });
        break;
    }

    return options;
  }

  public onError(callback: ErrorCallback): () => void {
    this.callbacks.push(callback);
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index > -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  public getRecentErrors(count: number = 10): GameError[] {
    return this.errors.slice(-count);
  }

  public clearErrors(): void {
    this.errors = [];
  }

  public getErrorCount(): number {
    return this.errors.length;
  }

  public getErrorsByCode(code: string): GameError[] {
    return this.errors.filter(e => e.code === code);
  }

  public destroy(): void {
    this.hideErrorUI();
    this.callbacks = [];
    this.errors = [];
    this.scene = null;
  }
}

// Convenience function for quick error reporting
export function reportError(
  code: string,
  message: string,
  severity: ErrorSeverity = ErrorSeverity.LOW,
  context?: Record<string, unknown>
): void {
  ErrorHandler.getInstance().report(code, message, severity, context);
}

// Convenience function for wrapping async operations
export async function withErrorHandling<T>(
  operation: () => Promise<T>,
  errorCode: string,
  _errorMessage: string,
  severity: ErrorSeverity = ErrorSeverity.MEDIUM
): Promise<T | null> {
  try {
    return await operation();
  } catch (error) {
    ErrorHandler.getInstance().reportFromException(
      error instanceof Error ? error : new Error(String(error)),
      errorCode,
      severity
    );
    return null;
  }
}

export default ErrorHandler;
