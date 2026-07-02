import type { RouteBullet, SignConfig } from "../types";
import { stationSignSpecs } from "../data/designTokens";
import { escapeXml, fontSizeFor, splitMtaPlaqueName } from "./text";

type BulletLayout = {
  rows: RouteBullet[][];
  size: number;
  gap: number;
  rowStep: number;
  startX: number;
  startY: number;
  rowAlign: "left" | "right";
  textAvailableWidth: number;
  textBaseSize: number;
};

const chunkBullets = <T,>(items: T[], columns: number): T[][] => {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += columns) {
    rows.push(items.slice(index, index + columns));
  }
  return rows;
};

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

const textDensity = (lines: string[]): number => {
  const longestLine = Math.max(...lines.map((line) => line.length));
  const totalLength = lines.join(" ").length;
  return clamp((Math.max(longestLine, totalLength * 0.62) - 18) / 28, 0, 1);
};

const bulletCountScale = (bulletCount: number): number => clamp((bulletCount - 1) / 8, 0, 1);

const getBulletLayout = (
  config: SignConfig,
  lines: string[],
  width: number,
  height: number,
  ruleY: number,
): BulletLayout => {
  const bulletCount = config.routeBullets.length;
  const textX = width * 0.008;
  const longestLine = Math.max(...lines.map((line) => line.length));
  const shortText = lines.length === 1 && longestLine <= 22;
  const mediumText = lines.length === 1 && longestLine <= 32;
  const rightEdge = width - width * 0.008;
  const density = textDensity(lines);
  const countScale = bulletCountScale(bulletCount);
  const largeBulletRatio = 0.39 - density * 0.045 - countScale * 0.06;
  const compactBulletRatio = 0.205 - density * 0.012 - countScale * 0.018;

  if (bulletCount <= 0) {
    return {
      rows: [],
      size: 0,
      gap: 0,
      rowStep: 0,
      startX: rightEdge,
      startY: ruleY,
      rowAlign: "right",
      textAvailableWidth: width - textX * 2,
      textBaseSize: height * (0.36 - density * 0.045),
    };
  }

  if (bulletCount <= 4 && (shortText || lines.length === 2)) {
    const size = Math.min(height * largeBulletRatio, bulletCount === 1 ? height * 0.42 : 122);
    const gap = height * (0.038 - countScale * 0.006);
    const rows = [config.routeBullets];
    const blockWidth = bulletCount * size + Math.max(0, bulletCount - 1) * gap;
    return {
      rows,
      size,
      gap,
      rowStep: size,
      startX: rightEdge - blockWidth,
      startY: ruleY + height * 0.305,
      rowAlign: "left",
      textAvailableWidth: rightEdge - blockWidth - textX - width * 0.04,
      textBaseSize: height * (0.36 - density * 0.04 - countScale * 0.012),
    };
  }

  if (bulletCount <= 6 && mediumText) {
    const size = Math.min(height * compactBulletRatio, 76);
    const gap = height * (0.03 - countScale * 0.006);
    const rows = [config.routeBullets];
    return {
      rows,
      size,
      gap,
      rowStep: size,
      startX: textX,
      startY: ruleY + height * 0.58,
      rowAlign: "left",
      textAvailableWidth: width - textX * 2,
      textBaseSize: height * (0.315 - density * 0.035 - countScale * 0.012),
    };
  }

  const columns = bulletCount <= 8 ? Math.ceil(bulletCount / 2) : Math.min(6, Math.ceil(bulletCount / 2));
  const rows = chunkBullets(config.routeBullets, columns);
  const rowCount = rows.length;
  const gap = height * (0.026 - countScale * 0.004);
  const rowStepGap = height * (0.045 - countScale * 0.006);
  const sizeByHeight = (height - ruleY - height * 0.2 - Math.max(0, rowCount - 1) * rowStepGap) / rowCount;
  const size = Math.max(32, Math.min(height * compactBulletRatio, 70, sizeByHeight));
  const maxColumnsUsed = Math.max(...rows.map((row) => row.length));
  const blockWidth = maxColumnsUsed * size + Math.max(0, maxColumnsUsed - 1) * gap;

  return {
    rows,
    size,
    gap,
    rowStep: size + rowStepGap,
    startX: rightEdge - blockWidth,
    startY: ruleY + height * 0.235,
    rowAlign: "right",
    textAvailableWidth: rightEdge - blockWidth - textX - width * 0.05,
    textBaseSize: height * (0.335 - density * 0.045 - countScale * 0.018),
  };
};

export const renderMTAStationPanel = (config: SignConfig): string => {
  const { width, height } = config.dimensions;
  const spec = stationSignSpecs.mta;
  const stationName = config.stationName.trim() || "Station";
  const lines = splitMtaPlaqueName(stationName).slice(0, 2);
  const hasRoutes = config.routeBullets.length > 0;
  const leftInset = width * 0.008;
  const ruleY = height * 0.155;
  const textX = width * 0.008;
  const bulletLayout = getBulletLayout(config, lines, width, height, ruleY);
  const availableTextWidth = Math.max(width * 0.32, bulletLayout.textAvailableWidth);
  const fontSize = Math.min(
    fontSizeFor(stationName, bulletLayout.textBaseSize, height * spec.minFontRatio),
    availableTextWidth / Math.max(8, Math.max(...lines.map((line) => line.length))) * 1.72,
  );
  const lineHeight = fontSize * spec.lineHeightRatio;
  const firstTextY =
    hasRoutes && config.routeBullets.length <= 6 && lines.length === 1 && Math.max(...lines.map((line) => line.length)) <= 32
      ? ruleY + height * 0.32
      : ruleY + height * 0.29;

  const renderBullets = (): string =>
    bulletLayout.rows
      .map((row, rowIndex) =>
        row
          .map((bullet, index) => {
            const maxColumnsUsed = Math.max(...bulletLayout.rows.map((layoutRow) => layoutRow.length));
            const rowOffset =
              bulletLayout.rowAlign === "right"
                ? (maxColumnsUsed - row.length) * (bulletLayout.size + bulletLayout.gap)
                : 0;
            const cx = bulletLayout.startX + rowOffset + index * (bulletLayout.size + bulletLayout.gap) + bulletLayout.size / 2;
            const cy = bulletLayout.startY + rowIndex * bulletLayout.rowStep;
            return `<circle cx="${cx}" cy="${cy}" r="${bulletLayout.size / 2}" fill="${bullet.color}" /><text x="${cx}" y="${cy + bulletLayout.size * 0.015}" font-size="${bulletLayout.size * 0.56}" fill="${bullet.foreground}">${escapeXml(bullet.label)}</text>`;
          })
          .join("\n    "),
      )
      .join("\n    ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(stationName)} MTA-style station sign" shape-rendering="geometricPrecision">
  <rect width="${width}" height="${height}" fill="${spec.background}" />
  <rect x="0" y="${ruleY}" width="${width}" height="${Math.max(4, height * 0.025)}" fill="#F2F2F2" />
  <g font-family="${spec.fontFamily}" fill="#FFFFFF">
    ${lines
      .map(
        (line, index) =>
          `<text x="${textX}" y="${firstTextY + index * lineHeight}" font-size="${fontSize}" font-weight="${spec.fontWeight}">${escapeXml(line)}</text>`,
      )
      .join("\n    ")}
  </g>
  ${
    hasRoutes
      ? `<g font-family="${spec.fontFamily}" font-weight="${spec.fontWeight}" text-anchor="middle" dominant-baseline="central">
    ${renderBullets()}
  </g>`
      : ""
  }
</svg>`;
};
