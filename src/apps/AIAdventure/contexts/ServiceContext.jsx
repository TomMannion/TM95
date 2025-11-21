import { createContext, useContext, useMemo, useEffect } from 'react'
import GameStorageService from '../services/GameStorageService.js'
import StorageService from '../services/StorageService.js'
import AIService from '../services/AIService.js'
import APIConfigService from '../services/APIConfigService.js'

const ServiceContext = createContext(null)

/**
 * Service provider that initializes and provides all services to child components
 */
export function ServiceProvider({ children, encryptionService = null }) {
  const services = useMemo(() => {
    // Initialize game storage service (IndexedDB)
    const gameStorage = new GameStorageService()

    // Initialize storage service
    const storage = new StorageService(gameStorage, encryptionService)

    // Initialize AI service with rate limiting and caching
    const ai = new AIService(storage)

    // Initialize API config service
    const apiConfig = new APIConfigService(storage, encryptionService, ai)

    return {
      gameStorage,
      storage,
      ai,
      apiConfig,
      encryption: encryptionService
    }
  }, [encryptionService])

  // Initialize storage service when services are created
  useEffect(() => {
    const initializeStorage = async () => {
      try {
        await services.storage.initialize()
      } catch (_error) {
        // Error silently handled
      }
    }
    
    initializeStorage()
  }, [services.storage])

  return (
    <ServiceContext.Provider value={services}>
      {children}
    </ServiceContext.Provider>
  )
}

/**
 * Hook to access services from any component
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useServices() {
  const context = useContext(ServiceContext)

  if (!context) {
    throw new Error('useServices must be used within a ServiceProvider')
  }

  return context
}

export default ServiceContext