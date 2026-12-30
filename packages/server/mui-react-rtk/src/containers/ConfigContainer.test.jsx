import { act, render } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { Provider } from "react-redux";
import store from "@/state";
import { updateConfig } from "@/state/config/config.actions";
import theme from "@/ui/theme";
import ConfigContainer from "./ConfigContainer";

describe("<ConfigContainer />", () => {
  it("Gives Material UI the store's theme, each time it changes", () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={theme} defaultMode="light" storageManager={null} noSsr>
          <ConfigContainer />
        </ThemeProvider>
      </Provider>,
    );
    expect(document.documentElement).toHaveClass("light");
    act(() => store.dispatch(updateConfig({ theme: "dark" })));
    expect(document.documentElement).toHaveClass("dark");
    act(() => store.dispatch(updateConfig({ theme: "light" })));
    expect(document.documentElement).toHaveClass("light");
    expect(document.documentElement).not.toHaveClass("dark");
  });
});
