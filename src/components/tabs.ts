import { LitElement, css, html } from 'lit';
import { base, frame, label } from '../styles/shared.js';

/**
 * A folder tab. Place inside `<ftl-tabs>`; it assigns itself to the nav slot.
 */
export class FtlTab extends LitElement {
  static properties = {
    panel: { type: String, reflect: true },
    active: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  /** Name of the `<ftl-tab-panel>` this tab shows. */
  declare panel: string;
  declare active: boolean;
  declare disabled: boolean;

  constructor() {
    super();
    this.panel = '';
    this.active = false;
    this.disabled = false;
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: block;
        flex: none;
        outline: none;
      }
      .tab {
        display: block;
        cursor: pointer;
        user-select: none;
        padding: 7px 18px 5px;
        font-size: 1.3em;
        color: var(--ftl-text);
        background: var(--ftl-surface-raised);
        border: var(--ftl-border-width) solid var(--ftl-line-dim);
        border-bottom: none;
        border-radius: var(--ftl-radius) var(--ftl-radius) 0 0;
        box-shadow: 0 0 0 2px var(--ftl-outline);
        /* Inactive tabs rest above the panel's top line (plus its black
           outline) so the line stays continuous beneath them. */
        margin-bottom: calc(var(--ftl-border-width) + 2px);
        /* Drop the outline along the bottom edge; keep room for focus rings. */
        clip-path: inset(-6px -6px 0 -6px);
        transition:
          color var(--ftl-duration),
          border-color var(--ftl-duration);
      }
      :host(:not([active]):not([disabled]):hover) .tab {
        color: var(--ftl-accent);
        border-color: var(--ftl-accent);
      }
      :host([active]) .tab {
        /* The active tab drops onto the line and fuses with it. */
        margin-bottom: 0;
        padding-top: 9px;
        background: var(--ftl-line);
        border-color: var(--ftl-line);
        color: var(--ftl-text-invert);
      }
      :host(:focus-visible) .tab {
        outline: 2px solid var(--ftl-accent);
        outline-offset: 2px;
      }
      :host([disabled]) .tab {
        cursor: not-allowed;
        color: var(--ftl-text-dim);
        border-color: var(--ftl-line-dim);
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'tab');
    if (!this.slot) this.slot = 'nav';
  }

  protected updated() {
    this.setAttribute('aria-selected', String(this.active));
    this.setAttribute('aria-disabled', String(this.disabled));
    this.tabIndex = this.active && !this.disabled ? 0 : -1;
  }

  render() {
    return html`<span class="tab label"><slot></slot></span>`;
  }
}

/** Content for one tab. */
export class FtlTabPanel extends LitElement {
  static properties = {
    name: { type: String, reflect: true },
    active: { type: Boolean, reflect: true },
  };

  declare name: string;
  declare active: boolean;

  constructor() {
    super();
    this.name = '';
    this.active = false;
  }

