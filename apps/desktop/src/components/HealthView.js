import { ic } from '../icons.js';
import { S } from '../state.js';

export function renderHealthView() {
  const habitsHtml = S.habits
    .map(([name, done], i) => {
      return `
        <button class="chk ${done ? 'd' : ''}" data-h="${i}">
          <span class="box">${done ? ic('chk', 13) : ''}</span>
          <span>${name}</span>
        </button>
      `;
    })
    .join('');

  const hasBook = Boolean(S.reading && S.reading.title);
  const readingPct = hasBook && S.reading.totalPages > 0
    ? Math.min(100, (S.reading.currentPage / S.reading.totalPages) * 100)
    : 0;

  return `
    <div class="narrow">
      <h2>Health</h2>

      <div class="two" style="margin-top:0">
        <div class="card">
          <div class="lbl">Resting heart rate</div>
          <div class="big">${S.health?.restingHeartRate ? `${S.health.restingHeartRate} bpm` : '–'}</div>
        </div>
        <div class="card">
          <div class="lbl">Active burn</div>
          <div class="big">${S.health?.activeCalories ? `${S.health.activeCalories} kcal` : '–'}</div>
        </div>
      </div>

      <!-- Habits Card -->
      <div class="card">
        <div class="lbl">Habits</div>
        ${habitsHtml || '<p class="empty" style="margin:8px 0">No habits configured yet.</p>'}
      </div>

      <!-- Reading Tracker Card -->
      <div class="card">
        <div class="lbl">Reading · Active book</div>
        ${
          hasBook
            ? `
          <div style="font-size:16px;font-weight:500">${S.reading.title}</div>
          <div class="bar"><i style="width:${readingPct}%"></i></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
            <span class="mono">Page ${S.reading.currentPage} of ${S.reading.totalPages} (${Math.round(readingPct)}%)</span>
            <span class="mono">${S.reading.minutesToday} min today</span>
          </div>
        `
            : '<p class="empty" style="margin:8px 0">No active book.</p>'
        }
      </div>
    </div>
  `;
}
