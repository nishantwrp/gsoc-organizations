import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react"

const STORAGE_KEY = "gsoc-orgs-theme"

const ThemeContext = createContext({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
})

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState("light")

  useEffect(() => {
    if (typeof window === "undefined") return

    const attrTheme = document.documentElement.getAttribute("data-theme")
    let initial =
      attrTheme === "dark" || attrTheme === "light" ? attrTheme : null

    if (!initial) {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        if (stored === "dark" || stored === "light") {
          initial = stored
        }
      } catch (e) {
        // Ignore storage errors
      }
    }

    if (!initial) {
      initial = window.matchMedia?.("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
    }

    document.documentElement.setAttribute("data-theme", initial)
    setThemeState(initial)

    const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)")
    const handleSystemChange = event => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        if (stored === "dark" || stored === "light") return
      } catch (e) {
        // Ignore storage errors
      }
      const next = event.matches ? "dark" : "light"
      document.documentElement.setAttribute("data-theme", next)
      setThemeState(next)
    }

    if (mediaQuery?.addEventListener) {
      mediaQuery.addEventListener("change", handleSystemChange)
      return () => mediaQuery.removeEventListener("change", handleSystemChange)
    }
  }, [])

  const setTheme = useCallback(nextTheme => {
    setThemeState(nextTheme)
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", nextTheme)
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme)
    } catch (e) {
      // Ignore storage errors
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState(prev => {
      const next = prev === "dark" ? "light" : "dark"
      if (typeof document !== "undefined") {
        document.documentElement.setAttribute("data-theme", next)
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, next)
      } catch (e) {
        // Ignore storage errors
      }
      return next
    })
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
