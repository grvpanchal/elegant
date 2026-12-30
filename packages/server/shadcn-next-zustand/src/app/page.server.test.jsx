// @vitest-environment node
import { renderToString } from "react-dom/server";
import HomePage from "./page";
import Providers from "./providers";

describe("<HomePage /> on the server", () => {
  it("Answers with the page and skeletons for the todos, without a browser", () => {
    const html = renderToString(<Providers><HomePage /></Providers>);
    expect(html).toContain("Todo App");
    expect(html).toContain("Add your task");
    expect(html.match(/data-slot="skeleton"/g)).toHaveLength(3);
    expect(html).not.toContain("Nothing to display here");
  });
});
