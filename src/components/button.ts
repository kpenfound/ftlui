import { LitElement, css, html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { base, label } from '../styles/shared.js';

/**
 * Hull-plate button. Light outline at rest, amber on hover, filled when pressed.
 *
 * @slot - Button text.
 * @slot icon - Leading icon.
 * @csspart control - The native button or anchor.
 * @fires click - Native click (suppressed while disabled).
 */
export class FtlButton extends LitElement {
  static formAssociated = true;

  static properties = {
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    pulse: { type: Boolean, reflect: true },
    type: { type: String },
    href: { type: String },
    target: { type: String },
  };

  /** `default` | `primary` (green, the "ready to go" action) | `danger` | `ghost` */
  declare variant: 'default' | 'primary' | 'danger' | 'ghost';
  /** `sm` | `md` | `lg` */
  declare size: 'sm' | 'md' | 'lg';
  declare disabled: boolean;
  /** Breathing glow to draw the eye, like a charged jump drive. */
  declare pulse: boolean;
  /** Form behavior when inside a `<form>`. */
  declare type: 'button' | 'submit' | 'reset';
  /** Renders as a link when set. */
  declare href: string;
  declare target: string;

  private _internals: ElementInternals;

  constructor() {
    super();
    this.variant = 'default';
    this.size = 'md';
    this.disabled = false;
    this.pulse = false;
    this.type = 'button';
    this.href = '';
    this.target = '';
    this._internals = this.attachInternals();
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: inline-block;
        --_line: var(--ftl-line);
        --_fg: var(--ftl-text);
        --_hover: var(--ftl-accent);
        --_glow: var(--ftl-accent-glow);
      }
      :host([variant='primary']) {
        --_line: var(--ftl-green);
        --_fg: var(--ftl-green);
        --_glow: var(--ftl-green-glow);
      }
      :host([variant='danger']) {
        --_line: var(--ftl-red);
        --_fg: var(--ftl-red);
        --_hover: var(--ftl-red);
        --_glow: var(--ftl-red-glow);
      }
      :host([variant='ghost']) {
        --_line: transparent;
      }
      .control {
        all: unset;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.45em;
        width: 100%;
        cursor: pointer;
        user-select: none;
        color: var(--_fg);
        background: var(--ftl-surface-raised);
        border: var(--ftl-border-width) solid var(--_line);
        border-radius: var(--ftl-radius);
        box-shadow:
          0 0 0 2px var(--ftl-outline),
          inset 0 -3px 0 rgb(0 0 0 / 0.35);
        padding: 0.42em 1.1em 0.36em;
        font-size: 1.3em;
        transition:
          color var(--ftl-duration),
          border-color var(--ftl-duration),
          background var(--ftl-duration),
          box-shadow var(--ftl-duration);
      }
      :host([variant='ghost']) .control {
        background: transparent;
        box-shadow: none;
      }
      :host([size='sm']) .control {
        font-size: 1.05em;
        padding: 0.32em 0.8em 0.26em;
        border-width: 2px;
      }
      :host([size='lg']) .control {
        font-size: 1.75em;
        padding: 0.4em 1.4em 0.34em;
      }
      .control:hover {
        color: var(--_hover);
        border-color: var(--_hover);
        box-shadow:
          0 0 0 2px var(--ftl-outline),
          inset 0 -3px 0 rgb(0 0 0 / 0.35),
          0 0 14px var(--_glow);
      }
      .control:active {
        color: var(--ftl-text-invert);
        background: var(--_hover);
        box-shadow:
          0 0 0 2px var(--ftl-outline),
          inset 0 3px 0 rgb(0 0 0 / 0.25);
      }
      .control:focus-visible {
        outline: 2px solid var(--ftl-accent);
        outline-offset: 4px;
      }
      :host([disabled]) .control {
        cursor: not-allowed;
        color: var(--ftl-text-dim);
        border-color: var(--ftl-line-dim);
        background: var(--ftl-surface-sunken);
        box-shadow: 0 0 0 2px var(--ftl-outline);
      }
      :host([pulse]:not([disabled])) .control {
        animation: pulse 1.4s ease-in-out infinite;
      }
      @keyframes pulse {
        50% {
          box-shadow:
            0 0 0 2px var(--ftl-outline),
            0 0 22px var(--_glow),
            inset 0 0 12px var(--_glow);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([pulse]) .control {
          animation: none;
        }
      }
      ::slotted(svg),
      ::slotted([slot='icon']) {
        width: 0.9em;
        height: 0.9em;
      }
    `,
  ];

  private _onClick(e: MouseEvent) {
    if (this.disabled) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    const form = this._internals.form;
    if (!form || this.href) return;
    if (this.type === 'submit') form.requestSubmit();
    if (this.type === 'reset') form.reset();
  }

  render() {
    const inner = html`<slot name="icon"></slot><span class="label"><slot></slot></span>`;
    if (this.href) {
      return html`<a
        class="control"
        part="control"
        href=${ifDefined(this.disabled ? undefined : this.href)}
        target=${this.target || '_self'}
        aria-disabled=${this.disabled ? 'true' : 'false'}
        @click=${this._onClick}
        >${inner}</a
      >`;
    }
    return html`<button
      class="control"
      part="control"
      type="button"
      ?disabled=${this.disabled}
      @click=${this._onClick}
    >
      ${inner}
    </button>`;
  }
}
