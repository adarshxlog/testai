const CHART_COLORS = [
  "#06c9bc",
  "#2ec0f5",
  "#1dbbf9",
  "#62c1e5",
  "#20a7db",
  "#1c96c5",
  "#0dd3c9",
  "#49faf1",
  "#2cc5bd",
];

export const CHART_TEXT_MUTED = "#0779f2";
export const CHART_TEXT_SUBTLE = "#64748B";
export const CHART_GRID_STROKE = "rgba(148, 163, 184, 0.35)";

export const chartPalette = CHART_COLORS;

export const getChartColor = (index: number) =>
  CHART_COLORS[index % CHART_COLORS.length];

export const getChartGradient = (startIndex = 0, endIndex?: number) => {
  const start = getChartColor(startIndex);
  const end = getChartColor(
    typeof endIndex === "number" ? endIndex : startIndex + 1
  );
  return `linear-gradient(135deg, ${start}, ${end})`;
};

export const getChartFill = (index: number, alpha = 0.18) =>
  hexToRgba(getChartColor(index), alpha);

const hexToRgba = (hex: string, alpha: number) => {
  const sanitized = hex.replace("#", "");
  const bigint = parseInt(
    sanitized.length === 3
      ? sanitized
          .split("")
          .map((char) => `${char}${char}`)
          .join("")
      : sanitized,
    16
  );

  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

