import React from 'react';
import { VisualColor, VisualSymbol } from '../../types';
import {
  getAccessibleForegroundColor,
  getMedicationVisualAriaLabel,
} from '../../utils/visualTag';

export type MedicationVisualTagSize = 'idoso' | 'idoso-sm' | 'idoso-tile' | 'compact';

interface MedicationVisualTagProps {
  visualColor: VisualColor;
  visualSymbol: VisualSymbol;
  size?: MedicationVisualTagSize;
  testId?: string;
  className?: string;
}

/**
 * Unified CORAM visual identification tag for medications:
 * solid color background from the medication's configured color + geometric symbol + symbol textual label,
 * with automatic high-contrast foreground text and screen-reader color announcement.
 */
export const MedicationVisualTag: React.FC<MedicationVisualTagProps> = ({
  visualColor,
  visualSymbol,
  size = 'idoso',
  testId,
  className = '',
}) => {
  const foregroundColor = getAccessibleForegroundColor(visualColor.hex);
  const ariaLabel = getMedicationVisualAriaLabel(visualColor, visualSymbol);
  const title = `${visualSymbol.label} (${visualColor.name})`;

  if (size === 'idoso-tile') {
    return (
      <div
        data-testid={testId}
        aria-label={ariaLabel}
        title={title}
        className={`rounded-2xl p-3 flex flex-col items-center justify-center text-center shadow-xs ${className}`}
        style={{
          backgroundColor: visualColor.hex,
          color: foregroundColor,
        }}
      >
        <span
          aria-hidden="true"
          className="font-black leading-none text-3xl sm:text-4xl"
        >
          {visualSymbol.symbol}
        </span>
        <span className="mt-1.5 font-black coram-med-fixed-label">
          {visualSymbol.label}
        </span>
      </div>
    );
  }

  if (size === 'compact') {
    return (
      <span
        data-testid={testId}
        aria-label={ariaLabel}
        title={title}
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold leading-tight shadow-2xs max-w-full ${className}`}
        style={{
          backgroundColor: visualColor.hex,
          color: foregroundColor,
        }}
      >
        <span aria-hidden="true" className="text-sm leading-none shrink-0">
          {visualSymbol.symbol}
        </span>
        <span className="truncate">{visualSymbol.label}</span>
      </span>
    );
  }

  if (size === 'idoso-sm') {
    return (
      <span
        data-testid={testId}
        aria-label={ariaLabel}
        title={title}
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-extrabold shadow-2xs coram-med-fixed-tag max-w-full ${className}`}
        style={{
          backgroundColor: visualColor.hex,
          color: foregroundColor,
        }}
      >
        <span aria-hidden="true" className="coram-med-fixed-symbol-glyph shrink-0">
          {visualSymbol.symbol}
        </span>
        <span>{visualSymbol.label}</span>
      </span>
    );
  }

  return (
    <span
      data-testid={testId}
      aria-label={ariaLabel}
      title={title}
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-black shadow-xs coram-med-fixed-label max-w-full ${className}`}
      style={{
        backgroundColor: visualColor.hex,
        color: foregroundColor,
      }}
    >
      <span aria-hidden="true" className="coram-med-fixed-symbol-glyph shrink-0">
        {visualSymbol.symbol}
      </span>
      <span>{visualSymbol.label}</span>
    </span>
  );
};
