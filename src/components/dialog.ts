import { LitElement, css, html, nothing } from 'lit';
import { icons } from '../icons.js';
import { base, frame, label } from '../styles/shared.js';

/**
 * Modal event box. Built on a native <dialog> for focus trapping and the top layer.
 * Picking an `<ftl-choice>` inside it closes the dialog unless the event is
 * cancelled.
 *
 * @slot - Narrative text.
 * @slot choices - Usually an `<ftl-choice-list>`.
 * @slot footer - Buttons.
 * @fires ftl-open
 * @fires ftl-close - `detail.value` is the chosen value, if closed by a choice.
 * @csspart dialog - The dialog plate.
 */
export class FtlDialog extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    heading: { type: String },
    dismissible: { type: Boolean, reflect: true },
    variant: { type: String, reflect: true },
  };

  declare open: boolean;
  declare heading: string;
  /** Show a close control and allow Esc / backdrop click to close. */
  declare dismissible: boolean;
  /** `event` (default) | `default` | `danger` */
  declare variant: 'event' | 'default' | 'danger';

  constructor() {
    super();
    this.open = false;
    this.heading = '';
    this.dismissible = false;
    this.variant = 'event';
  }

  static styles = [
    base,
    frame,
    label,
    css`
      dialog {
        padding: 0;
        margin: auto;
        width: min(560px, calc(100vw - 32px));
        max-height: calc(100dvh - 48px);
        color: var(--ftl-text);
        overflow: visible;
      }
      dialog::backdrop {
        background: var(--ftl-overlay);
      }
      dialog[open] {
        animation: in 160ms ease-out;
      }
      @keyframes in {
        from {
          opacity: 0;
          transform: scale(0.96);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        dialog[open] {
          animation: none;
        }
      }
      :host([variant='event']) .frame {
        background: var(--ftl-surface-event);
      }
      :host([variant='danger']) .frame {
        border-color: var(--ftl-red);
      }
      .inner {
        display: flex;
        flex-direction: column;
        max-height: calc(100dvh - 48px);
      }
      header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
      }
      h2 {
        margin: -1px 0 0 -1px;
        font-size: 1.45em;
        font-weight: normal;
        background: var(--ftl-line);
        color: var(--ftl-text-invert);
        padding: 6px 18px 4px 14px;
        border-radius: calc(var(--ftl-radius) - 3px) 0 var(--ftl-radius) 0;
        clip-path: polygon(0 0, 100% 0, 100% 60%, calc(100% - 10px) 100%, 0 100%);
      }
      :host([variant='danger']) h2 {
        background: var(--ftl-red);
      }
      .close {
        all: unset;
        cursor: pointer;
        margin: 8px 10px 0 auto;
        padding: 4px;
        line-height: 0;
        color: var(--ftl-text-dim);
        font-size: 18px;
      }
      .close:hover {
        color: var(--ftl-accent);
      }
      .close:focus-visible {
        outline: 2px solid var(--ftl-accent);
      }
      .body {
        padding: 14px 20px 6px;
        line-height: 1.45;
        overflow: auto;
      }
      .choices {
        padding: 6px 14px 16px;
      }
      footer {
        display: flex;
        justify-content: flex-end;
        gap: var(--ftl-gap);
        padding: 0 16px 16px;
      }
      footer.empty,
      .choices.empty {
        display: none;
      }
    `,
  ];

  private _slots = new Set<string>();
  private _returnValue: string | undefined;

  private get _dialog() {
    return this.renderRoot.querySelector('dialog');
  }

  show() {
    this.open = true;
  }

  close(value?: string) {
    this._returnValue = value;
    this.open = false;
  }

  protected updated(changed: Map<string, unknown>) {
    if (!changed.has('open')) return;
    const d = this._dialog;
    if (!d) return;
    if (this.open && !d.open) {
      d.showModal();
      this.dispatchEvent(new CustomEvent('ftl-open', { bubbles: true, composed: true }));
    } else if (!this.open && d.open) {
      d.close();
    }
  }

  private _onNativeClose = () => {
    this.open = false;
    const value = this._returnValue;
    this._returnValue = undefined;
    this.dispatchEvent(new CustomEvent('ftl-close', { detail: { value }, bubbles: true, composed: true }));
  };

  private _onCancel(e: Event) {
    if (!this.dismissible) e.preventDefault();
  }

  private _onBackdrop(e: MouseEvent) {
    if (this.dismissible && e.target === this._dialog) this.close();
  }

  private _onChoose = (e: Event) => {
    const detail = (e as CustomEvent).detail;
    // Let the page react first; it can cancel by calling preventDefault on a
    // listener registered in the capture phase. Close on the next tick.
    queueMicrotask(() => {
      if (!e.defaultPrevented) this.close(detail?.value);
    });
  };

  private _slotChange(e: Event) {
    const slot = e.target as HTMLSlotElement;
    if (slot.assignedNodes({ flatten: true }).length) this._slots.add(slot.name);
    else this._slots.delete(slot.name);
    this.requestUpdate();
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('ftl-choose', this._onChoose);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('ftl-choose', this._onChoose);
  }

  render() {
    return html`<dialog
      class="frame"
      part="dialog"
      aria-label=${this.heading || nothing}
      @close=${this._onNativeClose}
      @cancel=${this._onCancel}
      @click=${this._onBackdrop}
    >
      <div class="inner">
        ${this.heading || this.dismissible
          ? html`<header>
              ${this.heading ? html`<h2 class="label">${this.heading}</h2>` : nothing}
              ${this.dismissible
                ? html`<button class="close" aria-label="Close" @click=${() => this.close()}>${icons.close}</button>`
                : nothing}
            </header>`
          : nothing}
        <div class="body"><slot></slot></div>
        <div class="choices ${this._slots.has('choices') ? '' : 'empty'}">
          <slot name="choices" @slotchange=${this._slotChange}></slot>
        </div>
        <footer class=${this._slots.has('footer') ? '' : 'empty'}>
          <slot name="footer" @slotchange=${this._slotChange}></slot>
        </footer>
      </div>
    </dialog>`;
  }
}
