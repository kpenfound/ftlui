import { LitElement, css, html } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { base, clamp, label } from '../styles/shared.js';

/**
 * Selectable slot card modeled on a weapon bay: power pips on the left,
 * a name, and a charge meter. Useful anywhere you need a toggleable card
 * with progress (jobs, uploads, cooldowns).
 *
 * @slot - Extra detail under the name.
 * @fires ftl-select - When toggled. `detail.selected` is the new state.
 */
export class FtlWeapon extends LitElement {
  static properties = {
    name: { type: String },
    power: { type: Number },
    powered: { type: Boolean, reflect: true },
    charge: { type: Number },
    selected: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    _hasDetail: { state: true },
  };

  declare _hasDetail: boolean;

  declare name: string;
  /** Power bars this slot needs. */
  declare power: number;
  declare powered: boolean;
  /** Charge progress, 0–1. At 1 the slot reads as ready. */
  declare charge: number;
  declare selected: boolean;
  declare disabled: boolean;

  constructor() {
    super();
    this.name = '';
    this.power = 1;
    this.powered = false;
    this.charge = 0;
    this.selected = false;
    this.disabled = false;
    this._hasDetail = false;
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: inline-block;
        min-width: 150px;
      }
      .card {
        all: unset;
        box-sizing: border-box;
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 4px 10px;
        width: 100%;
        padding: 8px 10px 8px 8px;
        cursor: pointer;
        background: var(--ftl-surface-sunken);
        border: 2px solid var(--ftl-line-dim);
        border-radius: var(--ftl-radius-sm);
        box-shadow: 0 0 0 2px var(--ftl-outline);
        transition:
          border-color var(--ftl-duration),
          box-shadow var(--ftl-duration);
      }
      .card:focus-visible {
        outline: 2px solid var(--ftl-accent);
        outline-offset: 3px;
      }
      :host([powered]) .card {
        border-color: var(--ftl-line);
      }
      :host([data-ready]) .card {
        border-color: var(--ftl-green);
        box-shadow:
          0 0 0 2px var(--ftl-outline),
          0 0 10px var(--ftl-green-glow);
      }
      .card:hover,
      :host([selected]) .card {
        border-color: var(--ftl-accent);
        box-shadow:
          0 0 0 2px var(--ftl-outline),
          0 0 12px var(--ftl-accent-glow);
      }
      :host([disabled]) .card {
        cursor: not-allowed;
        opacity: 0.55;
        border-color: var(--ftl-line-dim);
        box-shadow: 0 0 0 2px var(--ftl-outline);
      }
      .pips {
        grid-row: span 2;
        display: flex;
        flex-direction: column-reverse;
        justify-content: flex-start;
        gap: 2px;
      }
      .pip {
        width: 14px;
        height: 7px;
        border: 2px solid var(--ftl-line-dim);
      }
      :host([powered]) .pip {
        background: var(--ftl-green);
        border-color: var(--ftl-green);
      }
      .name {
        font-size: 1.15em;
        color: var(--ftl-text-dim);
        align-self: end;
      }
      :host([powered]) .name {
        color: var(--ftl-text);
      }
      :host([selected]) .name {
        color: var(--ftl-accent);
      }
      .detail {
        grid-column: 2;
        font-size: 0.8em;
        color: var(--ftl-text-dim);
      }
      .detail.empty {
        display: none;
      }
      .charge {
        height: 5px;
        background: var(--ftl-unpowered);
        align-self: start;
      }
      .charge > div {
        height: 100%;
        background: var(--ftl-line);
        transition: width 120ms linear;
      }
      :host([data-ready]) .charge > div {
        background: var(--ftl-green);
      }
    `,
  ];

  protected updated() {
    this.toggleAttribute('data-ready', this.powered && this.charge >= 1);
  }

  private _toggle() {
    if (this.disabled) return;
    this.selected = !this.selected;
    this.dispatchEvent(
      new CustomEvent('ftl-select', { detail: { selected: this.selected }, bubbles: true, composed: true }),
    );
  }

  render() {
    const charge = this.powered ? clamp(this.charge, 0, 1) : 0;
    const status = !this.powered ? 'unpowered' : charge >= 1 ? 'ready' : `charging ${Math.round(charge * 100)}%`;
    return html`<button
      class="card"
      aria-pressed=${this.selected ? 'true' : 'false'}
      aria-disabled=${this.disabled ? 'true' : 'false'}
      aria-label=${`${this.name}, ${status}`}
      @click=${this._toggle}
    >
      <div class="pips">${Array.from({ length: Math.max(1, this.power) }, () => html`<div class="pip"></div>`)}</div>
      <div class="name label">${this.name}</div>
      <div class="charge"><div style=${styleMap({ width: `${charge * 100}%` })}></div></div>
      <div class="detail ${this._hasDetail ? '' : 'empty'}">
        <slot
          @slotchange=${(e: Event) =>
            (this._hasDetail = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).some(
              (n) => n.nodeType === 1 || n.textContent?.trim(),
            ))}
        ></slot>
      </div>
    </button>`;
  }
}
