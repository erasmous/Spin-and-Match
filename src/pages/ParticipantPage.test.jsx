import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ParticipantPage from "./ParticipantPage";
import * as api from "../services/api";

vi.mock("../services/api");

function renderWithToken(query = "?token=valid-token") {
  return render(
    <MemoryRouter initialEntries={[`/spin${query}`]}>
      <Routes>
        <Route path="/spin" element={<ParticipantPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("ParticipantPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows Invalid invitation when token query param is missing", async () => {
    renderWithToken("");
    expect(await screen.findByText("Invalid invitation")).toBeInTheDocument();
    expect(screen.getByText("Invalid invitation link.")).toBeInTheDocument();
  });

  it("immediately shows partner and wishlist if participant already spun", async () => {
    api.getParticipant.mockResolvedValue({
      id: "P1",
      name: "John",
      status: "COMPLETED",
      names: ["John", "Mark", "Neil"],
      partner: "Mark",
      partnerWishlist: "Insulated Tumbler"
    });

    renderWithToken();

    expect(await screen.findByText("Mark")).toBeInTheDocument();
    expect(screen.getByText(/Insulated Tumbler/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /SPIN/i })).not.toBeInTheDocument();
  });

  it("spins the wheel and reveals the drawn partner and wishlist", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    api.getParticipant.mockResolvedValue({
      id: "P1",
      name: "John",
      status: "PENDING",
      names: ["John", "Mark", "Neil"],
      partner: null,
      partnerWishlist: null
    });

    api.spinWheel.mockResolvedValue({
      spinner: "John",
      partner: "Neil",
      partnerWishlist: "Bluetooth Earbuds"
    });

    renderWithToken();

    const spinBtn = await screen.findByRole("button", {
      name: /SPIN FOR EXCHANGE GIFT/i
    });
    await user.click(spinBtn);

    expect(api.spinWheel).toHaveBeenCalledWith("valid-token");

    // Fast-forward past the 4.2s deceleration + 0.6s reveal pause
    await vi.advanceTimersByTimeAsync(5200);

    await waitFor(() => {
      expect(screen.getByText("Neil")).toBeInTheDocument();
      expect(screen.getByText(/Bluetooth Earbuds/)).toBeInTheDocument();
    });

    vi.useRealTimers();
  });
});