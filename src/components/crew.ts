import { LitElement, css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { icons } from '../icons.js';
import { base, clamp, label, ratioColor } from '../styles/shared.js';

/**
 * Roster entry: avatar tile, name, and a small health bar. A good fit for
 * team lists, user menus, or any "person + status" row.
 *
 * @slot avatar - Image or glyph for the tile (defaults to a silhouette).
 * @slot - Secondary line (role, status).
 * @fires ftl-select - When clicked, if `selectable`.
 */
export class FtlCrew extends LitElement {
  static properties = {
    name: { type: String },
    health: { type: Number },
    maxHealth: { type: Number, attribute: 'max-health' },
    selected: { type: Boolean, reflect: true },
    selectable: { type: Boolean, reflect: true },
    status: { type: String, reflect: true },
  };

  declare name: string;
  declare health: number;
  declare maxHealth: number;
  declare selected: boolean;
  declare selectable: boolean;
  /** Optional state tag: `` | `away` | `injured` | `offline` */
  declare status: '' | 'away' | 'injured' | 'offline';

  constructor() {
    super();
    this.name = '';
    this.health = 100;
    this.maxHealth = 100;
    this.selected = false;
    this.selectable = false;
    this.status = '';
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: block;
        min-width: 180px;
      }
      .row {
        all: unset;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 6px 10px 6px 6px;
        background: var(--ftl-surface-sunken);
        border: 2px solid var(--ftl-line-dim);
        border-radius: var(--ftl-radius-sm);
        box-shadow: 0 0 0 2px var(--ftl-outline);
      }
      :host([selectable]) .row {
        cursor: pointer;
      }
      :host([selectable]) .row:hover,
      :host([selected]) .row {
        border-color: var(--ftl-accent);
        box-shadow:
          0 0 0 2px var(--ftl-outline),
          0 0 10px var(--ftl-accent-glow);
      }
      .row:focus-visible {
        outline: 2px solid var(--ftl-accent);
        outline-offset: 3px;
      }
      .tile {
        width: 40px;
        height: 40px;
        flex: none;
        display: grid;
        place-items: center;
        overflow: hidden;
        background: var(--ftl-surface-raised);
        border: 2px solid var(--ftl-line);
        border-radius: 3px;
        color: var(--ftl-line);
        font-size: 26px;
        line-height: 0;
      }
      ::slotted(img) {
        width: 100%;
        height: 100%;
        object-fit: cover;
        image-rendering: pixelated;
      }
      .info {
        flex: 1;
        min-width: 0;
      }
      .name {
        font-size: 1.2em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      :host([selected]) .name {
        color: var(--ftl-accent);
      }
      .sub {
        font-size: 0.8em;
        color: var(--ftl-text-dim);
      }
      .sub:not(.has) {
        display: none;
      }
      .hp {
        margin-top: 4px;
        height: 6px;
        background: var(--ftl-unpowered);
        box-shadow: 0 0 0 1px var(--ftl-outline);
      }
      .hp > div {
        height: 100%;
        transition: width 200ms ease-out;
      }
      :host([status='offline']) .row {
        opacity: 0.5;
      }
      :host([status='injured']) .tile {
        border-color: var(--ftl-red);
      }
      :host([status='away']) .tile {
        border-style: dashed;
      }
    `,
  ];

  private _hasSub = false;

  private _onClick() {
    if (!this.selectable) return;
    this.selected = !this.selected;
    this.dispatchEvent(
      new CustomEvent('ftl-select', { detail: { selected: this.selected }, bubbles: true, composed: true }),
    );
  }

  render() {
    const max = Math.max(1, this.maxHealth);
    const hp = clamp(this.health, 0, max);
    const ratio = hp / max;
    const body = html`
      <span class="tile"><slot name="avatar">${icons.crew}</slot></span>
      <span class="info">
        <div class="name label">${this.name}</div>
        <div class="sub ${this._hasSub ? 'has' : ''}">
          <slot
            @slotchange=${(e: Event) => {
              this._hasSub = (e.target as HTMLSlotElement)
                .assignedNodes({ flatten: true })
                .some((n) => n.nodeType === 1 || n.textContent?.trim());
              this.requestUpdate();
            }}
          ></slot>
        </div>
        <div
          class="hp"
          role="meter"
          aria-label="Health"
          aria-valuemin="0"
          aria-valuemax=${max}
          aria-valuenow=${hp}
        >
          <div style=${styleMap({ width: `${ratio * 100}%`, background: ratioColor(ratio) })}></div>
        </div>
      </span>
    `;
    return this.selectable
      ? html`<button class="row" aria-pressed=${this.selected ? 'true' : 'false'} @click=${this._onClick}>
          ${body}
        </button>`
      : html`<div class="row">${body}</div>${nothing}`;
  }
}
