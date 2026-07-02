import { describe, expect, it } from "vitest";
import type { SignConfig } from "../types";
import { lineIdsToBullets, routeIdsToBullets } from "../data/designTokens";
import { exportedPixelSize } from "./exportPng";
import { renderSignSvg } from "./renderSign";

const baseConfig: SignConfig = {
  style: "mbta",
  stationName: "14th Street - Union Square",
  lineColor: "#00843D",
  routeBullets: routeIdsToBullets(["4", "5", "6", "L"]),
  dimensions: { width: 1800, height: 420 },
  exportScale: 3,
};

describe("sign rendering", () => {
  it("renders MBTA-style SVG with expected dimensions and text", () => {
    const svg = renderSignSvg(baseConfig);
    expect(svg).toContain('width="1800"');
    expect(svg).toContain('height="420"');
    expect(svg).toContain("#00843D");
    expect(svg).toContain("14TH STREET");
    expect(svg).toContain("UNION SQUARE");
    expect(svg).toContain('fill="#F5F5F1"');
    expect(svg).not.toContain('font-family=""');
  });

  it("renders MBTA-style single names with a station lower band", () => {
    const svg = renderSignSvg({ ...baseConfig, stationName: "Maverick", lineColor: "#003DA5" });
    expect(svg).toContain("MAVERICK");
    expect(svg).toContain(">STATION</text>");
    expect(svg).toContain("#003DA5");
  });

  it("renders MTA-style SVG with route markers", () => {
    const svg = renderSignSvg({ ...baseConfig, style: "mta", stationName: "Park Street" });
    expect(svg).toContain('fill="#000000"');
    expect(svg).not.toContain('stroke="#FFFFFF"');
    expect(svg).toContain("Park Street Station");
    expect(svg).toContain('fill="#F2F2F2"');
    expect(svg).toContain(">4</text>");
    expect(svg).toContain(">L</text>");
  });

  it("preserves custom route bullet order and colors", () => {
    const svg = renderSignSvg({
      ...baseConfig,
      style: "mta",
      stationName: "Park Street",
      routeBullets: [
        { label: "B", color: "#00843D", foreground: "#FFFFFF" },
        { label: "C", color: "#00843D", foreground: "#FFFFFF" },
        { label: "D", color: "#00843D", foreground: "#FFFFFF" },
        { label: "E", color: "#00843D", foreground: "#FFFFFF" },
      ],
    });

    expect(svg.indexOf(">B</text>")).toBeLessThan(svg.indexOf(">C</text>"));
    expect(svg.indexOf(">C</text>")).toBeLessThan(svg.indexOf(">D</text>"));
    expect(svg.indexOf(">D</text>")).toBeLessThan(svg.indexOf(">E</text>"));
    expect(svg).toContain('fill="#00843D"');
  });

  it("maps MBTA line bullets to first letters except green branches", () => {
    expect(lineIdsToBullets(["red", "orange", "blue"]).map((bullet) => bullet.label)).toEqual(["R", "O", "B"]);
    expect(lineIdsToBullets(["green"]).map((bullet) => bullet.label)).toEqual(["B", "C", "D", "E"]);
  });

  it("uses a lower inline bullet row for six-route medium names", () => {
    const svg = renderSignSvg({
      ...baseConfig,
      style: "mta",
      stationName: "59 St-Lexington Av",
      routeBullets: routeIdsToBullets(["4", "5", "6", "N", "Q", "R"]),
    });

    const circleYs = Array.from(svg.matchAll(/<circle[^>]*cy="([^"]+)"/g), (match) => Number(match[1]));
    expect(new Set(circleYs).size).toBe(1);
    expect(circleYs[0]).toBeGreaterThan(280);
  });

  it("stacks many route bullets into rows", () => {
    const svg = renderSignSvg({
      ...baseConfig,
      style: "mta",
      stationName: "Atlantic Avenue - Barclays Center",
      routeBullets: routeIdsToBullets(["B", "D", "N", "Q", "R", "2", "3", "4", "5"]),
    });

    const circleYs = Array.from(svg.matchAll(/<circle[^>]*cy="([^"]+)"/g), (match) => Number(match[1]));
    expect(new Set(circleYs).size).toBeGreaterThan(1);
    expect(svg.indexOf(">B</text>")).toBeLessThan(svg.indexOf(">D</text>"));
    expect(svg.indexOf(">R</text>")).toBeLessThan(svg.indexOf(">2</text>"));
  });

  it("uses larger bullets for short one-route signs than long many-route signs", () => {
    const astor = renderSignSvg({
      ...baseConfig,
      style: "mta",
      stationName: "Astor Place",
      routeBullets: routeIdsToBullets(["6"]),
    });
    const atlantic = renderSignSvg({
      ...baseConfig,
      style: "mta",
      stationName: "Atlantic Avenue - Barclays Center",
      routeBullets: routeIdsToBullets(["B", "D", "N", "Q", "R", "2", "3", "4", "5"]),
    });

    const astorRadius = Number(astor.match(/<circle[^>]*r="([^"]+)"/)?.[1]);
    const atlanticRadius = Number(atlantic.match(/<circle[^>]*r="([^"]+)"/)?.[1]);
    const astorFont = Number(astor.match(/<text[^>]*font-size="([^"]+)"/)?.[1]);
    const atlanticFont = Number(atlantic.match(/<text[^>]*font-size="([^"]+)"/)?.[1]);

    expect(astorRadius).toBeGreaterThan(atlanticRadius);
    expect(astorRadius).toBeGreaterThan(72);
    expect(atlanticRadius).toBeGreaterThan(30);
    expect(astorFont).toBeGreaterThan(atlanticFont);
    expect(astorFont).toBeGreaterThan(112);
    expect(atlanticFont).toBeGreaterThan(86);
  });

  it("calculates export pixel dimensions from scale", () => {
    expect(exportedPixelSize(baseConfig)).toEqual({ width: 5400, height: 1260 });
  });
});
