import { useEffect } from "react";
import { useColorScheme } from "@mui/material/styles";
import { useSelector } from "react-redux";

/** Gives Material UI the theme that the store has. */
export default function ConfigContainer() {
  const theme = useSelector((state) => state.config.theme);
  const { setMode } = useColorScheme();
  useEffect(() => setMode(theme), [setMode, theme]);
  return null;
}
