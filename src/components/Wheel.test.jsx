import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Wheel from "./Wheel";

describe("Wheel Component", () => {
  it("renders nothing when names array is empty", () => {
    const { container } = render(<Wheel names={[]} rotation={0} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders one slice per participant and truncates long names", () => {
    const names = ["John", "VeryLongParticipantNameHere"];
    const { container } = render(<Wheel names={names} rotation={0} />);

    expect(screen.getByText("John")).toBeInTheDocument();
    expect(screen.getByText("VeryLongPartic...")).toBeInTheDocument();
    expect(container.querySelectorAll("path")).toHaveLength(2);
  });

  it("applies the rotation transform style to the wheel SVG", () => {
    const { container } = render(
      <Wheel names={["Alice", "Bob"]} rotation={720} />
    );
    const svg = container.querySelector(".wheel-svg");
    expect(svg).toHaveStyle({ transform: "rotate(720deg)" });
  });

  it("rotates each name along its slice and keeps left-side labels upright", () => {
    const { container } = render(
      <Wheel names={["Top", "Right", "Bottom", "Left"]} rotation={0} />
    );
    const labels = container.querySelectorAll("text");

    expect(labels).toHaveLength(4);
    expect(labels[0].getAttribute("transform")).toMatch(/^rotate\(-45,/);
    expect(labels[1].getAttribute("transform")).toMatch(/^rotate\(45,/);
    expect(labels[2].getAttribute("transform")).toMatch(/^rotate\(315,/);
    expect(labels[3].getAttribute("transform")).toMatch(/^rotate\(405,/);
  });
});