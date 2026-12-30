import { render, screen } from "@testing-library/react";
import Loader from "./Loader.component";

describe("<Loader />", () => {
  it("Says that something loads", () => {
    render(<Loader />);
    expect(screen.getByRole("status", { name: "Loading" })).toHaveStyle({ width: "1rem", height: "1rem" });
  });

  it("Takes a size and a color", () => {
    render(<Loader size="64px" color="red" />);
    expect(screen.getByRole("status")).toHaveStyle({ width: "64px", height: "64px", color: "rgb(255, 0, 0)" });
  });
});
