export type Agency = "mbta" | "mta" | "custom";

export type SignStyle = "mbta" | "mta";

export type Dimensions = {
  width: number;
  height: number;
};

export type StationPreset = {
  id: string;
  agency: Agency;
  name: string;
  lines: string[];
  routes?: string[];
  borough?: string;
};

export type SignConfig = {
  style: SignStyle;
  stationName: string;
  lineColor: string;
  routeBullets: RouteBullet[];
  dimensions: Dimensions;
  exportScale: number;
};

export type LineToken = {
  id: string;
  label: string;
  color: string;
  foreground: string;
};

export type RouteToken = {
  id: string;
  label: string;
  color: string;
  foreground: string;
};

export type RouteBullet = {
  label: string;
  color: string;
  foreground: string;
};
