import { useCallback, useState } from 'react'
import { useAppLauncher, useFileSystem } from '../../BaseApp'
import { getAllApps } from '../../AppRegistry'
import { toast } from '@/utils'
import { commandMappings } from '../config/commandMappings'

export function useCommandExecution() {
  const { openFileWithApp, launchApp } = useAppLauncher()
  useFileSystem()
  const [isExecuting, setIsExecuting] = useState(false)

  const apps = getAllApps()

  const executeCommand = useCallback(
    async (cmd) => {
      if (!cmd || !cmd.trim()) return false

      setIsExecuting(true)
      const trimmedCommand = cmd.trim()

      try {
        // Try different execution methods

        // 1. Check if it's a mapped command
        const lowerCmd = trimmedCommand.toLowerCase()
        if (commandMappings[lowerCmd]) {
          await launchApp(commandMappings[lowerCmd])
          return true
        }

        // 2. Check if it's an exact app ID
        const app = apps.find((a) => a.id === lowerCmd)
        if (app) {
          await launchApp(app.id)
          return true
        }

        // 3. Check if it's an app name (case insensitive)
        const appByName = apps.find((a) => a.name.toLowerCase() === lowerCmd)
        if (appByName) {
          await launchApp(appByName.id)
          return true
        }

        // 4. Check if it's a file path
        if (
          trimmedCommand.includes('/') ||
          trimmedCommand.includes('\\') ||
          trimmedCommand.includes(':')
        ) {
          try {
            // Normalize path separators
            const normalizedPath = trimmedCommand.replace(/\\/g, '/')

            // Try to open as file
            await openFileWithApp(normalizedPath)
            return true
          } catch (_fileError) {
            // Error silently handled
          }
        }

        // 5. Try partial matches in app names
        const partialMatch = apps.find(
          (a) =>
            a.name.toLowerCase().includes(lowerCmd) ||
            a.id.toLowerCase().includes(lowerCmd)
        )
        if (partialMatch) {
          await launchApp(partialMatch.id)
          return true
        }

        // 6. Special system commands
        if (lowerCmd === 'help') {
          toast.system.helpInfo(
            `TM95 Run Dialog Help\n\nAvailable commands:\n• calc, calculator - Opens Calculator\n• notepad - Opens Notepad\n• find - Opens Find dialog\n• explorer, mycomputer - Opens My Computer\n• word, wordpad - Opens Word Processor\n• game, adventure - Opens AI Adventure\n\nYou can also:\n• Type file paths like C:/Documents/welcome.txt\n• Type partial app names\n• Use the Browse button to find files`
          )
          return true
        }

        // Command not found
        toast.system.commandExecuted(trimmedCommand, false)
        return false
      } catch (err) {
        toast.error(`Error executing '${trimmedCommand}': ${err.message}`)
        return false
      } finally {
        setIsExecuting(false)
      }
    },
    [apps, launchApp, openFileWithApp]
  )

  return { executeCommand, isExecuting }
}
