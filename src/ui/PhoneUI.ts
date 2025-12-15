import Phaser from 'phaser';
import { MascotId, getMascotData, getMascotColor } from '../data/mascots';
import { MessageSystem, Message, MessageType } from '../systems/MessageSystem';

/**
 * Message type display configuration
 */
const MESSAGE_TYPE_CONFIG: Record<
  MessageType,
  { icon: string; color: string; label: string }
> = {
  [MessageType.HANGOUT_REQUEST]: { icon: '💬', color: '#60a5fa', label: 'Hangout Request' },
  [MessageType.INFO]: { icon: '📋', color: '#a78bfa', label: 'Info' },
  [MessageType.BIRTHDAY]: { icon: '🎂', color: '#f472b6', label: 'Birthday' },
  [MessageType.EVENT]: { icon: '📢', color: '#fbbf24', label: 'Event' },
};

/**
 * PhoneUI - Modal for viewing and responding to messages
 * Displays inbox with mascot messages, allows reading and responding
 */
export class PhoneUI extends Phaser.GameObjects.Container {
  private messageSystem: MessageSystem;

  // UI Elements
  private overlay!: Phaser.GameObjects.Rectangle;
  private phoneFrame!: Phaser.GameObjects.Rectangle;
  private phoneBorder!: Phaser.GameObjects.Graphics;
  private titleText!: Phaser.GameObjects.Text;
  private closeButton!: Phaser.GameObjects.Container;
  private inboxContainer!: Phaser.GameObjects.Container;
  private messageDetailContainer!: Phaser.GameObjects.Container;
  private noMessagesText!: Phaser.GameObjects.Text;

  // Message list
  private messageItems: Phaser.GameObjects.Container[] = [];
  private selectedMessage: Message | null = null;

  // Message detail elements
  private detailSenderIcon!: Phaser.GameObjects.Graphics;
  private detailSenderName!: Phaser.GameObjects.Text;
  private detailTypeIcon!: Phaser.GameObjects.Text;
  private detailText!: Phaser.GameObjects.Text;
  private responseButtons: Phaser.GameObjects.Container[] = [];
  private backButton!: Phaser.GameObjects.Container;

  // Layout
  private readonly PHONE_WIDTH = 340;
  private readonly PHONE_HEIGHT = 480;
  private readonly ITEM_HEIGHT = 70;
  private readonly MAX_VISIBLE_ITEMS = 5;

  // State
  private isVisible: boolean = false;
  private currentView: 'inbox' | 'detail' = 'inbox';
  private scrollOffset: number = 0;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.messageSystem = MessageSystem.getInstance();

