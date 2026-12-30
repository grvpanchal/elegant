import { render } from "@testing-library/react";
import Skeleton from "./Skeleton.component";

const draw = (props) => render(<Skeleton {...props} />).container.firstChild;

describe("<Skeleton />", () => {
  it("Is a line of text by default", () => {
    expect(draw()).toHaveClass("h-4", "w-full", "animate-pulse");
  });

  it("Takes a size", () => {
    expect(draw({ height: "24px", width: "50%" })).toHaveStyle({ height: "24px", width: "50%" });
  });

  it("Can be a circle", () => {
    const circle = draw({ variant: "circle", style: { margin: "4px" } });
    expect(circle).toHaveClass("rounded-full");
    expect(circle).toHaveStyle({ margin: "4px" });
  });
});
