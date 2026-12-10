import { svg } from 'lit';

/**
 * Original pixel-style glyphs (not taken from the game). All use currentColor
 * and a 16x16 grid with crisp edges so they scale cleanly at integer sizes.
 */
const wrap = (body: ReturnType<typeof svg>) => svg`
  <svg viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor"
       shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;

export const icons = {
  // Hex nut with a hole: salvage / currency.
  scrap: wrap(svg`
    <path d="M5 1h6l4 7-4 7H5L1 8z"/>
    <path fill="var(--ftl-surface-sunken, #000)" d="M6 6h4v4H6z"/>`),
  // Jerry can.
  fuel: wrap(svg`
    <path d="M4 2h5l1 1h2v2l1 1v9H3V5z"/>
    <path fill="var(--ftl-surface-sunken, #000)" d="M5 7h6v1H5zM5 10h6v1H5z"/>`),
  // Tapered warhead with fins.
  missiles: wrap(svg`
    <path d="M7 0h2l1 2v9l2 2v3h-2l-1-2H7l-1 2H4v-3l2-2V2z"/>
    <path fill="var(--ftl-surface-sunken, #000)" d="M7 4h2v2H7z"/>`),
  // Core with four rotor arms.
  drones: wrap(svg`
    <path d="M6 5h4v1h1v4h-1v1H6v-1H5V6h1z"/>
    <path d="M1 1h4v2H3v2H1zM11 1h4v4h-2V3h-2zM1 11h2v2h2v2H1zM13 11h2v4h-4v-2h2z"/>`),
  // Head and shoulders, used as the default crew avatar.
  crew: wrap(svg`
    <path d="M6 2h4v1h1v4h-1v1H6V7H5V3h1z"/>
    <path d="M4 9h8v1h1v1h1v4H2v-4h1v-1h1z"/>`),
  check: wrap(svg`<path d="M13 3h2v3h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H6v-1H5v-1H4V9H3V8H2V6h3v1h1v1h1v1h1V8h1V7h1V6h1V5h1V4h1z"/>`),
  close: wrap(svg`<path d="M2 2h3l3 3 3-3h3v3l-3 3 3 3v3h-3l-3-3-3 3H2v-3l3-3-3-3z"/>`),
  warning: wrap(svg`
    <path d="M7 1h2l7 14H0z"/>
    <path fill="var(--ftl-surface-sunken, #000)" d="M7 5h2v5H7zM7 11h2v2H7z"/>`),
  bolt: wrap(svg`<path d="M9 0h3L9 6h4L5 16l2-7H3z"/>`),
  shield: wrap(svg`<path d="M3 1h10l1 1v6l-2 4-4 3-4-3-2-4V2z"/>`),
  // Hollow ring: standing by, nothing running.
  standby: wrap(svg`<path fill-rule="evenodd" d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2zM6 5v1H5v4h1v1h4v-1h1V6h-1V5z"/>`),
  plus: wrap(svg`<path d="M6 2h4v4h4v4h-4v4H6v-4H2V6h4z"/>`),
  // Four plates: a set of things.
  grid: wrap(svg`<path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z"/>`),
};

export type IconName = keyof typeof icons;
