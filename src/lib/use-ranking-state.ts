/*
 * The ranking state (scope, weights, size preference) kept in the address bar.
 *
 * The page is prerendered with the default weights; after hydration the state
 * is read from the URL, and every change is written back with replaceState, so
 * the link always reproduces the reader's ranking without adding a history
 * entry per slider step or asking the router to reload anything.
 */

import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_WEIGHTS, type SizePreference, type Weights } from './criteria';
import { parseWeights, weightsToParams } from './ranking';
import type { CriterionKey, Scope } from './types';

export type RankingState = { scope: Scope; weights: Weights; sizePreference: SizePreference };

export const defaultState = (scope: Scope): RankingState => ({
  scope,
  weights: DEFAULT_WEIGHTS,
  sizePreference: 'big',
});

export const stateFromSearch = (search: string, fallback: Scope = 'pl'): RankingState => {
  const params = new URLSearchParams(search);
  const asked = params.get('scope');
  return {
    scope: asked === 'eu' || asked === 'pl' ? asked : fallback,
    weights: parseWeights(params, DEFAULT_WEIGHTS),
    sizePreference: params.get('prefer') === 'small' ? 'small' : 'big',
  };
};

export const useRankingState = (fallback: Scope = 'pl') => {
  const [state, setState] = useState<RankingState>(() => defaultState(fallback));
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (window.location.search) setState(stateFromSearch(window.location.search, fallback));
  }, [fallback]);

  useEffect(() => {
    if (!touched) return;
    const params = weightsToParams(state.weights, state.scope, state.sizePreference);
    window.history.replaceState(window.history.state, '', `${window.location.pathname}?${params}`);
  }, [state, touched]);

  const update = useCallback((patch: Partial<RankingState>) => {
    setTouched(true);
    setState((current) => ({ ...current, ...patch }));
  }, []);

  const setWeight = useCallback(
    (key: CriterionKey, value: number) =>
      update({ weights: { ...state.weights, [key]: value } as Weights }),
    [state.weights, update],
  );

  const reset = useCallback(
    () => update({ weights: DEFAULT_WEIGHTS, sizePreference: 'big' }),
    [update],
  );

  return { state, update, setWeight, reset };
};