  static styles = [
    base,
    css`
      :host {
        display: none;
      }
      :host([active]) {
        display: block;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'tabpanel');
  }

  render() {
    return html`<slot></slot>`;
  }
}

/**
 * Folder-tab navigation over a framed panel, like a ship management screen.
 *
 * With `sticky`, the tab strip stays at the top of the scrolling ancestor
 * while a long panel scrolls under it, and carries the frame's top line with
 * it.
 *
 * @slot nav - `<ftl-tab>` elements.
 * @slot - `<ftl-tab-panel>` elements.
 * @fires ftl-tab-show - `detail.name` of the newly active panel.
 * @cssprop --ftl-tabs-sticky-top - Where a sticky strip rests, from the top
 *   of the scrolling ancestor. Defaults to 0.
 * @cssprop --ftl-tabs-sticky-background - What a sticky strip paints behind
 *   its tabs. Defaults to `--ftl-space`.
 */
export class FtlTabs extends LitElement {
  static properties = {
    value: { type: String, reflect: true },
    sticky: { type: Boolean, reflect: true },
  };

  /** Name of the active panel. Defaults to the first tab. */
  declare value: string;
  /** Keeps the tab strip in view while the panel scrolls. */
  declare sticky: boolean;

  private static _uid = 0;
  private _uid = ++FtlTabs._uid;

  constructor() {
    super();
    this.value = '';
    this.sticky = false;
  }

  static styles = [
    base,
    frame,
    css`
      :host {
        display: block;
      }
      nav {
        display: flex;
        align-items: flex-end;
        gap: 6px;
        /* Narrow screens scroll the strip instead of wrapping, so the
           active tab always stays attached to the panel. */
        overflow-x: auto;
        scrollbar-width: none;
        padding: 6px 10px 0;
        position: relative;
        z-index: 1;
        margin-bottom: calc(var(--ftl-border-width) * -1);
      }
      .frame {
        padding: var(--ftl-pad);
        border-top-left-radius: var(--ftl-radius);
      }
      /* A sticky strip draws the frame's top line itself, so the line stays
         under the tabs after the frame's own edge has scrolled away. At rest
         it lies exactly over that edge, which is squared off to match. */
      :host([sticky]) nav {
        position: sticky;
        top: var(--ftl-tabs-sticky-top, 0px);
        z-index: 2;
        background: var(--ftl-tabs-sticky-background, var(--ftl-space));
        border-bottom: var(--ftl-border-width) solid var(--ftl-line);
      }
      :host([sticky]) .frame {
        border-top-left-radius: 0;
        border-top-right-radius: 0;
      }
    `,
  ];

  private get _tabs() {
    return [...this.querySelectorAll(':scope > ftl-tab')] as FtlTab[];
  }
  private get _panels() {
    return [...this.querySelectorAll(':scope > ftl-tab-panel')] as FtlTabPanel[];
  }

  private _defaultValue() {
    const first = this._tabs.find((t) => !t.hasAttribute('disabled'));
    return first?.getAttribute('panel') ?? '';
  }

  protected willUpdate() {
    if (!this.value) this.value = this._defaultValue();
  }

  private _onSlotChange = () => {
    if (!this.value) this.value = this._defaultValue();
    this._sync();
  };

  private _sync = () => {
    const tabs = this._tabs;
    tabs.forEach((t, i) => {
      t.active = t.panel === this.value;
      t.id ||= `ftl-tabs-${this._uid}-tab-${i}`;
    });
    this._panels.forEach((p) => {
      p.active = p.name === this.value;
      const tab = tabs.find((t) => t.panel === p.name);
      if (tab) {
        p.setAttribute('aria-labelledby', tab.id);
        p.id ||= `${tab.id}-panel`;
        tab.setAttribute('aria-controls', p.id);
      }
    });
  };

  show(name: string) {
    if (name === this.value) return;
    this.value = name;
    this.dispatchEvent(new CustomEvent('ftl-tab-show', { detail: { name }, bubbles: true, composed: true }));
  }

  private _onClick(e: Event) {
    const tab = (e.target as Element).closest('ftl-tab') as FtlTab | null;
    if (tab && !tab.disabled) this.show(tab.panel);
  }

  private _onKey(e: KeyboardEvent) {
    const tabs = this._tabs.filter((t) => !t.disabled);
    const i = tabs.findIndex((t) => t.active);
    let next: FtlTab | undefined;
    if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
    else if (e.key === 'Home') next = tabs[0];
    else if (e.key === 'End') next = tabs[tabs.length - 1];
    if (!next) return;
    e.preventDefault();
    this.show(next.panel);
    next.focus();
  }

  protected updated() {
    this._sync();
  }

  render() {
    return html`
      <nav role="tablist" @click=${this._onClick} @keydown=${this._onKey}>
        <slot name="nav" @slotchange=${this._onSlotChange}></slot>
      </nav>
      <div class="frame"><slot @slotchange=${this._onSlotChange}></slot></div>
    `;
  }
}
