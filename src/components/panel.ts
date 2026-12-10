import { LitElement, css, html, nothing } from 'lit';
import { base, frame, label } from '../styles/shared.js';

/**
 * The basic window: dark plate, bright rounded border, optional folder-tab heading.
 *
 * @slot - Panel body.
 * @slot actions - Controls placed at the top-right, opposite the heading tab.
 * @slot footer - Bottom row, separated by a rule.
 *
 * @csspart frame - The outer plate.
 * @csspart heading - The heading tab.
 * @csspart body - The content area.
 */
export class FtlPanel extends LitElement {
  static properties = {
    heading: { type: String },
    variant: { type: String, reflect: true },
    flush: { type: Boolean, reflect: true },
  };

  /** Text shown in the folder tab. */
  declare heading: string;
  /** `default` | `event` (blue-black, for narrative boxes) | `danger` | `sunken` */
  declare variant: 'default' | 'event' | 'danger' | 'sunken';
  /** Remove body padding. */
  declare flush: boolean;

  constructor() {
    super();
    this.heading = '';
    this.variant = 'default';
    this.flush = false;
  }

  static styles = [
    base,
    frame,
    label,
    css`
      :host {
        display: block;
        --_bg: var(--ftl-surface);
        --_line: var(--ftl-line);
      }
      :host([variant='event']) {
        --_bg: var(--ftl-surface-event);
      }
      :host([variant='danger']) {
        --_line: var(--ftl-red);
      }
      :host([variant='sunken']) {
        --_bg: var(--ftl-surface-sunken);
        --_line: var(--ftl-line-dim);
      }
      .frame {
        position: relative;
        background: var(--_bg);
        border-color: var(--_line);
        height: 100%;
        display: flex;
        flex-direction: column;
      }
      :host([variant='danger']) .frame {
        box-shadow:
          0 0 0 2px var(--ftl-outline),
          inset 0 0 0 2px rgb(0 0 0 / 0.45),
          0 0 22px var(--ftl-red-glow);
      }
      header {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: var(--ftl-gap);
        min-height: 0;
      }
      .tab {
        background: var(--_line);
        color: var(--ftl-text-invert);
        font-size: 1.35em;
        padding: 6px 18px 4px 14px;
        margin: -1px 0 0 -1px;
        border-radius: calc(var(--ftl-radius) - 3px) 0 var(--ftl-radius) 0;
        clip-path: polygon(0 0, 100% 0, 100% 60%, calc(100% - 10px) 100%, 0 100%);
      }
      .actions {
        padding: 6px 8px 0;
        display: flex;
        gap: 6px;
      }
      .body {
        padding: var(--ftl-pad);
        flex: 1;
        line-height: 1.4;
      }
      :host([flush]) .body {
        padding: 0;
      }
      footer {
        border-top: 2px solid var(--ftl-line-dim);
        padding: 10px var(--ftl-pad);
        display: flex;
        justify-content: flex-end;
        gap: var(--ftl-gap);
      }
      footer.empty {
        display: none;
      }
    `,
  ];

  private _hasFooter = false;
  private _hasActions = false;

  private _slotChange(e: Event) {
    const slot = e.target as HTMLSlotElement;
    const has = slot.assignedNodes({ flatten: true }).length > 0;
    if (slot.name === 'footer') this._hasFooter = has;
    if (slot.name === 'actions') this._hasActions = has;
    this.requestUpdate();
  }

  render() {
    const showHeader = this.heading || this._hasActions;
    return html`
      <section class="frame" part="frame" aria-label=${this.heading || nothing}>
        <header ?hidden=${!showHeader}>
          ${this.heading
            ? html`<div class="tab label" part="heading" role="heading" aria-level="2">${this.heading}</div>`
            : html`<span></span>`}
          <div class="actions"><slot name="actions" @slotchange=${this._slotChange}></slot></div>
        </header>
        <div class="body" part="body"><slot></slot></div>
        <footer class=${this._hasFooter ? '' : 'empty'}>
          <slot name="footer" @slotchange=${this._slotChange}></slot>
        </footer>
      </section>
    `;
  }
}
