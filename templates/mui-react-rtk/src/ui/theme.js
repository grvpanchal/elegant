import "@fontsource-variable/roboto";
import { createTheme } from "@mui/material/styles";

/**
 * The theme, in SCARFS order: Spacing, Colors, Animations, Radii, Fonts, Shadows. The names are
 * the ones Material UI reads, and it makes a CSS variable of each: spacing is --mui-spacing. What
 * is not here keeps Material UI's own value. Storybook shows them all under "Foundation".
 * https://medium.com/@grvpanchal/the-online-scarfs-pattern-and-its-evolution-to-web-components-c1e086df3000
 */
export default createTheme({
  cssVariables: { colorSchemeSelector: "class" },

  // Spacing: sx={{ gap: 2 }} is two of these
  spacing: 8,

  // Colors
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#3b48a6" },
        secondary: { main: "#747681" },
        error: { main: "#c62f2f" },
        background: { default: "#ffffff", paper: "#ffffff" },
      },
    },
    dark: {
      palette: {
        primary: { main: "#a9b1ee" },
        secondary: { main: "#cccccc" },
        error: { main: "#ff7b7b" },
        background: { default: "#0b0b0e", paper: "#18181b" },
      },
    },
  },

  // Animations, in milliseconds
  transitions: { duration: { shortest: 150, short: 250, standard: 300 } },

  // Radii
  shape: { borderRadius: 6 },

  // Fonts
  typography: { fontFamily: '"Roboto Variable", Roboto, sans-serif', button: { textTransform: "none" } },

  // Shadows: Material UI has 25, one for each step a surface can be lifted. elevation={1} is the first.
});
