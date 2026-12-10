import { LitElement, css, html } from 'lit';
import { base } from '../styles/shared.js';

/**
 * One numbered option in an event dialog.
 *
 * @slot - Option text.
 * @csspart control - The native button.
 * @fires ftl-choose - Bubbles to the list. `detail.value` is this option's value.
 */
export class FtlChoice extends LitElement {
  static properties = {
    value: { type: String },
    variant: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    index: { type: Number },
  };

  declare value: string;
  /** `default` | `special` (blue, for options unlocked by something you have) | `danger` (red, for options that destroy something) */
  declare variant: 'default' | 'special' | 'danger';
  declare disabled: boolean;
  /** Set by the parent list; drives the "1." prefix. */
  declare index: number;

  constructor() {
    super();
    this.value = '';
    this.variant = 'default';
    this.disabled = false;
    this.index = 0;
  }

  static styles = [
    base,
    css`
      :host {
        display: block;
      }
      button {
        all: unset;
        box-sizing: border-box;
        display: flex;
        gap: 0.5em;
        width: 100%;
        padding: 3px 6px;
        cursor: pointer;
        color: var(--ftl-text);
        line-height: 1.35;
        border-radius: 2px;
      }
      :host([variant='special']) button {
        color: var(--ftl-blue);
      }
      :host([variant='danger']) button {
        color: var(--ftl-red);
      }
      button:hover,
      button:focus-visible {
        color: var(--ftl-accent);
        background: rgb(255 255 255 / 0.04);
        outline: none;
      }
      :host([variant='danger']) button:hover,
      :host([variant='danger']) button:focus-visible {
        color: var(--ftl-red);
        background: color-mix(in srgb, var(--ftl-red) 12%, transparent);
      }
      button:focus-visible {
        box-shadow: inset 2px 0 0 var(--ftl-accent);
      }
      :host([disabled]) button {
        cursor: not-allowed;
        color: var(--ftl-text-dim);
        background: none;
      }
      .n {
        flex: none;
        font-variant-numeric: tabular-nums;
      }
    `,
  ];

  choose() {
    if (this.disabled) return;
    this.dispatchEvent(
      new CustomEvent('ftl-choose', { detail: { value: this.value || String(this.index) }, bubbles: true, composed: true, cancelable: true }),
    );
  }

  focus(options?: FocusOptions) {
    this.renderRoot.querySelector('button')?.focus(options);
  }

  render() {
    return html`<button part="control" aria-disabled=${this.disabled ? 'true' : 'false'} @click=${this.choose}>
      <span class="n">${this.index}.</span><span><slot></slot></span>
    </button>`;
  }
}

/**
 * Numbered list of event choices. Number keys 1–9 pick an option while focus
 * is inside the list (or anywhere, with `global-keys`). Arrow keys move focus.
 *
 * @slot - `<ftl-choice>` elements.
 * @fires ftl-choose - `detail.value` of the picked choice.
 */
export class FtlChoiceList extends LitElement {
  static properties = {
    globalKeys: { type: Boolean, attribute: 'global-keys' },
  };

  /** Listen for number keys on the whole document. */
  declare globalKeys: boolean;

  constructor() {
    super();
    this.globalKeys = false;
  }

  static styles = [
    base,
    css`
      :host {
        display: block;
      }
      [role='list'] {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
    `,
  ];

  private get _choices(): FtlChoice[] {
    return [...this.querySelectorAll(':scope > ftl-choice')] as FtlChoice[];
  }

  private _number = () => {
    this._choices.forEach((c, i) => {
      c.index = i + 1;
      c.setAttribute('role', 'listitem');
    });
  };

  private _onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const choices = this._choices;
    if (/^[1-9]$/.test(e.key)) {
      const c = choices[Number(e.key) - 1];
      if (c) {
        e.preventDefault();
        c.choose();
      }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const active = choices.findIndex((c) => c === document.activeElement || c.matches(':focus-within'));
      const step = e.key === 'ArrowDown' ? 1 : -1;
      const next = choices[(active + step + choices.length) % choices.length];
      if (next) {
        e.preventDefault();
        next.focus();
      }
    }
  };

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('keydown', this._onKey);
    if (this.globalKeys) document.addEventListener('keydown', this._onKey);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this._onKey);
    document.removeEventListener('keydown', this._onKey);
  }

  protected updated(changed: Map<string, unknown>) {
    if (changed.has('globalKeys')) {
      document.removeEventListener('keydown', this._onKey);
      if (this.globalKeys && this.isConnected) document.addEventListener('keydown', this._onKey);
    }
  }

  render() {
    return html`<div role="list"><slot @slotchange=${this._number}></slot></div>`;
  }
}
