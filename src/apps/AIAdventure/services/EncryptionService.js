import Result from '../utils/Result.js'
import ErrorHandler from '../utils/ErrorHandler.js'

/**
 * Encryption service for secure API key storage using Web Crypto API
 */
class EncryptionService {
  constructor() {
    this.dbName = 'win95_ai_keys'
    this.storeName = 'encrypted_keys'
    this.keyName = 'master_key'
    this.masterKey = null
    this.db = null
  }

  async initialize() {
    return ErrorHandler.withErrorHandling(async () => {
      // Initialize IndexedDB
      await this.initializeDB()
      
      // Get or create master key
      await this.initializeMasterKey()
      
      return Result.success()
    }, 'EncryptionService.initialize')
  }

  async initializeDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1)
      
      request.onerror = () => reject(new Error('Failed to open IndexedDB'))
      
      request.onsuccess = (event) => {
        this.db = event.target.result
        resolve()
      }
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result
        
        // Create object store for encrypted keys
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'provider' })
        }
        
        // Create object store for master key
        if (!db.objectStoreNames.contains('master_key')) {
          db.createObjectStore('master_key', { keyPath: 'id' })
        }
      }
    })
  }

  async initializeMasterKey() {
    try {
      // Try to load existing master key
      const storedKey = await this.getStoredMasterKey()
      
      if (storedKey) {
        this.masterKey = await crypto.subtle.importKey(
          'raw',
          storedKey,
          { name: 'AES-GCM' },
          false,
          ['encrypt', 'decrypt']
        )
      } else {
        // Generate new master key
        this.masterKey = await crypto.subtle.generateKey(
          { name: 'AES-GCM', length: 256 },
          true,
          ['encrypt', 'decrypt']
        )
        
        // Store the master key
        const exportedKey = await crypto.subtle.exportKey('raw', this.masterKey)
        await this.storeMasterKey(exportedKey)
      }
    } catch (error) {
      throw new Error(`Failed to initialize master key: ${error.message}`)
    }
  }

  async getStoredMasterKey() {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['master_key'], 'readonly')
      const store = transaction.objectStore('master_key')
      const request = store.get('master_key')
      
      request.onsuccess = () => {
        const result = request.result
        resolve(result ? result.keyData : null)
      }
      
      request.onerror = () => reject(new Error('Failed to retrieve master key'))
    })
  }

  async storeMasterKey(keyData) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['master_key'], 'readwrite')
      const store = transaction.objectStore('master_key')
      const request = store.put({ id: 'master_key', keyData })
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(new Error('Failed to store master key'))
    })
  }

  async encryptApiKey(apiKey, provider) {
    return ErrorHandler.withErrorHandling(async () => {
      if (!this.masterKey) {
        await this.initialize()
      }

      // Generate random IV
      const iv = crypto.getRandomValues(new Uint8Array(12))
      
      // Encrypt the API key
      const encodedKey = new TextEncoder().encode(apiKey)
      const encryptedData = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        this.masterKey,
        encodedKey
      )

      // Store encrypted data
      const encryptedEntry = {
        provider,
        encryptedData: Array.from(new Uint8Array(encryptedData)),
        iv: Array.from(iv),
        timestamp: Date.now()
      }

      await this.storeEncryptedKey(encryptedEntry)
      
      return Result.success({ provider, encrypted: true })
    }, `EncryptionService.encryptApiKey(${provider})`)
  }

  async decryptApiKey(provider) {
    return ErrorHandler.withErrorHandling(async () => {
      if (!this.masterKey || !this.db) {
        const initResult = await this.initialize()
        if (!initResult.isSuccess) {
          return Result.success(null) // Return null if encryption not available
        }
      }

      // Retrieve encrypted data
      const encryptedEntry = await this.getEncryptedKey(provider)
      
      if (!encryptedEntry) {
        return Result.success(null) // No key stored for this provider
      }

      // Decrypt the API key
      const encryptedData = new Uint8Array(encryptedEntry.encryptedData)
      const iv = new Uint8Array(encryptedEntry.iv)
      
      const decryptedData = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        this.masterKey,
        encryptedData
      )

      const apiKey = new TextDecoder().decode(decryptedData)
      
      return Result.success(apiKey)
    }, `EncryptionService.decryptApiKey(${provider})`)
  }

  async removeApiKey(provider) {
    return ErrorHandler.withErrorHandling(async () => {
      if (!this.db) {
        await this.initialize()
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([this.storeName], 'readwrite')
        const store = transaction.objectStore(this.storeName)
        const request = store.delete(provider)
        
        request.onsuccess = () => resolve(Result.success())
        request.onerror = () => reject(new Error('Failed to remove API key'))
      })
    }, `EncryptionService.removeApiKey(${provider})`)
  }

  async storeEncryptedKey(encryptedEntry) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite')
      const store = transaction.objectStore(this.storeName)
      const request = store.put(encryptedEntry)
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(new Error('Failed to store encrypted key'))
    })
  }

  async getEncryptedKey(provider) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readonly')
      const store = transaction.objectStore(this.storeName)
      const request = store.get(provider)
      
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(new Error('Failed to retrieve encrypted key'))
    })
  }

  async listStoredProviders() {
    return ErrorHandler.withErrorHandling(async () => {
      if (!this.db) {
        await this.initialize()
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([this.storeName], 'readonly')
        const store = transaction.objectStore(this.storeName)
        const request = store.getAllKeys()
        
        request.onsuccess = () => resolve(Result.success(request.result))
        request.onerror = () => reject(new Error('Failed to list providers'))
      })
    }, 'EncryptionService.listStoredProviders')
  }

  async clearAllKeys() {
    return ErrorHandler.withErrorHandling(async () => {
      if (!this.db) {
        await this.initialize()
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([this.storeName], 'readwrite')
        const store = transaction.objectStore(this.storeName)
        const request = store.clear()
        
        request.onsuccess = () => resolve(Result.success())
        request.onerror = () => reject(new Error('Failed to clear all keys'))
      })
    }, 'EncryptionService.clearAllKeys')
  }

  // Fallback to localStorage if IndexedDB fails
  async fallbackEncrypt(apiKey, provider) {
    try {
      // Simple base64 encoding as fallback (not secure, but better than plain text)
      const encoded = btoa(apiKey)
      localStorage.setItem(`win95_ai_key_${provider}`, encoded)
      return Result.success({ provider, encrypted: false, fallback: true })
    } catch (error) {
      return Result.error(`Fallback encryption failed: ${error.message}`)
    }
  }

  async fallbackDecrypt(provider) {
    try {
      const encoded = localStorage.getItem(`win95_ai_key_${provider}`)
      if (!encoded) return Result.success(null)
      
      const decoded = atob(encoded)
      return Result.success(decoded)
    } catch (error) {
      return Result.error(`Fallback decryption failed: ${error.message}`)
    }
  }

  // Check if Web Crypto API is supported
  isWebCryptoSupported() {
    return typeof crypto !== 'undefined' && 
           typeof crypto.subtle !== 'undefined' &&
           typeof indexedDB !== 'undefined'
  }

  // Get encryption status
  getStatus() {
    return {
      webCryptoSupported: this.isWebCryptoSupported(),
      masterKeyInitialized: !!this.masterKey,
      dbInitialized: !!this.db,
      fallbackMode: !this.isWebCryptoSupported()
    }
  }
}

export default EncryptionService