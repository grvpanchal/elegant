import { fireEvent, render, screen } from "@testing-library/react";
import StoreProvider, { useAppStore } from "./StoreProvider";

function Theme() {
  const theme = useAppStore((state) => state.config.theme);
  const updateConfig = useAppStore((state) => state.updateConfig);
  return <button onClick={() => updateConfig({ theme: "dark" })}>{theme}</button>;
}

const themes = () => screen.getAllByRole("button").map((button) => button.textContent);

describe("<StoreProvider />", () => {
  it("Starts from the preloaded state", () => {
    render(<StoreProvider preloadedState={{ config: { theme: "dark" } }}><Theme /></StoreProvider>);
    expect(themes()).toEqual(["dark"]);
  });

  it("Gives each provider a store of its own", () => {
    render(<><StoreProvider><Theme /></StoreProvider><StoreProvider><Theme /></StoreProvider></>);
    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(themes()).toEqual(["dark", "light"]);
  });
});
