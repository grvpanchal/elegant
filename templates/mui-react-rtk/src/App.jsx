import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { Provider } from "react-redux";
import ConfigContainer from "@/containers/ConfigContainer";
import HomePage from "@/pages";
import store from "@/state";
import theme from "@/ui/theme";

export default function App() {
  return (
    <Provider store={store}>
      {/* Which theme is on is in the store, so Material UI keeps no copy of it in the browser. */}
      <ThemeProvider theme={theme} defaultMode="light" storageManager={null} noSsr>
        <CssBaseline />
        <ConfigContainer />
        <HomePage />
      </ThemeProvider>
    </Provider>
  );
}
