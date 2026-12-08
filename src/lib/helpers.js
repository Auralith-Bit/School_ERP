/* ============================= HELPERS ============================= */

function esc(s) {
  return String(s).replace(/[&<>]/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;'
  }[c]));
}
function initials(name) {
  return name
    .split(' ')
    .map(word => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
function attChip(value) {
  if (value >= 90) {
    return `<span class="chip ok">${value}%</span>`;
  }

  if (value >= 80) {
    return `<span class="chip warn">${value}%</span>`;
  }

  return `<span class="chip bad">${value}%</span>`;
}
function ring(pct, color) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return `
    <div class="ring-wrap">
      <svg width="64" height="64">
        <circle cx="32" cy="32" r="${radius}" stroke="#EAEEF5" stroke-width="6" fill="none" />
        <circle cx="32" cy="32" r="${radius}" stroke="${color || 'var(--sky)'}" stroke-width="6" fill="none" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" stroke-linecap="round" />
      </svg>
      <div class="val">${pct}%</div>
    </div>`;
}

function toast(msg) {
  const host = document.getElementById('toastHost');
  const toastElement = document.createElement('div');

  toastElement.className = 'toast';
  toastElement.innerHTML = `<span class="dot"></span>${esc(msg)}`;

  host.appendChild(toastElement);

  setTimeout(() => {
    toastElement.style.opacity = '0';
    toastElement.style.transition = 'opacity .3s';

    setTimeout(() => toastElement.remove(), 320);
  }, 2400);
}

function openModal(title, bodyHtml, footHtml, wide) {
  const box = document.getElementById('modalBox');

  box.className = 'modal' + (wide ? ' wide' : '');
  box.innerHTML = `
    <div class="modal-head">
      <h3>${title}</h3>
      <button class="x-btn" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">${bodyHtml}</div>
    <div class="modal-foot">${footHtml || `<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="closeModal(); toast('Saved successfully')">Save</button>`}</div>`;

  document.getElementById('overlay').classList.add('show');
}

function closeModal() {
  document.getElementById('overlay').classList.remove('show');
}

function toolbar(placeholder, extraBtns) {
  return `
    <div class="toolbar">
      <div class="search-box">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input placeholder="${placeholder || 'Search…'}">
      </div>
      <select class="select-pill">
        <option>All Classes</option>
        <option>Seven</option>
        <option>Eight</option>
        <option>Nine</option>
      </select>
      ${extraBtns || ''}
    </div>`;
}

const calendarMonthNames = [
  'January', 'February', 'March', 'April',
  'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December'
];

let dashboardCalendarState = {
  year: new Date().getFullYear(),
  month: new Date().getMonth()
};

function buildCalendarHTML(year, month, tagged = {}) {
  const today = new Date();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const bsYear = month < 4 ? year + 56 : year + 57;

  let html = `
    <div class="calendar" id="dashboardCalendar">
      <div class="cal-head">
        <span onclick="dashboardCalendarNavigate(-1)" style="cursor:pointer">‹</span>
        <span>${calendarMonthNames[month]} ${year} · ${bsYear} B.S.</span>
        <span onclick="dashboardCalendarNavigate(1)" style="cursor:pointer">›</span>
      </div>
      <div class="cal-grid">
        ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div class="dow">${d}</div>`).join('')}`;

  for (let i = 0; i < firstDayIndex; i += 1) {
    html += '<div class="cal-day blank"></div>';
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const isToday = year === today.getFullYear() && month === today.getMonth() && day === today.getDate();
    const bsLabel = day;
    html += `
      <div class="cal-day ${isToday ? 'today' : ''}">
        <span class="n">${day}</span>
        <span class="bs">${bsLabel}</span>
      </div>`;
  }

  html += '</div></div>';
  return html;
}

function dashboardCalendarNavigate(direction) {
  dashboardCalendarState.month += direction;

  if (dashboardCalendarState.month < 0) {
    dashboardCalendarState.month = 11;
    dashboardCalendarState.year -= 1;
  }

  if (dashboardCalendarState.month > 11) {
    dashboardCalendarState.month = 0;
    dashboardCalendarState.year += 1;
  }

  const events = {
    2026: { 6: 'Class Trip', 15: 'Exam Day', 24: 'Staff Meeting' }
  };

  const tagged = events[dashboardCalendarState.year] || {};
  const calendar = document.getElementById('dashboardCalendar');

  if (calendar) {
    calendar.outerHTML = buildCalendarHTML(dashboardCalendarState.year, dashboardCalendarState.month, tagged);
  }
}
function approxBsToAd(bsDate) {
  if (!bsDate) return null;
  const normalized = bsDate.trim().replace(/\//g, '-');
  const parts = normalized.split('-').map(Number);

  if (parts.length !== 3 || parts.some(isNaN)) {
    return null;
  }
  const [year, month, day] = parts;
  const adYear = year - (month < 4 ? 56 : 57);

  return `${adYear.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
}

