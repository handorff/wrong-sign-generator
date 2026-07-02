import { describe, expect, it } from "vitest";
import { getLineToken, getRouteToken } from "./designTokens";
import { findStation, stationsByAgency } from "./stations";

describe("station data", () => {
  it("finds official station presets", () => {
    expect(findStation("mta-14-union-square")?.name).toBe("14 Street - Union Square");
    expect(findStation("mbta-park-street")?.routes).toContain("Green");
  });

  it("filters stations by agency", () => {
    expect(stationsByAgency("mta").every((station) => station.agency === "mta")).toBe(true);
    expect(stationsByAgency("mbta").every((station) => station.agency === "mbta")).toBe(true);
  });
});

describe("design tokens", () => {
  it("maps MBTA line colors", () => {
    expect(getLineToken("green").color).toBe("#00843D");
    expect(getLineToken("blue").foreground).toBe("#FFFFFF");
  });

  it("maps MTA route colors", () => {
    expect(getRouteToken("4").color).toBe("#00933C");
    expect(getRouteToken("N").foreground).toBe("#111111");
    expect(getRouteToken("L").foreground).toBe("#FFFFFF");
  });
});
