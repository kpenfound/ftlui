import { LitElement, css, html } from 'lit';
import { base, label } from '../styles/shared.js';

/**
 * Hover/focus tooltip in a small framed box.
 *
 * @slot - The trigger element.
 * @slot content - Rich tooltip content (overrides `content`).
 * @slot heading - Optional bold first line.
 */
export class FtlTooltip extends LitElement {
  static properties = {
    content: { type: String },
    heading: { type: String },
    placement: { type: String, reflect: true },
    open: { type: Boolean, reflect: true },
  };

  declare content: string;
  declare heading: string;
  /** `top` | `bottom` | `left` | `right` */
  declare placement: 'top' | 'bottom' | 'left' | 'right';
  declare open: boolean;

  private static _uid = 0;
  private _id = `ftl-tip-${++FtlTooltip._uid}`;

  constructor() {
    super();
    this.content = '';
    this.heading = '';
    this.placement = 'top';
    this.open = false;
  }

  static styles = [
    base,
    label,
    css`
      :host {
        position: relative;
        display: inline-block;
      }
      .tip {
        position: absolute;
        z-index: 1000;
        width: max-content;
        max-width: 280px;
        padding: 8px 12px;
        background: var(--ftl-surface);
        border: 2px solid var(--ftl-line);
        border-radius: var(--ftl-radius-sm);
        box-shadow:
          0 0 0 2px var(--ftl-outline),
          0 6px 14px rgb(0 0 0 / 0.6);
        font-size: 0.9em;
        line-height: 1.35;
        pointer-events: none;
        opacity: 0;
        visibility: hidden;
        transition:
          opacity var(--ftl-duration),
          visibility var(--ftl-duration);
      }
      :host([open]) .tip {
        opacity: 1;
        visibility: visible;
      }
      :host([placement='top']) .tip {
        bottom: calc(100% + 10px);
        left: 50%;
        translate: -50% 0;
      }
      :host([placement='bottom']) .tip {
        top: calc(100% + 10px);
        left: 50%;
        translate: -50% 0;
      }
      :host([placement='left']) .tip {
        right: calc(100% + 10px);
        top: 50%;
        translate: 0 -50%;
      }
      :host([placement='right']) .tip {
        left: calc(100% + 10px);
        top: 50%;
        translate: 0 -50%;
      }
      .heading {
        display: block;
        color: var(--ftl-accent);
        font-size: 1.15em;
        margin-bottom: 3px;
      }
      .heading:empty {
        display: none;
      }
    `,
  ];

  private _show = () => (this.open = true);
  private _hide = () => (this.open = false);
  private _key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') this._hide();
  };

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('mouseenter', this._show);
    this.addEventListener('mouseleave', this._hide);
    this.addEventListener('focusin', this._show);
    this.addEventListener('focusout', this._hide);
    this.addEventListener('keydown', this._key);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('mouseenter', this._show);
    this.removeEventListener('mouseleave', this._hide);
    this.removeEventListener('focusin', this._show);
    this.removeEventListener('focusout', this._hide);
    this.removeEventListener('keydown', this._key);
  }

  private _linkTrigger(e: Event) {
    const slot = e.target as HTMLSlotElement;
    const el = slot.assignedElements()[0];
    el?.setAttribute('aria-describedby', this._id);
  }

  render() {
    return html`
      <slot @slotchange=${this._linkTrigger}></slot>
      <div class="tip" role="tooltip" id=${this._id}>
        <span class="heading label"><slot name="heading">${this.heading}</slot></span>
        <slot name="content">${this.content}</slot>
      </div>
    `;
  }
}
