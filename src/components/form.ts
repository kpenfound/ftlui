import { LitElement, css, html, nothing, type PropertyDeclarations } from 'lit';
import { cssom } from '../styles/cssom.js';
import { live } from 'lit/directives/live.js';
import { icons } from '../icons.js';
import { base, clamp, label } from '../styles/shared.js';

/** Shared plumbing for form-associated controls. */
abstract class FormControl extends LitElement {
  static formAssociated = true;
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  protected _internals: ElementInternals;

  static properties: PropertyDeclarations = {
    name: { type: String },
    disabled: { type: Boolean, reflect: true },
  };

  declare name: string;
  declare disabled: boolean;

  constructor() {
    super();
    this.name = '';
    this.disabled = false;
    this._internals = this.attachInternals();
  }

  get form() {
    return this._internals.form;
  }

  protected _emit(type: 'input' | 'change') {
    this.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
  }

  formDisabledCallback(disabled: boolean) {
    this.disabled = disabled;
  }
}

/* ------------------------------------------------------------------ */

/**
 * Square checkbox, as on an options screen.
 * @slot - Label text.
 * @fires change
 */
export class FtlCheckbox extends FormControl {
  static properties = {
    checked: { type: Boolean, reflect: true },
    value: { type: String },
  };

  declare checked: boolean;
  declare value: string;
  private _initial = false;

  constructor() {
    super();
    this.checked = false;
    this.value = 'on';
  }

