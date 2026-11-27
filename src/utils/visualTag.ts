import { VisualColor, VisualSymbol } from '../types';

export const HIGH_CONTRAST_LIGHT_TEXT = '#FFFFFF' as const;
export const HIGH_CONTRAST_DARK_TEXT = '#112A24' as const;

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

/**
 * Parses a #RGB or #RRGGBB hex string into RGB channels (0-255).
 * Returns null if the input is not a valid hex color.
 */
export function parseHexColor(hex: string): RgbColor | null {
  if (typeof hex !== 'string') return null;
  const cleaned = hex.trim().replace(/^#/, '');

  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return { r, g, b };
  }

  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return { r, g, b };
  }

  return null;
}

function linearizeChannel(channel: number): number {
  const sRGB = channel / 255;
  return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
}

/**
 * Computes WCAG 2.1 relative luminance in the range [0, 1].
 */
export function getRelativeLuminance(hex: string): number {
  const rgb = parseHexColor(hex);
  if (!rgb) return 0;

  const r = linearizeChannel(rgb.r);
  const g = linearizeChannel(rgb.g);
  const b = linearizeChannel(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Computes WCAG 2.1 contrast ratio between two hex colors (1 to 21).
 */
export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Picks the higher-contrast foreground text color (#FFFFFF or #112A24)
 * for a given solid background hex color so medication visual tags stay
 * clearly legible across every configured color (including yellow, emerald, amber, blue, purple, red).
 */
export function getAccessibleForegroundColor(
  backgroundHex: string
): typeof HIGH_CONTRAST_LIGHT_TEXT | typeof HIGH_CONTRAST_DARK_TEXT {
  if (!parseHexColor(backgroundHex)) {
    return HIGH_CONTRAST_LIGHT_TEXT;
  }

  const contrastWithLight = getContrastRatio(backgroundHex, HIGH_CONTRAST_LIGHT_TEXT);
  const contrastWithDark = getContrastRatio(backgroundHex, HIGH_CONTRAST_DARK_TEXT);

  return contrastWithDark > contrastWithLight
    ? HIGH_CONTRAST_DARK_TEXT
    : HIGH_CONTRAST_LIGHT_TEXT;
}

/**
 * Builds an accessible label combining both symbol and color for assistive technologies
 * without repeating the color name as visible primary text.
 */
export function getMedicationVisualAriaLabel(
  visualColor: Pick<VisualColor, 'name'>,
  visualSymbol: Pick<VisualSymbol, 'label'>
): string {
  return `Identificação visual: símbolo ${visualSymbol.label}, cor ${visualColor.name}`;
}
