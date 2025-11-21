// Barrel export for all stores
// This allows imports like: import { useUserStore, useWindowStore } from '@/stores'

// Event bus
export { subscribe, emit, removeAllListeners, clear, STORE_EVENTS } from './storeEventBus'

// Core stores
export * from './core'

// Feature stores
export * from './features'
