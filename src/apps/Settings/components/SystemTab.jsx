import { useState, useEffect, useCallback } from 'react'
import { useUserStore } from '@/stores'
import { useRecycleBinStore } from '@/stores'
import { Button } from '../../../components/shared/ui'
import { toast } from '@/utils'
import { dialogManager } from '../../../services/ui/dialogManager'
import {
  GroupBox,
  Legend,
  InfoGrid,
  InfoLabel,
  InfoValue,
  ProgressBarContainer,
  ProgressFill,
  ProgressText,
  ButtonRow
} from './StyledComponents'

function SystemTab() {
  const { currentUser } = useUserStore()
  const { emptyRecycleBin } = useRecycleBinStore()
  const [storageInfo, setStorageInfo] = useState(null)

  const calculateStorageInfo = useCallback(() => {
    try {
      // Get user data from localStorage
      const userData = localStorage.getItem(`win95_user_${currentUser?.id}`)
      if (!userData) {
        setStorageInfo(null)
        return
      }

      const userDataSize = new Blob([userData]).size
      const userDataKB = (userDataSize / 1024).toFixed(2)
      const userDataMB = (userDataSize / (1024 * 1024)).toFixed(2)

      // Parse user data to get file counts
      const parsedData = JSON.parse(userData)

      // Count files recursively
      const countFiles = (obj) => {
        let count = 0
        if (obj && typeof obj === 'object') {
          if (obj.type === 'file') {
            count++
          } else if (obj.children) {
            Object.values(obj.children).forEach(child => {
              count += countFiles(child)
            })
          }
        }
        return count
      }

      const fileCount = parsedData.fileSystem ? countFiles(parsedData.fileSystem) : 0
      const recycleBinCount = parsedData.recycleBin ? parsedData.recycleBin.length : 0

      // Estimate localStorage quota (usually 5-10MB)
      const estimatedQuotaMB = 10
      const percentageUsed = ((userDataSize / (estimatedQuotaMB * 1024 * 1024)) * 100).toFixed(1)

      setStorageInfo({
        sizeBytes: userDataSize,
        sizeKB: userDataKB,
        sizeMB: userDataMB,
        fileCount,
        recycleBinCount,
        percentageUsed: Math.min(parseFloat(percentageUsed), 100)
      })
    } catch (_error) {
      setStorageInfo(null)
    }
  }, [currentUser])

  useEffect(() => {
    calculateStorageInfo()
  }, [calculateStorageInfo])

  const handleEmptyRecycleBin = () => {
    if (!storageInfo || storageInfo.recycleBinCount === 0) {
      toast.info('Recycle Bin is already empty')
      return
    }

    dialogManager.confirm(
      'Empty Recycle Bin',
      `Are you sure you want to permanently delete ${storageInfo.recycleBinCount} item(s) from the Recycle Bin?\n\nThis action cannot be undone.`,
      () => {
        try {
          emptyRecycleBin()
          toast.success('Recycle Bin emptied successfully')
          // Recalculate storage after emptying
          setTimeout(calculateStorageInfo, 100)
        } catch (_error) {
          toast.error('Failed to empty Recycle Bin')
        }
      },
      () => {
        // Cancelled
      }
    )
  }

  const handleRefreshStats = () => {
    calculateStorageInfo()
    toast.info('Storage statistics refreshed')
  }

  return (
    <div>
      <GroupBox>
        <Legend>💾 Storage Information</Legend>
        {storageInfo ? (
          <>
            <InfoGrid>
              <InfoLabel>Total Size:</InfoLabel>
              <InfoValue>
                {storageInfo.sizeMB} MB ({storageInfo.sizeKB} KB)
              </InfoValue>

              <InfoLabel>Files:</InfoLabel>
              <InfoValue>{storageInfo.fileCount} file(s)</InfoValue>

              <InfoLabel>Recycle Bin:</InfoLabel>
              <InfoValue>{storageInfo.recycleBinCount} item(s)</InfoValue>
            </InfoGrid>

            <div style={{ marginTop: '16px' }}>
              <div style={{ fontSize: '11px', marginBottom: '4px', fontWeight: 'bold' }}>
                Storage Used:
              </div>
              <ProgressBarContainer>
                <ProgressFill $percentage={storageInfo.percentageUsed} />
                <ProgressText>
                  {storageInfo.percentageUsed}%
                </ProgressText>
              </ProgressBarContainer>
            </div>

            <ButtonRow style={{ marginTop: '16px' }}>
              <Button onClick={handleRefreshStats}>Refresh</Button>
            </ButtonRow>
          </>
        ) : (
          <InfoValue>No storage data available</InfoValue>
        )}
      </GroupBox>

      <GroupBox>
        <Legend>🗑️ Disk Cleanup</Legend>
        <InfoGrid>
          <InfoLabel>Recycle Bin:</InfoLabel>
          <InfoValue>
            {storageInfo?.recycleBinCount || 0} item(s) can be removed
          </InfoValue>
        </InfoGrid>
        <ButtonRow style={{ marginTop: '12px' }}>
          <Button
            onClick={handleEmptyRecycleBin}
            disabled={!storageInfo || storageInfo.recycleBinCount === 0}
          >
            Empty Recycle Bin
          </Button>
        </ButtonRow>
      </GroupBox>
    </div>
  )
}

export default SystemTab
