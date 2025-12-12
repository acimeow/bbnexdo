import Phaser from 'phaser';
import { ShopId, ShopData, getShopData, getShopByShopkeeper } from '../data/shops';
import { ShopSystem } from '../systems/ShopSystem';
import { MapId } from '../data/maps';

/**
 * Shopkeeper state
 */
export enum ShopkeeperState {
  IDLE = 'IDLE',
  GREETING = 'GREETING',
  SERVING = 'SERVING',
}

/**
 * Shopkeeper NPC entity
 * Interacts with player to open shop interface
 */
export class Shopkeeper extends Phaser.GameObjects.Sprite {
  // TypeScript compatibility for Phaser physics body
  declare body: Phaser.Physics.Arcade.Body;

  public readonly shopkeeperId: string;
  public readonly displayName: string;
  public readonly shopId: ShopId;

  // State
  private _state: ShopkeeperState = ShopkeeperState.IDLE;
  private _currentLocation: { x: number; y: number; mapId: MapId };

  // Interaction
  private _playerNearby: boolean = false;
  private _lastInteractionTime: number = 0;
  private readonly interactionCooldown: number = 500; // ms
  private readonly interactionRange: number = 64; // pixels

  // Visual
  private promptText: Phaser.GameObjects.Text | null = null;

  // Shop data
  private shopData: ShopData | null = null;
  private shopSystem: ShopSystem;

