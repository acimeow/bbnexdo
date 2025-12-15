import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';
import { MemorySystem } from '../systems/MemorySystem';
import {
  FragmentId,
  FragmentColor,
  getAllFragmentIds,
  getFragmentData,
  getFragmentHexColor,
  getTotalFragmentCount,
} from '../data/memoryFragments';
import { hasFlashback } from '../data/flashbacks';

/**
 * MemoryCollectionUI - Full-screen collection viewer
 *
 * Shows a grid of 12 fragment slots with:
 * - Collected: Shows preview and can click to replay memory
 * - Not collected: Shows "???" and hint
 * - Progress counter at bottom
 */
export class MemoryCollectionUI extends Phaser.GameObjects.Container {
  private memorySystem: MemorySystem;

  // UI Elements
  private overlay!: Phaser.GameObjects.Rectangle;
  private panel!: Phaser.GameObjects.Rectangle;
  private panelBorder!: Phaser.GameObjects.Graphics;
  private titleText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private milestoneText!: Phaser.GameObjects.Text;
  private closeButton!: Phaser.GameObjects.Container;
  private fragmentSlots: Map<FragmentId, FragmentSlot> = new Map();

  // Detail panel for viewing memory content
  private detailPanel?: Phaser.GameObjects.Container;

  // Layout constants
  private readonly PANEL_WIDTH = 760;
  private readonly PANEL_HEIGHT = 560;
  private readonly SLOT_SIZE = 100;
  private readonly SLOTS_PER_ROW = 4;
  private readonly SLOT_SPACING = 20;

  // State
  private isVisible: boolean = false;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.memorySystem = MemorySystem.getInstance();

