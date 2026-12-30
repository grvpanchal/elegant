import { fireEvent, render, screen } from "@testing-library/react";
import Link from "./Link.component";

describe("<Link />", () => {
  it("Is a link to its href", () => {
    render(<Link href="/about">About</Link>);
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
  });

  it("Says when it is the active one", () => {
    render(<Link isActive>About</Link>);
    expect(screen.getByRole("link")).toHaveAttribute("aria-current", "page");
  });

  it("Calls onClick", () => {
    const onClick = vi.fn((e) => e.preventDefault());
    render(<Link onClick={onClick}>About</Link>);
    fireEvent.click(screen.getByRole("link"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link")).not.toHaveAttribute("aria-current");
  });
});
