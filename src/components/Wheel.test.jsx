import { render, screen } from "@testing-library/react";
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
});