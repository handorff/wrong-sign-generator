import type { Agency, StationPreset } from "../types";

export const stations: StationPreset[] = [
  { id: "mbta-park-street", agency: "mbta", name: "Park Street", lines: ["green"], routes: ["Green"] },
  { id: "mbta-union-square", agency: "mbta", name: "Union Square", lines: ["green"], routes: ["Green"] },
  { id: "mbta-harvard", agency: "mbta", name: "Harvard", lines: ["red"], routes: ["Red"] },
  { id: "mbta-downtown-crossing", agency: "mbta", name: "Downtown Crossing", lines: ["red", "orange"], routes: ["Red", "Orange"] },
  { id: "mbta-state", agency: "mbta", name: "State", lines: ["blue", "orange"], routes: ["Blue", "Orange"] },
  { id: "mbta-south-station", agency: "mbta", name: "South Station", lines: ["red", "silver"], routes: ["Red", "Silver"] },
  { id: "mbta-wonderland", agency: "mbta", name: "Wonderland", lines: ["blue"], routes: ["Blue"] },
  { id: "mbta-forest-hills", agency: "mbta", name: "Forest Hills", lines: ["orange"], routes: ["Orange"] },
  { id: "mta-14-union-square", agency: "mta", name: "14 Street - Union Square", lines: ["green"], routes: ["L", "N", "Q", "R", "4", "5", "6"], borough: "Manhattan" },
  { id: "mta-times-square", agency: "mta", name: "Times Square - 42nd Street", lines: ["red"], routes: ["1", "2", "3", "7", "N", "Q", "R", "W", "S"], borough: "Manhattan" },
  { id: "mta-grand-central", agency: "mta", name: "Grand Central - 42nd Street", lines: ["green"], routes: ["4", "5", "6", "7", "S"], borough: "Manhattan" },
  { id: "mta-atlantic", agency: "mta", name: "Atlantic Avenue - Barclays Center", lines: ["orange"], routes: ["2", "3", "4", "5", "B", "D", "N", "Q", "R"], borough: "Brooklyn" },
  { id: "mta-jackson-heights", agency: "mta", name: "Jackson Heights - Roosevelt Avenue", lines: ["blue"], routes: ["E", "F", "M", "R", "7"], borough: "Queens" },
  { id: "mta-coney-island", agency: "mta", name: "Coney Island - Stillwell Avenue", lines: ["orange"], routes: ["D", "F", "N", "Q"], borough: "Brooklyn" },
  { id: "mta-bleecker", agency: "mta", name: "Bleecker Street", lines: ["green"], routes: ["4", "6"], borough: "Manhattan" },
  { id: "mta-fulton", agency: "mta", name: "Fulton Street", lines: ["blue"], routes: ["2", "3", "4", "5", "A", "C", "J", "Z"], borough: "Manhattan" },
];

export const findStation = (id: string): StationPreset | undefined => stations.find((station) => station.id === id);

export const stationsByAgency = (agency: Agency): StationPreset[] =>
  stations.filter((station) => station.agency === agency);
