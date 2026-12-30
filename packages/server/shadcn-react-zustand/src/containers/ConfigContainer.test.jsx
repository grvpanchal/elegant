import { render } from "@testing-library/react";
import useStore from "@/state";
import ConfigContainer from "./ConfigContainer";

vi.mock("@/state", () => ({ default: vi.fn() }));

const draw = (theme) => {
  useStore.mockImplementation((selector) => selector({ config: { theme } }));
  return render(<ConfigContainer />);
};

describe("<ConfigContainer />", () => {
  afterEach(() => document.body.classList.remove("dark"));

  it("Draws nothing", () => {
    expect(draw("light").container).toBeEmptyDOMElement();
  });

  it("Puts the theme's class on the body, and takes it off again", () => {
    draw("dark");
    expect(document.body).toHaveClass("dark");
    draw("light");
    expect(document.body).not.toHaveClass("dark");
  });
});
