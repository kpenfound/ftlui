import { LitElement, css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { base, clamp, label, signal, type SignalColor } from '../styles/shared.js';

/**
 * Segmented horizontal meter in the style of a hull integrity bar.
 * With `color="auto"` it shifts green → yellow → red as the value drops.
 *
 * @slot label - Overrides the `label` attribute.
 * @csspart track - The segment track.
 * @csspart segment - Each segment.
 */
export class FtlBar extends LitElement {
  static properties = {
    value: { type: Number },
    max: { type: Number },
    segments: { type: Number },
    color: { type: String, reflect: true },
    label: { type: String },
    showValue: { type: Boolean, attribute: 'show-value' },
    size: { type: String, reflect: true },
  };

  declare value: number;
  declare max: number;
  /** Number of segments. Defaults to `max` when max ≤ 40, otherwise a continuous fill. Set 0 to force continuous. */
  declare segments: number | undefined;
  declare color: SignalColor;
  declare label: string;
  /** Show "value / max" beside the label. */
  declare showValue: boolean;
  /** `sm` | `md` | `lg` */
  declare size: 'sm' | 'md' | 'lg';

  constructor() {
    super();
    this.value = 0;
    this.max = 30;
    this.segments = undefined;
    this.color = 'auto';
    this.label = '';
    this.showValue = false;
    this.size = 'md';
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: block;
        --_h: 18px;
      }
      :host([size='sm']) {
        --_h: 10px;
      }
      :host([size='lg']) {
        --_h: 28px;
      }
      .top {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        margin-bottom: 4px;
        font-size: 1.1em;
      }
      .top:empty {
        display: none;
      }
      .value {
        font-family: var(--ftl-font-mono);
        font-size: 1.15em;
        color: var(--ftl-text-dim);
      }
      .track {
        display: flex;
        gap: 2px;
        height: var(--_h);
        padding: 3px;
        background: var(--ftl-surface-sunken);
        border: 2px solid var(--ftl-line);
        border-radius: var(--ftl-radius-sm);
        box-shadow: 0 0 0 2px var(--ftl-outline);
        box-sizing: content-box;
      }
      .seg {
        flex: 1;
        background: var(--ftl-unpowered);
        opacity: 0.55;
        transition: background var(--ftl-duration);
      }
      .seg.on {
        background: var(--_c);
        opacity: 1;
        box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.25);
      }
      .fill {
        height: 100%;
        background: var(--_c);
        box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.25);
        transition:
          width 240ms ease-out,
          background var(--ftl-duration);
      }
    `,
  ];

  render() {
    const max = Math.max(1, this.max);
    const value = clamp(this.value, 0, max);
    const ratio = value / max;
    const segs = this.segments ?? (max <= 40 ? max : 0);
    const c = signal(this.color, ratio);
    const lit = Math.round(ratio * segs);
    const hasTop = this.label || this.showValue;

    return html`
      ${hasTop
        ? html`<div class="top">
            <span class="label"><slot name="label">${this.label}</slot></span>
            ${this.showValue ? html`<span class="value">${value} / ${max}</span>` : nothing}
          </div>`
        : nothing}
      <div
        class="track"
        part="track"
        role="meter"
        aria-label=${this.label || 'meter'}
        aria-valuemin="0"
        aria-valuemax=${max}
        aria-valuenow=${value}
        style=${styleMap({ '--_c': c })}
      >
        ${segs > 0
          ? Array.from(
              { length: segs },
              (_, i) => html`<div class="seg ${i < lit ? 'on' : ''}" part="segment"></div>`,
            )
          : html`<div class="fill" style=${styleMap({ width: `${ratio * 100}%` })}></div>`}
      </div>
    `;
  }
}
