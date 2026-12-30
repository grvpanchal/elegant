import { fireEvent, render, screen } from "@testing-library/react";
import Button from "./Button.component";

describe("<Button />", () => {
  it("Shows its label and passes props on", () => {
    render(<Button data-testid="save" type="submit">Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "submit");
    expect(screen.getByTestId("save")).toBeInTheDocument();
  });

  it("Does not submit a form unless it is told to", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it.each([
    ["primary", "bg-primary"],
    ["outline", "border-border"],
    ["clear", "hover:bg-muted"],
    ["error", "text-destructive"],
    ["secondary", "bg-secondary"],
  ])("Draws the %s variant", (variant, className) => {
    render(<Button variant={variant}>Save</Button>);
    expect(screen.getByRole("button")).toHaveClass(className);
  });

  it("Shows a loader and cannot be clicked while it loads", () => {
    const onClick = vi.fn();
    render(<Button isLoading onClick={onClick}>Save</Button>);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByRole("button")).toBeDisabled();
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("Can be disabled without loading", () => {
    render(<Button disabled>Save</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
