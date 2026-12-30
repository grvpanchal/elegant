import { useEffect } from "react";
import useStore from "@/state";

/** Puts the theme on the page: theme.css has the dark colours under ".dark". */
export default function ConfigContainer() {
  const theme = useStore((state) => state.config.theme);
  useEffect(() => {
    document.body.classList.toggle("dark", theme === "dark");
  }, [theme]);
  return null;
}
