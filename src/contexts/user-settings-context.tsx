'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface UserSettings {
  theme?: string
  language?: string
  calendarType?: 'gregorian' | 'hijri'
  dateFormat?: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY/MM/DD'
  timeFormat?: '12h' | '24h'
  [key: string]: any // Allow other settings
}

interface UserSettingsContextType {
  settings: UserSettings | null
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

const UserSettingsContext = createContext<UserSettingsContextType | undefined>(undefined)

// Global cache to prevent multiple fetches
let settingsCache: {
  data: UserSettings | null
  timestamp: number
  promise: Promise<void> | null
} = {
  data: null,
  timestamp: 0,
  promise: null,
}

const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

export function UserSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<UserSettings | null>(settingsCache.data)
  const [loading, setLoading] = useState(!settingsCache.data)
  const [error, setError] = useState<Error | null>(null)

  const fetchSettings = async () => {
    // Check cache first
    const now = Date.now()
    if (settingsCache.data && (now - settingsCache.timestamp) < CACHE_DURATION) {
      setSettings(settingsCache.data)
      setLoading(false)
      return
    }

    // If there's already a fetch in progress, wait for it
    if (settingsCache.promise) {
      await settingsCache.promise
      if (settingsCache.data) {
        setSettings(settingsCache.data)
        setLoading(false)
      }
      return
    }

    // Start new fetch
    setLoading(true)
    setError(null)

    const fetchPromise = fetch('/api/user/settings')
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Failed to fetch settings')
        }
        const data = await res.json()
        const settingsData = data.settings || {}
        
        // Update cache
        settingsCache.data = settingsData
        settingsCache.timestamp = Date.now()
        settingsCache.promise = null
        
        setSettings(settingsData)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to load user settings:', err)
        setError(err)
        setLoading(false)
        settingsCache.promise = null
      })

    settingsCache.promise = fetchPromise
    await fetchPromise
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  const refetch = async () => {
    // Invalidate cache
    settingsCache.timestamp = 0
    await fetchSettings()
  }

  return (
    <UserSettingsContext.Provider value={{ settings, loading, error, refetch }}>
      {children}
    </UserSettingsContext.Provider>
  )
}

export function useUserSettings() {
  const context = useContext(UserSettingsContext)
  if (context === undefined) {
    throw new Error('useUserSettings must be used within a UserSettingsProvider')
  }
  return context
}

