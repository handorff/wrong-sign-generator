import type { Dimensions, LineToken, RouteBullet, RouteToken, SignStyle } from "../types";

export const fontStacks = {
  transit: "Helvetica Neue, Helvetica, Arial, sans-serif",
  system: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
};

export const signDimensions: Record<string, Dimensions> = {
  platformWide: { width: 1920, height: 384 },
  platformStandard: { width: 1440, height: 360 },
  compact: { width: 960, height: 288 },
};

export const mbtaLines: LineToken[] = [
  { id: "green", label: "Green Line", color: "#00843D", foreground: "#FFFFFF" },
  { id: "red", label: "Red Line", color: "#DA291C", foreground: "#FFFFFF" },
  { id: "orange", label: "Orange Line", color: "#ED8B00", foreground: "#FFFFFF" },
  { id: "blue", label: "Blue Line", color: "#003DA5", foreground: "#FFFFFF" },
  { id: "silver", label: "Silver Line", color: "#7C878E", foreground: "#FFFFFF" },
];

export const mtaRoutes: RouteToken[] = [
  { id: "1", label: "1", color: "#EE352E", foreground: "#FFFFFF" },
  { id: "2", label: "2", color: "#EE352E", foreground: "#FFFFFF" },
  { id: "3", label: "3", color: "#EE352E", foreground: "#FFFFFF" },
  { id: "4", label: "4", color: "#00933C", foreground: "#FFFFFF" },
  { id: "5", label: "5", color: "#00933C", foreground: "#FFFFFF" },
  { id: "6", label: "6", color: "#00933C", foreground: "#FFFFFF" },
  { id: "7", label: "7", color: "#B933AD", foreground: "#FFFFFF" },
  { id: "A", label: "A", color: "#0039A6", foreground: "#FFFFFF" },
  { id: "C", label: "C", color: "#0039A6", foreground: "#FFFFFF" },
  { id: "E", label: "E", color: "#0039A6", foreground: "#FFFFFF" },
  { id: "B", label: "B", color: "#FF6319", foreground: "#FFFFFF" },
  { id: "D", label: "D", color: "#FF6319", foreground: "#FFFFFF" },
  { id: "F", label: "F", color: "#FF6319", foreground: "#FFFFFF" },
  { id: "M", label: "M", color: "#FF6319", foreground: "#FFFFFF" },
  { id: "G", label: "G", color: "#6CBE45", foreground: "#FFFFFF" },
  { id: "J", label: "J", color: "#996633", foreground: "#FFFFFF" },
  { id: "Z", label: "Z", color: "#996633", foreground: "#FFFFFF" },
  { id: "L", label: "L", color: "#A7A9AC", foreground: "#FFFFFF" },
  { id: "N", label: "N", color: "#FCCC0A", foreground: "#111111" },
  { id: "Q", label: "Q", color: "#FCCC0A", foreground: "#111111" },
  { id: "R", label: "R", color: "#FCCC0A", foreground: "#111111" },
  { id: "W", label: "W", color: "#FCCC0A", foreground: "#111111" },
  { id: "S", label: "S", color: "#808183", foreground: "#FFFFFF" },
];

export const stationSignSpecs: Record<
  SignStyle,
  {
    background: string;
    fontFamily: string;
    fontWeight: number;
    xPaddingRatio: number;
    yPaddingRatio: number;
    stationFontRatio: number;
    minFontRatio: number;
    lineHeightRatio: number;
    bulletRatio?: number;
    bulletGapRatio?: number;
    textCase: "uppercase" | "title";
  }
> = {
  mbta: {
    background: "line",
    fontFamily: fontStacks.transit,
    fontWeight: 700,
    xPaddingRatio: 0.08,
    yPaddingRatio: 0.18,
    stationFontRatio: 0.35,
    minFontRatio: 0.14,
    lineHeightRatio: 0.92,
    textCase: "uppercase",
  },
  mta: {
    background: "#000000",
    fontFamily: fontStacks.transit,
    fontWeight: 700,
    xPaddingRatio: 0.055,
    yPaddingRatio: 0.22,
    stationFontRatio: 0.24,
    minFontRatio: 0.12,
    lineHeightRatio: 0.94,
    bulletRatio: 0.26,
    bulletGapRatio: 0.035,
    textCase: "title",
  },
};

export const sourceNotes = [
  "MTA template: black field, Helvetica-family typography, and route bullets follow the NYCTA/MTA signage system conventions documented in the 1970 Graphics Standards Manual history and the 1989 Helvetica sign-manual transition.",
  "MTA route bullet colors follow the public subway route color families used across MTA maps and signs.",
  "MBTA template: rapid-transit line colors and the two-band replica metal station-sign format are based on MBTAgifts official replica sign examples.",
  "Exact pixel matching requires the agencies' current fabrication drawings and licensed production fonts; this app uses the requested system-font policy: Helvetica Neue, Helvetica, then Arial.",
];

export const getRouteToken = (routeId: string): RouteToken =>
  mtaRoutes.find((route) => route.id === routeId) ?? {
    id: routeId,
    label: routeId,
    color: "#111111",
    foreground: "#FFFFFF",
  };

export const getLineToken = (lineId: string): LineToken =>
  mbtaLines.find((line) => line.id === lineId) ?? mbtaLines[0];

export const routeIdsToBullets = (routeIds: string[]): RouteBullet[] =>
  routeIds.map((routeId) => {
    const route = getRouteToken(routeId);
    return {
      label: route.label,
      color: route.color,
      foreground: route.foreground,
    };
  });

export const lineIdsToBullets = (lineIds: string[]): RouteBullet[] =>
  lineIds.flatMap((lineId) => {
    if (lineId === "green") {
      return ["B", "C", "D", "E"].map((label) => ({
        label,
        color: getLineToken("green").color,
        foreground: "#FFFFFF",
      }));
    }

    const line = getLineToken(lineId);
    return {
      label: line.label.slice(0, 1).toUpperCase(),
      color: line.color,
      foreground: line.foreground,
    };
  });