    this.createUI();
    this.setVisible(false);
    this.setActive(false);
  }

  /**
   * Create all UI elements
   */
  private createUI(): void {
    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;

    // Dark overlay
    this.overlay = this.scene.add.rectangle(
      0,
      0,
      this.scene.scale.width,
      this.scene.scale.height,
      0x000000,
      0.85
    );
    this.overlay.setOrigin(0, 0);
    this.overlay.setInteractive();
    this.add(this.overlay);

    // Main panel background with gradient feel
    this.panel = this.scene.add.rectangle(
      centerX,
      centerY,
      this.PANEL_WIDTH,
      this.PANEL_HEIGHT,
      0x0a0a1a,
      0.98
    );
    this.add(this.panel);

    // Panel border with mystical glow effect
    this.panelBorder = this.scene.add.graphics();
    this.panelBorder.lineStyle(3, 0x9370db, 1); // Purple
    this.panelBorder.strokeRoundedRect(
      centerX - this.PANEL_WIDTH / 2,
      centerY - this.PANEL_HEIGHT / 2,
      this.PANEL_WIDTH,
      this.PANEL_HEIGHT,
      12
    );
    // Outer glow
    this.panelBorder.lineStyle(6, 0x9370db, 0.3);
    this.panelBorder.strokeRoundedRect(
      centerX - this.PANEL_WIDTH / 2 - 2,
      centerY - this.PANEL_HEIGHT / 2 - 2,
      this.PANEL_WIDTH + 4,
      this.PANEL_HEIGHT + 4,
      14
    );
    this.add(this.panelBorder);

    // Title with mystical styling
    this.titleText = this.scene.add.text(
      centerX,
      centerY - this.PANEL_HEIGHT / 2 + 35,
      'Memory Fragments',
      {
        fontSize: '28px',
        color: '#dda0dd',
        fontStyle: 'bold',
      }
    );
    this.titleText.setOrigin(0.5, 0.5);
    this.titleText.setShadow(2, 2, '#000000', 4);
    this.add(this.titleText);

    // Subtitle
    const subtitleText = this.scene.add.text(
      centerX,
      centerY - this.PANEL_HEIGHT / 2 + 62,
      'Pieces of a forgotten past...',
      {
        fontSize: '14px',
        color: '#888888',
        fontStyle: 'italic',
      }
    );
    subtitleText.setOrigin(0.5, 0.5);
    this.add(subtitleText);

    // Create fragment slots grid
    this.createFragmentSlots();

    // Progress text
    this.progressText = this.scene.add.text(
      centerX,
      centerY + this.PANEL_HEIGHT / 2 - 55,
      '0 / 12 Fragments',
      {
        fontSize: '18px',
        color: '#ffffff',
        fontStyle: 'bold',
      }
    );
    this.progressText.setOrigin(0.5, 0.5);
    this.add(this.progressText);

    // Milestone text
    this.milestoneText = this.scene.add.text(
      centerX,
      centerY + this.PANEL_HEIGHT / 2 - 30,
      'The journey begins...',
      {
        fontSize: '14px',
        color: '#9370db',
        fontStyle: 'italic',
      }
    );
    this.milestoneText.setOrigin(0.5, 0.5);
    this.add(this.milestoneText);

    // Close button
    this.closeButton = this.createCloseButton(
      centerX + this.PANEL_WIDTH / 2 - 30,
      centerY - this.PANEL_HEIGHT / 2 + 30
    );
    this.add(this.closeButton);

    // Set depth
    this.setDepth(1500);
    this.setScrollFactor(0);
  }

  /**
   * Create fragment slots grid
   */
  private createFragmentSlots(): void {
    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;

    const gridWidth = this.SLOTS_PER_ROW * this.SLOT_SIZE + (this.SLOTS_PER_ROW - 1) * this.SLOT_SPACING;
    const gridHeight = 3 * this.SLOT_SIZE + 2 * this.SLOT_SPACING;
    const startX = centerX - gridWidth / 2 + this.SLOT_SIZE / 2;
    const startY = centerY - gridHeight / 2 + 20;

    const fragmentIds = getAllFragmentIds();

    fragmentIds.forEach((fragmentId, index) => {
      const row = Math.floor(index / this.SLOTS_PER_ROW);
      const col = index % this.SLOTS_PER_ROW;

      const x = startX + col * (this.SLOT_SIZE + this.SLOT_SPACING);
      const y = startY + row * (this.SLOT_SIZE + this.SLOT_SPACING);

      const slot = new FragmentSlot(
        this.scene,
        x,
        y,
        fragmentId,
        this.SLOT_SIZE,
        () => this.onSlotClick(fragmentId)
      );

      this.fragmentSlots.set(fragmentId, slot);
      this.add(slot);
    });
  }

  /**
   * Create close button
   */
  private createCloseButton(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.circle(0, 0, 18, 0x9370db, 0.9);
    bg.setStrokeStyle(2, 0xffffff);
    bg.setInteractive({ useHandCursor: true });

    const xText = this.scene.add.text(0, 0, 'X', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    xText.setOrigin(0.5, 0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(0xba55d3, 1);
      bg.setScale(1.1);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(0x9370db, 0.9);
      bg.setScale(1);
    });

    bg.on('pointerdown', () => this.hide());

    container.add([bg, xText]);
    return container;
  }

  /**
   * Handle slot click
   */
  private onSlotClick(fragmentId: FragmentId): void {
    if (this.memorySystem.isFragmentCollected(fragmentId)) {
      // Mark as viewed
      this.memorySystem.markFragmentViewed(fragmentId);
      // Show detail panel with memory content
      this.showDetailPanel(fragmentId);
    } else {
      // Show hint for uncollected fragment
      this.showHintPanel(fragmentId);
    }
  }

  /**
   * Show detail panel for collected fragment
   */
  private showDetailPanel(fragmentId: FragmentId): void {
    if (this.detailPanel) {
      this.detailPanel.destroy();
    }

    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;
    const fragmentData = getFragmentData(fragmentId);
    const color = getFragmentHexColor(fragmentData.color);
    const hasPlayableFlashback = hasFlashback(fragmentId);

    // Adjust panel height if there's a flashback button
    const panelHeight = hasPlayableFlashback ? 400 : 350;

    this.detailPanel = this.scene.add.container(centerX, centerY);
    this.add(this.detailPanel);

    // Background
    const bg = this.scene.add.rectangle(0, 0, 500, panelHeight, 0x1a0a2e, 0.98);
    bg.setStrokeStyle(2, color);
    this.detailPanel.add(bg);

    // Title
    const title = this.scene.add.text(0, -panelHeight / 2 + 35, fragmentData.name, {
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);
    title.setShadow(2, 2, '#000000', 4);
    this.detailPanel.add(title);

    // Fragment number
    const number = this.scene.add.text(0, -panelHeight / 2 + 60, `Fragment ${fragmentId} of 12`, {
      fontSize: '12px',
      color: '#888888',
    });
    number.setOrigin(0.5, 0.5);
    this.detailPanel.add(number);

    // Content type indicator
    const typeText = fragmentData.contentType === 'vision' ? 'Vision' :
                     fragmentData.contentType === 'flashback' ? 'Memory' : 'Message';
    const typeIndicator = this.scene.add.text(0, -panelHeight / 2 + 80, `[ ${typeText} ]`, {
      fontSize: '11px',
      color: Phaser.Display.Color.IntegerToColor(color).rgba,
    });
    typeIndicator.setOrigin(0.5, 0.5);
    this.detailPanel.add(typeIndicator);

    // Divider
    const divider = this.scene.add.graphics();
    divider.lineStyle(1, color, 0.5);
    divider.lineBetween(-200, -panelHeight / 2 + 100, 200, -panelHeight / 2 + 100);
    this.detailPanel.add(divider);

    // Content text (with word wrap)
    const contentY = hasPlayableFlashback ? -10 : 20;
    const content = this.scene.add.text(0, contentY, fragmentData.content, {
      fontSize: '14px',
      color: '#cccccc',
      wordWrap: { width: 440 },
      align: 'center',
      lineSpacing: 6,
    });
    content.setOrigin(0.5, 0.5);
    this.detailPanel.add(content);

    // "Play Flashback" button for fragments with playable sequences
    if (hasPlayableFlashback) {
      const buttonY = panelHeight / 2 - 50;
      const flashbackBtn = this.scene.add.container(0, buttonY);

      const btnBg = this.scene.add.rectangle(0, 0, 180, 40, color, 0.9);
      btnBg.setInteractive({ useHandCursor: true });

      const btnText = this.scene.add.text(0, 0, 'View Flashback', {
        fontSize: '16px',
        color: '#ffffff',
        fontStyle: 'bold',
      });
      btnText.setOrigin(0.5, 0.5);

      // Pulsing glow effect
      this.scene.tweens.add({
        targets: btnBg,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      btnBg.on('pointerover', () => {
        btnBg.setFillStyle(0xffffff, 0.3);
        btnText.setColor('#ffff88');
      });

      btnBg.on('pointerout', () => {
        btnBg.setFillStyle(color, 0.9);
        btnText.setColor('#ffffff');
      });

      btnBg.on('pointerdown', () => {
        this.launchFlashback(fragmentId);
      });

      flashbackBtn.add([btnBg, btnText]);
      this.detailPanel.add(flashbackBtn);
    }

    // Close button
    const closeBtn = this.scene.add.container(220, -panelHeight / 2 + 25);
    const closeBg = this.scene.add.circle(0, 0, 14, 0x666666, 0.8);
    closeBg.setInteractive({ useHandCursor: true });
    const closeX = this.scene.add.text(0, 0, 'X', {
      fontSize: '16px',
      color: '#ffffff',
    });
    closeX.setOrigin(0.5, 0.5);

    closeBg.on('pointerover', () => closeBg.setFillStyle(0x888888, 1));
    closeBg.on('pointerout', () => closeBg.setFillStyle(0x666666, 0.8));
    closeBg.on('pointerdown', () => {
      this.detailPanel?.destroy();
      this.detailPanel = undefined;
    });

    closeBtn.add([closeBg, closeX]);
    this.detailPanel.add(closeBtn);

    // Fade in
    this.detailPanel.setAlpha(0);
    this.scene.tweens.add({
      targets: this.detailPanel,
      alpha: 1,
      duration: 200,
    });
  }

  /**
   * Launch flashback scene for a fragment
   */
  private launchFlashback(fragmentId: FragmentId): void {
    // Hide this UI
    this.hide();

    // Pause current scene and launch flashback
    this.scene.time.delayedCall(200, () => {
      this.scene.scene.pause();
      this.scene.scene.launch(GAME_SETTINGS.SCENE_KEYS.FLASHBACK, {
        fragmentId,
        returnScene: this.scene.scene.key,
      });
    });
  }

  /**
   * Show hint panel for uncollected fragment
   */
  private showHintPanel(fragmentId: FragmentId): void {
    if (this.detailPanel) {
      this.detailPanel.destroy();
    }

    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;
    const fragmentData = getFragmentData(fragmentId);
    const requirementsMet = this.memorySystem.checkFragmentRequirements(fragmentId);

    this.detailPanel = this.scene.add.container(centerX, centerY);
    this.add(this.detailPanel);

    // Background
    const bg = this.scene.add.rectangle(0, 0, 400, 200, 0x1a1a2e, 0.98);
    bg.setStrokeStyle(2, 0x666666);
    this.detailPanel.add(bg);

    // Title
    const title = this.scene.add.text(0, -70, '???', {
      fontSize: '24px',
      color: '#666666',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);
    this.detailPanel.add(title);

    // Fragment number
    const number = this.scene.add.text(0, -45, `Fragment ${fragmentId} of 12`, {
      fontSize: '12px',
      color: '#555555',
    });
    number.setOrigin(0.5, 0.5);
    this.detailPanel.add(number);

    // Hint text
    const hint = this.scene.add.text(0, 10, fragmentData.hint, {
      fontSize: '13px',
      color: '#999999',
      wordWrap: { width: 350 },
      align: 'center',
    });
    hint.setOrigin(0.5, 0.5);
    this.detailPanel.add(hint);

    // Status indicator
    const statusText = requirementsMet ? 'Ready to collect!' : 'Locked';
    const statusColor = requirementsMet ? '#88ff88' : '#ff6b6b';
    const status = this.scene.add.text(0, 60, statusText, {
      fontSize: '14px',
      color: statusColor,
      fontStyle: 'bold',
    });
    status.setOrigin(0.5, 0.5);
    this.detailPanel.add(status);

    // Close button
    const closeBtn = this.scene.add.container(175, -80);
    const closeBg = this.scene.add.circle(0, 0, 12, 0x666666, 0.8);
    closeBg.setInteractive({ useHandCursor: true });
    const closeX = this.scene.add.text(0, 0, 'X', {
      fontSize: '14px',
      color: '#ffffff',
    });
    closeX.setOrigin(0.5, 0.5);

    closeBg.on('pointerover', () => closeBg.setFillStyle(0x888888, 1));
    closeBg.on('pointerout', () => closeBg.setFillStyle(0x666666, 0.8));
    closeBg.on('pointerdown', () => {
      this.detailPanel?.destroy();
      this.detailPanel = undefined;
    });

    closeBtn.add([closeBg, closeX]);
    this.detailPanel.add(closeBtn);

    // Fade in
    this.detailPanel.setAlpha(0);
    this.scene.tweens.add({
      targets: this.detailPanel,
      alpha: 1,
      duration: 200,
    });
  }

  /**
   * Update all slots with current data
   */
  private updateAllSlots(): void {
    for (const [fragmentId, slot] of this.fragmentSlots) {
      const collected = this.memorySystem.isFragmentCollected(fragmentId);
      const viewed = this.memorySystem.isFragmentViewed(fragmentId);
      const requirementsMet = this.memorySystem.checkFragmentRequirements(fragmentId);
      slot.update(collected, viewed, requirementsMet);
    }

    // Update progress text
    const count = this.memorySystem.getCollectedCount();
    const total = getTotalFragmentCount();
    this.progressText.setText(`${count} / ${total} Fragments`);

    // Update milestone text
    this.milestoneText.setText(this.memorySystem.getStoryMilestone());
  }

  /**
   * Show the collection UI
   */
  public show(): void {
    this.updateAllSlots();
    this.isVisible = true;
    this.setVisible(true);
    this.setActive(true);

    // Fade in animation
    this.setAlpha(0);
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: 200,
      ease: 'Quad.easeOut',
    });

    this.scene.events.emit('memoryCollectionUIOpened');
  }

  /**
   * Hide the collection UI
   */
  public hide(): void {
    // Close detail panel if open
    if (this.detailPanel) {
      this.detailPanel.destroy();
      this.detailPanel = undefined;
    }

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 150,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.isVisible = false;
        this.setVisible(false);
        this.setActive(false);
        this.scene.events.emit('memoryCollectionUIClosed');
      },
    });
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
   * Check if UI is showing
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Cleanup
   */
  public destroy(fromScene?: boolean): void {
    if (this.detailPanel) {
      this.detailPanel.destroy();
    }
    this.fragmentSlots.forEach(slot => slot.destroy());
    this.fragmentSlots.clear();
    super.destroy(fromScene);
  }
}

