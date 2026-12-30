import { fireEvent, render, screen } from "@testing-library/react";
import TodoFilters from "./TodoFilters.component";

const filtersData = [
  { id: "all", label: "All", selected: true },
  { id: "done", label: "Completed", selected: false },
];

describe("<TodoFilters />", () => {
  it("Calls onTodoFilterUpdate with the filter's id", () => {
    const onTodoFilterUpdate = vi.fn();
    render(<TodoFilters filtersData={filtersData} events={{ onTodoFilterUpdate }} />);
    fireEvent.click(screen.getByRole("button", { name: "Completed" }));
    expect(onTodoFilterUpdate).toHaveBeenCalledExactlyOnceWith("done");
  });

  it("Shows skeletons while the filters load", () => {
    const { container } = render(<TodoFilters filtersData={{ isContentLoading: true }} events={{}} />);
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(3);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
