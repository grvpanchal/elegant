import { render, screen } from "@testing-library/react";
import Image from "./Image.component";

describe("<Image />", () => {
  it("Passes its props to the img", () => {
    render(<Image src="/cat.png" alt="A cat" width="40" />);
    const image = screen.getByRole("img", { name: "A cat" });
    expect(image).toHaveAttribute("src", "/cat.png");
    expect(image).toHaveAttribute("width", "40");
  });

  it("Is decoration when it has no alt", () => {
    const { container } = render(<Image src="/cat.png" />);
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });
});