/**
 * FragmentSlot - Individual slot in the collection grid
 */
class FragmentSlot extends Phaser.GameObjects.Container {
  private fragmentId: FragmentId;
  private slotBg!: Phaser.GameObjects.Rectangle;
  private slotBorder!: Phaser.GameObjects.Graphics;
  private crystalIcon!: Phaser.GameObjects.Graphics;
  private questionMark!: Phaser.GameObjects.Text;
  private nameText!: Phaser.GameObjects.Text;
  private newIndicator?: Phaser.GameObjects.Container;

  private readonly slotSize: number;
  private collected: boolean = false;
  private color: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    fragmentId: FragmentId,
    size: number,
    onClick: () => void
  ) {
    super(scene, x, y);
    scene.add.existing(this);

    this.fragmentId = fragmentId;
    this.slotSize = size;

    const fragmentData = getFragmentData(fragmentId);
    this.color = getFragmentHexColor(fragmentData.color);

    this.createSlot(onClick);
  }

  /**
   * Create slot elements
   */
  private createSlot(onClick: () => void): void {
    const fragmentData = getFragmentData(this.fragmentId);

    // Background
    this.slotBg = this.scene.add.rectangle(0, 0, this.slotSize, this.slotSize, 0x1a1a2e, 0.8);
    this.slotBg.setInteractive({ useHandCursor: true });
    this.add(this.slotBg);

    // Border
    this.slotBorder = this.scene.add.graphics();
    this.slotBorder.lineStyle(2, 0x444444, 1);
    this.slotBorder.strokeRoundedRect(-this.slotSize / 2, -this.slotSize / 2, this.slotSize, this.slotSize, 6);
    this.add(this.slotBorder);

    // Crystal icon (hidden until collected)
    this.crystalIcon = this.scene.add.graphics();
    this.drawCrystal(this.color);
    this.crystalIcon.setVisible(false);
    this.add(this.crystalIcon);

    // Question mark (shown when not collected)
    this.questionMark = this.scene.add.text(0, -5, '?', {
      fontSize: '36px',
      color: '#444444',
      fontStyle: 'bold',
    });
    this.questionMark.setOrigin(0.5, 0.5);
    this.add(this.questionMark);

    // Name text
    this.nameText = this.scene.add.text(0, this.slotSize / 2 - 12, '???', {
      fontSize: '10px',
      color: '#666666',
    });
    this.nameText.setOrigin(0.5, 0.5);
    this.add(this.nameText);

    // Fragment number
    const numberText = this.scene.add.text(
      -this.slotSize / 2 + 10,
      -this.slotSize / 2 + 10,
      String(this.fragmentId),
      {
        fontSize: '10px',
        color: '#555555',
      }
    );
    numberText.setOrigin(0.5, 0.5);
    this.add(numberText);

    // Hover effects
    this.slotBg.on('pointerover', () => {
      this.slotBg.setFillStyle(0x2a2a4a, 0.9);
      this.slotBorder.clear();
      this.slotBorder.lineStyle(2, this.collected ? this.color : 0x666666, 1);
      this.slotBorder.strokeRoundedRect(-this.slotSize / 2, -this.slotSize / 2, this.slotSize, this.slotSize, 6);
    });

    this.slotBg.on('pointerout', () => {
      this.slotBg.setFillStyle(0x1a1a2e, 0.8);
      this.slotBorder.clear();
      this.slotBorder.lineStyle(2, this.collected ? this.color : 0x444444, 1);
      this.slotBorder.strokeRoundedRect(-this.slotSize / 2, -this.slotSize / 2, this.slotSize, this.slotSize, 6);
    });

    this.slotBg.on('pointerdown', onClick);
  }

  /**
   * Draw crystal shape
   */
  private drawCrystal(color: number): void {
    this.crystalIcon.clear();

    // Crystal body
    this.crystalIcon.fillStyle(color, 0.8);
    // Top point
    this.crystalIcon.fillTriangle(0, -20, -12, 0, 12, 0);
    // Bottom body
    this.crystalIcon.fillTriangle(-12, 0, 12, 0, 0, 20);

    // Highlight
    this.crystalIcon.fillStyle(0xffffff, 0.3);
    this.crystalIcon.fillTriangle(0, -18, -6, -2, 6, -2);

    // Glow effect
    this.crystalIcon.fillStyle(color, 0.2);
    this.crystalIcon.fillCircle(0, 0, 16);
  }

  /**
   * Update slot state
   */
  public update(collected: boolean, viewed: boolean, _requirementsMet: boolean): void {
    this.collected = collected;
    const fragmentData = getFragmentData(this.fragmentId);

    if (collected) {
      // Show collected state
      this.crystalIcon.setVisible(true);
      this.questionMark.setVisible(false);
      this.nameText.setText(fragmentData.name);
      this.nameText.setColor('#ffffff');

      // Update border color
      this.slotBorder.clear();
      this.slotBorder.lineStyle(2, this.color, 1);
      this.slotBorder.strokeRoundedRect(-this.slotSize / 2, -this.slotSize / 2, this.slotSize, this.slotSize, 6);

      // Show "new" indicator if not viewed
      if (!viewed && !this.newIndicator) {
        this.createNewIndicator();
      } else if (viewed && this.newIndicator) {
        this.newIndicator.destroy();
        this.newIndicator = undefined;
      }
    } else {
      // Show uncollected state
      this.crystalIcon.setVisible(false);
      this.questionMark.setVisible(true);
      this.nameText.setText('???');
      this.nameText.setColor('#666666');

      // Reset border
      this.slotBorder.clear();
      this.slotBorder.lineStyle(2, 0x444444, 1);
      this.slotBorder.strokeRoundedRect(-this.slotSize / 2, -this.slotSize / 2, this.slotSize, this.slotSize, 6);

      // Remove new indicator
      if (this.newIndicator) {
        this.newIndicator.destroy();
        this.newIndicator = undefined;
      }
    }
  }

  /**
   * Create "NEW" indicator badge
   */
  private createNewIndicator(): void {
    this.newIndicator = this.scene.add.container(this.slotSize / 2 - 10, -this.slotSize / 2 + 10);

    const badge = this.scene.add.circle(0, 0, 10, 0xff6b6b, 1);
    const text = this.scene.add.text(0, 0, '!', {
      fontSize: '12px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    text.setOrigin(0.5, 0.5);

    this.newIndicator.add([badge, text]);
    this.add(this.newIndicator);

    // Pulse animation
    this.scene.tweens.add({
      targets: badge,
      scale: 1.2,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  /**
   * Get fragment ID
   */
  public getFragmentId(): FragmentId {
    return this.fragmentId;
  }
}
