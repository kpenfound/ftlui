import { LitElement, css, html, nothing } from 'lit';
import { base, clamp, label } from '../styles/shared.js';

/**
 * Stacked system-power meter. Bars fill from the bottom: powered (green),
 * ionized (blue), unpowered (hollow), damaged (red, taken from the top).
 *
 * Set `orientation="horizontal"` for an upgrade-screen row: icon and label on
 * the left, bars running left to right.
 *
 * @slot icon - Glyph shown under the stack, or before the label when horizontal.
 * @csspart bar - Each power bar.
 * @cssprop --ftl-power-bar-length - Long side of each bar (default 26px).
 * @cssprop --ftl-power-bar-thickness - Short side of each bar (default 9px).
 * @cssprop --ftl-power-label-width - Minimum label width when horizontal, to align rows.
 */
export class FtlPower extends LitElement {
  static properties = {
    capacity: { type: Number },
    power: { type: Number },
    damaged: { type: Number },
    ion: { type: Number },
    label: { type: String },
    orientation: { type: String, reflect: true },
    interactive: { type: Boolean, reflect: true },
    _hasIcon: { state: true },
  };

  declare _hasIcon: boolean;

  /** Total bars installed. */
  declare capacity: number;
  /** Bars currently powered. */
  declare power: number;
  /** Bars knocked out (counted from the top). */
  declare damaged: number;
  /** Powered bars locked by ion (counted from the top of the powered run). */
  declare ion: number;
  declare label: string;
  /** `vertical` | `horizontal` */
  declare orientation: 'vertical' | 'horizontal';
  /** Click a bar to set power to that level. Fires `ftl-change`. */
  declare interactive: boolean;

  constructor() {
    super();
    this.capacity = 4;
    this.power = 0;
    this.damaged = 0;
    this.ion = 0;
    this.label = '';
    this.orientation = 'vertical';
    this.interactive = false;
    this._hasIcon = false;
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        --_w: var(--ftl-power-bar-length, 26px);
        --_h: var(--ftl-power-bar-thickness, 9px);
      }
      /* Horizontal: icon, label, then bars left to right, like an upgrade row. */
      :host([orientation='horizontal']) {
        flex-direction: row;
        gap: 10px;
      }
      :host([orientation='horizontal']) .icon {
        order: -2;
      }
      :host([orientation='horizontal']) .name {
        order: -1;
        min-width: var(--ftl-power-label-width, auto);
        font-size: 1.1em;
        color: var(--ftl-text);
      }
      .stack {
        display: flex;
        flex-direction: column-reverse;
        gap: 3px;
      }
      :host([orientation='horizontal']) .stack {
        flex-direction: row;
      }
      .bar {
        width: var(--_w);
        height: var(--_h);
        border: 2px solid var(--ftl-line-dim);
        background: transparent;
        box-shadow: 0 0 0 1px var(--ftl-outline);
        padding: 0;
        transition:
          background var(--ftl-duration),
          border-color var(--ftl-duration);
      }
      :host([orientation='horizontal']) .bar {
        width: var(--_h);
        height: var(--_w);
      }
      .bar.on {
        background: var(--ftl-green);
        border-color: var(--ftl-green);
        box-shadow:
          0 0 0 1px var(--ftl-outline),
          0 0 6px var(--ftl-green-glow);
      }
      .bar.ion {
        background: var(--ftl-ion);
        border-color: var(--ftl-blue);
        box-shadow:
          0 0 0 1px var(--ftl-outline),
          0 0 8px var(--ftl-blue-glow);
      }
      .bar.dmg {
        background: var(--ftl-red);
        border-color: var(--ftl-red);
        background-image: repeating-linear-gradient(
          -45deg,
          transparent 0 3px,
          rgb(0 0 0 / 0.35) 3px 5px
        );
      }
      :host([interactive]) .bar {
        cursor: pointer;
      }
      :host([interactive]) .bar:not(.dmg):hover {
        border-color: var(--ftl-accent);
      }
      .icon {
        color: var(--ftl-text);
        font-size: 22px;
        line-height: 0;
      }
      :host([data-state='damaged']) .icon {
        color: var(--ftl-red);
      }
      :host([data-state='off']) .icon {
        color: var(--ftl-line-dim);
      }
      .icon:not(.has) {
        display: none;
      }
      .name {
        font-size: 0.85em;
        color: var(--ftl-text-dim);
      }
    `,
  ];

  private _set(level: number) {
    if (!this.interactive) return;
    const usable = Math.max(0, this.capacity - this.damaged);
    const next = clamp(level === this.power ? level - 1 : level, 0, usable);
    if (next === this.power) return;
    this.power = next;
    this.dispatchEvent(new CustomEvent('ftl-change', { detail: { power: next }, bubbles: true, composed: true }));
  }

  render() {
    const cap = Math.max(0, this.capacity);
    const dmg = clamp(this.damaged, 0, cap);
    const usable = cap - dmg;
    const pwr = clamp(this.power, 0, usable);
    const ion = clamp(this.ion, 0, pwr);
    this.dataset.state = dmg >= cap && cap > 0 ? 'damaged' : pwr === 0 ? 'off' : 'on';

    const bars = Array.from({ length: cap }, (_, i) => {
      let cls = '';
      if (i >= usable) cls = 'dmg';
      else if (i < pwr) cls = i >= pwr - ion ? 'ion' : 'on';
      return html`<button
        class="bar ${cls}"
        part="bar"
        tabindex=${this.interactive ? 0 : -1}
        aria-hidden=${this.interactive ? 'false' : 'true'}
        aria-label=${`Set power to ${i + 1}`}
        @click=${() => this._set(i + 1)}
      ></button>`;
    });

    return html`
      <div
        class="stack"
        role="meter"
        aria-label=${this.label || 'power'}
        aria-valuemin="0"
        aria-valuemax=${cap}
        aria-valuenow=${pwr}
        aria-valuetext=${`${pwr} of ${cap} powered${dmg ? `, ${dmg} damaged` : ''}${ion ? `, ${ion} ionized` : ''}`}
      >
        ${bars}
      </div>
      <div class="icon ${this._hasIcon ? 'has' : ''}">
        <slot
          name="icon"
          @slotchange=${(e: Event) =>
            (this._hasIcon = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0)}
        ></slot>
      </div>
      ${this.label ? html`<div class="name label">${this.label}</div>` : nothing}
    `;
  }
}
