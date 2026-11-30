import { ic } from '../icons.js';
import { S } from '../state.js';

export const NAV = [
  ['today', 'Today', 'home'],
  ['food', 'Food', 'cam'],
  ['ideas', 'Ideas', 'bulb'],
  ['journal', 'Journal', 'book'],
  ['health', 'Health', 'pulse'],
  ['private', 'Private', 'lock']
];

export function renderSidebar() {
  const items = NAV.map(([id, label, iconName]) => {
    const active = S.tab === id ? 'on' : '';
    return `<button class="nv ${active}" data-t="${id}">${ic(iconName)}${label}</button>`;
  }).join('');

  const connStatus = S.phoneConnected
    ? `<div class="peer-status"><span class="status-dot active"></span>Phone paired</div>`
    : `<div class="peer-status"><span class="status-dot"></span>Phone not paired</div>`;

  return `
    <div class="logo" style="display:flex;align-items:center;gap:10px">
      <img src="./src/assets/hashi-icon.svg" alt="" style="width:22px;height:22px;border-radius:5px">
      <span>Hashi</span>
    </div>
    ${items}
    <div class="foot">
      <div class="foot-settings" data-action="sync-now" style="margin-bottom:4px">
        ${ic('refresh', 16)}${S.pairing?.isSyncing ? 'Syncing...' : 'Share / Sync'}
      </div>
      <div class="foot-settings" data-t="settings">
        ${ic('gear', 16)}Settings
      </div>
      ${connStatus}
      <div>Next summary at 1:00 am</div>
    </div>
  `;
}
