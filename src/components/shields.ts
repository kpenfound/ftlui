import { LitElement, css, html } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { base, clamp } from '../styles/shared.js';

/**
 * Row of shield layers. Active layers glow blue; the next layer can show
 * recharge progress via `charge` (0–1).
 *
 * @csspart layer - Each shield pip.
 */
export class FtlShields extends LitElement {
  static properties = {
    layers: { type: Number },
    value: { type: Number },
    charge: { type: Number },
    label: { type: String },
  };

  declare layers: number;
  declare value: number;
  /** Recharge progress of the next layer, 0–1. */
  declare charge: number;
  declare label: string;

  constructor() {
    super();
    this.layers = 4;
    this.value = 0;
    this.charge = 0;
    this.label = 'Shields';
  }

  static styles = [
    base,
    css`
      :host {
        display: inline-block;
        --_size: 26px;
      }
      .row {
        display: flex;
        gap: 5px;
      }
      .pip {
        position: relative;
        width: var(--_size);
        height: calc(var(--_size) * 0.62);
        border-radius: 50% / 60%;
        border: 2px solid var(--ftl-line-dim);
        background: var(--ftl-surface-sunken);
        box-shadow: 0 0 0 1px var(--ftl-outline);
        overflow: hidden;
      }
      .pip.on {
        border-color: var(--ftl-blue);
        background: radial-gradient(circle at 40% 35%, #c9ecff 0 12%, var(--ftl-blue) 45%, #1677c4 100%);
        box-shadow:
          0 0 0 1px var(--ftl-outline),
          0 0 10px var(--ftl-blue-glow);
      }
      .pip .charge {
        position: absolute;
        inset: 0 auto 0 0;
        background: rgb(69 182 255 / 0.45);
        transition: width 200ms linear;
      }
    `,
  ];

  render() {
    const layers = Math.max(0, this.layers);
    const value = clamp(this.value, 0, layers);
    const charge = clamp(this.charge, 0, 1);
    return html`<div
      class="row"
      role="meter"
      aria-label=${this.label}
      aria-valuemin="0"
      aria-valuemax=${layers}
      aria-valuenow=${value}
    >
      ${Array.from({ length: layers }, (_, i) => {
        if (i < value) return html`<div class="pip on" part="layer"></div>`;
        if (i === value && charge > 0)
          return html`<div class="pip" part="layer"><div class="charge" style=${styleMap({ width: `${charge * 100}%` })}></div></div>`;
        return html`<div class="pip" part="layer"></div>`;
      })}
    </div>`;
  }
}
