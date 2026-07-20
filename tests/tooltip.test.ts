import { describe, expect, it, vi } from "vitest";
import { getCountryTooltipPosition } from "../src/tooltip";

describe("getCountryTooltipPosition", () => {
  it("places the tooltip at the top-center of the country bounds", () => {
    const container = document.createElement("div");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 200 100");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M40 60 L80 60 L80 40 L40 40 Z");

    container.append(svg);
    svg.append(path);

    vi.spyOn(container, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 200, 100)
    );
    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 200, 100)
    );
    vi.spyOn(path, "getBBox").mockReturnValue(new DOMRect(40, 40, 40, 20));

    const position = getCountryTooltipPosition(
      path as SVGPathElement,
      container
    );

    expect(position).toEqual({ x: 60, y: 40 });
  });
});
