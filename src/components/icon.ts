import { LitElement, css, html, nothing } from 'lit';
import { icons, type IconName } from '../icons.js';
import { base } from '../styles/shared.js';

/**
 * One of the library's 16×16 pixel glyphs. It takes the text colour and
 * scales with the font size, so it sits in a line like a letter.
 *
 * Set `label` when the glyph carries meaning on its own. Without one it is
 * hidden from assistive technology, for a glyph beside text that says the same.
 */
export class FtlIcon extends LitElement {
  static properties = {
    name: { type: String, reflect: true },
    label: { type: String },
  };

  /** A key of `icons`, such as `bolt`, `check` or `warning`. */
  declare name: IconName;
  /** Accessible name. */
  declare label: string;

  constructor() {
    super();
    this.name = 'bolt';
    this.label = '';
  }

  static styles = [
    base,
    css`
      :host {
        display: inline-block;
        vertical-align: -0.125em;
        line-height: 0;
        color: inherit;
        font-size: inherit;
      }
      span {
        display: inline-block;
        line-height: 0;
      }
    `,
  ];

  render() {
    const glyph = icons[this.name];
    if (!glyph) return nothing;
    return this.label
      ? html`<span role="img" aria-label=${this.label}>${glyph}</span>`
      : html`<span aria-hidden="true">${glyph}</span>`;
  }
}
