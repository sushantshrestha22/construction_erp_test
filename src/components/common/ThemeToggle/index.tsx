import { useTheme } from "@/hooks/useTheme"
import { Toggle } from "@Components/index"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  const isDark = theme === "dark"

  const handleToggle = (pressed: boolean) => {
    setTheme(pressed ? "dark" : "light")
  }

  return (
    <Toggle
      pressed={isDark}
      onPressedChange={handleToggle}
      aria-label="Toggle theme"
    >
      {isDark ? "Light" : "Dark"}
    </Toggle>
  )
}