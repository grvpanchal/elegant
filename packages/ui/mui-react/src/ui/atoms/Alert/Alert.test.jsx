import { fireEvent, render, screen } from "@testing-library/react";
import Alert from "./Alert.component";

describe("<Alert />", () => {
  it("Announces the message", () => {
    render(<Alert show message="Saved" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Saved");
  });

  it("Draws nothing when show is false", () => {
    const { container } = render(<Alert show={false} message="Saved" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("Looks different for an error", () => {
    render(<Alert show variant="error" message="Failed" />);
    expect(screen.getByRole("alert")).toHaveClass("MuiAlert-colorError");
  });

  it("Closes, and says so", () => {
    const onCloseClick = vi.fn();
    render(<Alert show message="Saved" onCloseClick={onCloseClick} />);
    fireEvent.click(screen.getByRole("button", { name: "close" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(onCloseClick).toHaveBeenCalledTimes(1);
  });

  it("Closes without a handler", () => {
    render(<Alert show message="Saved" />);
    fireEvent.click(screen.getByRole("button", { name: "close" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("Follows the show prop", () => {
    const { rerender } = render(<Alert show={false} message="Saved" />);
    rerender(<Alert show message="Saved" />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
