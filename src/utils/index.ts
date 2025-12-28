/**
 * Utility exports for bbnexdo Chronicles
 */

// Debug tools
export { DebugConsole } from './Debug';
export { default as Debug } from './Debug';

// Error handling
export {
  ErrorHandler,
  ErrorSeverity,
  reportError,
  withErrorHandling
} from './ErrorHandler';
export type { GameError, ErrorRecoveryOption } from './ErrorHandler';

// Performance monitoring
export { PerformanceMonitor } from './PerformanceMonitor';
export type { PerformanceStats, PerformanceThresholds } from './PerformanceMonitor';

// Object pooling
export {
  ObjectPool,
  PooledParticle,
  PooledParticleEmitter,
  SpritePool,
  TextPool
} from './ObjectPool';
export type { Poolable } from './ObjectPool';

// Lazy loading
export { LazyLoader, LoadPriority } from './LazyLoader';
export type { LoadTask, RegionAssets } from './LazyLoader';

// Testing checklist
export {
  TestingChecklistManager,
  TESTING_CHECKLIST
} from './TestingChecklist';
export type { ChecklistItem, TestingCategory } from './TestingChecklist';

// Analytics
export {
  Analytics,
  AnalyticsEvent,
  trackEvent
} from './Analytics';
export type { AnalyticsData, SessionStats, AggregateStats } from './Analytics';
