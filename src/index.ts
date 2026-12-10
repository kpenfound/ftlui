import tokens from './styles/tokens.css?inline';

import { FtlAlert } from './components/alert.js';
import { FtlBadge } from './components/badge.js';
import { FtlBar } from './components/bar.js';
import { FtlButton } from './components/button.js';
import { FtlChoice, FtlChoiceList } from './components/choice.js';
import { FtlCrew } from './components/crew.js';
import { FtlDialog } from './components/dialog.js';
import { FtlCheckbox, FtlInput, FtlSlider, FtlToggle } from './components/form.js';
import { FtlIcon } from './components/icon.js';
import { FtlPanel } from './components/panel.js';
import { FtlPower } from './components/power.js';
import { FtlResource } from './components/resource.js';
import { FtlShields } from './components/shields.js';
import { FtlStarfield } from './components/starfield.js';
import { FtlTab, FtlTabPanel, FtlTabs } from './components/tabs.js';
import { FtlTooltip } from './components/tooltip.js';
import { FtlWeapon } from './components/weapon.js';

export {
  FtlAlert,
  FtlBadge,
  FtlBar,
  FtlButton,
  FtlCheckbox,
  FtlChoice,
  FtlChoiceList,
  FtlCrew,
  FtlDialog,
  FtlIcon,
  FtlInput,
  FtlPanel,
  FtlPower,
  FtlResource,
  FtlShields,
  FtlSlider,
  FtlStarfield,
  FtlTab,
  FtlTabPanel,
  FtlTabs,
  FtlToggle,
  FtlTooltip,
  FtlWeapon,
};
export { icons, type IconName } from './icons.js';

const registry: Record<string, CustomElementConstructor> = {
  'ftl-alert': FtlAlert,
  'ftl-badge': FtlBadge,
  'ftl-bar': FtlBar,
  'ftl-button': FtlButton,
  'ftl-checkbox': FtlCheckbox,
  'ftl-choice': FtlChoice,
  'ftl-choice-list': FtlChoiceList,
  'ftl-crew': FtlCrew,
  'ftl-dialog': FtlDialog,
  'ftl-icon': FtlIcon,
  'ftl-input': FtlInput,
  'ftl-panel': FtlPanel,
  'ftl-power': FtlPower,
  'ftl-resource': FtlResource,
  'ftl-shields': FtlShields,
  'ftl-slider': FtlSlider,
  'ftl-starfield': FtlStarfield,
  'ftl-tab': FtlTab,
  'ftl-tab-panel': FtlTabPanel,
  'ftl-tabs': FtlTabs,
  'ftl-toggle': FtlToggle,
  'ftl-tooltip': FtlTooltip,
  'ftl-weapon': FtlWeapon,
};

/** Install the design tokens on the document once, below any page styles. */
function installTokens() {
  if (typeof document === 'undefined') return;
  const KEY = '__ftluiTokens';
  const w = window as unknown as Record<string, unknown>;
  if (w[KEY]) return;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(tokens);
  // Prepend so authored page CSS can override any token.
  document.adoptedStyleSheets = [sheet, ...document.adoptedStyleSheets];
  w[KEY] = sheet;
}

installTokens();

for (const [tag, ctor] of Object.entries(registry)) {
  if (!customElements.get(tag)) customElements.define(tag, ctor);
}

declare global {
  interface HTMLElementTagNameMap {
    'ftl-alert': FtlAlert;
    'ftl-badge': FtlBadge;
    'ftl-bar': FtlBar;
    'ftl-button': FtlButton;
    'ftl-checkbox': FtlCheckbox;
    'ftl-choice': FtlChoice;
    'ftl-choice-list': FtlChoiceList;
    'ftl-crew': FtlCrew;
    'ftl-dialog': FtlDialog;
    'ftl-icon': FtlIcon;
    'ftl-input': FtlInput;
    'ftl-panel': FtlPanel;
    'ftl-power': FtlPower;
    'ftl-resource': FtlResource;
    'ftl-shields': FtlShields;
    'ftl-slider': FtlSlider;
    'ftl-starfield': FtlStarfield;
    'ftl-tab': FtlTab;
    'ftl-tab-panel': FtlTabPanel;
    'ftl-tabs': FtlTabs;
    'ftl-toggle': FtlToggle;
    'ftl-tooltip': FtlTooltip;
    'ftl-weapon': FtlWeapon;
  }
}