function approxAdToBs(adDate) {
  if (!adDate) return null;
  // Accept YYYY-MM-DD or DD/MM/YYYY or MM/DD/YYYY
  let normalized = adDate.trim();
  if (normalized.includes('/')) {
    const parts = normalized.split('/').map(Number);
    if (parts.length === 3 && !parts.some(isNaN)) {
      // Heuristic: if first part > 31 => YYYY/MM/DD, else assume DD/MM/YYYY
      if (parts[0] > 31) {
        normalized = `${parts[0].toString().padStart(4,'0')}-${parts[1].toString().padStart(2,'0')}-${parts[2].toString().padStart(2,'0')}`;
      } else {
        // DD/MM/YYYY -> convert to YYYY-MM-DD
        normalized = `${parts[2].toString().padStart(4,'0')}-${parts[1].toString().padStart(2,'0')}-${parts[0].toString().padStart(2,'0')}`;
      }
    }
  }

  const parts = normalized.replace(/\//g,'-').split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;

  const [year, month, day] = parts;
  const bsYear = year + (month < 4 ? 56 : 57);

  return `${bsYear.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
}

function convertBsToAd() {
  const input = document.getElementById('bsDateInput');
  const output = document.getElementById('dateConvertResult');

  if (!input || !output) {
    return;
  }

  const ad = approxBsToAd(input.value);
  if (ad) {
    output.textContent = `AD: ${ad}`;
    const adInput = document.getElementById('adDateInput');
    if (adInput) adInput.value = ad;
  } else {
    output.textContent = 'Enter a BS date as YYYY-MM-DD';
  }
}

function convertAdToBs() {
  const input = document.getElementById('adDateInput');
  const output = document.getElementById('dateConvertResult');

  if (!input || !output) {
    return;
  }

  const bs = approxAdToBs(input.value);
  if (bs) {
    output.textContent = `BS: ${bs}`;
    const bsInput = document.getElementById('bsDateInput');
    if (bsInput) bsInput.value = bs;
  } else {
    output.textContent = 'Enter an AD date as YYYY-MM-DD or DD/MM/YYYY';
  }
}

/* ============================= MODULE EXPORTS ============================= */
export {
  esc,
  initials,
  attChip,
  ring,
  toast,
  openModal,
  closeModal,
  toolbar,
  buildCalendarHTML,
  dashboardCalendarNavigate,
  approxBsToAd,
  approxAdToBs,
  convertBsToAd,
  convertAdToBs,
  calendarMonthNames,
  dashboardCalendarState,
};

export function expose(globals){
  if (typeof window !== 'undefined') {
    Object.assign(window, globals);
  }
}

expose({
  esc,
  initials,
  attChip,
  ring,
  toast,
  openModal,
  closeModal,
  toolbar,
  buildCalendarHTML,
  dashboardCalendarNavigate,
  approxBsToAd,
  approxAdToBs,
  convertBsToAd,
  convertAdToBs,
  calendarMonthNames,
});

if (typeof window !== 'undefined') {
  window.dashboardCalendarState = dashboardCalendarState;
}
