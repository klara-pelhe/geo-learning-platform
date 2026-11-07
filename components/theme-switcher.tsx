"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Switch } from "@/components/ui/switch";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function ThemeSwitcher() {
  const { resolvedTheme, setTheme } = useTheme();
  // Keep server HTML and the first client render identical; next-themes applies
  // the saved palette before paint, then the switch becomes interactive.
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);

  return (
    <div className="theme-switcher">
      <Sun className="theme-sun" size={15} aria-hidden="true" />
      <Switch
        aria-label="Dark mode"
        title="Dark mode"
        checked={mounted && resolvedTheme === "dark"}
        disabled={!mounted}
        onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
      />
      <Moon className="theme-moon" size={15} aria-hidden="true" />
    </div>
  );
}
