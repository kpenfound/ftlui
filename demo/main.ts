import '../src/index';
import type { FtlBar, FtlDialog, FtlShields, FtlWeapon } from '../src/index';

const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector(sel) as T;

/* ---- Theme switcher ---- */
document.querySelectorAll<HTMLElement>('[data-theme]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const theme = btn.dataset.theme ?? '';
    if (theme) document.documentElement.dataset.ftlTheme = theme;
    else delete document.documentElement.dataset.ftlTheme;
  });
});

/* ---- HUD simulation ---- */
const hull = $<FtlBar>('#hull');
const shields = $<FtlShields>('#shields');
const weapons = [...document.querySelectorAll<FtlWeapon>('#weapons ftl-weapon')];
const rates = [0.09, 0.06, 0.05, 0.08];

let last = performance.now();
function tick(now: number) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  weapons.forEach((w, i) => {
    if (w.powered && w.charge < 1) w.charge = Math.min(1, w.charge + rates[i] * dt);
  });
  if (shields.value < shields.layers) {
    shields.charge += 0.25 * dt;
    if (shields.charge >= 1) {
      shields.value += 1;
      shields.charge = 0;
    }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// Firing a selected, ready weapon resets its charge.
weapons.forEach((w) =>
  w.addEventListener('ftl-select', () => {
    if (w.selected && w.charge >= 1) {
      setTimeout(() => {
        w.charge = 0;
        w.selected = false;
      }, 350);
    }
  }),
);

$('#hit').addEventListener('click', () => {
  if (shields.value > 0) {
    shields.value -= 1;
    shields.charge = 0;
  } else {
    hull.value = Math.max(0, hull.value - 3);
  }
});
$('#repair').addEventListener('click', () => {
  hull.value = Math.min(hull.max, hull.value + 3);
});

/* ---- Dialogs ---- */
const dialog = $<FtlDialog>('#dialog');
$('#event').addEventListener('click', () => dialog.show());
dialog.addEventListener('ftl-close', (e) => {
  const v = (e as CustomEvent).detail.value;
  if (v) $('#choice-out').textContent = `Dialog choice: ${v}`;
});

const jump = $<FtlDialog>('#jump-dialog');
$('#jump').addEventListener('click', () => jump.show());
$('#jump-ok').addEventListener('click', () => jump.close('engage'));

$('#inline-choices').addEventListener('ftl-choose', (e) => {
  $('#choice-out').textContent = `You chose: ${(e as CustomEvent).detail.value}`;
});

/* ---- Form ---- */
$<HTMLFormElement>('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target as HTMLFormElement));
  $('#form-out').textContent = JSON.stringify(data, null, 2);
});
$<HTMLFormElement>('#form').addEventListener('reset', () => {
  $('#form-out').textContent = '';
});
