import { fireEvent, render, screen } from "@testing-library/react";
import SiteHeader from "./SiteHeader.component";

describe("<SiteHeader />", () => {
  it("Has the brand name as the page's heading", () => {
    render(<SiteHeader headerData={{ brandName: "Todo App", theme: "light" }} events={{}} />);
    expect(screen.getByRole("heading", { level: 1, name: "Todo App" })).toBeInTheDocument();
  });

  it.each([["light", "Switch to dark theme"], ["dark", "Switch to light theme"]])("On the %s theme the button says %s", (theme, name) => {
    const onThemeChangeClick = vi.fn();
    render(<SiteHeader headerData={{ brandName: "Todo App", theme }} events={{ onThemeChangeClick }} />);
    fireEvent.click(screen.getByRole("button", { name }));
    expect(onThemeChangeClick).toHaveBeenCalledExactlyOnceWith();
  });
});
