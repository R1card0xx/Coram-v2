import React from 'react';
import { MedicationStripe } from '../../types';
import { getMedicationStripeLabel, sanitizeMedicationStripe } from '../../utils/rules';

interface MedicationStripeBadgeProps {
  stripe?: MedicationStripe;
  showWhenNone?: boolean;
}

export const MedicationStripeBadge: React.FC<MedicationStripeBadgeProps> = ({
  stripe,
  showWhenNone = false,
}) => {
  const normalized = sanitizeMedicationStripe(stripe);

  if (normalized === 'sem-tarja') {
    if (!showWhenNone) return null;
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-gray-50 border border-gray-200 text-[11px] font-semibold text-gray-600">
        <span className="h-2 w-2 rounded-xs bg-gray-300 shrink-0" aria-hidden="true" />
        <span>{getMedicationStripeLabel(normalized)}</span>
      </span>
    );
  }

  if (normalized === 'tarja-preta') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-neutral-100 border border-neutral-300 text-[11px] font-bold text-neutral-900">
        <span className="h-2 w-2 rounded-xs bg-neutral-900 shrink-0" aria-hidden="true" />
        <span>{getMedicationStripeLabel(normalized)}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-red-50/80 border border-red-200 text-[11px] font-bold text-red-800">
      <span className="h-2 w-2 rounded-xs bg-red-600 shrink-0" aria-hidden="true" />
      <span>{getMedicationStripeLabel(normalized)}</span>
    </span>
  );
};
