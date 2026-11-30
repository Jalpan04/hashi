import { ic } from '../icons.js';
import { S } from '../state.js';

export function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export function renderHeader() {
  let title = '';
  switch (S.tab) {
    case 'home':
      title = getGreeting();
      break;
    case 'ideas':
      title = 'Ideas';
      break;
    case 'health':
      title = 'Health';
      break;
    case 'journal':
      title = 'Journal';
      break;
  }

  return `
    <div style="display:flex;align-items:center;gap:10px;min-width:0">
      <img src="./src/assets/hashi-icon.svg" alt="" style="width:24px;height:24px;border-radius:6px;flex-shrink:0">
      <h1 id="ttl">${title}</h1>
    </div>
    <div class="av" id="av" data-sheet="sync" aria-label="Sync and Profile">
      ${ic('user', 18)}
    </div>
  `;
}