  // Customer tracking for special dialogue
  private _interactionCount: number = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    shopkeeperId: string,
    mapId: MapId
  ) {
    super(scene, x, y, `shopkeeper_${shopkeeperId}`);

    this.shopkeeperId = shopkeeperId;
    this.shopSystem = ShopSystem.getInstance();

    // Find associated shop
    this.shopData = getShopByShopkeeper(shopkeeperId) || null;
    this.shopId = this.shopData?.id || ShopId.VILLAGE_GENERAL_STORE;
    this.displayName = this.shopData?.name || 'Shop';

    // Set location
    this._currentLocation = { x, y, mapId };

    // Add to scene
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Configure sprite
    this.setDepth(5);
    this.setVisible(true);
    this.setAlpha(1);

    // Configure physics body (immovable NPC)
    if (this.body) {
      this.body.setSize(28, 36);
      this.body.setOffset(2, 12);
      this.body.setImmovable(true);
    }

    // Create interaction prompt
    this.createPrompt();
  }

  /**
   * Create the "Press E" interaction prompt
   */
  private createPrompt(): void {
    this.promptText = this.scene.add.text(
      this.x,
      this.y - 50,
      'Press E to shop',
      {
        fontSize: '12px',
        color: '#ffffff',
        backgroundColor: '#000000',
        padding: { x: 4, y: 2 },
      }
    );
    this.promptText.setOrigin(0.5, 0.5);
    this.promptText.setDepth(10);
    this.promptText.setVisible(false);
  }

  /**
   * Update shopkeeper - check for player proximity
   */
  public update(_delta: number): void {
    // Update prompt position
    if (this.promptText) {
      this.promptText.setPosition(this.x, this.y - 50);
    }
  }

  /**
   * Update proximity to player
   * Call this from GameScene update loop
   */
  public updateProximity(playerX: number, playerY: number): void {
    const distance = Phaser.Math.Distance.Between(this.x, this.y, playerX, playerY);
    const wasNearby = this._playerNearby;
    this._playerNearby = distance <= this.interactionRange;

    // Show/hide prompt based on proximity
    if (this.promptText) {
      this.promptText.setVisible(this._playerNearby && this._state !== ShopkeeperState.SERVING);
    }

    // Emit events on state change
    if (this._playerNearby && !wasNearby) {
      this.scene.events.emit('shopkeeperNearby', { shopkeeperId: this.shopkeeperId, shopId: this.shopId });
    } else if (!this._playerNearby && wasNearby) {
      this.scene.events.emit('shopkeeperLeft', { shopkeeperId: this.shopkeeperId, shopId: this.shopId });
    }
  }

  /**
   * Check if player can interact with shopkeeper
   */
  public canInteract(): boolean {
    if (!this._playerNearby) return false;
    if (this._state === ShopkeeperState.SERVING) return false;

    const now = Date.now();
    if (now - this._lastInteractionTime < this.interactionCooldown) return false;

    return true;
  }

  /**
   * Handle player interaction - opens shop
   */
  public interact(): { success: boolean; message: string; shopId?: ShopId } {
    if (!this.canInteract()) {
      return { success: false, message: 'Cannot interact right now.' };
    }

    this._lastInteractionTime = Date.now();
    this._interactionCount++;

    // Check if shop is open
    if (!this.shopSystem.isShopCurrentlyOpen(this.shopId)) {
      const shopData = getShopData(this.shopId);
      return {
        success: false,
        message: shopData
          ? `Sorry, we're closed! Come back between ${shopData.openHour}:00 and ${shopData.closeHour}:00.`
          : "Sorry, we're closed!",
      };
    }

    // Set state to greeting, then serving
    this.setShopkeeperState(ShopkeeperState.GREETING);

    // Get greeting message
    const greeting = this.getGreeting();

    // Emit interaction event for GameScene to show dialogue before shop
    this.scene.events.emit('shopkeeperInteract', {
      shopkeeperId: this.shopkeeperId,
      shopId: this.shopId,
      greeting,
      isRegularCustomer: this.shopSystem.isRegularCustomer(this.shopId),
    });

    return {
      success: true,
      message: greeting,
      shopId: this.shopId,
    };
  }

  /**
   * Open the shop interface (called after greeting dialogue)
   */
  public openShop(): boolean {
    this.setShopkeeperState(ShopkeeperState.SERVING);

    if (this.promptText) {
      this.promptText.setVisible(false);
    }

    // Emit event to open shop UI
    this.scene.events.emit('openShopUI', { shopId: this.shopId });

    return true;
  }

  /**
   * Close the shop (called when player exits shop UI)
   */
  public closeShop(): void {
    this.setShopkeeperState(ShopkeeperState.IDLE);

    // Get thanks dialogue
    const thanks = this.getThanksMessage();
    this.scene.events.emit('shopkeeperThanks', {
      shopkeeperId: this.shopkeeperId,
      shopId: this.shopId,
      message: thanks,
    });
  }

  /**
   * Get greeting message based on customer status
   */
  private getGreeting(): string {
    if (!this.shopData) return 'Welcome!';

    const isRegular = this.shopSystem.isRegularCustomer(this.shopId);
    if (isRegular && this.shopData.dialogue.regularCustomer) {
      return this.shopData.dialogue.regularCustomer;
    }

    return this.shopData.dialogue.greeting;
  }

  /**
   * Get thanks/goodbye message
   */
  private getThanksMessage(): string {
    if (!this.shopData) return 'Thanks for visiting!';
    return this.shopData.dialogue.thanks;
  }

  /**
   * Get dialogue for when player has no money
   */
  public getNoMoneyDialogue(): string {
    if (!this.shopData) return "You don't have enough money!";
    return this.shopData.dialogue.noMoney;
  }

  /**
   * Get buying dialogue
   */
  public getBuyingDialogue(): string {
    if (!this.shopData) return 'What would you like?';
    return this.shopData.dialogue.buying;
  }

  /**
   * Get selling dialogue
   */
  public getSellingDialogue(): string {
    if (!this.shopData) return "I'll buy that from you.";
    return this.shopData.dialogue.selling;
  }

  /**
   * Set shopkeeper state (renamed to avoid Phaser conflict)
   */
  private setShopkeeperState(state: ShopkeeperState): void {
    this._state = state;
  }

  /**
   * Check if player is nearby
   */
  public isPlayerNear(): boolean {
    return this._playerNearby;
  }

  /**
   * Get current state
   */
  public getState(): ShopkeeperState {
    return this._state;
  }

  /**
   * Get shop data
   */
  public getShopData(): ShopData | null {
    return this.shopData;
  }

  /**
   * Get current location
   */
  public getCurrentLocation(): { x: number; y: number; mapId: MapId } {
    return { ...this._currentLocation };
  }

  /**
   * Get interaction count (for tracking regular customers)
   */
  public getInteractionCount(): number {
    return this._interactionCount;
  }

  /**
   * Check if this shopkeeper's shop is open
   */
  public isShopOpen(): boolean {
    return this.shopSystem.isShopCurrentlyOpen(this.shopId);
  }

  /**
   * Cleanup
   */
  public destroy(fromScene?: boolean): void {
    if (this.promptText) {
      this.promptText.destroy();
      this.promptText = null;
    }
    super.destroy(fromScene);
  }
}