  static styles = [
    base,
    css`
      :host {
        display: inline-block;
      }
      label {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        cursor: pointer;
        user-select: none;
      }
      input {
        position: absolute;
        opacity: 0;
        width: 1px;
        height: 1px;
      }
      .box {
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        flex: none;
        background: var(--ftl-surface-sunken);
        border: 2px solid var(--ftl-line);
        border-radius: 3px;
        box-shadow: 0 0 0 2px var(--ftl-outline);
        color: var(--ftl-green);
        font-size: 15px;
        line-height: 0;
      }
      .box svg {
        visibility: hidden;
      }
      input:checked + .box svg {
        visibility: visible;
      }
      label:hover .box,
      input:focus-visible + .box {
        border-color: var(--ftl-accent);
      }
      label:hover {
        color: var(--ftl-accent);
      }
      input:focus-visible + .box {
        outline: 2px solid var(--ftl-accent);
        outline-offset: 3px;
      }
      :host([disabled]) label {
        cursor: not-allowed;
        color: var(--ftl-text-dim);
      }
      :host([disabled]) .box {
        border-color: var(--ftl-line-dim);
        color: var(--ftl-line-dim);
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this._initial = this.checked;
  }

  formResetCallback() {
    this.checked = this._initial;
  }

  protected willUpdate() {
    this._internals.setFormValue(this.checked ? this.value : null);
  }

  private _onChange(e: Event) {
    this.checked = (e.target as HTMLInputElement).checked;
    this._emit('change');
  }

  render() {
    return html`<label>
      <input
        type="checkbox"
        .checked=${live(this.checked)}
        ?disabled=${this.disabled}
        @change=${this._onChange}
      /><span class="box">${icons.check}</span><span><slot></slot></span>
    </label>`;
  }
}

/* ------------------------------------------------------------------ */

/**
 * Two-state ON/OFF switch, styled as a pair of segment buttons.
 * @slot - Label text.
 * @fires change
 */
export class FtlToggle extends FormControl {
  static properties = {
    checked: { type: Boolean, reflect: true },
    onLabel: { type: String, attribute: 'on-label' },
    offLabel: { type: String, attribute: 'off-label' },
  };

  declare checked: boolean;
  declare onLabel: string;
  declare offLabel: string;
  private _initial = false;

  constructor() {
    super();
    this.checked = false;
    this.onLabel = 'On';
    this.offLabel = 'Off';
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        gap: 12px;
      }
      button {
        all: unset;
        display: inline-flex;
        cursor: pointer;
        border: 2px solid var(--ftl-line);
        border-radius: var(--ftl-radius-sm);
        box-shadow: 0 0 0 2px var(--ftl-outline);
        overflow: hidden;
        background: var(--ftl-surface-sunken);
      }
      button:focus-visible {
        outline: 2px solid var(--ftl-accent);
        outline-offset: 3px;
      }
      button:hover {
        border-color: var(--ftl-accent);
      }
      .seg {
        padding: 5px 12px 3px;
        font-size: 1.1em;
        color: var(--ftl-text-dim);
        min-width: 3.2em;
        text-align: center;
      }
      :host([checked]) .on {
        background: var(--ftl-green);
        color: var(--ftl-text-invert);
      }
      :host(:not([checked])) .off {
        background: var(--ftl-line);
        color: var(--ftl-text-invert);
      }
      :host([disabled]) button {
        cursor: not-allowed;
        opacity: 0.5;
        border-color: var(--ftl-line-dim);
      }
      .text:empty {
        display: none;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this._initial = this.checked;
  }

  formResetCallback() {
    this.checked = this._initial;
  }

  protected willUpdate() {
    this._internals.setFormValue(this.checked ? 'on' : null);
  }

  private _toggle() {
    if (this.disabled) return;
    this.checked = !this.checked;
    this._emit('change');
  }

  render() {
    return html`
      <button
        role="switch"
        aria-checked=${this.checked ? 'true' : 'false'}
        aria-labelledby="text"
        ?disabled=${this.disabled}
        @click=${this._toggle}
      >
        <span class="seg on label">${this.onLabel}</span><span class="seg off label">${this.offLabel}</span>
      </button>
      <span class="text" id="text"><slot></slot></span>
    `;
  }
}

/* ------------------------------------------------------------------ */

/**
 * Range input drawn as a row of power segments.
 * @fires input
 * @fires change
 */
export class FtlSlider extends FormControl {
  static properties = {
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    label: { type: String },
    showValue: { type: Boolean, attribute: 'show-value' },
  };

  declare value: number;
  declare min: number;
  declare max: number;
  declare step: number;
  declare label: string;
  declare showValue: boolean;
  private _initial = 0;

  constructor() {
    super();
    this.value = 5;
    this.min = 0;
    this.max = 10;
    this.step = 1;
    this.label = '';
    this.showValue = false;
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: block;
      }
      .top {
        display: flex;
        justify-content: space-between;
        margin-bottom: 6px;
        font-size: 1.1em;
      }
      .val {
        font-family: var(--ftl-font-mono);
        color: var(--ftl-text-dim);
        font-size: 1.15em;
      }
      .wrap {
        position: relative;
        padding: 3px;
        background: var(--ftl-surface-sunken);
        border: 2px solid var(--ftl-line);
        border-radius: var(--ftl-radius-sm);
        box-shadow: 0 0 0 2px var(--ftl-outline);
      }
      .wrap:hover,
      .wrap:focus-within {
        border-color: var(--ftl-accent);
      }
      .wrap:has(input:focus-visible) {
        outline: 2px solid var(--ftl-accent);
        outline-offset: 3px;
      }
      .segs {
        display: flex;
        gap: 3px;
        height: 16px;
      }
      .seg {
        flex: 1;
        background: var(--ftl-unpowered);
        opacity: 0.55;
      }
      .seg.on {
        background: var(--ftl-green);
        opacity: 1;
      }
      .fill {
        height: 100%;
        background: var(--ftl-green);
      }
      input {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        opacity: 0;
        cursor: pointer;
      }
      :host([disabled]) .wrap {
        opacity: 0.5;
        border-color: var(--ftl-line-dim);
      }
      :host([disabled]) input {
        cursor: not-allowed;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this._initial = this.value;
  }

  formResetCallback() {
    this.value = this._initial;
  }

  protected willUpdate() {
    this._internals.setFormValue(String(this.value));
  }

  private _onInput(e: Event) {
    this.value = Number((e.target as HTMLInputElement).value);
    this._emit('input');
  }

  render() {
    const span = Math.max(1e-9, this.max - this.min);
    const v = clamp(this.value, this.min, this.max);
    const ratio = (v - this.min) / span;
    const count = Math.round(span / (this.step || 1));
    const lit = Math.round(ratio * count);
    return html`
      ${this.label || this.showValue
        ? html`<div class="top">
            <span class="label" id="lbl">${this.label}</span>
            ${this.showValue ? html`<span class="val">${v}</span>` : nothing}
          </div>`
        : nothing}
      <div class="wrap">
        <div class="segs">
          ${count <= 40
            ? Array.from({ length: count }, (_, i) => html`<div class="seg ${i < lit ? 'on' : ''}"></div>`)
            : html`<div class="fill" style=${cssom({ width: `${ratio * 100}%` })}></div>`}
        </div>
        <input
          type="range"
          aria-labelledby=${this.label ? 'lbl' : nothing}
          .min=${String(this.min)}
          .max=${String(this.max)}
          .step=${String(this.step)}
          .value=${live(String(v))}
          ?disabled=${this.disabled}
          @input=${this._onInput}
          @change=${() => this._emit('change')}
        />
      </div>
    `;
  }
}

/* ------------------------------------------------------------------ */

/**
 * Text field in a sunken frame. Set `multiline` for a textarea.
 * @fires input
 * @fires change
 */
export class FtlInput extends FormControl {
  static properties = {
    autogrow: { type: Boolean, reflect: true },
    a11yLabel: { type: String, attribute: 'aria-label' },
    value: { type: String },
    label: { type: String },
    placeholder: { type: String },
    type: { type: String },
    multiline: { type: Boolean, reflect: true },
    rows: { type: Number },
    required: { type: Boolean, reflect: true },
    maxlength: { type: Number },
    autocomplete: { type: String },
    hint: { type: String },
  };

  declare value: string;
  declare label: string;
  declare placeholder: string;
  /** Native input type (text, email, search, password, number...). */
  declare type: string;
  declare multiline: boolean;
  /** With `multiline`: grow with the text, up to `--ftl-input-max-height`. */
  declare autogrow: boolean;
  /** `aria-label` set on the host names the inner field when there is no visible label. */
  declare a11yLabel: string | undefined;
  declare rows: number;
  declare required: boolean;
  declare maxlength: number | undefined;
  declare autocomplete: string;
  /** Helper text under the field. */
  declare hint: string;
  private _initial = '';

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.placeholder = '';
    this.type = 'text';
    this.multiline = false;
    this.autogrow = false;
    this.rows = 4;
    this.required = false;
    this.maxlength = undefined;
    this.autocomplete = '';
    this.hint = '';
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: block;
      }
      label {
        display: block;
        margin-bottom: 6px;
        font-size: 1.1em;
      }
      .field {
        display: block;
        width: 100%;
        font: inherit;
        color: var(--ftl-text);
        background: var(--ftl-surface-sunken);
        border: 2px solid var(--ftl-line);
        border-radius: var(--ftl-radius-sm);
        box-shadow:
          0 0 0 2px var(--ftl-outline),
          inset 0 2px 0 rgb(0 0 0 / 0.4);
        padding: 8px 10px;
        caret-color: var(--ftl-accent);
        resize: vertical;
      }
      :host([autogrow]) textarea.field {
        resize: none;
        max-height: var(--ftl-input-max-height, 12em);
        overflow-y: auto;
      }
      .field::placeholder {
        color: var(--ftl-text-dim);
        opacity: 0.8;
      }
      .field:hover {
        border-color: var(--ftl-accent);
      }
      .field:focus {
        outline: none;
        border-color: var(--ftl-accent);
        box-shadow:
          0 0 0 2px var(--ftl-outline),
          0 0 12px var(--ftl-accent-glow);
      }
      .field:disabled {
        cursor: not-allowed;
        color: var(--ftl-text-dim);
        border-color: var(--ftl-line-dim);
      }
      .hint {
        margin-top: 5px;
        font-size: 0.82em;
        color: var(--ftl-text-dim);
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this._initial = this.value;
  }

  formResetCallback() {
    this.value = this._initial;
  }

  protected updated() {
    this._internals.setFormValue(this.value);
    const field = this.renderRoot.querySelector('.field') as HTMLInputElement | HTMLTextAreaElement | null;
    if (field && !field.validity.valid) {
      // Mirror the native control's validity; anchor it so the browser can focus it.
      this._internals.setValidity(field.validity, field.validationMessage, field);
    } else {
      this._internals.setValidity({});
    }
    if (field && this.multiline && this.autogrow) {
      field.style.height = 'auto';
      field.style.height = `${field.scrollHeight + field.offsetHeight - field.clientHeight}px`;
    }
  }

  focus(options?: FocusOptions) {
    (this.renderRoot.querySelector('.field') as HTMLElement | null)?.focus(options);
  }

  private _onInput(e: Event) {
    this.value = (e.target as HTMLInputElement).value;
    this._emit('input');
  }

  render() {
    const common = {
      id: 'f',
      class: 'field',
    };
    const field = this.multiline
      ? html`<textarea
          id=${common.id}
          class=${common.class}
          rows=${this.rows}
          placeholder=${this.placeholder || nothing}
          maxlength=${this.maxlength ?? nothing}
          ?required=${this.required}
          ?disabled=${this.disabled}
          aria-label=${this.a11yLabel || nothing}
          aria-describedby=${this.hint ? 'hint' : nothing}
          .value=${live(this.value)}
          @input=${this._onInput}
          @change=${() => this._emit('change')}
        ></textarea>`
      : html`<input
          id=${common.id}
          class=${common.class}
          type=${this.type}
          placeholder=${this.placeholder || nothing}
          maxlength=${this.maxlength ?? nothing}
          autocomplete=${(this.autocomplete || nothing) as never}
          ?required=${this.required}
          ?disabled=${this.disabled}
          aria-label=${this.a11yLabel || nothing}
          aria-describedby=${this.hint ? 'hint' : nothing}
          .value=${live(this.value)}
          @input=${this._onInput}
          @change=${() => this._emit('change')}
        />`;
    return html`
      ${this.label ? html`<label class="label" for="f">${this.label}</label>` : nothing} ${field}
      ${this.hint ? html`<div class="hint" id="hint">${this.hint}</div>` : nothing}
    `;
  }
}
