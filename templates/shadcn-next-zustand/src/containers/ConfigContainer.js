"use client";

import { useEffect } from "react";
import { useAppStore } from "@/utils/providers/StoreProvider";

/** Puts the theme on the page: theme.css has the dark colours under ".dark". */
export default function ConfigContainer() {
  const theme = useAppStore((state) => state.config.theme);
  useEffect(() => {
    document.body.classList.toggle("dark", theme === "dark");
  }, [theme]);
  return null;
}
