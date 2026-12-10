import { LitElement, css, html } from 'lit';
import { base, label } from '../styles/shared.js';

/**
 * Small caps tag for counts, levels and statuses.
 * @slot - Badge text.
 */
export class FtlBadge extends LitElement {
  static properties = {
    variant: { type: String, reflect: true },
    solid: { type: Boolean, reflect: true },
  };

  /** `default` | `accent` | `green` | `yellow` | `red` | `blue` | `purple` */
  declare variant: 'default' | 'accent' | 'green' | 'yellow' | 'red' | 'blue' | 'purple';
  /** Filled background instead of outline. */
  declare solid: boolean;

  constructor() {
    super();
    this.variant = 'default';
    this.solid = false;
  }

  static styles = [
    base,
    label,
    css`
      :host {
        display: inline-block;
        vertical-align: middle;
        --_c: var(--ftl-line);
      }
      :host([variant='accent']) {
        --_c: var(--ftl-accent);
      }
      :host([variant='green']) {
        --_c: var(--ftl-green);
      }
      :host([variant='yellow']) {
        --_c: var(--ftl-yellow);
      }
      :host([variant='red']) {
        --_c: var(--ftl-red);
      }
      :host([variant='blue']) {
        --_c: var(--ftl-blue);
      }
      :host([variant='purple']) {
        --_c: var(--ftl-purple);
      }
      span {
        display: inline-block;
        padding: 3px 7px 1px;
        font-size: 0.95em;
        color: var(--_c);
        border: 2px solid var(--_c);
        border-radius: 3px;
        background: var(--ftl-surface-sunken);
      }
      :host([solid]) span {
        background: var(--_c);
        color: var(--ftl-text-invert);
      }
    `,
  ];

  render() {
    return html`<span class="label"><slot></slot></span>`;
  }
}
