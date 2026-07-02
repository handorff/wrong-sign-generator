import type { SignConfig } from "../types";
import { stationSignSpecs } from "../data/designTokens";
import { escapeXml } from "./text";

const splitMbtaReplicaText = (stationName: string): { main: string; subtitle: string } => {
  const normalized = stationName.trim().replace(/\s+/g, " ");
  const separator = normalized.match(/\s+-\s+| - | \/ |\/| at /i);
  if (!separator?.index) {
    return { main: normalized, subtitle: "Station" };
  }

  return {
    main: normalized.slice(0, separator.index).trim(),
    subtitle: normalized.slice(separator.index + separator[0].length).trim(),
  };
};

const fitTextSize = (text: string, maxWidth: number, baseSize: number, minSize: number): number => {
  const approximateWidth = text.length * baseSize * 0.62;
  if (approximateWidth <= maxWidth) return baseSize;
  return Math.max(minSize, baseSize * (maxWidth / approximateWidth));
};

export const renderMBTAStationPanel = (config: SignConfig): string => {
  const { width, height } = config.dimensions;
  const spec = stationSignSpecs.mbta;
  const stationName = config.stationName.trim() || "Station";
  const { main, subtitle } = splitMbtaReplicaText(stationName);
  const mainText = main.toUpperCase();
  const subtitleText = subtitle.toUpperCase();
  const topHeight = height * 0.67;
  const bottomY = topHeight;
  const maxTextWidth = width * 0.84;
  const mainFontSize = fitTextSize(mainText, maxTextWidth, topHeight * 0.52, topHeight * 0.28);
  const subtitleFontSize = fitTextSize(subtitleText, maxTextWidth * 0.84, height * 0.16, height * 0.09);
  const mainY = topHeight * 0.66;
  const subtitleY = bottomY + (height - topHeight) * 0.62;
  const letterSpacing = 0;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(stationName)} MBTA-style station sign" shape-rendering="geometricPrecision">
  <rect width="${width}" height="${topHeight}" fill="${config.lineColor}" />
  <rect y="${bottomY}" width="${width}" height="${height - topHeight}" fill="#F5F5F1" />
  <g font-family="${spec.fontFamily}" font-weight="${spec.fontWeight}" fill="#FFFFFF" text-anchor="middle" letter-spacing="${letterSpacing}">
    <text x="${width / 2}" y="${mainY}" font-size="${mainFontSize}">${escapeXml(mainText)}</text>
  </g>
  <g font-family="${spec.fontFamily}" font-weight="${spec.fontWeight}" fill="#000000" text-anchor="middle" letter-spacing="${letterSpacing}">
    <text x="${width / 2}" y="${subtitleY}" font-size="${subtitleFontSize}">${escapeXml(subtitleText)}</text>
  </g>
</svg>`;
};
