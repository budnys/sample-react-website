import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ContactInfoCards } from "../ContactInfoCards";

describe("ContactInfoCards", () => {
  it("renders all three contact info cards", () => {
    render(<ContactInfoCards />);

    expect(screen.getByText("Email Us")).toBeInTheDocument();
    expect(screen.getByText("Location")).toBeInTheDocument();
    expect(screen.getByText("Follow Us")).toBeInTheDocument();
  });

  it("renders contact details content", () => {
    render(<ContactInfoCards />);

    expect(screen.getByText("family@adventures.com")).toBeInTheDocument();
    expect(screen.getByText("Currently exploring the world")).toBeInTheDocument();
    expect(screen.getByText("@OurFamilyAdventures")).toBeInTheDocument();
  });

  it("renders in a 3-column grid", () => {
    const { container } = render(<ContactInfoCards />);

    const grid = container.firstElementChild;
    expect(grid?.className).toContain("grid-cols-1");
    expect(grid?.className).toContain("md:grid-cols-3");
  });

  it("renders three card elements", () => {
    render(<ContactInfoCards />);

    const headings = screen.getAllByRole("heading", { level: 3 });
    expect(headings).toHaveLength(3);
  });
});
