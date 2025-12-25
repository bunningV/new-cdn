"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"
import { useEffect } from "react"
import { useUserSettings } from "@/contexts/user-settings-context"

function ThemeSync() {
  const { setTheme } = useTheme()
  const { settings } = useUserSettings()

  useEffect(() => {
    // Load theme from user settings when settings are available
    if (settings?.theme) {
      setTheme(settings.theme)
    }
  }, [settings?.theme, setTheme])

  return null
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      <ThemeSync />
      {children}
    </NextThemesProvider>
  )
}
