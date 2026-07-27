import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "./page";

describe("Home", () => {
  it("renders the project identity and non-affiliation notice", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { name: "Austin Municipal Updates Assistant" })).toBeTruthy();
    expect(screen.getByText(/not an official City of Austin service/i)).toBeTruthy();
  });
});

