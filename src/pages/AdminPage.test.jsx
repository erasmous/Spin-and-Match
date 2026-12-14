import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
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
    expect(screen.getAllByText("Wishlist Gift")).toHaveLength(2);
    expect(screen.getByText("Giver (Spinner)").closest("th")).toBeInTheDocument();
    expect(screen.getByText("Recipient (Drawn Partner)").closest("th")).toBeInTheDocument();
    expect(screen.getByText("Glenn")).toBeInTheDocument();
    expect(screen.getByText("Perfume or Cap")).toBeInTheDocument();
  });
});