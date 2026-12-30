import { fireEvent, render, screen } from "@testing-library/react";
import Input from "./Input.component";

describe("<Input />", () => {
  it("Is named by its label", () => {
    render(<Input label="Task" placeholder="Add your task" />);
    expect(screen.getByRole("textbox", { name: "Task" })).toBeInTheDocument();
  });

  it("Is named by its placeholder when it has no label", () => {
    render(<Input placeholder="Add your task" />);
    expect(screen.getByRole("textbox", { name: "Add your task" })).toBeInTheDocument();
  });

  it("Keeps the id it is given", () => {
    render(<Input id="task" label="Task" />);
    expect(screen.getByLabelText("Task")).toHaveAttribute("id", "task");
  });

  it("Gives two inputs two ids", () => {
    render(<><Input label="One" /><Input label="Two" /></>);
    expect(screen.getByLabelText("One").id).not.toBe(screen.getByLabelText("Two").id);
  });

  it("Calls onChange", () => {
    const onChange = vi.fn();
    render(<Input label="Task" onChange={onChange} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Buy milk" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
