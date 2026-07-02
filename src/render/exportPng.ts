import type { SignConfig } from "../types";
import { renderSignSvg } from "./renderSign";
import { titleToFileSlug } from "./text";

export const svgToDataUrl = (svg: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export const svgToObjectUrl = (svg: string): string =>
  URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));

export const exportedPixelSize = (config: SignConfig): { width: number; height: number } => ({
  width: Math.round(config.dimensions.width * config.exportScale),
  height: Math.round(config.dimensions.height * config.exportScale),
});

export const downloadSignPng = async (config: SignConfig): Promise<void> => {
  const svg = renderSignSvg(config);
  const image = new Image();
  const objectUrl = svgToObjectUrl(svg);
  const { width, height } = exportedPixelSize(config);

  await new Promise<void>((resolve, reject) => {
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve();
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unable to render SVG for export."));
    };
    image.src = objectUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas rendering is not available in this browser.");
  }

  context.drawImage(image, 0, 0, width, height);
  const pngUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = pngUrl;
  link.download = `${titleToFileSlug(config.stationName)}-${config.style}-style.png`;
  link.click();
};
