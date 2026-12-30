import { fireEvent, render, screen } from "@testing-library/react";
import { icons } from "@/utils/icons";
import IconButton from "./IconButton.component";

describe("<IconButton />", () => {
  it.each(Object.keys(icons))("Draws the %s icon and is named by alt", (iconName) => {
    render(<IconButton iconName={iconName} alt="Sample" />);
    const icon = screen.getByRole("button", { name: "Sample" }).querySelector("svg");
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("Takes the icon's size in pixels", () => {
    const { container } = render(<IconButton iconName="x" alt="close" size="20" />);
    expect(container.querySelector("svg")).toHaveStyle({ width: "20px", height: "20px" });
  });

  it("Calls onClick", () => {
    const onClick = vi.fn();
    render(<IconButton iconName="x" alt="close" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("Draws no icon for a name it does not have", () => {
    const { container } = render(<IconButton iconName="unknown" alt="close" />);
    expect(container.querySelector("svg")).toBeNull();
  });
});
