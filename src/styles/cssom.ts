import { noChange } from 'lit';
import { Directive, PartType, directive, type AttributePart, type PartInfo } from 'lit/directive.js';

type Styles = Record<string, string | number | null | undefined>;

/**
 * Sets styles on an element through its `style` object and never writes the
 * `style` attribute, so it works under a content-security policy that blocks
 * inline styles. Lit's own `styleMap` writes the attribute on first render.
 * Use as `style=${cssom({ width: '50%', '--x': 'red' })}`.
 */
class Cssom extends Directive {
  private _set = new Set<string>();

  constructor(info: PartInfo) {
    super(info);
    if (info.type !== PartType.ATTRIBUTE || (info as AttributePart).name !== 'style') {
      throw new Error('cssom() can only be used in the style attribute');
    }
  }

  render(_styles: Styles) {
    return noChange;
  }

  update(part: AttributePart, [styles]: [Styles]) {
    const style = (part.element as HTMLElement).style;
    for (const name of this._set) {
      if (styles[name] == null) {
        style.removeProperty(name);
        this._set.delete(name);
      }
    }
    for (const [name, value] of Object.entries(styles)) {
      if (value == null) continue;
      style.setProperty(name, String(value));
      this._set.add(name);
    }
    return noChange;
  }
}

export const cssom = directive(Cssom);
