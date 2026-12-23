export function sanitizeText(value: string, maxLength: number): string {
  let cleaned = "";
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code >= 32 && code !== 127) cleaned += char;
    if (cleaned.length >= maxLength) break;
  }
  return cleaned;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function formatDelta(current: number, previous: number | null): string {
  if (previous === null) return "Save a baseline to compare";
  const diff = current - previous;
  if (diff === 0) return "No change vs baseline";
  return diff > 0 ? `+${diff} vs baseline` : `${diff} vs baseline`;
}

export function heatLabel(heat: number): string {
  if (heat < 40) return "Gentle Shift";
  if (heat < 75) return "Bold Remix";
  return "Full Clean-Slate Overhaul";
}

export function heatShortLabel(heat: number): string {
  if (heat < 40) return "Incremental";
  if (heat < 75) return "Bold Remix";
  return "Full Clean Slate";
}
