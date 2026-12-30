/*
 * Tells a slide from a scroll when a finger starts on a slider.
 *
 * The weights are a column of full-width sliders, so on a phone a reader often
 * starts to scroll with the thumb on one of them. Until the finger has moved
 * far enough the answer is "pending"; after that the direction with the longer
 * distance decides.
 */

export type TouchIntent = 'pending' | 'slide' | 'scroll';

export const TOUCH_SLOP = 8;

export const touchIntent = (dx: number, dy: number): TouchIntent => {
  const x = Math.abs(dx);
  const y = Math.abs(dy);
  if (x < TOUCH_SLOP && y < TOUCH_SLOP) return 'pending';
  return x > y ? 'slide' : 'scroll';
};
