import type { SignConfig } from "../types";
import { renderMBTAStationPanel } from "./MBTAStationPanel";
import { renderMTAStationPanel } from "./MTAStationPanel";

export const renderSignSvg = (config: SignConfig): string =>
  config.style === "mbta" ? renderMBTAStationPanel(config) : renderMTAStationPanel(config);
