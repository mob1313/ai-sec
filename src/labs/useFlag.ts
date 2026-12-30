import { useCallback } from 'react'
import { useProgress } from '../lib/progress-context'

export function useFlag(labId: string, total: number) {
  const { captureFlag } = useProgress()
  return useCallback((flag: string) => captureFlag(labId, flag, total), [captureFlag, labId, total])
}
