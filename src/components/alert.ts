import { LitElement, css, html, nothing } from 'lit';
import { icons } from '../icons.js';
import { base, label } from '../styles/shared.js';

/**
 * Status callout, from a quiet info strip up to a flashing hull-breach warning.
 * Use `banner` for a large centered alert (think PAUSED).
 *
 * @slot - Message.
 * @slot icon - Replaces the default glyph.
 */
export class FtlAlert extends LitElement {
  static properties = {
    variant: { type: String, reflect: true },
    heading: { type: String },
    blink: { type: Boolean, reflect: true },
    banner: { type: Boolean, reflect: true },
  };

  /** `info` | `success` | `warning` | `danger` */
  declare variant: 'info' | 'success' | 'warning' | 'danger';
  declare heading: string;
  /** Flash the border and heading. */
  declare blink: boolean;
  /** Big centered heading-only style. */
  declare banner: boolean;

  constructor() {
    super();
    this.variant = 'info';
    this.heading = '';
    this.blink = false;
    this.banner = false;
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: block;
        --_c: var(--ftl-blue);
      }
      :host([variant='success']) {
        --_c: var(--ftl-green);
      }
      :host([variant='warning']) {
        --_c: var(--ftl-yellow);
      }
      :host([variant='danger']) {
        --_c: var(--ftl-red);
      }
      .box {
        display: flex;
        gap: 12px;
        align-items: flex-start;
        padding: 10px 14px;
        background: color-mix(in srgb, var(--_c) 10%, var(--ftl-surface-sunken));
        border: 2px solid var(--_c);
        border-radius: var(--ftl-radius-sm);
        box-shadow: 0 0 0 2px var(--ftl-outline);
      }
      .icon {
        color: var(--_c);
        font-size: 20px;
        line-height: 0;
        padding-top: 2px;
      }
      .heading {
        color: var(--_c);
        font-size: 1.25em;
        margin-bottom: 2px;
      }
      .msg {
        line-height: 1.4;
      }
      :host([blink]) .box {
        animation: flash 0.9s steps(1) infinite;
      }
      @keyframes flash {
        50% {
          border-color: transparent;
          box-shadow:
            0 0 0 2px var(--ftl-outline),
            0 0 0 transparent;
        }
      }
      :host([blink]) .heading {
        animation: fade 0.9s steps(1) infinite;
      }
      @keyframes fade {
        50% {
          opacity: 0.35;
        }
      }
      :host([banner]) .box {
        justify-content: center;
        align-items: center;
        text-align: center;
        padding: 10px 40px;
        border-width: 3px;
        background: color-mix(in srgb, var(--_c) 14%, rgb(0 0 0 / 0.75));
      }
      :host([banner]) .heading {
        font-size: 2.6em;
        margin: 0;
        letter-spacing: 0.18em;
      }
      :host([banner]) .icon {
        display: none;
      }
      @media (prefers-reduced-motion: reduce) {
        :host([blink]) .box,
        :host([blink]) .heading {
          animation: none;
        }
      }
    `,
  ];

  render() {
    const role = this.variant === 'danger' || this.variant === 'warning' ? 'alert' : 'status';
    const glyph = this.variant === 'info' ? icons.bolt : this.variant === 'success' ? icons.check : icons.warning;
    return html`<div class="box" role=${role}>
      <span class="icon"><slot name="icon">${glyph}</slot></span>
      <div>
        ${this.heading ? html`<div class="heading label">${this.heading}</div>` : nothing}
        <div class="msg"><slot></slot></div>
      </div>
    </div>`;
  }
}
