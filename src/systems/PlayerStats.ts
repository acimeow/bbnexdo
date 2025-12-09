import Phaser from 'phaser';

export interface StatsData {
  energy: number;
  maxEnergy: number;
  money: number;
}

export class PlayerStats {
  // Stats
  private energy: number;
  private maxEnergy: number;
  private money: number;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  constructor(initialEnergy: number = 100, initialMoney: number = 500) {
    this.maxEnergy = initialEnergy;
    this.energy = initialEnergy;
    this.money = initialMoney;
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Get current energy
   */
  public getEnergy(): number {
    return this.energy;
  }

  /**
   * Get max energy
   */
  public getMaxEnergy(): number {
    return this.maxEnergy;
  }

  /**
   * Get energy percentage (0-1)
   */
  public getEnergyPercent(): number {
    return this.energy / this.maxEnergy;
  }

  /**
   * Get current money
   */
  public getMoney(): number {
    return this.money;
  }

  /**
   * Add energy
   */
  public addEnergy(amount: number): void {
    const oldEnergy = this.energy;
    this.energy = Math.min(this.maxEnergy, this.energy + amount);

    if (this.energy !== oldEnergy) {
      this.events.emit('energyChange', this.energy, this.maxEnergy);
      this.events.emit('statsChange', this.getStatsData());
    }
  }

  /**
   * Remove energy
   * Returns true if successful, false if not enough energy
   */
  public removeEnergy(amount: number): boolean {
    if (this.energy >= amount) {
      this.energy -= amount;
      this.events.emit('energyChange', this.energy, this.maxEnergy);
      this.events.emit('statsChange', this.getStatsData());
      return true;
    }
    return false;
  }

  /**
   * Set energy to a specific value
   */
  public setEnergy(amount: number): void {
    this.energy = Math.max(0, Math.min(this.maxEnergy, amount));
    this.events.emit('energyChange', this.energy, this.maxEnergy);
    this.events.emit('statsChange', this.getStatsData());
  }

  /**
   * Restore energy to max
   */
  public restoreEnergy(): void {
    this.setEnergy(this.maxEnergy);
  }

  /**
   * Check if player has enough energy
   */
  public hasEnergy(amount: number): boolean {
    return this.energy >= amount;
  }

  /**
   * Add money
   */
  public addMoney(amount: number): void {
    this.money += amount;
    this.events.emit('moneyChange', this.money);
    this.events.emit('statsChange', this.getStatsData());
  }

  /**
   * Remove money
   * Returns true if successful, false if not enough money
   */
  public removeMoney(amount: number): boolean {
    if (this.money >= amount) {
      this.money -= amount;
      this.events.emit('moneyChange', this.money);
      this.events.emit('statsChange', this.getStatsData());
      return true;
    }
    return false;
  }

  /**
   * Set money to a specific value
   */
  public setMoney(amount: number): void {
    this.money = Math.max(0, amount);
    this.events.emit('moneyChange', this.money);
    this.events.emit('statsChange', this.getStatsData());
  }

  /**
   * Check if player has enough money
   */
  public hasMoney(amount: number): boolean {
    return this.money >= amount;
  }

  /**
   * Get all stats data
   */
  public getStatsData(): StatsData {
    return {
      energy: this.energy,
      maxEnergy: this.maxEnergy,
      money: this.money,
    };
  }

  /**
   * Set max energy (useful for upgrades)
   */
  public setMaxEnergy(newMax: number): void {
    this.maxEnergy = Math.max(1, newMax);
    this.energy = Math.min(this.energy, this.maxEnergy);
    this.events.emit('energyChange', this.energy, this.maxEnergy);
    this.events.emit('statsChange', this.getStatsData());
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.events.removeAllListeners();
  }
}
