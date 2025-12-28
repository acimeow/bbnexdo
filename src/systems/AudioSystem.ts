import Phaser from 'phaser';
import {
  MusicTrackId,
  SFXId,
  MUSIC_TRACKS,
  SFX,
  MusicTrackData,
  SFXData,
  getRegionMusic,
  getToolSFX,
} from '../data/audio';
import { MapId } from '../data/maps';
import { Season } from '../data/seasons';

// ============================================================
// Audio Settings Interface
// ============================================================
export interface AudioSettings {
  musicVolume: number; // 0-1
  sfxVolume: number; // 0-1
  masterVolume: number; // 0-1
  isMuted: boolean;
  enableFootsteps: boolean;
  enableDialogueBlips: boolean;
}

const DEFAULT_SETTINGS: AudioSettings = {
  musicVolume: 0.7,
  sfxVolume: 0.8,
  masterVolume: 1.0,
  isMuted: false,
  enableFootsteps: true,
  enableDialogueBlips: true,
};

const STORAGE_KEY = 'bbnexdo_audio_settings';

// ============================================================
// AudioSystem - Singleton Audio Manager
// ============================================================
export class AudioSystem {
  private static instance: AudioSystem | null = null;
  private scene: Phaser.Scene | null = null;
  private events: Phaser.Events.EventEmitter;

  // Settings
  private settings: AudioSettings;

  // Music state
  private currentMusic: Phaser.Sound.BaseSound | null = null;
  private currentMusicId: MusicTrackId | null = null;
  private previousMusic: Phaser.Sound.BaseSound | null = null;
  private previousMusicId: MusicTrackId | null = null;
  private isFading: boolean = false;

  // Music context
  private currentRegion: MapId | null = null;
  private isNightTime: boolean = false;
  private currentSeason: Season | null = null;
  private isInEvent: boolean = false; // Heart event, cutscene, etc.

  // SFX cooldown tracking
  private sfxLastPlayed: Map<SFXId, number> = new Map();
  private sfxActiveInstances: Map<SFXId, number> = new Map();

  // Ambient sound
  private ambientSound: Phaser.Sound.BaseSound | null = null;

  private constructor() {
    this.events = new Phaser.Events.EventEmitter();
    this.settings = this.loadSettings();
  }

  /**
   * Get or create the singleton instance
   */
  public static getInstance(): AudioSystem {
    if (!AudioSystem.instance) {
      AudioSystem.instance = new AudioSystem();
    }
    return AudioSystem.instance;
  }

  /**
   * Reset the singleton (for testing or menu return)
   */
  public static reset(): void {
    if (AudioSystem.instance) {
      AudioSystem.instance.stopAll();
      AudioSystem.instance = null;
    }
  }

  /**
   * Initialize the audio system with a scene
   */
  public initialize(scene: Phaser.Scene): void {
    this.scene = scene;

    // Apply stored settings
    this.applySettings();

    console.log('🔊 AudioSystem initialized');
  }

  // ============================================================
  // Settings Management
  // ============================================================

