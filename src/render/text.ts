export const escapeXml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

export const titleToFileSlug = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "station-sign";

export const splitStationName = (name: string, maxLineLength = 24): string[] => {
  const normalized = name.trim().replace(/\s+/g, " ");
  if (normalized.length <= maxLineLength) {
    return [normalized];
  }

  const separators = [" - ", " / ", " at "];
  for (const separator of separators) {
    const index = normalized.indexOf(separator);
    if (index > 0) {
      return [
        normalized.slice(0, index).trim(),
        normalized.slice(index + separator.length).trim(),
      ].filter(Boolean);
    }
  }

  const words = normalized.split(" ");
  const lines = [""];
  for (const word of words) {
    const current = lines[lines.length - 1];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxLineLength && lines.length < 2) {
      lines.push(word);
    } else {
      lines[lines.length - 1] = candidate;
    }
  }

  return lines;
};

export const splitMtaPlaqueName = (name: string): string[] => {
  const normalized = name.trim().replace(/\s+/g, " ");
  const stationName = / station$/i.test(normalized) ? normalized : `${normalized} Station`;
  if (stationName.length <= 29) {
    return [stationName];
  }
  const separatorMatch = stationName.match(/\s+-\s+|-/);

  if (!separatorMatch?.index) {
    return splitStationName(stationName, 25).slice(0, 2);
  }

  const separatorIndex = separatorMatch.index;
  const separatorLength = separatorMatch[0].length;
  return [
    `${stationName.slice(0, separatorIndex).trim()}-`,
    stationName.slice(separatorIndex + separatorLength).trim(),
  ].filter(Boolean);
};

export const fontSizeFor = (name: string, base: number, min: number): number => {
  const length = name.trim().length;
  if (length <= 18) return base;
  if (length <= 30) return base * 0.84;
  if (length <= 44) return base * 0.7;
  return Math.max(min, base * 0.58);
};
