import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import AdminPage from "./AdminPage";
import * as api from "../services/api";

vi.mock("../services/api");

describe("AdminPage", () => {
  it("logs in and displays spinner, recipient, and wishlist gift columns", async () => {
    const user = userEvent.setup();

    api.getAdminResults.mockResolvedValue({
      totalParticipants: 10,
      completed: 1,
      pending: 9,
      results: [
        {
          timestamp: "2026-12-10T10:00:00.000Z",
          spinner: "John",
          partner: "Glenn",
          partnerWishlist: "Perfume or Cap"
        }
      ]
    });

    render(<AdminPage />);

    await user.type(screen.getByPlaceholderText("Admin password"), "secret123");
    await user.click(screen.getByRole("button", { name: /ENTER DASHBOARD/i }));

    expect(await screen.findByText("Exchange Gift Draw Monitor")).toBeInTheDocument();
    expect(screen.getByText("Wishlist Gift")).toBeInTheDocument();
    expect(screen.getByText("Glenn")).toBeInTheDocument();
    expect(screen.getByText("Perfume or Cap")).toBeInTheDocument();
  });
});