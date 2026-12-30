import { render, screen } from "@testing-library/react";
import Layout from "./Layout.component";

describe("<Layout />", () => {
  it("Puts the page in the main landmark", () => {
    render(<Layout><p>Page content</p></Layout>);
    expect(screen.getByRole("main")).toHaveTextContent("Page content");
  });
});