    this.createUI();
    this.setupEventListeners();
    this.setVisible(false);
    this.setActive(false);
  }

  /**
   * Create all UI elements
   */
  private createUI(): void {
    // Center on screen
    const screenWidth = this.scene.scale.width;
    const screenHeight = this.scene.scale.height;
    this.setPosition(screenWidth / 2, screenHeight / 2);

    // Dark overlay
    this.overlay = this.scene.add.rectangle(
      0,
      0,
      screenWidth * 2,
      screenHeight * 2,
      0x000000,
      0.7
    );
    this.overlay.setInteractive(); // Block clicks behind
    this.add(this.overlay);

    // Phone frame background
    this.phoneFrame = this.scene.add.rectangle(
      0,
      0,
      this.PHONE_WIDTH,
      this.PHONE_HEIGHT,
      0x1a1a2e,
      0.98
    );
    this.add(this.phoneFrame);

    // Border with glow effect
    this.phoneBorder = this.scene.add.graphics();
    this.phoneBorder.lineStyle(3, 0x3b82f6, 1);
    this.phoneBorder.strokeRoundedRect(
      -this.PHONE_WIDTH / 2,
      -this.PHONE_HEIGHT / 2,
      this.PHONE_WIDTH,
      this.PHONE_HEIGHT,
      12
    );
    // Outer glow
    this.phoneBorder.lineStyle(1, 0x60a5fa, 0.3);
    this.phoneBorder.strokeRoundedRect(
      -this.PHONE_WIDTH / 2 - 2,
      -this.PHONE_HEIGHT / 2 - 2,
      this.PHONE_WIDTH + 4,
      this.PHONE_HEIGHT + 4,
      14
    );
    this.add(this.phoneBorder);

    // Title
    this.titleText = this.scene.add.text(0, -this.PHONE_HEIGHT / 2 + 30, '📱 Messages', {
      fontSize: '22px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.titleText.setOrigin(0.5, 0.5);
    this.add(this.titleText);

    // Divider line under title
    const divider = this.scene.add.graphics();
    divider.lineStyle(1, 0x3b82f6, 0.5);
    divider.lineBetween(
      -this.PHONE_WIDTH / 2 + 20,
      -this.PHONE_HEIGHT / 2 + 55,
      this.PHONE_WIDTH / 2 - 20,
      -this.PHONE_HEIGHT / 2 + 55
    );
    this.add(divider);

    // Close button
    this.closeButton = this.createCloseButton(
      this.PHONE_WIDTH / 2 - 30,
      -this.PHONE_HEIGHT / 2 + 30
    );
    this.add(this.closeButton);

    // Inbox container (for message list)
    this.inboxContainer = this.scene.add.container(0, 0);
    this.add(this.inboxContainer);

    // No messages text
    this.noMessagesText = this.scene.add.text(0, 0, 'No messages yet!', {
      fontSize: '16px',
      color: '#888888',
    });
    this.noMessagesText.setOrigin(0.5, 0.5);
    this.noMessagesText.setVisible(false);
    this.inboxContainer.add(this.noMessagesText);

    // Message detail container (hidden initially)
    this.messageDetailContainer = this.scene.add.container(0, 0);
    this.messageDetailContainer.setVisible(false);
    this.add(this.messageDetailContainer);

    this.createMessageDetailView();

    // Set depth and scroll factor
    this.setDepth(2000);
    this.setScrollFactor(0);
  }

  /**
   * Create close button
   */
  private createCloseButton(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.circle(0, 0, 15, 0xe74c3c, 0.9);
    bg.setInteractive({ useHandCursor: true });

    const text = this.scene.add.text(0, 0, 'X', {
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    text.setOrigin(0.5, 0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(0xff6b6b, 1);
      this.scene.tweens.add({
        targets: container,
        scaleX: 1.1,
        scaleY: 1.1,
        duration: 100,
      });
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(0xe74c3c, 0.9);
      this.scene.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
      });
    });

    bg.on('pointerdown', () => {
      this.hide();
    });

    container.add([bg, text]);
    return container;
  }

  /**
   * Create message detail view elements
   */
  private createMessageDetailView(): void {
    const startY = -this.PHONE_HEIGHT / 2 + 80;

    // Back button
    this.backButton = this.createBackButton(-this.PHONE_WIDTH / 2 + 40, startY);
    this.messageDetailContainer.add(this.backButton);

    // Sender icon
    this.detailSenderIcon = this.scene.add.graphics();
    this.detailSenderIcon.setPosition(0, startY + 50);
    this.messageDetailContainer.add(this.detailSenderIcon);

    // Sender name
    this.detailSenderName = this.scene.add.text(0, startY + 85, '', {
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.detailSenderName.setOrigin(0.5, 0.5);
    this.messageDetailContainer.add(this.detailSenderName);

    // Message type icon
    this.detailTypeIcon = this.scene.add.text(0, startY + 110, '', {
      fontSize: '12px',
      color: '#888888',
    });
    this.detailTypeIcon.setOrigin(0.5, 0.5);
    this.messageDetailContainer.add(this.detailTypeIcon);

    // Message text
    this.detailText = this.scene.add.text(0, startY + 170, '', {
      fontSize: '14px',
      color: '#e0e0e0',
      wordWrap: { width: this.PHONE_WIDTH - 60 },
      align: 'center',
      lineSpacing: 6,
    });
    this.detailText.setOrigin(0.5, 0);
    this.messageDetailContainer.add(this.detailText);
  }

  /**
   * Create back button
   */
  private createBackButton(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, 60, 28, 0x374151, 0.9);
    bg.setStrokeStyle(1, 0x60a5fa, 0.5);
    bg.setInteractive({ useHandCursor: true });

    const text = this.scene.add.text(0, 0, '< Back', {
      fontSize: '12px',
      color: '#60a5fa',
    });
    text.setOrigin(0.5, 0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(0x4b5563, 1);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(0x374151, 0.9);
    });

    bg.on('pointerdown', () => {
      this.showInbox();
    });

    container.add([bg, text]);
    return container;
  }

  /**
   * Create a response button
   */
  private createResponseButton(
    text: string,
    index: number,
    y: number
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(0, y);

    const bgColor = index === 0 ? 0x22c55e : 0x6b7280;
    const width = Math.min(text.length * 10 + 40, this.PHONE_WIDTH - 60);

    const bg = this.scene.add.rectangle(0, 0, width, 40, bgColor, 0.9);
    bg.setStrokeStyle(1, 0xffffff, 0.3);
    bg.setInteractive({ useHandCursor: true });

    const buttonText = this.scene.add.text(0, 0, text, {
      fontSize: '13px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    buttonText.setOrigin(0.5, 0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(index === 0 ? 0x4ade80 : 0x9ca3af, 1);
      this.scene.tweens.add({
        targets: container,
        scaleX: 1.03,
        scaleY: 1.03,
        duration: 100,
      });
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(bgColor, 0.9);
      this.scene.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
      });
    });

    bg.on('pointerdown', () => {
      this.respondToMessage(index);
    });

    container.add([bg, buttonText]);
    return container;
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    this.messageSystem.on('messagesGenerated', this.onMessagesUpdated, this);
    this.messageSystem.on('messageAdded', this.onMessagesUpdated, this);
    this.messageSystem.on('messageRead', this.onMessagesUpdated, this);
    this.messageSystem.on('messageResponded', this.onMessageResponded, this);

    // Keyboard close
    this.scene.input.keyboard?.on('keydown-ESC', () => {
      if (this.isVisible) {
        this.hide();
      }
    });
  }

  /**
   * Handle messages updated
   */
  private onMessagesUpdated(): void {
    if (this.isVisible && this.currentView === 'inbox') {
      this.refreshInbox();
    }
  }

  /**
   * Handle message responded
   */
  private onMessageResponded(data: {
    messageId: string;
    responseIndex: number;
    response: string;
    action?: string;
  }): void {
    // Show confirmation and return to inbox
    if (this.selectedMessage && data.action === 'accept_hangout') {
      this.scene.events.emit('hangoutAccepted', {
        mascotId: this.selectedMessage.from,
      });
    }
    this.showInbox();
  }

  /**
   * Refresh inbox display
   */
  private refreshInbox(): void {
    // Clear existing items
    this.messageItems.forEach((item) => item.destroy());
    this.messageItems = [];

    const messages = this.messageSystem.getActiveMessages();

    if (messages.length === 0) {
      this.noMessagesText.setVisible(true);
      return;
    }

    this.noMessagesText.setVisible(false);

    const startY = -this.PHONE_HEIGHT / 2 + 90;

    messages.slice(0, this.MAX_VISIBLE_ITEMS).forEach((message, index) => {
      const item = this.createMessageItem(message, startY + index * (this.ITEM_HEIGHT + 8));
      this.inboxContainer.add(item);
      this.messageItems.push(item);
    });

    // Show scroll indicator if more messages
    if (messages.length > this.MAX_VISIBLE_ITEMS) {
      const moreText = this.scene.add.text(
        0,
        this.PHONE_HEIGHT / 2 - 50,
        `+${messages.length - this.MAX_VISIBLE_ITEMS} more messages`,
        {
          fontSize: '12px',
          color: '#888888',
        }
      );
      moreText.setOrigin(0.5, 0.5);
      const moreContainer = this.scene.add.container(0, 0);
      moreContainer.add(moreText);
      this.inboxContainer.add(moreContainer);
      this.messageItems.push(moreContainer);
    }
  }

  /**
   * Create a message list item
   */
  private createMessageItem(message: Message, y: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(0, y);
    const itemWidth = this.PHONE_WIDTH - 40;

    // Background
    const bgColor = message.read ? 0x2d2d44 : 0x3d3d5c;
    const bg = this.scene.add.rectangle(0, 0, itemWidth, this.ITEM_HEIGHT, bgColor, 0.9);
    bg.setStrokeStyle(1, message.read ? 0x4b5563 : 0x60a5fa, 0.5);
    bg.setInteractive({ useHandCursor: true });

    // Unread indicator
    if (!message.read) {
      const unreadDot = this.scene.add.circle(
        -itemWidth / 2 + 15,
        0,
        5,
        0x60a5fa,
        1
      );
      container.add(unreadDot);
    }

    // Mascot icon
    const mascotIcon = this.scene.add.graphics();
    mascotIcon.fillStyle(getMascotColor(message.from), 1);
    mascotIcon.fillCircle(-itemWidth / 2 + 40, 0, 20);
    container.add(mascotIcon);

    // Sender name
    const mascotData = getMascotData(message.from);
    const senderName = this.scene.add.text(-itemWidth / 2 + 70, -15, mascotData.name, {
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: message.read ? 'normal' : 'bold',
    });
    senderName.setOrigin(0, 0.5);
    container.add(senderName);

    // Message type icon
    const typeConfig = MESSAGE_TYPE_CONFIG[message.type];
    const typeIcon = this.scene.add.text(itemWidth / 2 - 20, -15, typeConfig.icon, {
      fontSize: '14px',
    });
    typeIcon.setOrigin(0.5, 0.5);
    container.add(typeIcon);

    // Message preview
    const preview =
      message.text.length > 45 ? message.text.substring(0, 45) + '...' : message.text;
    const previewText = this.scene.add.text(-itemWidth / 2 + 70, 10, preview, {
      fontSize: '11px',
      color: '#888888',
      wordWrap: { width: itemWidth - 100 },
    });
    previewText.setOrigin(0, 0.5);
    container.add(previewText);

    // Hover effects
    bg.on('pointerover', () => {
      bg.setFillStyle(message.read ? 0x3d3d5c : 0x4d4d6c, 1);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(bgColor, 0.9);
    });

    bg.on('pointerdown', () => {
      this.showMessageDetail(message);
    });

    container.add(bg);
    container.sendToBack(bg);

    return container;
  }

  /**
   * Show inbox view
   */
  private showInbox(): void {
    this.currentView = 'inbox';
    this.selectedMessage = null;
    this.messageDetailContainer.setVisible(false);
    this.inboxContainer.setVisible(true);
    this.titleText.setText('📱 Messages');
    this.refreshInbox();
  }

  /**
   * Show message detail view
   */
  private showMessageDetail(message: Message): void {
    this.selectedMessage = message;
    this.currentView = 'detail';

    // Mark as read
    this.messageSystem.markAsRead(message.id);

    // Update detail view
    const mascotData = getMascotData(message.from);

    // Sender icon
    this.detailSenderIcon.clear();
    this.detailSenderIcon.fillStyle(mascotData.color, 1);
    this.detailSenderIcon.fillCircle(0, 0, 30);
    this.detailSenderIcon.lineStyle(3, mascotData.accentColor, 1);
    this.detailSenderIcon.strokeCircle(0, 0, 30);

    // Sender name
    this.detailSenderName.setText(mascotData.name);

    // Type info
    const typeConfig = MESSAGE_TYPE_CONFIG[message.type];
    this.detailTypeIcon.setText(`${typeConfig.icon} ${typeConfig.label}`);
    this.detailTypeIcon.setColor(typeConfig.color);

    // Message text
    this.detailText.setText(message.text);

    // Clear existing response buttons
    this.responseButtons.forEach((btn) => btn.destroy());
    this.responseButtons = [];

    // Create response buttons if not already responded
    if (!message.responded) {
      const buttonStartY = this.PHONE_HEIGHT / 2 - 120;
      message.responses.forEach((response, index) => {
        const btn = this.createResponseButton(
          response,
          index,
          buttonStartY + index * 50
        );
        this.messageDetailContainer.add(btn);
        this.responseButtons.push(btn);
      });
    } else {
      // Show "Already responded" text
      const respondedText = this.scene.add.text(
        0,
        this.PHONE_HEIGHT / 2 - 100,
        `You replied: "${message.responses[message.responseIndex || 0]}"`,
        {
          fontSize: '12px',
          color: '#4ade80',
          fontStyle: 'italic',
        }
      );
      respondedText.setOrigin(0.5, 0.5);
      const respondedContainer = this.scene.add.container(0, 0);
      respondedContainer.add(respondedText);
      this.messageDetailContainer.add(respondedContainer);
      this.responseButtons.push(respondedContainer);
    }

    // Switch views
    this.inboxContainer.setVisible(false);
    this.messageDetailContainer.setVisible(true);
    this.titleText.setText(`Message from ${mascotData.name}`);
  }

  /**
   * Respond to current message
   */
  private respondToMessage(responseIndex: number): void {
    if (!this.selectedMessage) return;

    const result = this.messageSystem.respondToMessage(
      this.selectedMessage.id,
      responseIndex
    );

    if (result.success) {
      // Emit event for game to handle (e.g., starting hangout)
      this.scene.events.emit('messageResponse', {
        messageId: this.selectedMessage.id,
        mascotId: result.mascotId,
        action: result.action,
        responseIndex,
      });
    }
  }

  /**
   * Toggle visibility
   */
  public toggle(): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  /**
   * Show the phone UI
   */
  public show(): void {
    this.isVisible = true;
    this.setVisible(true);
    this.setActive(true);
    this.showInbox();

    // Fade in animation
    this.setAlpha(0);
    this.setScale(0.9);

    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 200,
      ease: 'Back.easeOut',
    });

    this.scene.events.emit('phoneOpened');
  }

  /**
   * Hide the phone UI
   */
  public hide(): void {
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 0.9,
      scaleY: 0.9,
      duration: 150,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.isVisible = false;
        this.setVisible(false);
        this.setActive(false);
        this.scene.events.emit('phoneClosed');
      },
    });
  }

  /**
   * Check if phone is showing
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Get unread message count
   */
  public getUnreadCount(): number {
    return this.messageSystem.getUnreadCount();
  }

  /**
   * Cleanup
   */
  public destroy(fromScene?: boolean): void {
    this.messageSystem.off('messagesGenerated', this.onMessagesUpdated, this);
    this.messageSystem.off('messageAdded', this.onMessagesUpdated, this);
    this.messageSystem.off('messageRead', this.onMessagesUpdated, this);
    this.messageSystem.off('messageResponded', this.onMessageResponded, this);

    this.messageItems.forEach((item) => item.destroy());
    this.responseButtons.forEach((btn) => btn.destroy());

    super.destroy(fromScene);
  }
}
