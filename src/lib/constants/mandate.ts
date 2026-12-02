'use client';

import { useState, useEffect } from 'react';

export const DEFAULT_MANDATE = '2026–2027';

/**
 * Computes the academic club mandate string (e.g. "2026–2027").
 * Academic mandates roll over automatically every September 1st:
 * - Sep..Dec of year Y => "Y–(Y+1)"
 * - Jan..Aug of year Y => "(Y-1)–Y"
 */
export function computeMandateForDate(date: Date): string {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0 = Jan, 8 = Sep
  const startYear = month >= 8 ? year : year - 1;
  return `${startYear}–${startYear + 1}`;
}

/**
 * Client-safe hook that stays prerender-friendly (Next.js 16 Cache Components)
 * and automatically rolls over every September 1st.
 */
export function useCurrentMandate(): string {
  const [mandate, setMandate] = useState<string>(DEFAULT_MANDATE);

  useEffect(() => {
    setMandate(computeMandateForDate(new Date()));
  }, []);

  return mandate;
}
