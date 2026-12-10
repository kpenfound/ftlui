import { LitElement, css, html, nothing } from 'lit';
import { icons, type IconName } from '../icons.js';
import { base, label } from '../styles/shared.js';

/**
 * Inventory counter: glyph plus a number, like the scrap/fuel readout.
 * Turns red and blinks when `value` ≤ `low`.
 *
 * @slot icon - Custom glyph; replaces the built-in one.
 */
export class FtlResource extends LitElement {
  static properties = {
    kind: { type: String, reflect: true },
    value: { type: Number },
    label: { type: String },
    low: { type: Number },
  };

  /** Built-in glyph: `scrap` | `fuel` | `missiles` | `drones` (or any icon name). */
  declare kind: IconName | '';
  declare value: number;
  /** Visible caption under the number. Also used as the accessible name. */
  declare label: string;
  /** Threshold at or below which the counter shows a warning. */
  declare low: number | undefined;

  constructor() {
    super();
    this.kind = '';
    this.value = 0;
    this.label = '';
    this.low = undefined;
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 4px 12px 4px 8px;
        background: var(--ftl-surface-sunken);
        border: 2px solid var(--ftl-line);
        border-radius: var(--ftl-radius-sm);
        box-shadow: 0 0 0 2px var(--ftl-outline);
      }
      .icon {
        font-size: 22px;
        line-height: 0;
        color: var(--ftl-line);
      }
      :host([kind='scrap']) .icon {
        color: #e8c66a;
      }
      :host([kind='fuel']) .icon {
        color: #f0904a;
      }
      :host([kind='missiles']) .icon {
        color: #e86a5a;
      }
      :host([kind='drones']) .icon {
        color: #8ccfe8;
      }
      .text {
        display: flex;
        flex-direction: column;
      }
      .num {
        font-family: var(--ftl-font-mono);
        font-size: 1.6em;
        line-height: 0.9;
        font-variant-numeric: tabular-nums;
      }
      .cap {
        font-size: 0.75em;
        color: var(--ftl-text-dim);
      }
      :host([data-low]) {
        border-color: var(--ftl-red);
      }
      :host([data-low]) .num,
      :host([data-low]) .icon {
        color: var(--ftl-red);
        animation: blink 1s steps(2, start) infinite;
      }
      @keyframes blink {
        to {
          visibility: hidden;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([data-low]) .num,
        :host([data-low]) .icon {
          animation: none;
        }
      }
    `,
  ];

  protected updated() {
    const isLow = this.low !== undefined && this.value <= this.low;
    this.toggleAttribute('data-low', isLow);
  }

  render() {
    const glyph = this.kind && this.kind in icons ? icons[this.kind as IconName] : nothing;
    const name = this.label || this.kind || 'resource';
    return html`
      <span class="icon"><slot name="icon">${glyph}</slot></span>
      <span class="text" role="status" aria-label=${`${name}: ${this.value}`}>
        <span class="num">${this.value}</span>
        ${this.label ? html`<span class="cap label">${this.label}</span>` : nothing}
      </span>
    `;
  }
}