  /**
   * Load settings from localStorage
   */
  private loadSettings(): AudioSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch (e) {
      console.warn('Failed to load audio settings:', e);
    }
    return { ...DEFAULT_SETTINGS };
  }

  /**
   * Save settings to localStorage
   */
  private saveSettings(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch (e) {
      console.warn('Failed to save audio settings:', e);
    }
  }

  /**
   * Apply current settings to all audio
   */
  private applySettings(): void {
    if (!this.scene) return;

    // Update currently playing music volume
    if (this.currentMusic && 'setVolume' in this.currentMusic) {
      const trackData = this.currentMusicId ? MUSIC_TRACKS[this.currentMusicId] : null;
      const baseVolume = trackData?.volume || 0.5;
      const finalVolume = this.calculateVolume(baseVolume, 'music');
      (this.currentMusic as Phaser.Sound.WebAudioSound).setVolume(finalVolume);
    }
  }

  /**
   * Calculate final volume based on settings
   */
  private calculateVolume(baseVolume: number, type: 'music' | 'sfx'): number {
    if (this.settings.isMuted) return 0;

    const typeVolume = type === 'music' ? this.settings.musicVolume : this.settings.sfxVolume;
    return baseVolume * typeVolume * this.settings.masterVolume;
  }

  /**
   * Get current settings
   */
  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  /**
   * Set music volume (0-1)
   */
  public setMusicVolume(volume: number): void {
    this.settings.musicVolume = Math.max(0, Math.min(1, volume));
    this.applySettings();
    this.saveSettings();
    this.events.emit('musicVolumeChanged', this.settings.musicVolume);
  }

  /**
   * Set SFX volume (0-1)
   */
  public setSFXVolume(volume: number): void {
    this.settings.sfxVolume = Math.max(0, Math.min(1, volume));
    this.saveSettings();
    this.events.emit('sfxVolumeChanged', this.settings.sfxVolume);
  }

  /**
   * Set master volume (0-1)
   */
  public setMasterVolume(volume: number): void {
    this.settings.masterVolume = Math.max(0, Math.min(1, volume));
    this.applySettings();
    this.saveSettings();
    this.events.emit('masterVolumeChanged', this.settings.masterVolume);
  }

  /**
   * Mute all audio
   */
  public muteAll(): void {
    this.settings.isMuted = true;
    this.applySettings();
    this.saveSettings();
    this.events.emit('muteChanged', true);
  }

  /**
   * Unmute all audio
   */
  public unmuteAll(): void {
    this.settings.isMuted = false;
    this.applySettings();
    this.saveSettings();
    this.events.emit('muteChanged', false);
  }

  /**
   * Toggle mute state
   */
  public toggleMute(): boolean {
    if (this.settings.isMuted) {
      this.unmuteAll();
    } else {
      this.muteAll();
    }
    return this.settings.isMuted;
  }

  /**
   * Check if muted
   */
  public isMuted(): boolean {
    return this.settings.isMuted;
  }

  /**
   * Set footsteps enabled
   */
  public setFootstepsEnabled(enabled: boolean): void {
    this.settings.enableFootsteps = enabled;
    this.saveSettings();
  }

  /**
   * Set dialogue blips enabled
   */
  public setDialogueBlipsEnabled(enabled: boolean): void {
    this.settings.enableDialogueBlips = enabled;
    this.saveSettings();
  }

  // ============================================================
  // Music Playback
  // ============================================================

  /**
   * Play a music track
   */
  public playMusic(trackId: MusicTrackId, loop: boolean = true): void {
    if (!this.scene) {
      console.warn('AudioSystem: No scene initialized');
      return;
    }

    // Don't restart if already playing this track
    if (this.currentMusicId === trackId && this.currentMusic?.isPlaying) {
      return;
    }

    const trackData = MUSIC_TRACKS[trackId];
    if (!trackData) {
      console.warn(`Music track not found: ${trackId}`);
      return;
    }

    // Check if audio is loaded
    if (!this.scene.cache.audio.exists(trackId)) {
      console.warn(`Audio not loaded: ${trackId}. Will play once loaded.`);
      return;
    }

    // Stop current music
    this.stopMusic(false);

    // Create new sound
    const volume = this.calculateVolume(trackData.volume, 'music');
    this.currentMusic = this.scene.sound.add(trackId, {
      volume: trackData.fadeIn ? 0 : volume,
      loop: loop !== undefined ? loop : trackData.loop,
    });

    this.currentMusicId = trackId;

    // Play with fade in
    this.currentMusic.play();

    if (trackData.fadeIn && 'setVolume' in this.currentMusic) {
      this.scene.tweens.add({
        targets: this.currentMusic,
        volume: volume,
        duration: trackData.fadeIn,
        ease: 'Linear',
      });
    }

    console.log(`🎵 Playing music: ${trackData.name}`);
    this.events.emit('musicStarted', trackId);
  }

  /**
   * Stop current music
   */
  public stopMusic(fade: boolean = true): void {
    if (!this.currentMusic || !this.scene) return;

    const trackData = this.currentMusicId ? MUSIC_TRACKS[this.currentMusicId] : null;
    const fadeDuration = fade ? (trackData?.fadeOut || 500) : 0;

    if (fadeDuration > 0 && 'setVolume' in this.currentMusic) {
      this.isFading = true;
      const musicToStop = this.currentMusic;

      this.scene.tweens.add({
        targets: musicToStop,
        volume: 0,
        duration: fadeDuration,
        ease: 'Linear',
        onComplete: () => {
          musicToStop.stop();
          musicToStop.destroy();
          this.isFading = false;
        },
      });
    } else {
      this.currentMusic.stop();
      this.currentMusic.destroy();
    }

    this.previousMusic = this.currentMusic;
    this.previousMusicId = this.currentMusicId;
    this.currentMusic = null;
    this.currentMusicId = null;

    this.events.emit('musicStopped');
  }

  /**
   * Fade to a new music track
   */
  public fadeToMusic(trackId: MusicTrackId, duration: number = 1000): void {
    if (!this.scene || this.isFading) return;

    // If same track, do nothing
    if (this.currentMusicId === trackId) return;

    const trackData = MUSIC_TRACKS[trackId];
    if (!trackData) {
      console.warn(`Music track not found: ${trackId}`);
      return;
    }

    // Check if audio is loaded
    if (!this.scene.cache.audio.exists(trackId)) {
      console.warn(`Audio not loaded: ${trackId}`);
      return;
    }

    this.isFading = true;

    // Fade out current music
    if (this.currentMusic && 'setVolume' in this.currentMusic) {
      const musicToStop = this.currentMusic;

      this.scene.tweens.add({
        targets: musicToStop,
        volume: 0,
        duration: duration / 2,
        ease: 'Linear',
        onComplete: () => {
          musicToStop.stop();
          musicToStop.destroy();
        },
      });
    }

    // Create and fade in new music
    const volume = this.calculateVolume(trackData.volume, 'music');
    const newMusic = this.scene.sound.add(trackId, {
      volume: 0,
      loop: trackData.loop,
    });

    newMusic.play();

    this.scene.tweens.add({
      targets: newMusic,
      volume: volume,
      duration: duration / 2,
      delay: duration / 2,
      ease: 'Linear',
      onComplete: () => {
        this.isFading = false;
      },
    });

    this.previousMusic = this.currentMusic;
    this.previousMusicId = this.currentMusicId;
    this.currentMusic = newMusic;
    this.currentMusicId = trackId;

    console.log(`🎵 Fading to music: ${trackData.name}`);
    this.events.emit('musicFaded', trackId);
  }

  /**
   * Pause current music
   */
  public pauseMusic(): void {
    if (this.currentMusic && this.currentMusic.isPlaying) {
      this.currentMusic.pause();
      this.events.emit('musicPaused');
    }
  }

  /**
   * Resume paused music
   */
  public resumeMusic(): void {
    if (this.currentMusic && this.currentMusic.isPaused) {
      this.currentMusic.resume();
      this.events.emit('musicResumed');
    }
  }

  /**
   * Get current music track ID
   */
  public getCurrentMusicId(): MusicTrackId | null {
    return this.currentMusicId;
  }

  /**
   * Check if music is playing
   */
  public isMusicPlaying(): boolean {
    return this.currentMusic?.isPlaying || false;
  }

  // ============================================================
  // Region/Context-Based Music
  // ============================================================

  /**
   * Play region music based on map
   */
  public playRegionMusic(mapId: MapId): void {
    this.currentRegion = mapId;
    this.updateContextualMusic();
  }

  /**
   * Set night time flag and update music
   */
  public setNightTime(isNight: boolean): void {
    if (this.isNightTime !== isNight) {
      this.isNightTime = isNight;
      this.updateContextualMusic();
    }
  }

  /**
   * Set current season
   */
  public setSeason(season: Season): void {
    if (this.currentSeason !== season) {
      this.currentSeason = season;
      // Optionally update music based on season
    }
  }

  /**
   * Start event music (pauses region music)
   */
  public startEventMusic(trackId: MusicTrackId): void {
    this.isInEvent = true;
    this.previousMusicId = this.currentMusicId;
    this.fadeToMusic(trackId);
  }

  /**
   * End event music (resumes region music)
   */
  public endEventMusic(): void {
    this.isInEvent = false;
    if (this.currentRegion) {
      this.updateContextualMusic();
    }
  }

  /**
   * Update music based on current context
   */
  private updateContextualMusic(): void {
    if (this.isInEvent || !this.currentRegion) return;

    let trackId: MusicTrackId;

    // Night time override
    if (this.isNightTime) {
      trackId = MusicTrackId.NIGHT;
    } else {
      trackId = getRegionMusic(this.currentRegion);
    }

    this.fadeToMusic(trackId, 2000);
  }

  // ============================================================
  // Sound Effects
  // ============================================================

  /**
   * Play a sound effect
   */
  public playSFX(sfxId: SFXId, volumeMultiplier: number = 1): void {
    if (!this.scene) return;

    const sfxData = SFX[sfxId];
    if (!sfxData) {
      console.warn(`SFX not found: ${sfxId}`);
      return;
    }

    // Check if audio is loaded
    if (!this.scene.cache.audio.exists(sfxId)) {
      // SFX not loaded - skip silently (common during development)
      return;
    }

    // Check cooldown
    if (sfxData.cooldown) {
      const lastPlayed = this.sfxLastPlayed.get(sfxId) || 0;
      const now = Date.now();
      if (now - lastPlayed < sfxData.cooldown) {
        return;
      }
      this.sfxLastPlayed.set(sfxId, now);
    }

    // Check max instances
    if (sfxData.maxInstances) {
      const activeCount = this.sfxActiveInstances.get(sfxId) || 0;
      if (activeCount >= sfxData.maxInstances) {
        return;
      }
    }

    // Calculate volume with pitch variation
    const baseVolume = sfxData.volume * volumeMultiplier;
    const volume = this.calculateVolume(baseVolume, 'sfx');

    if (volume <= 0) return;

    // Calculate pitch variation
    let rate = 1;
    if (sfxData.pitchVariation) {
      const variation = sfxData.pitchVariation;
      rate = 1 + (Math.random() * 2 - 1) * variation;
    }

    // Track instance count
    if (sfxData.maxInstances) {
      const current = this.sfxActiveInstances.get(sfxId) || 0;
      this.sfxActiveInstances.set(sfxId, current + 1);
    }

    // Play sound
    const sound = this.scene.sound.add(sfxId, {
      volume,
      rate,
    });

    sound.once('complete', () => {
      sound.destroy();
      if (sfxData.maxInstances) {
        const current = this.sfxActiveInstances.get(sfxId) || 1;
        this.sfxActiveInstances.set(sfxId, current - 1);
      }
    });

    sound.play();
  }

  /**
   * Play tool sound effect
   */
  public playToolSFX(toolId: string): void {
    const sfxId = getToolSFX(toolId);
    if (sfxId) {
      this.playSFX(sfxId);
    }
  }

  /**
   * Play footstep based on terrain
   */
  public playFootstep(terrain: 'grass' | 'stone' | 'sand' | 'snow' | 'water' | 'wood' = 'grass'): void {
    if (!this.settings.enableFootsteps) return;

    const sfxMap: Record<string, SFXId> = {
      grass: SFXId.FOOTSTEP_GRASS,
      stone: SFXId.FOOTSTEP_STONE,
      sand: SFXId.FOOTSTEP_SAND,
      snow: SFXId.FOOTSTEP_SNOW,
      water: SFXId.FOOTSTEP_WATER,
      wood: SFXId.FOOTSTEP_WOOD,
    };

    const sfxId = sfxMap[terrain] || SFXId.FOOTSTEP_GRASS;
    this.playSFX(sfxId);
  }

  /**
   * Play dialogue blip sound
   */
  public playDialogueBlip(pitch: 'normal' | 'low' | 'high' = 'normal'): void {
    if (!this.settings.enableDialogueBlips) return;

    const sfxMap: Record<string, SFXId> = {
      normal: SFXId.DIALOGUE_BLIP,
      low: SFXId.DIALOGUE_BLIP_LOW,
      high: SFXId.DIALOGUE_BLIP_HIGH,
    };

    this.playSFX(sfxMap[pitch]);
  }

  /**
   * Play UI sound
   */
  public playUISound(type: 'open' | 'close' | 'select' | 'hover' | 'error' | 'confirm' | 'cancel'): void {
    const sfxMap: Record<string, SFXId> = {
      open: SFXId.MENU_OPEN,
      close: SFXId.MENU_CLOSE,
      select: SFXId.MENU_SELECT,
      hover: SFXId.MENU_HOVER,
      error: SFXId.MENU_ERROR,
      confirm: SFXId.MENU_CONFIRM,
      cancel: SFXId.MENU_CANCEL,
    };

    this.playSFX(sfxMap[type]);
  }

  // ============================================================
  // Ambient Sound
  // ============================================================

  /**
   * Play ambient sound (looping background)
   */
  public playAmbient(sfxId: SFXId, volume: number = 0.3): void {
    if (!this.scene) return;

    // Stop current ambient
    this.stopAmbient();

    if (!this.scene.cache.audio.exists(sfxId)) {
      return;
    }

    const finalVolume = this.calculateVolume(volume, 'sfx');

    this.ambientSound = this.scene.sound.add(sfxId, {
      volume: finalVolume,
      loop: true,
    });

    this.ambientSound.play();
  }

  /**
   * Stop ambient sound
   */
  public stopAmbient(fade: boolean = true): void {
    if (!this.ambientSound || !this.scene) return;

    if (fade && 'setVolume' in this.ambientSound) {
      const soundToStop = this.ambientSound;
      this.scene.tweens.add({
        targets: soundToStop,
        volume: 0,
        duration: 500,
        ease: 'Linear',
        onComplete: () => {
          soundToStop.stop();
          soundToStop.destroy();
        },
      });
    } else {
      this.ambientSound.stop();
      this.ambientSound.destroy();
    }

    this.ambientSound = null;
  }

  // ============================================================
  // Utility
  // ============================================================

  /**
   * Stop all audio
   */
  public stopAll(): void {
    this.stopMusic(false);
    this.stopAmbient(false);
    this.sfxActiveInstances.clear();
    this.sfxLastPlayed.clear();
  }

  /**
   * Get the event emitter for subscribing to audio events
   */
  public getEvents(): Phaser.Events.EventEmitter {
    return this.events;
  }

  /**
   * Preload all audio assets
   */
  public preloadAll(scene: Phaser.Scene): void {
    // Preload music tracks
    Object.values(MUSIC_TRACKS).forEach(track => {
      scene.load.audio(track.id, track.path);
    });

    // Preload SFX
    Object.values(SFX).forEach(sfx => {
      scene.load.audio(sfx.id, sfx.path);
    });

    console.log(`🔊 Preloading ${Object.keys(MUSIC_TRACKS).length} music tracks and ${Object.keys(SFX).length} SFX`);
  }

  /**
   * Preload essential audio only (for faster initial load)
   */
  public preloadEssential(scene: Phaser.Scene): void {
    // Essential music
    const essentialMusic = [
      MusicTrackId.TITLE,
      MusicTrackId.VILLAGE,
      MusicTrackId.NIGHT,
    ];

    // Essential SFX
    const essentialSFX = [
      SFXId.MENU_OPEN,
      SFXId.MENU_CLOSE,
      SFXId.MENU_SELECT,
      SFXId.TOOL_HOE,
      SFXId.TOOL_WATERING,
      SFXId.HARVEST_CROP,
      SFXId.ITEM_PICKUP,
      SFXId.MONEY_COIN,
      SFXId.DIALOGUE_BLIP,
    ];

    essentialMusic.forEach(id => {
      const track = MUSIC_TRACKS[id];
      if (track) {
        scene.load.audio(id, track.path);
      }
    });

    essentialSFX.forEach(id => {
      const sfx = SFX[id];
      if (sfx) {
        scene.load.audio(id, sfx.path);
      }
    });

    console.log(`🔊 Preloading ${essentialMusic.length} essential music and ${essentialSFX.length} essential SFX`);
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.stopAll();
    this.events.removeAllListeners();
    this.scene = null;
  }
}
