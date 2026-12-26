"use client"

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react"

export type ThemeMode = "light" | "dark"

const STORAGE_KEY = "gsoc-orgs-theme"

interface ThemeContextValue {
  theme: ThemeMode
  setTheme: (next: ThemeMode) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
})

const themeListeners = new Set<() => void>()

function readClientTheme(): ThemeMode {
  if (typeof document === "undefined") {
    return "light"
  }
  const attr = document.documentElement.getAttribute("data-theme")
  if (attr === "dark" || attr === "light") {
    return attr
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === "dark" || stored === "light") {
      return stored
    }
  } catch {
    // Ignore storage errors
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

function getServerTheme(): ThemeMode {
  return "light"
}

function subscribeToTheme(listener: () => void): () => void {
  themeListeners.add(listener)
  if (typeof window === "undefined") {
    return () => {
      themeListeners.delete(listener)
    }
  }

  const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)")
  const handleSystemChange = (event: MediaQueryListEvent) => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored === "dark" || stored === "light") return
    } catch {
      // Ignore storage errors
    }
    const next: ThemeMode = event.matches ? "dark" : "light"
    document.documentElement.setAttribute("data-theme", next)
    listener()
  }

  // "storage" only fires in the other open tabs, so this never echoes back
  const handleStorageChange = (event: StorageEvent) => {
    // A null key means the whole storage was cleared
    if (event.key !== STORAGE_KEY && event.key !== null) return
    const { newValue } = event
    const next: ThemeMode =
      newValue === "dark" || newValue === "light"
        ? newValue
        : mediaQuery?.matches
          ? "dark"
          : "light"
    document.documentElement.setAttribute("data-theme", next)
    listener()
  }

  mediaQuery?.addEventListener?.("change", handleSystemChange)
  window.addEventListener("storage", handleStorageChange)
  return () => {
    themeListeners.delete(listener)
    mediaQuery?.removeEventListener?.("change", handleSystemChange)
    window.removeEventListener("storage", handleStorageChange)
  }
}

function applyTheme(next: ThemeMode): void {
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", next)
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Ignore storage errors
  }
  themeListeners.forEach(listener => listener())
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    readClientTheme,
    getServerTheme
  )

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    applyTheme(nextTheme)
  }, [])

  const toggleTheme = useCallback(() => {
    const current = readClientTheme()
    applyTheme(current === "dark" ? "light" : "dark")
  }, [])

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext)
}
