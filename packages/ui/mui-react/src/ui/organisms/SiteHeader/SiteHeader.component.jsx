import AppBar from "@mui/material/AppBar";
import Container from "@mui/material/Container";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import IconButton from "@/ui/atoms/IconButton/IconButton.component";

/** The bar stays at the top of the window. The second Toolbar keeps the page out from under it. */
export default function SiteHeader({ headerData, events }) {
  const { brandName, theme } = headerData;
  const isDark = theme === "dark";
  return (
    <>
      <AppBar>
        <Container maxWidth="sm">
          <Toolbar disableGutters>
            <Typography component="h1" variant="h6" sx={{ flexGrow: 1 }}>
              {brandName}
            </Typography>
            <IconButton
              alt={`Switch to ${isDark ? "light" : "dark"} theme`}
              iconName={isDark ? "sun" : "moon"}
              size="24"
              edge="end"
              onClick={() => events.onThemeChangeClick()}
            />
          </Toolbar>
        </Container>
      </AppBar>
      <Toolbar />
    </>
  );
}
