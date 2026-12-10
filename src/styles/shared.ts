import { css } from 'lit';

/** Reset applied to every component's shadow root. */
export const base = css`
  :host {
    box-sizing: border-box;
    font-family: var(--ftl-font-body);
    font-size: var(--ftl-text-size);
    color: var(--ftl-text);
    -webkit-font-smoothing: none;
  }
  :host([hidden]) {
    display: none !important;
  }
  *,
  *::before,
  *::after {
    box-sizing: inherit;
  }
  :focus-visible {
    outline: 2px solid var(--ftl-accent);
    outline-offset: 3px;
  }
`;

/** The signature look: dark plate, bright rounded line, hard black outline. */
export const frame = css`
  .frame {
    background: var(--ftl-surface);
    border: var(--ftl-border-width) solid var(--ftl-line);
    border-radius: var(--ftl-radius);
    box-shadow:
      0 0 0 2px var(--ftl-outline),
      inset 0 0 0 2px rgb(0 0 0 / 0.45),
      0 6px 18px rgb(0 0 0 / 0.5);
  }
`;

/** Condensed caps used for headings, tabs and button text. */
export const label = css`
  .label {
    font-family: var(--ftl-font-display);
    text-transform: uppercase;
    letter-spacing: var(--ftl-label-tracking);
    line-height: 1;
  }
`;

/** Pick hull-style color for a 0..1 ratio, the way the game's hull bar shifts. */
export function ratioColor(ratio: number): string {
  if (ratio > 0.5) return 'var(--ftl-green)';
  if (ratio > 0.25) return 'var(--ftl-yellow)';
  return 'var(--ftl-red)';
}

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export type SignalColor = 'auto' | 'green' | 'yellow' | 'red' | 'blue' | 'purple' | 'accent';

export function signal(color: SignalColor, ratio: number): string {
  return color === 'auto' ? ratioColor(ratio) : `var(--ftl-${color})`;
}
