import { fireEvent, render, screen } from "@testing-library/react";
import useStore from "@/state";
import SiteHeaderContainer from "./SiteHeaderContainer";

vi.mock("@/state", () => ({ default: vi.fn() }));

describe("<SiteHeaderContainer />", () => {
  it.each([["light", "dark"], ["dark", "light"]])("Goes from the %s theme to %s", (theme, next) => {
    const updateConfig = vi.fn();
    useStore.mockImplementation((selector) => selector({ config: { name: "Todo App", theme }, updateConfig }));
    render(<SiteHeaderContainer />);
    expect(screen.getByRole("heading", { name: "Todo App" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: `Switch to ${next} theme` }));
    expect(updateConfig).toHaveBeenCalledExactlyOnceWith({ theme: next });
  });
});
