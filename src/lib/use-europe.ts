/*
 * Loads the compact European city list (public/data/europe.json) the first
 * time the reader asks for Europe, and keeps it for the rest of the visit.
 */

import { useEffect, useState } from 'react';
import type { CompactCity } from './types';

let cached: CompactCity[] | null = null;

export type EuropeStatus = 'idle' | 'loading' | 'ready' | 'error';

export const useEurope = (wanted: boolean) => {
  const [cities, setCities] = useState<CompactCity[] | null>(cached);
  const [status, setStatus] = useState<EuropeStatus>(cached ? 'ready' : 'idle');

  useEffect(() => {
    if (!wanted || cached) return;
    let active = true;
    setStatus('loading');
    fetch('/data/europe.json')
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<CompactCity[]>;
      })
      .then((list) => {
        cached = list;
        if (active) {
          setCities(list);
          setStatus('ready');
        }
      })
      .catch(() => active && setStatus('error'));
    return () => {
      active = false;
    };
  }, [wanted]);

  return { cities, status };
};
