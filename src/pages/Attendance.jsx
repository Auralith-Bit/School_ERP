/* ============================= ATTENDANCE ============================= */
import { D } from '../data/index.js';
import { expose, approxAdToBs, calendarMonthNames, closeModal, toast } from '../lib/helpers.js';
import { go, renderView } from '../lib/router.js';
import { registerView } from '../lib/registry.js';

/* LEGACY EXPORTS — keep signatures byte-identical for Exams.jsx and modals */
function setAttStatus(btn){
  const strip = btn.parentElement;
  // reset all buttons
  strip.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.remove('active');
    b.style.background = '';
    b.style.color = '';
  });
  // activate clicked button + color
  btn.classList.add('active');
  const status = btn.textContent.trim();
  if(status === 'Present'){
    btn.style.background = '#1FA971';
    btn.style.color = '#fff';
  } else if(status === 'Absent'){
    btn.style.background = '#E5484D';
    btn.style.color = '#fff';
  } else if(status === 'Leave'){
    btn.style.background = 'var(--royal)';
    btn.style.color = '#fff';
  } else if(status === 'Late'){
    btn.style.background = 'var(--amber)';
    btn.style.color = '#fff';
  }
}

export function attendanceMarkTable(){
  return `<div class="table-wrap"><table>
    <thead><tr><th>Roll</th><th>Student</th><th>Status</th></tr></thead>
    <tbody>${D.students.filter(s=>s.cls==='Seven').map(s=>`<tr>
      <td>${s.roll}</td><td>${s.name}</td>
      <td>
        <div class="tab-strip" style="margin:0;">
          <button type="button" class="tab-btn active" style="background:#1FA971;color:#fff;" onclick="setAttStatus(this)">Present</button>
          <button type="button" class="tab-btn" onclick="setAttStatus(this)">Late</button>
          <button type="button" class="tab-btn" onclick="setAttStatus(this)">Absent</button>
          <button type="button" class="tab-btn" onclick="setAttStatus(this)">Leave</button>
        </div>
      </td>
    </tr>`).join('')}</tbody></table></div>`;
}

const attStatusColors = { Present: '#1FA971', Late: 'var(--amber)', Absent: '#E5484D', Leave: 'var(--royal)' };
const attMarkStatuses = ['Present', 'Late', 'Absent', 'Leave'];

let attMarkDraft = {};

function attMarkTableSet(roll, status){
  attMarkDraft = { ...attMarkDraft, [roll]: status };
  renderView(window.currentView);
}

export function AttendanceMarkTable(){
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Roll</th><th>Student</th><th>Status</th></tr></thead>
        <tbody>
          {D.students.filter(s => s.cls === 'Seven').map(s => {
            const activeStatus = attMarkDraft[s.roll] || 'Present';
            return (
              <tr key={s.id}>
                <td>{s.roll}</td>
                <td>{s.name}</td>
                <td>
                  <div className="tab-strip" style={{ margin: 0 }}>
                    {attMarkStatuses.map(st => (
                      <button
                        key={st}
                        type="button"
                        className={`tab-btn ${activeStatus === st ? 'active' : ''}`}
                        style={activeStatus === st ? { background: attStatusColors[st], color: '#fff' } : undefined}
                        onClick={() => attMarkTableSet(s.roll, st)}
                      >{st}</button>
                    ))}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

let attClassState = { cls: '', sec: '' };
let attSectionState = '';
let attCalState = { year: new Date().getFullYear(), month: new Date().getMonth() };
let attSelDate = new Date();
let attPendingDate = new Date();
let attSort = 'roll';
let attRecord = {};
let attCalOpen = false;

function attInitRecord() {
  attRecord = {};
  attStudents().forEach(s => {
    let status = 'Present';
    let late = 0;
    if (s.roll % 9 === 0) status = 'Absent';
    else if (s.roll % 7 === 0) status = 'Leave';
    else if (s.roll % 5 === 0) { status = 'Late'; late = (s.roll * 3) % 45 || 12; }
    attRecord[s.id] = { status, late };
  });
}
attInitRecord();

function attSectionOptions() {
  const seen = new Set();
  D.students.forEach(s => seen.add(s.sec));
  return Array.from(seen);
}

/* Dead-but-exposed string builder (legacy desktop shell) */
function attSectionSelect() {
  return `<select class="select-pill" id="attSection" style="flex:1 1 200px; max-width:300px;">
    ${attSectionOptions().map(sec => `<option ${sec === attSectionState ? 'selected' : ''}>${sec}</option>`).join('')}
  </select>`;
}

function attShowClasses() {
  renderView('att-classwise');
}

function attPickClass(cls) {
  attClassState = { cls, sec: attSectionState };
  attInitRecord();
  renderView('att-classwise');
}

function attSelectClassPair(value) {
  if (!value) return;
  const [cls, sec] = value.split('|');
  attClassState = { cls, sec };
  attSectionState = sec;
  attInitRecord();
  go('att-classwise');
}

function attStudents() {
  return D.students.filter(s => s.cls === attClassState.cls && s.sec === attClassState.sec);
}

function attSortedStudents() {
  const list = attStudents().slice();
  list.sort((a, b) => {
    if (attSort === 'name') return a.name.localeCompare(b.name);
    if (attSort === 'id') return a.id.localeCompare(b.id);
    if (attSort === 'late') {
      const la = attRecord[a.id] ? attRecord[a.id].late : 0;
      const lb = attRecord[b.id] ? attRecord[b.id].late : 0;
      return lb - la;
    }
    return a.roll - b.roll;
  });
  return list;
}

function attCounts() {
  let present = 0;
  let absent = 0;
  let leave = 0;
  attStudents().forEach(s => {
    const st = (attRecord[s.id] || { status: 'Present' }).status;
    if (st === 'Present' || st === 'Late') present++;
    else if (st === 'Absent') absent++;
    else leave++;
  });
  return { total: attStudents().length, present, absent, leave };
}

/* Dead-but-exposed string builder */
function attRows() {
  return attSortedStudents().map(s => {
    const rec = attRecord[s.id] || { status: 'Present', late: 0 };
    const colors = { Present: '#1FA971', Late: 'var(--amber)', Absent: '#E5484D', Leave: 'var(--royal)' };
    const buttons = ['Present', 'Late', 'Absent', 'Leave'].map(st => {
      const active = rec.status === st;
      return `<button type="button" class="tab-btn ${active ? 'active' : ''}" style="${active ? 'background:' + colors[st] + ';color:#fff;' : ''}" onclick="attSetStatus('${s.id}','${st}')">${st}</button>`;
    }).join('');
    return `<tr>
      <td>${s.id}</td><td>${s.name}</td>
      <td>${rec.late ? rec.late + ' min' : '—'}</td>
      <td><div class="tab-strip" style="margin:0;">${buttons}</div></td>
    </tr>`;
  }).join('');
}

function attSetStatus(id, status) {
  if (attRecord[id]) attRecord[id].status = status;
  renderView(window.currentView);
}

function attOpenLateModal(id) {
  const student = attStudents().find(s => s.id === id);
  const rec = attRecord[id];
  if (!student || !rec) return;
  const initials = student.name.split(' ').map(part => part[0]).slice(0, 2).join('');
  const box = document.getElementById('modalBox');
  box.className = 'modal att-late-modal';
  box.innerHTML = `<div class="late-student"><div class="att-avatar">${initials}</div><div><strong>${student.name}</strong><span>Roll No: ${student.roll}</span></div><button type="button" class="presence-toggle present" onclick="attQuickStatus('${id}');closeModal()">P</button></div><div class="late-modal-body"><div class="late-modal-title"><span class="late-clock">&#9716;</span><h3>Late Arrival Time</h3></div><label for="lateMinutes">Minutes Late</label><div class="late-minutes-input"><input id="lateMinutes" type="number" min="1" max="300" value="${rec.late || ''}" placeholder="0" autofocus><span>min</span></div></div><div class="late-modal-actions"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="attSaveLate('${id}')">&#10003; Save &amp; Proceed</button></div>`;
  document.getElementById('overlay').classList.add('show');
}

function attSaveLate(id) {
  const input = document.getElementById('lateMinutes');
  const enteredMinutes = Number(input && input.value);
  if (!enteredMinutes || enteredMinutes < 1) {
    if (input) input.focus();
    return;
  }
  const minutes = Math.min(300, enteredMinutes);
  attRecord[id].late = minutes;
  attRecord[id].status = 'Late';
  renderView(window.currentView);
  closeModal();
}

function attQuickStatus(id) {
  if (!attRecord[id]) return;
  attRecord[id].status = attRecord[id].status === 'Present' ? 'Absent' : 'Present';
  attRecord[id].late = 0;
  renderView(window.currentView);
}

/* Dead-but-exposed string builder */
function attStudentCards() {
  return attSortedStudents().map(s => {
    const rec = attRecord[s.id] || { status: 'Present', late: 0 };
    const initials = s.name.split(' ').map(part => part[0]).slice(0, 2).join('');
    const present = rec.status === 'Present' || rec.status === 'Late';
    return `<article class="att-student-card"><div class="att-avatar">${initials}</div><div class="att-student-info"><strong>${s.name}</strong><span>Reg No. ${s.id} | Roll No. ${s.roll}</span></div><label class="late-toggle"><input type="checkbox" ${rec.late ? 'checked' : ''} onclick="event.preventDefault();attOpenLateModal('${s.id}')"><i></i><span>Late</span></label><button type="button" class="presence-toggle ${present ? 'present' : 'absent'}" onclick="attQuickStatus('${s.id}')" aria-label="Toggle attendance for ${s.name}">${present ? 'P' : 'A'}</button></article>`;
  }).join('');
}

function attChangeSort(val) {
  attSort = val;
  renderView(window.currentView);
}

function attAbsenteeSort(items, labelFor) {
  return items.slice().sort((a, b) => {
    const first = labelFor(a);
    const second = labelFor(b);
    if (attSort === 'id') return first.localeCompare(second, undefined, { numeric: true });
    if (attSort === 'late') return second.length - first.length;
    if (attSort === 'subject_id') return first.split('').reverse().join('').localeCompare(second.split('').reverse().join(''));
    return first.localeCompare(second);
  });
}

// Display-ready attendance totals for the dashboard cards. These keep the
// prototype populated while real class attendance is loaded from the API.
function attSummaryValues(label, actualTotal, actualAbsent) {
  const samples = {
    'Seven - Lumbini': [38, 3],
    'Seven - Bagmati': [37, 3],
    'Eight - Gandaki': [47, 2],
    'Eight - Lumbini': [42, 4],
    'Nine - Lumbini': [36, 2]
  };
  const [total, absent] = samples[label] || [Math.max(actualTotal, 30), Math.max(actualAbsent, 1)];
  return { total: Math.max(total, actualTotal), absent: Math.max(absent, actualAbsent) };
}

function attRenderStats() {
  renderView(window.currentView);
}

function attDateLabel(d) {
  const date = d || attSelDate;
  const y = date.getFullYear();
  const m = date.getMonth();
  const day = date.getDate();
  const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const bs = typeof approxAdToBs === 'function' ? approxAdToBs(iso) : '';
  const human = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  return `${human}${bs ? ' · ' + bs + ' B.S.' : ''}`;
}

function attCalendarHTML() {
  const today = new Date();
  const firstDayIndex = new Date(attCalState.year, attCalState.month, 1).getDay();
  const daysInMonth = new Date(attCalState.year, attCalState.month + 1, 0).getDate();
  const bsYear = attCalState.month < 4 ? attCalState.year + 56 : attCalState.year + 57;

  let html = `
    <div class="calendar compact">
      <div class="cal-head">
        <span onclick="attCalNavigate(-1)" style="cursor:pointer">‹</span>
        <span>${calendarMonthNames[attCalState.month]} ${attCalState.year} · ${bsYear} B.S.</span>
        <span onclick="attCalNavigate(1)" style="cursor:pointer">›</span>
      </div>
      <div class="cal-grid">
        ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div class="dow">${d}</div>`).join('')}`;

  for (let i = 0; i < firstDayIndex; i += 1) html += '<div class="cal-day blank"></div>';

  for (let day = 1; day <= daysInMonth; day += 1) {
    const isSel = attPendingDate.getFullYear() === attCalState.year && attPendingDate.getMonth() === attCalState.month && attPendingDate.getDate() === day;
    const isToday = today.getFullYear() === attCalState.year && today.getMonth() === attCalState.month && today.getDate() === day;
    html += `
      <div class="cal-day ${isToday ? 'today' : ''}" onclick="attPickDate(${day})" style="cursor:pointer;${isSel ? 'outline:2px solid var(--royal);outline-offset:-2px;border-radius:8px;background:var(--sky-light);' : ''}">
        <span class="n">${day}</span>
      </div>`;
  }

  html += '</div></div>';
  return html;
}

function attCalNavigate(direction) {
  attCalState.month += direction;
  if (attCalState.month < 0) {
    attCalState.month = 11;
    attCalState.year -= 1;
  }
  if (attCalState.month > 11) {
    attCalState.month = 0;
    attCalState.year += 1;
  }
  renderView(window.currentView);
}

function attPickDate(day) {
  attPendingDate = new Date(attCalState.year, attCalState.month, day);
  renderView(window.currentView);
}

function attDateDetail() {
  const date = attPendingDate;
  const y = date.getFullYear();
  const m = date.getMonth();
  const day = date.getDate();
  const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const bs = typeof approxAdToBs === 'function' ? approxAdToBs(iso) : '';
  const human = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  return `<div class="ad">AD · ${human}</div><div class="bs">BS · ${bs || '—'}</div>`;
}

function attCalOK() {
  attSelDate = new Date(attPendingDate);
  attCalOpen = false;
  renderView(window.currentView);
}

function attCalCancel() {
  attCalOpen = false;
  renderView(window.currentView);
}

function attSubmit() {
  const c = attCounts();
  const rate = c.total ? ((c.present / c.total) * 100).toFixed(1) : '0.0';
  const iso = `${attSelDate.getFullYear()}-${String(attSelDate.getMonth() + 1).padStart(2, '0')}-${String(attSelDate.getDate()).padStart(2, '0')}`;
  const bsDate = typeof approxAdToBs === 'function' ? approxAdToBs(iso) : iso;
  const box = document.getElementById('modalBox');
  box.className = 'modal att-review-modal';
  box.innerHTML = `<div class="review-head"><h3>Attendance Details</h3><button class="x-btn" onclick="closeModal()">&#10005;</button></div><div class="review-class"><span class="review-cap">&#127891;</span><div><strong>${attClassState.cls} ${attClassState.sec}</strong><span>${bsDate}</span></div></div><div class="review-grid"><div class="review-stat students"><span>&#128101; Students</span><b>${c.total}</b></div><div class="review-stat present"><span>&#10003; Present</span><b>${c.present}</b></div><div class="review-stat leave"><span>&#9716; Leave</span><b>${c.leave}</b></div><div class="review-stat absent"><span>&#10005; Absent</span><b>${c.absent}</b></div></div><div class="review-rate"><span>Attendance Rate</span><b>${rate}%</b></div><div class="review-notice"><span class="notice-icon">i</span><p>Please verify all attendance data before saving.</p><label><input type="checkbox" checked> <span>Notify</span></label></div><div class="review-actions"><button class="btn" onclick="closeModal()">Back</button><button class="btn primary" onclick="attSaveAttendance()">Save Attendance</button></div>`;
  document.getElementById('overlay').classList.add('show');
}

let attMarkedLog = {};

function attDateStamp(date) {
  const d = date || attSelDate;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function attSaveAttendance() {
  const key = `${attClassState.cls}|${attClassState.sec}|${attDateStamp()}`;
  attMarkedLog[key] = { time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) };
  closeModal();
  toast(`Attendance saved for ${attClassState.cls} - ${attClassState.sec}`);
}

function attScrollSubjects(direction) {
  const strip = document.querySelector('.subject-tabs');
  if (strip) strip.scrollBy({ left: direction * 180, behavior: 'smooth' });
}

function attToggleCal() {
  const opening = !attCalOpen;
  if (opening) {
    attPendingDate = new Date(attSelDate);
    attCalState.year = attSelDate.getFullYear();
    attCalState.month = attSelDate.getMonth();
  }
  attCalOpen = !attCalOpen;
  renderView(window.currentView);
}

function SearchIcon(){
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function CalendarIcon(){
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function CalPopover(){
  return (
    <div className={`cal-popover ${attCalOpen ? 'open' : ''}`} id="attCalWrap">
      <div className="cal-picked" id="attPicked" dangerouslySetInnerHTML={{ __html: attDateDetail() }} />
      <div id="attCalBox" dangerouslySetInnerHTML={{ __html: attCalendarHTML() }} />
      <div className="cal-popover-foot">
        <button className="btn" onClick={attCalCancel}>Cancel</button>
        <button className="btn primary" onClick={attCalOK}>OK</button>
      </div>
    </div>
  );
}

function AttStudentCard({ s }){
  const rec = attRecord[s.id] || { status: 'Present', late: 0 };
  const initials = s.name.split(' ').map(part => part[0]).slice(0, 2).join('');
  const present = rec.status === 'Present' || rec.status === 'Late';
  return (
    <article className="att-student-card">
      <div className="att-avatar">{initials}</div>
      <div className="att-student-info">
        <strong>{s.name}</strong>
        <span>Reg No. {s.id} | Roll No. {s.roll}</span>
      </div>
      <label className="late-toggle">
        <input
          type="checkbox"
          checked={!!rec.late}
          onChange={e => { e.preventDefault(); attOpenLateModal(s.id); }}
        />
        <i />
        <span>Late</span>
      </label>
      <button
        type="button"
        className={`presence-toggle ${present ? 'present' : 'absent'}`}
        onClick={() => attQuickStatus(s.id)}
        aria-label={`Toggle attendance for ${s.name}`}
      >{present ? 'P' : 'A'}</button>
    </article>
  );
}

function ClasswiseAttendance(){
  const c = attCounts();
  const selected = attClassState.cls && attClassState.sec;
  const classPairs = Array.from(new Map(D.students.map(s => [`${s.cls}|${s.sec}`, `${s.cls} - ${s.sec}`])).entries());
  return (
    <div className="att-mobile-shell">
      <div className="att-controls">
        <select
          className="select-pill att-class-select"
          id="attClassPair"
          value={selected ? `${attClassState.cls}|${attClassState.sec}` : ''}
          onChange={e => attSelectClassPair(e.target.value)}
          aria-label="Select class and section"
        >
          <option value="">Select Class - Section</option>
          {classPairs.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <div className="att-date-control">
          <button className="btn icon-only" onClick={attToggleCal} title="Pick attendance date" aria-label="Pick attendance date">{'📅'}</button>
          <span>{attDateLabel()}</span>
          <CalPopover />
        </div>
      </div>
      {selected ? (
        <>
          <div className="att-summary-bar">
            <div><span>Total Std</span><b>{c.total}</b></div>
            <div><span>Present</span><b>{c.present}</b></div>
            <div><span>Absent</span><b>{c.absent}</b></div>
            <div className="att-sort">
              <label>Sort By</label>
              <select className="select-pill" value={attSort} onChange={e => attChangeSort(e.target.value)} aria-label="Sort students">
                <option value="roll">Roll</option>
                <option value="name">Name</option>
                <option value="id">Student ID</option>
                <option value="late">Late min</option>
              </select>
            </div>
          </div>
          <div className="att-student-list" id="attStudentList">
            {attSortedStudents().map(s => <AttStudentCard key={s.id} s={s} />)}
          </div>
          <footer className="att-save-bar">
            <label><input type="checkbox" defaultChecked /> <span>Notify</span></label>
            <button className="btn cancel" onClick={() => go('dashboard')}>Cancel</button>
            <button className="btn primary" onClick={attSubmit}>Verify &amp; Save</button>
          </footer>
        </>
      ) : (
        <div className="att-empty-state">
          <div className="att-empty-icon">{'■'}</div>
          <h2>No data available</h2>
          <p>Try changing filters or check back later.</p>
        </div>
      )}
    </div>
  );
}
registerView('att-classwise', ClasswiseAttendance);

let attSubjectState = '';
let attSubjectSummaryState = null;
let attSubjectSummarySubject = 'Accounts';

function attSubjectSetClass(value) {
  if (!value) return;
  const [cls, sec] = value.split('|');
  attClassState = { cls, sec };
  attSectionState = sec;
  attSubjectState = '';
  attInitRecord();
  go('att-subjectwise');
}

function attSubjectPick(subject) {
  if (!attClassState.cls) {
    attClassState = { cls: 'Eight', sec: 'Gandaki' };
    attSectionState = 'Gandaki';
    attInitRecord();
  }
  attSubjectState = subject;
  go('att-subjectwise');
}

function attSubjectCancel() {
  attSubjectState = '';
  go('att-subjectwise');
}

const attSubjects = ['Accounts', 'English', 'Health', 'Mathematics', 'Nepali', 'Science', 'Social Studies', 'Computer Science', 'Economics', 'Optional Mathematics'];

function SubjectwiseAttendance(){
  const pairs = Array.from(new Map([...D.students.map(s => [`${s.cls}|${s.sec}`, `${s.cls} - ${s.sec}`]), ['Ten|Gandaki', 'Ten - Gandaki']]).entries());
  const selectedClass = attClassState.cls && attClassState.sec;
  const c = selectedClass && attSubjectState ? attCounts() : { total: 0, present: 0, absent: 0 };
  return (
    <div className="att-mobile-shell att-subject-shell">
      <div className="att-controls">
        <select
          className="select-pill att-class-select"
          value={attClassState.cls ? `${attClassState.cls}|${attClassState.sec}` : ''}
          onChange={e => attSubjectSetClass(e.target.value)}
          aria-label="Select class and section"
        >
          <option value="">Select Class - Section</option>
          {pairs.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <div className="att-date-control">
          <button className="btn icon-only" onClick={attToggleCal} title="Pick attendance date" aria-label="Pick attendance date">{'📅'}</button>
          <span>{attDateLabel()}</span>
          <CalPopover />
        </div>
      </div>
      <div className="att-summary-bar">
        <div><span>Total Std</span><b>{c.total}</b></div>
        <div><span>Present</span><b>{c.present}</b></div>
        <div><span>Absent</span><b>{c.absent}</b></div>
        <div className="att-sort">
          <label>Sort By</label>
          <select className="select-pill" value={attSort} onChange={e => attChangeSort(e.target.value)} aria-label="Sort students">
            <option value="roll">Roll</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>
      <div className="subject-strip" aria-label="Subjects">
        <button type="button" className="subject-scroll" onClick={() => attScrollSubjects(-1)} aria-label="Previous subjects">{'←'}</button>
        <div className="subject-tabs">
          {attSubjects.map(subject => (
            <button key={subject} type="button" className={`subject-tab ${attSubjectState === subject ? 'active' : ''}`} onClick={() => attSubjectPick(subject)}>{subject}</button>
          ))}
        </div>
        <button type="button" className="subject-scroll" onClick={() => attScrollSubjects(1)} aria-label="Next subjects">{'→'}</button>
      </div>
      {attSubjectState ? (
        <>
          <div className="att-student-list" id="attStudentList">
            {attSortedStudents().map(s => <AttStudentCard key={s.id} s={s} />)}
          </div>
          <footer className="att-save-bar">
            <label><input type="checkbox" defaultChecked /> <span>Notify</span></label>
            <button className="btn cancel" onClick={attSubjectCancel}>Cancel</button>
            <button className="btn primary" onClick={attSubmit}>Verify &amp; Save</button>
          </footer>
        </>
      ) : (
        <div className="att-empty-state">
          <div className="att-empty-icon">{'■'}</div>
          <h2>No data available</h2>
          <p>Choose a subject to mark attendance.</p>
        </div>
      )}
    </div>
  );
}
registerView('att-subjectwise', SubjectwiseAttendance);

let bioClassState = '';
const bioOptions = [
  ['Seven|Gandaki', 'Seven - Gandaki'],
  ['Seven|Lumbini', 'Seven - Lumbini'],
  ['Eight|Gandaki', 'Eight - Gandaki'],
  ['Eight|Lumbini', 'Eight - Lumbini'],
  ['Nine|Lumbini', 'Nine - Lumbini'],
  ['Ten|Gandaki', 'Ten - Gandaki']
];

function bioSetClass(value) {
  bioClassState = value;
  go('att-bio');
}

function bioRoster() {
  const [cls, sec] = bioClassState.split('|');
  const matched = D.students.filter(s => s.cls === cls && s.sec === sec);
  if (matched.length) return matched;
  return ['Ishorwal Pandey', 'Ali Suba', 'Amrish Paswan', 'Angel Upadhyay', 'Ankit Chaudhary', 'Ankush Paswan', 'Anshi Kandu', 'Arjun Kahar', 'Asadullah Obaid Khan', 'Ayad Akthar Khan', 'Ayush Barai', 'Bishwash Gaud'].map((name, index) => ({ id: `PS${String(700 + index).padStart(4, '0')}`, name, roll: index + 1 }));
}

function BioAttendance(){
  const selected = bioClassState !== '';
  const roster = selected ? bioRoster() : [];
  return (
    <div className="att-mobile-shell att-bio-shell">
      <div className="att-controls">
        <select
          className="select-pill bio-class-select"
          value={bioClassState}
          onChange={e => bioSetClass(e.target.value)}
          aria-label="Select class and section"
        >
          <option value="">Select Class - Section</option>
          {bioOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      {selected ? (
        <div className="bio-table-wrap">
          <table>
            <thead><tr><th>S.N</th><th>Name &amp; Roll No.</th><th>In Time</th><th>Out Time</th><th>Attendance</th></tr></thead>
            <tbody>
              {roster.map((student, index) => (
                <tr key={student.id}>
                  <td className="bio-no">{index + 1}</td>
                  <td><div className="bio-student"><strong>{student.name}</strong><span>Roll No: {student.roll} | Regd No: {student.id}</span></div></td>
                  <td>-</td>
                  <td>-</td>
                  <td className="bio-attendance">W</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="att-empty-state">
          <div className="att-empty-icon">{'■'}</div>
          <h2>No data available</h2>
          <p>Try changing filters or check back later.</p>
        </div>
      )}
    </div>
  );
}
registerView('att-bio', BioAttendance);

let qrAttendanceType = 'Others';

function qrSetAttendanceType(value) {
  qrAttendanceType = value;
  renderView('att-qr');
}

function qrSelectImage(input) {
  if (input.files && input.files[0]) toast(`Scanning ${input.files[0].name}`);
}

function QrAttendance(){
  return (
    <div className="qr-scan-shell">
      <select className="qr-type-select" value={qrAttendanceType} onChange={e => qrSetAttendanceType(e.target.value)} aria-label="Attendance type">
        {['Day Scholar', 'Hostel', 'Others', 'Transport'].map(type => <option key={type}>{type}</option>)}
      </select>
      <div className="qr-viewfinder" aria-label="QR scan area">
        <span className="scan-corner tl" />
        <span className="scan-corner tr" />
        <span className="scan-corner bl" />
        <span className="scan-corner br" />
        <span className="scan-line" />
      </div>
      <section className="qr-instructions">
        <h2>Place the QR code inside the area</h2>
        <p>Scanning will start automatically</p>
        <div className="qr-actions">
          <button className="qr-action" type="button" onClick={() => toast('Flash toggled')} title="Toggle flash" aria-label="Toggle flash">{'💡'}</button>
          <label className="qr-action" title="Scan an image" aria-label="Scan an image">
            <input type="file" accept="image/*" capture="environment" onChange={e => qrSelectImage(e.target)} />
            {'📷'}
          </label>
        </div>
      </section>
    </div>
  );
}
registerView('att-qr', QrAttendance);

function AbsenteeFilterBar({ dateStr }){
  return (
    <div className="absentee-filter-bar">
      <button className="btn date-btn" onClick={attOpenIntervalModal} style={{ flex: 1, justifyContent: 'space-between' }}>
        <span className="btn-label-text">{dateStr}</span>
        <span className="cal-ic">{'📅'}</span>
      </button>
      <div className="sort-select-wrapper" style={{ flex: 1 }}>
        <select className="select-pill sort-select" id="attSort" value={attSort} onChange={e => attChangeSort(e.target.value)}>
          <option value="" disabled hidden>Sort By</option>
          <option value="name">Name</option>
          <option value="id">ID</option>
          <option value="late">Late Minutes</option>
          <option value="class">Class</option>
          <option value="subject_id">Subject ID</option>
        </select>
      </div>
    </div>
  );
}

function AttendanceRing({ total, absent }){
  return (
    <div className="attendance-ring" aria-label={`${total} students, ${absent} absent`}>
      <b>{total}</b><i>{absent}</i><small>Total&nbsp;&nbsp;Absent</small>
    </div>
  );
}

function AbsenteeTabs({ active }){
  return (
    <div className="absentee-tab-strip">
      <button type="button" className={`tab-btn ${active === 'class' ? 'active' : ''}`} onClick={() => go('att-absentees-class')}>Class Wise</button>
      <button type="button" className={`tab-btn ${active === 'subject' ? 'active' : ''}`} onClick={() => go('att-absentees-subject')}>Subject Wise</button>
    </div>
  );
}

function AbsenteesClass(){
  const dateStr = attIntervalLabel();
  const badgeDate = attIntervalBadgeDate();
  const day = badgeDate.getDate();
  const month = badgeDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();

  const classPairs = Array.from(
    new Map(D.students.map(s => [`${s.cls} - ${s.sec}`, { cls: s.cls, sec: s.sec }])).entries()
  );

  const cards = attAbsenteeSort(classPairs, ([label]) => label).map(([label, info]) => {
    const absentCount = D.students.filter(s => {
      if (s.cls !== info.cls || s.sec !== info.sec) return false;
      return attIsAbsentForInterval(s);
    }).length;
    const actualTotal = D.students.filter(s => s.cls === info.cls && s.sec === info.sec).length;
    const summary = attSummaryValues(label, actualTotal, absentCount);
    return (
      <article
        className="absentee-summary-card"
        role="button"
        tabIndex={0}
        key={label}
        onClick={() => attOpenClassAttendanceSummary(info.cls, info.sec)}
        onKeyDown={e => { if (e.key === 'Enter') attOpenClassAttendanceSummary(info.cls, info.sec); }}
      >
        <div className="absentee-summary-copy"><h4>{label}</h4><span className="absent-count">{summary.absent} absent</span></div>
        <AttendanceRing total={summary.total} absent={summary.absent} />
      </article>
    );
  });

  return (
    <div className="absentee-mobile-shell">
      <AbsenteeFilterBar dateStr={dateStr} />
      <AbsenteeTabs active="class" />
      <div className="absentee-timeline-list">
        <p className="name-sub absentee-range-label">{attIntervalDescription()}</p>
        {cards}
      </div>
    </div>
  );
}
registerView('att-absentees-class', AbsenteesClass);

let attClassDetailState = { cls: '', sec: '' };

function attOpenClassAttendanceSummary(cls, sec) {
  attSummaryState = { cls, sec };
  attSummaryQuery = `${cls} ${sec}`;
  go('att-summary-class');
}

function ClassAttendanceSummary(){
  const { cls, sec } = attClassDetailState;
  const source = D.students.filter(student => student.cls === cls && student.sec === sec);
  const demoNames = ['Ayush Pariyar', 'Abdullah Saheban', 'Agrataa Rajya Laxmi Rana', 'Ajay Kohar'];
  const seed = source[0] || D.students[0];
  if (!seed) {
    return <div className="empty"><div className="glyph">{'📊'}</div><b>No data available</b></div>;
  }
  const students = Array.from({ length: Math.max(4, source.length) }, (_, index) => source[index] || {
    ...seed,
    id: `PS00${704 + index}`,
    name: demoNames[index],
    roll: index + 1
  });
  const rows = students.map((student, index) => {
    const present = 5 + ((student.roll + index) % 3);
    const absent = Math.max(1, 20 - present);
    const initials = student.name.split(' ').map(part => part[0]).slice(0, 2).join('');
    return (
      <article className="class-attendance-student" key={`${student.id}-${index}`}>
        <div className="class-summary-avatar">{initials}</div>
        <div className="class-summary-student-copy">
          <strong>{student.name}</strong>
          <span>{`${cls} - ${sec} | Roll: ${student.roll} | Regd: ${student.id}`}</span>
        </div>
        <div className="student-attendance-values">
          <span>Present: <b>{`${present}.0`}</b></span>
          <span>Absent: <b>{`${absent}.0`}</b></span>
          <span>Late: <b>0.0</b></span>
          <span>Leave: <b>0.0</b></span>
        </div>
      </article>
    );
  });
  return (
    <div className="class-attendance-page">
      <button className="class-detail-back" type="button" onClick={() => go('att-absentees-class')}>{'←'} Back</button>
      <h2>Classwise Attendance Summary</h2>
      <div className="class-detail-select">{`${cls} - ${sec}`}<span>{'▾'}</span></div>
      <section className="class-summary-overview">
        <div className="class-summary-tiles">
          <div className="green">20<span>Working<br />Days</span></div>
          <div className="sand">1.0<span>Holidays</span></div>
          <div className="blue">10.0<span>Weeks<br />Off</span></div>
          <div className="pink">5.0<span>Events</span></div>
        </div>
        <div className="attendance-bars">
          <div><b>E</b><i style={{ width: '22%', background: '#ef4444' }} /></div>
          <div><b>W</b><i style={{ width: '42%', background: '#38bdf8' }} /></div>
          <div><b>H</b><i style={{ width: '8%', background: '#f59e0b' }} /></div>
          <div><b>S</b><i style={{ width: '88%', background: '#22c55e' }} /></div>
        </div>
      </section>
      <section className="class-attendance-students">{rows}</section>
    </div>
  );
}
registerView('att-class-attendance-summary', ClassAttendanceSummary);

let attIntervalState = 'Today';
let attCustomRange = { start: null, end: null };
let attRangePending = { start: null, end: null };
let attRangeCalendar = { year: new Date().getFullYear(), month: new Date().getMonth() };
let attSelectedMonth = null;
let attSelectedQuarter = null;
let attSelectedHalfYear = null;
let attSelectedYear = null;

const attQuarterOptions = [
  { label: 'Baisakh–Asar', months: [3, 4, 5] },
  { label: 'Shrawan–Ashoj', months: [6, 7, 8] },
  { label: 'Kartik–Poush', months: [9, 10, 11] },
  { label: 'Magh–Chaitra', months: [0, 1, 2] }
];

const attHalfYearOptions = [
  { label: 'Baisakh–Bhadra', months: [3, 4, 5, 6, 7] },
  { label: 'Ashoj–Chaitra', months: [8, 9, 10, 11, 0, 1, 2] }
];

function attIntervalLabel() {
  if (attIntervalState === 'All Time') return 'All Time';
  if (attIntervalState === 'Yearly' && attSelectedYear) return `${attSelectedYear} B.S.`;
  if (attIntervalState === 'Half Yearly' && attSelectedHalfYear !== null) {
    return attHalfYearOptions[attSelectedHalfYear].label;
  }
  if (attIntervalState === 'Quarterly' && attSelectedQuarter !== null) {
    return attQuarterOptions[attSelectedQuarter].label;
  }
  if (attIntervalState === 'Select Month' && attSelectedMonth) {
    return attSelectedMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }
  if (attIntervalState === 'Custom Date Range' && attCustomRange.start && attCustomRange.end) {
    const format = date => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    return `${format(attCustomRange.start)} – ${format(attCustomRange.end)}`;
  }
  return attIntervalState;
}

function attIntervalBadgeDate() {
  if (attIntervalState === 'Yearly' && attSelectedYear) return new Date(attSelectedYear - 57, 3, 1);
  if (attIntervalState === 'Half Yearly' && attSelectedHalfYear !== null) {
    return new Date(attSelDate.getFullYear(), attHalfYearOptions[attSelectedHalfYear].months[0], 1);
  }
  if (attIntervalState === 'Quarterly' && attSelectedQuarter !== null) {
    return new Date(attSelDate.getFullYear(), attQuarterOptions[attSelectedQuarter].months[0], 1);
  }
  if (attIntervalState === 'Select Month' && attSelectedMonth) return attSelectedMonth;
  return attIntervalState === 'Custom Date Range' && attCustomRange.end
    ? attCustomRange.end
    : attSelDate;
}

// The demo has no attendance-history API. Use a stable date-based record for
// non-today intervals so each selected period presents its own related data.
function attIsAbsentForInterval(student) {
  if (attIntervalState === 'Today') {
    const rec = attRecord[student.id];
    return rec ? rec.status === 'Absent' : student.roll % 9 === 0;
  }
  const dateKey = attIntervalState === 'Select Month' && attSelectedMonth
    ? `month:${attSelectedMonth.getFullYear()}-${attSelectedMonth.getMonth()}`
    : attIntervalState === 'Quarterly' && attSelectedQuarter !== null
    ? `quarter:${attSelDate.getFullYear()}:${attSelectedQuarter}`
    : attIntervalState === 'Half Yearly' && attSelectedHalfYear !== null
    ? `half-year:${attSelDate.getFullYear()}:${attSelectedHalfYear}`
    : attIntervalState === 'Yearly' && attSelectedYear
    ? `year:${attSelectedYear}`
    : attIntervalState === 'Custom Date Range' && attCustomRange.start
    ? `${attCustomRange.start.toISOString().slice(0, 10)}:${attCustomRange.end.toISOString().slice(0, 10)}`
    : `${attIntervalState}:${attSelDate.toISOString().slice(0, 10)}`;
  let hash = 0;
  for (const char of `${student.id}:${dateKey}`) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 8 === 0;
}

function attIntervalDescription() {
  return attIntervalState === 'All Time'
    ? 'Showing all available absentee records'
    : `Showing absentee data for ${attIntervalLabel()}`;
}

function attRefreshAbsenteeView() {
  renderView(window.currentView);
}

function attOpenIntervalModal() {
  const options = [
    'Today',
    'Select Month',
    'Quarterly',
    'Half Yearly',
    'Yearly',
    'All Time',
    'Custom Date Range'
  ];

  const listHTML = options.map(opt => `
    <li class="interval-option ${attIntervalState === opt ? 'active' : ''}" onclick="attSelectInterval('${opt}')">
      <span class="radio-dot"></span>
      <span class="label-text">${opt}</span>
    </li>
  `).join('');

  const box = document.getElementById('modalBox');
  if (box) {
    box.className = 'modal date-interval-modal';
    box.innerHTML = `
      <div class="interval-header">
        <button class="back-btn" onclick="closeModal()">&#8592;</button>
        <h3>Date Interval</h3>
        <button class="close-dash" onclick="closeModal()">&#8210;</button>
      </div>
      <ul class="interval-list">
        ${listHTML}
      </ul>
    `;
    document.getElementById('overlay').classList.add('show');
  }
}

function attSelectInterval(selected) {
  attIntervalState = selected;
  if (selected === 'Select Month') {
    attOpenMonthModal();
    return;
  }
  if (selected === 'Quarterly') {
    attOpenQuarterModal();
    return;
  }
  if (selected === 'Half Yearly') {
    attOpenHalfYearModal();
    return;
  }
  if (selected === 'Yearly') {
    attOpenYearModal();
    return;
  }
  if (selected === 'Custom Date Range') {
    attOpenCustomRangeCalendar();
    return;
  }
  closeModal();
  attRefreshAbsenteeView();
}

function attOpenQuarterModal() {
  const box = document.getElementById('modalBox');
  if (!box) return;
  box.className = 'modal date-interval-modal quarter-picker-modal';
  box.innerHTML = `
    <div class="interval-header">
      <button class="back-btn" type="button" onclick="attOpenIntervalModal()">&#8592;</button>
      <h3>Quarterly</h3>
      <button class="close-dash" type="button" onclick="closeModal()">&#10005;</button>
    </div>
    <ul class="interval-list quarter-picker-list">
      ${attQuarterOptions.map((quarter, index) => `<li class="interval-option ${attSelectedQuarter === index ? 'active' : ''}" onclick="attSelectQuarter(${index})"><span class="radio-dot"></span><span class="label-text">${quarter.label}</span></li>`).join('')}
    </ul>`;
  document.getElementById('overlay').classList.add('show');
}

function attSelectQuarter(index) {
  attIntervalState = 'Quarterly';
  attSelectedQuarter = index;
  closeModal();
  attRefreshAbsenteeView();
}

function attOpenHalfYearModal() {
  const box = document.getElementById('modalBox');
  if (!box) return;
  box.className = 'modal date-interval-modal half-year-picker-modal';
  box.innerHTML = `
    <div class="interval-header">
      <button class="back-btn" type="button" onclick="attOpenIntervalModal()">&#8592;</button>
      <h3>Half Yearly</h3>
      <button class="close-dash" type="button" onclick="closeModal()">&#10005;</button>
    </div>
    <ul class="interval-list half-year-picker-list">
      ${attHalfYearOptions.map((period, index) => `<li class="interval-option ${attSelectedHalfYear === index ? 'active' : ''}" onclick="attSelectHalfYear(${index})"><span class="radio-dot"></span><span class="label-text">${period.label}</span></li>`).join('')}
    </ul>`;
  document.getElementById('overlay').classList.add('show');
}

function attSelectHalfYear(index) {
  attIntervalState = 'Half Yearly';
  attSelectedHalfYear = index;
  closeModal();
  attRefreshAbsenteeView();
}

function attOpenYearModal() {
  const box = document.getElementById('modalBox');
  if (!box) return;
  const years = Array.from({ length: 51 }, (_, index) => 2058 + index);
  box.className = 'modal date-interval-modal year-picker-modal';
  box.innerHTML = `
    <div class="interval-header">
      <button class="back-btn" type="button" onclick="attOpenIntervalModal()">&#8592;</button>
      <h3>Select Year</h3>
      <button class="close-dash" type="button" onclick="closeModal()">&#10005;</button>
    </div>
    <ul class="interval-list year-picker-list">
      ${years.map(year => `<li class="interval-option ${attSelectedYear === year ? 'active' : ''}" onclick="attSelectYear(${year})"><span class="radio-dot"></span><span class="label-text">${year}</span></li>`).join('')}
    </ul>`;
  document.getElementById('overlay').classList.add('show');
}

function attSelectYear(year) {
  attIntervalState = 'Yearly';
  attSelectedYear = year;
  closeModal();
  attRefreshAbsenteeView();
}

function attOpenMonthModal() {
  const box = document.getElementById('modalBox');
  if (!box) return;
  const year = attSelDate.getFullYear();
  const months = Array.from({ length: 12 }, (_, month) => new Date(year, month, 1));
  box.className = 'modal date-interval-modal month-picker-modal';
  box.innerHTML = `
    <div class="interval-header">
      <button class="back-btn" type="button" onclick="attOpenIntervalModal()">&#8592;</button>
      <h3>Select Month</h3>
      <button class="close-dash" type="button" onclick="closeModal()">&#10005;</button>
    </div>
    <p class="month-picker-year">${year}</p>
    <ul class="interval-list month-picker-list">
      ${months.map(date => {
        const selected = attSelectedMonth && attSelectedMonth.getFullYear() === year && attSelectedMonth.getMonth() === date.getMonth();
        const monthName = date.toLocaleDateString('en-US', { month: 'long' });
        return `<li class="interval-option ${selected ? 'active' : ''}" onclick="attSelectMonth(${date.getMonth()}, ${year})"><span class="radio-dot"></span><span class="label-text">${monthName}</span></li>`;
      }).join('')}
    </ul>`;
  document.getElementById('overlay').classList.add('show');
}

function attSelectMonth(month, year) {
  attIntervalState = 'Select Month';
  attSelectedMonth = new Date(year, month, 1);
  closeModal();
  attRefreshAbsenteeView();
}

function attRangeFormat(date) {
  return date ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
}

function attRangeCalendarHTML() {
  const { year, month } = attRangeCalendar;
  const firstDay = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  let dates = '';
  for (let index = 0; index < firstDay; index += 1) dates += '<span class="range-cal-day blank"></span>';
  for (let day = 1; day <= days; day += 1) {
    const date = new Date(year, month, day);
    const isStart = sameDay(date, attRangePending.start);
    const isEnd = sameDay(date, attRangePending.end);
    const inRange = attRangePending.start && attRangePending.end && date > attRangePending.start && date < attRangePending.end;
    dates += `<button type="button" class="range-cal-day ${isStart || isEnd ? 'selected' : ''} ${inRange ? 'in-range' : ''}" onclick="attPickRangeDate(${day})">${day}</button>`;
  }
  return `<div class="range-cal-head"><button type="button" onclick="attRangeNavigate(-1)">&#8249;</button><strong>${new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong><button type="button" onclick="attRangeNavigate(1)">&#8250;</button></div><div class="range-cal-week">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => `<span>${day}</span>`).join('')}</div><div class="range-cal-grid">${dates}</div>`;
}

function attOpenCustomRangeCalendar() {
  attRangePending = { start: attCustomRange.start, end: attCustomRange.end };
  const anchor = attRangePending.start || attSelDate;
  attRangeCalendar = { year: anchor.getFullYear(), month: anchor.getMonth() };
  attRenderRangeCalendarModal();
}

function attRenderRangeCalendarModal() {
  const box = document.getElementById('modalBox');
  if (!box) return;
  const rangeText = attRangePending.start && attRangePending.end
    ? `${attRangeFormat(attRangePending.start)} – ${attRangeFormat(attRangePending.end)}`
    : 'Start Date – End Date';
  box.className = 'modal date-interval-modal range-calendar-modal';
  box.innerHTML = `
    <div class="interval-header"><button class="back-btn" type="button" onclick="attOpenIntervalModal()">&#8592;</button><h3>Select range</h3><button class="close-dash" type="button" onclick="closeModal()">&#10005;</button></div>
    <div class="range-title"><strong>${rangeText}</strong><button type="button" class="range-edit-btn" aria-label="Edit date range" onclick="attOpenCustomRangeModal()">&#9998;</button></div>
    <div id="attRangeCalendar">${attRangeCalendarHTML()}</div>
    <button class="btn primary range-save-btn" type="button" onclick="attSaveCalendarRange()">Save</button>`;
  document.getElementById('overlay').classList.add('show');
}

function attRangeNavigate(direction) {
  attRangeCalendar.month += direction;
  if (attRangeCalendar.month < 0) { attRangeCalendar.month = 11; attRangeCalendar.year -= 1; }
  if (attRangeCalendar.month > 11) { attRangeCalendar.month = 0; attRangeCalendar.year += 1; }
  attRenderRangeCalendarModal();
}

function attPickRangeDate(day) {
  const selected = new Date(attRangeCalendar.year, attRangeCalendar.month, day);
  if (!attRangePending.start || attRangePending.end || selected < attRangePending.start) {
    attRangePending = { start: selected, end: null };
  } else {
    attRangePending.end = selected;
  }
  attRenderRangeCalendarModal();
}

function attSaveCalendarRange() {
  if (!attRangePending.start || !attRangePending.end) {
    toast('Select both a start date and an end date');
    return;
  }
  attCustomRange = { start: new Date(attRangePending.start), end: new Date(attRangePending.end) };
  closeModal();
  attRefreshAbsenteeView();
}

function attOpenCustomRangeModal() {
  const box = document.getElementById('modalBox');
  if (!box) return;
  const asInputValue = date => date ? date.toISOString().slice(0, 10) : '';
  box.className = 'modal date-interval-modal';
  box.innerHTML = `
    <div class="interval-header">
      <button class="back-btn" type="button" onclick="attOpenCustomRangeCalendar()">&#8592;</button>
      <h3>Custom Date Range</h3>
      <button class="close-dash" type="button" onclick="closeModal()">&#8210;</button>
    </div>
    <div class="interval-range-form">
      <label>Start date<input id="attRangeStart" type="date" value="${asInputValue(attCustomRange.start)}" required></label>
      <label>End date<input id="attRangeEnd" type="date" value="${asInputValue(attCustomRange.end)}" required></label>
      <p id="attRangeError" class="name-sub" role="alert"></p>
      <div class="interval-range-actions"><button class="btn" type="button" onclick="attOpenCustomRangeCalendar()">Cancel</button><button class="btn primary" type="button" onclick="attApplyCustomRange()">OK</button></div>
    </div>`;
  document.getElementById('overlay').classList.add('show');
}

function attApplyCustomRange() {
  const startValue = document.getElementById('attRangeStart').value;
  const endValue = document.getElementById('attRangeEnd').value;
  const error = document.getElementById('attRangeError');
  if (!startValue || !endValue || startValue > endValue) {
    if (error) error.textContent = 'Choose a valid start and end date.';
    return;
  }
  attCustomRange = { start: new Date(`${startValue}T00:00:00`), end: new Date(`${endValue}T00:00:00`) };
  closeModal();
  attRefreshAbsenteeView();
}

const attSubjectAbsenteeList = [
  { cls: 'Seven - Gandaki', subject: 'Mathematics' },
  { cls: 'Seven - Lumbini', subject: 'Mathematics' },
  { cls: 'Eight - Gandaki', subject: 'Mathematics' },
  { cls: 'Eight - Gandaki', subject: 'Opt. Maths' },
  { cls: 'Eight - Lumbini', subject: 'Science' },
  { cls: 'Nine - Lumbini', subject: 'Computer Science' }
];

function AbsenteesSubject(){
  const dateStr = attIntervalLabel();
  const badgeDate = attIntervalBadgeDate();
  const day = badgeDate.getDate();
  const month = badgeDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();

  const cards = attAbsenteeSort(attSubjectAbsenteeList, item => `${item.cls} ${item.subject}`).map(item => {
    const [clsName, secName] = item.cls.split(' - ');
    const absentCount = D.students.filter(s => {
      if (s.cls !== clsName || s.sec !== secName) return false;
      return attIsAbsentForInterval(s);
    }).length;
    const actualTotal = D.students.filter(s => s.cls === clsName && s.sec === secName).length;
    const summary = attSummaryValues(item.cls, actualTotal, absentCount);
    return (
      <article className="absentee-summary-card" key={`${item.cls}-${item.subject}`}>
        <div className="absentee-summary-copy">
          <h4>{item.cls}</h4>
          <div className="subj-row"><span className="subj-icon">{'📖'}</span><span className="subj-name">{item.subject}</span></div>
          <span className="absent-count">{summary.absent} absent</span>
        </div>
        <AttendanceRing total={summary.total} absent={summary.absent} />
      </article>
    );
  });

  return (
    <div className="absentee-mobile-shell">
      <AbsenteeFilterBar dateStr={dateStr} />
      <AbsenteeTabs active="subject" />
      <div className="absentee-timeline-list">
        <p className="name-sub absentee-range-label">{attIntervalDescription()}</p>
        {cards}
      </div>
    </div>
  );
}
registerView('att-absentees-subject', AbsenteesSubject);

function attClassPairs() {
  return Array.from(new Map(D.students.map(s => [`${s.cls}|${s.sec}`, { cls: s.cls, sec: s.sec }])).entries())
    .map(([, pair]) => pair)
    .sort((a, b) => (a.cls === b.cls ? a.sec.localeCompare(b.sec) : a.cls.localeCompare(b.cls)));
}

function PendingAttendance(){
  const rows = attClassPairs().map(({ cls, sec }) => {
    const marked = attMarkedLog[`${cls}|${sec}|${attDateStamp(new Date())}`];
    return marked
      ? (
        <div className="list-row" key={`${cls}|${sec}`}>
          <div className="ic-box" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>{'✅'}</div>
          <div className="grow"><div className="t">{`${cls} — ${sec}`}</div><div className="s">{`Marked at ${marked.time}`}</div></div>
          <span className="chip ok">Done</span>
        </div>
      )
      : (
        <div className="list-row" key={`${cls}|${sec}`}>
          <div className="ic-box" style={{ background: 'var(--warn-bg)', color: 'var(--warn)' }}>{'⏳'}</div>
          <div className="grow"><div className="t">{`${cls} — ${sec}`}</div><div className="s">Attendance not yet marked for today</div></div>
          <button className="btn sm primary" onClick={() => attSelectClassPair(`${cls}|${sec}`)}>Mark now</button>
        </div>
      );
  });
  return <div className="list-plain">{rows}</div>;
}
registerView('att-pending', PendingAttendance);

/* Dead-but-exposed string builder */
function summaryTable(kind){
  const rows = kind==='class' ? [['Seven — Lumbini',96],['Seven — Bagmati',89],['Eight — Gandaki',91]]
    : kind==='subject' ? [['Mathematics',93],['Science',88],['English',95]]
    : D.students.map(s=>[s.name,s.attendance]);
  return `<div class="table-wrap"><table><thead><tr><th>${kind==='student'?'Student':kind==='subject'?'Subject':'Class / Section'}</th><th>Overall attendance</th></tr></thead>
  <tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td style="max-width:220px;"><div style="display:flex;align-items:center;gap:10px;"><div class="progress"><span style="width:${r[1]}%; background:${r[1]>=90?'var(--ok)':r[1]>=80?'var(--warn)':'var(--bad)'}"></span></div><b class="name-sub" style="font-family:var(--font-mono)">${r[1]}%</b></div></td></tr>`).join('')}</tbody></table></div>`;
}

let attSummaryState = null;
let attSummaryQuery = '';

const EXTRA_CLASS_PAIRS = [
  { cls: 'Seven', sec: 'Gandaki' },
  { cls: 'Ten', sec: 'Gandaki' }
];

function attSummaryClasses() {
  const pairs = attClassPairs().slice();
  const seen = new Set(pairs.map(p => `${p.cls}|${p.sec}`));
  EXTRA_CLASS_PAIRS.forEach(p => { if (!seen.has(`${p.cls}|${p.sec}`)) pairs.push(p); });
  return pairs.sort((a, b) => (a.cls === b.cls ? a.sec.localeCompare(b.sec) : a.cls.localeCompare(b.cls)));
}

function renderAttSummarySuggestions(value) {
  attSummaryQuery = value || '';
  renderView('att-summary-class');
}

function chooseAttSummaryClass(cls, sec) {
  attSummaryState = { cls, sec };
  attSummaryQuery = `${cls} ${sec}`;
  renderView('att-summary-class');
}

function clearAttSummary() {
  attSummaryState = null;
  attSummaryQuery = '';
  renderView('att-summary-class');
}

function attSummaryStudents() {
  const { cls, sec } = attSummaryState;
  const matched = D.students.filter(s => s.cls === cls && s.sec === sec);
  if (matched.length) return matched;
  const fallback = {
    'Seven|Gandaki': ['Aditi Shah', 'Bikash Thapa', 'Chetan BK', 'Dipesh Yadav', 'Erika Tamang', 'Ganesh Budha', 'Isha Magar', 'Kiran Pun'],
    'Ten|Gandaki': ['Anisha KC', 'Binod Kunwar', 'Chandra Gurung', 'Deepa Bohara', 'Eshan Chhetri', 'Goma Rana', 'Himal Baral', 'Jivan Saud']
  };
  const names = fallback[`${cls}|${sec}`] || ['Ramesh KC', 'Sunita Rana', 'Prakash Oli'];
  return names.map((name, i) => ({ name, attendance: 92 - ((i * 7) % 25) }));
}

/* Dead-but-exposed string builder */
function attSummaryTable() {
  const { cls, sec } = attSummaryState;
  const students = attSummaryStudents();
  return `<div class="table-wrap"><table><thead><tr><th>Student</th><th>Overall attendance</th></tr></thead>
  <tbody>${students.map(s => `<tr><td>${s.name}</td><td style="max-width:220px;"><div style="display:flex;align-items:center;gap:10px;"><div class="progress"><span style="width:${s.attendance}%; background:${s.attendance >= 90 ? 'var(--ok)' : s.attendance >= 80 ? 'var(--warn)' : 'var(--bad)'}"></span></div><b class="name-sub" style="font-family:var(--font-mono)">${s.attendance}%</b></div></td></tr>`).join('')}</tbody></table></div>`;
}

function renderAttSummary() {
  renderView('att-summary-class');
}

function ClassSummaryOverview(){
  return (
    <section className="class-summary-overview">
      <div className="class-summary-tiles">
        <div className="green">20<span>Working<br />Days</span></div>
        <div className="sand">1.0<span>Holidays</span></div>
        <div className="blue">10.0<span>Weeks<br />Off</span></div>
        <div className="pink">5.0<span>Events</span></div>
      </div>
      <div className="attendance-bars">
        <div><b>E</b><i style={{ width: '22%', background: '#ef4444' }} /></div>
        <div><b>W</b><i style={{ width: '42%', background: '#38bdf8' }} /></div>
        <div><b>H</b><i style={{ width: '8%', background: '#f59e0b' }} /></div>
        <div><b>S</b><i style={{ width: '88%', background: '#22c55e' }} /></div>
      </div>
    </section>
  );
}

function ClassSummaryResult(){
  if (!attSummaryState) {
    return (
      <div className="empty" style={{ padding: '60px 20px' }}>
        <div className="glyph">{'📊'}</div>
        <b>Search for a class</b>
        <span>Type in the search box above to pick a class and view its overall attendance summary.</span>
      </div>
    );
  }
  const { cls, sec } = attSummaryState;
  const students = attSummaryStudents();
  const rows = students.map((student, index) => {
    const name = student.name;
    const initials = name.split(' ').map(part => part[0]).slice(0, 2).join('');
    const present = 5 + ((index + 1) % 3);
    const absent = 20 - present;
    const registration = student.id || `PS00${704 + index}`;
    const roll = student.roll || index + 1;
    return (
      <article className="class-attendance-student" key={`${name}-${index}`}>
        <div className="class-summary-avatar">{initials}</div>
        <div className="class-summary-student-copy">
          <strong>{name}</strong>
          <span>{`${cls} - ${sec} | Roll: ${roll} | Regd: ${registration}`}</span>
        </div>
        <div className="student-attendance-values">
          <span>Present: <b>{`${present}.0`}</b></span>
          <span>Absent: <b>{`${absent}.0`}</b></span>
          <span>Late: <b>0.0</b></span>
          <span>Leave: <b>0.0</b></span>
        </div>
      </article>
    );
  });
  return (
    <div className="summary-mobile-result">
      <div className="summary-selected-class">{`${cls} - ${sec}`}</div>
      <ClassSummaryOverview />
      <section className="class-attendance-students">{rows}</section>
    </div>
  );
}

function SuggestionsList(){
  const query = attSummaryQuery.trim().toLowerCase();
  const classes = attSummaryClasses();
  const matches = !query ? classes : classes.filter(p =>
    `${p.cls} ${p.sec}`.toLowerCase().includes(query) ||
    `${p.cls}-${p.sec}`.toLowerCase().includes(query) ||
    p.cls.toLowerCase().includes(query) ||
    p.sec.toLowerCase().includes(query)
  );
  if (!matches.length) {
    return <div className="student-suggestion-list"><div className="row">No classes found</div></div>;
  }
  return (
    <div className="student-suggestion-list">
      {matches.map(p => (
        <div className="row" key={`${p.cls}|${p.sec}`} onClick={() => chooseAttSummaryClass(p.cls, p.sec)}>{`${p.cls} — ${p.sec}`}</div>
      ))}
    </div>
  );
}

function SummaryClass(){
  return (
    <>
      <div className="toolbar">
        <div className="search-box" style={{ flex: '1 1 320px' }}>
          <SearchIcon />
          <input
            id="attSummarySearch"
            placeholder="Search class…"
            value={attSummaryQuery}
            onChange={e => renderAttSummarySuggestions(e.target.value)}
            autoComplete="off"
          />
        </div>
        <button className="btn" onClick={clearAttSummary}>Clear</button>
      </div>
      <div className="student-suggestions" id="attSummarySuggestions">
        <SuggestionsList />
      </div>
      <div id="attSummaryArea"><ClassSummaryResult /></div>
    </>
  );
}
registerView('att-summary-class', SummaryClass);

function attSelectSubjectSummaryClass(value) {
  if (!value) attSubjectSummaryState = null;
  else { const [cls, sec] = value.split('|'); attSubjectSummaryState = { cls, sec }; }
  renderAttSubjectSummary();
}

function renderAttSubjectSummary() {
  renderView('att-summary-subject');
}

function attSelectSummarySubject(subject) { attSubjectSummarySubject = subject; renderAttSubjectSummary(); }
function attScrollSubjectSummary(direction) { document.getElementById('attSubjectSummaryTabs')?.scrollBy({ left: direction * 190, behavior: 'smooth' }); }

const attSubjectSummarySubjects = ['Accounts', 'English', 'Health', 'Mathematics', 'Nepali', 'Science', 'Social Studies', 'Computer Science'];

function SubjectSummaryResult(){
  if (!attSubjectSummaryState) {
    return (
      <div className="empty" style={{ padding: '50px 20px' }}>
        <div className="glyph">{'📚'}</div>
        <b>Select a class</b>
        <span>Choose a class to view subjectwise attendance.</span>
      </div>
    );
  }
  const { cls, sec } = attSubjectSummaryState;
  if (!attSubjectSummarySubjects.includes(attSubjectSummarySubject)) attSubjectSummarySubject = attSubjectSummarySubjects[0];
  const source = D.students.filter(student => student.cls === cls && student.sec === sec);
  const names = source.length ? source : ['Ayush Pariyar', 'Abdullah Saheban', 'Agrataa Rajya Laxmi Rana', 'Ajay Kohar'].map((name, index) => ({ name, id: `PS00${704 + index}`, roll: index + 1 }));
  const studentRows = names.map((student, index) => {
    const present = 5 + ((index + attSubjectSummarySubject.length) % 3);
    const absent = 20 - present;
    const initials = student.name.split(' ').map(part => part[0]).slice(0, 2).join('');
    return (
      <article className="class-attendance-student" key={`${student.name}-${index}`}>
        <div className="class-summary-avatar">{initials}</div>
        <div className="class-summary-student-copy">
          <strong>{student.name}</strong>
          <span>{`${cls} - ${sec} | Roll: ${student.roll || index + 1} | Regd: ${student.id || `PS00${704 + index}`}`}</span>
        </div>
        <div className="student-attendance-values">
          <span>Present: <b>{`${present}.0`}</b></span>
          <span>Absent: <b>{`${absent}.0`}</b></span>
          <span>Late: <b>0.0</b></span>
          <span>Leave: <b>0.0</b></span>
        </div>
      </article>
    );
  });
  return (
    <>
      <div className="subject-tab-summary">
        <button type="button" className="subject-summary-scroll" onClick={() => attScrollSubjectSummary(-1)}>{'←'}</button>
        <div className="subject-summary-tabs" id="attSubjectSummaryTabs">
          {attSubjectSummarySubjects.map(subject => (
            <button key={subject} type="button" className={subject === attSubjectSummarySubject ? 'active' : ''} onClick={() => attSelectSummarySubject(subject)}>{subject}</button>
          ))}
        </div>
        <button type="button" className="subject-summary-scroll" onClick={() => attScrollSubjectSummary(1)}>{'→'}</button>
      </div>
      <div className="subject-detail-heading"><b>{attSubjectSummarySubject}</b><span>{`${cls} - ${sec}`}</span></div>
      <ClassSummaryOverview />
      <section className="class-attendance-students">{studentRows}</section>
    </>
  );
}

function SubjectSummary(){
  return (
    <>
      <div className="toolbar">
        <select
          className="select-pill"
          style={{ flex: '1 1 260px', maxWidth: 360 }}
          value={attSubjectSummaryState ? `${attSubjectSummaryState.cls}|${attSubjectSummaryState.sec}` : ''}
          onChange={e => attSelectSubjectSummaryClass(e.target.value)}
        >
          <option value="">Select Class - Section</option>
          {attSummaryClasses().map(pair => <option key={`${pair.cls}|${pair.sec}`} value={`${pair.cls}|${pair.sec}`}>{`${pair.cls} — ${pair.sec}`}</option>)}
        </select>
      </div>
      <div id="attSubjectSummaryArea"><SubjectSummaryResult /></div>
    </>
  );
}
registerView('att-summary-subject', SubjectSummary);

let attStudentSummaryState = null;
let attStudentSummaryStudent = null;
let attStudentSummaryYear = 2083;
let attStudentSummaryMonth = 'All Months';

const NEPALI_MONTHS = ['Baishakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashoj', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];

function attStudentSummaryList() {
  if (!attStudentSummaryState) return [];
  const { cls, sec } = attStudentSummaryState;
  const matched = D.students.filter(s => s.cls === cls && s.sec === sec);
  if (matched.length) return matched;
  const fallback = {
    'Seven|Gandaki': ['Aditi Shah', 'Bikash Thapa', 'Chetan BK', 'Dipesh Yadav', 'Erika Tamang', 'Ganesh Budha', 'Isha Magar', 'Kiran Pun'],
    'Ten|Gandaki': ['Anisha KC', 'Binod Kunwar', 'Chandra Gurung', 'Deepa Bohara', 'Eshan Chhetri', 'Goma Rana', 'Himal Baral', 'Jivan Saud']
  };
  const names = fallback[`${cls}|${sec}`] || ['Ramesh KC', 'Sunita Rana', 'Prakash Oli'];
  return names.map((name, i) => ({ name, attendance: 92 - ((i * 7) % 25) }));
}

function attSelectStudentSummaryClass(value) {
  attStudentSummaryStudent = null;
  if (!value) attStudentSummaryState = null;
  else { const [cls, sec] = value.split('|'); attStudentSummaryState = { cls, sec }; }
  renderAttStudentSummary();
}

function attSelectStudentSummaryStudent(value) {
  attStudentSummaryStudent = value || null;
  renderAttStudentSummary();
}

function attStudentMonthWise(student, year, selectedMonth) {
  const base = student.attendance || 92;
  return NEPALI_MONTHS.map((monthName, i) => {
    const total = 22;
    const present = Math.min(total, Math.max(0, Math.round(total * ((base + ((i - 2) * 2)) / 100))));
    const absent = Math.round((total - present) / 3);
    const leave = Math.round((total - present) / 3);
    const late = Math.max(0, total - present - absent - leave);
    return { month: `${monthName} ${year}`, present, absent, late, leave, total };
  }).filter(r => !selectedMonth || selectedMonth === 'All Months' || r.month.startsWith(selectedMonth));
}

function attSelectStudentSummaryYear(year) {
  attStudentSummaryYear = Number(year) || 2083;
  closeModal();
  renderAttStudentSummary();
}

function attOpenStudentSummaryYearModal() {
  const box = document.getElementById('modalBox');
  if (!box) return;
  const years = Array.from({ length: 11 }, (_, i) => 2078 + i);
  box.className = 'modal date-interval-modal year-picker-modal';
  box.innerHTML = `
    <div class="interval-header">
      <button class="back-btn" type="button" onclick="closeModal()">&#8592;</button>
      <h3>Select Year</h3>
      <button class="close-dash" type="button" onclick="closeModal()">&#10005;</button>
    </div>
    <ul class="interval-list year-picker-list">
      ${years.map(year => `<li class="interval-option ${attStudentSummaryYear === year ? 'active' : ''}" onclick="attSelectStudentSummaryYear(${year})"><span class="radio-dot"></span><span class="label-text">${year} B.S.</span></li>`).join('')}
    </ul>`;
  document.getElementById('overlay').classList.add('show');
}

function attSelectStudentSummaryMonth(value) {
  attStudentSummaryMonth = value;
  renderAttStudentSummary();
}

function renderAttStudentSummary() {
  renderView('att-summary-student');
}

function StudentSummaryResult(){
  if (!attStudentSummaryState) {
    return (
      <div className="empty" style={{ padding: '60px 20px' }}>
        <div className="glyph">{'📊'}</div>
        <b>Search for a class</b>
        <span>Pick a class from the first search bar, then a student from the second.</span>
      </div>
    );
  }
  if (!attStudentSummaryStudent) {
    return (
      <div className="empty" style={{ padding: '60px 20px' }}>
        <div className="glyph">{'🧑‍🎓'}</div>
        <b>Select a student</b>
        <span>Pick a student from the second search bar, then choose a year to view their month wise attendance.</span>
      </div>
    );
  }
  const { cls, sec } = attStudentSummaryState;
  const student = attStudentSummaryList().find(s => s.name === attStudentSummaryStudent);
  const monthRows = attStudentMonthWise(student || { name: attStudentSummaryStudent, attendance: 90 }, attStudentSummaryYear, attStudentSummaryMonth);
  const totals = monthRows.reduce((acc, r) => { acc.present += r.present; acc.absent += r.absent; acc.late += r.late; acc.leave += r.leave; acc.total += r.total; return acc; }, { present: 0, absent: 0, late: 0, leave: 0, total: 0 });
  const initials = attStudentSummaryStudent.split(' ').map(part => part[0]).slice(0, 2).join('');
  const roll = student?.roll || '-';
  const registration = student?.id || '-';
  const period = attStudentSummaryMonth === 'All Months' ? `${attStudentSummaryYear} B.S.` : `${attStudentSummaryMonth} ${attStudentSummaryYear}`;
  const absenceRate = totals.total ? Math.round((totals.absent / totals.total) * 100) : 0;
  const presentRate = totals.total ? Math.round((totals.present / totals.total) * 100) : 0;
  const lateRate = totals.total ? Math.round((totals.late / totals.total) * 100) : 0;
  const leaveRate = totals.total ? Math.round((totals.leave / totals.total) * 100) : 0;
  return (
    <div className="student-summary-result">
      <div className="student-summary-heading">
        <h2>{`${cls} - ${sec} | ${attStudentSummaryStudent}`}</h2>
        <p>{`Attendance summary for ${period}`}</p>
      </div>
      <section className="class-summary-overview student-summary-overview">
        <div className="class-summary-tiles">
          <div className="green">{totals.total}<span>Working<br />Days</span></div>
          <div className="sand">{totals.leave}<span>Holidays</span></div>
          <div className="blue">{totals.late}<span>Late</span></div>
          <div className="pink">{totals.absent}<span>Absent</span></div>
        </div>
        <div className="attendance-bars" aria-label="Attendance breakdown">
          <div><b>E</b><i style={{ width: `${absenceRate}%`, background: '#ef4444' }} /></div>
          <div><b>W</b><i style={{ width: `${leaveRate}%`, background: '#38bdf8' }} /></div>
          <div><b>H</b><i style={{ width: `${lateRate}%`, background: '#f59e0b' }} /></div>
          <div><b>S</b><i style={{ width: `${presentRate}%`, background: '#22c55e' }} /></div>
        </div>
      </section>
      <section className="class-attendance-students">
        <article className="class-attendance-student">
          <div className="class-summary-avatar">{initials}</div>
          <div className="class-summary-student-copy">
            <strong>{attStudentSummaryStudent}</strong>
            <span>{`${cls} - ${sec} | Roll: ${roll} | Regd: ${registration}`}</span>
          </div>
          <div className="student-attendance-values">
            <span>Present: <b>{`${totals.present}.0`}</b></span>
            <span>Absent: <b>{`${totals.absent}.0`}</b></span>
            <span>Late: <b>{`${totals.late}.0`}</b></span>
            <span>Leave: <b>{`${totals.leave}.0`}</b></span>
          </div>
        </article>
      </section>
    </div>
  );
}

function StudentSummary(){
  return (
    <>
      <div className="toolbar">
        <div className="search-box" style={{ flex: '1 1 100%' }}>
          <SearchIcon />
          <select
            className="select-pill"
            style={{ flex: 1, border: 0, background: 'transparent', padding: 0 }}
            value={attStudentSummaryState ? `${attStudentSummaryState.cls}|${attStudentSummaryState.sec}` : ''}
            onChange={e => attSelectStudentSummaryClass(e.target.value)}
            aria-label="Search and select class"
          >
            <option value="">Search &amp; select a class…</option>
            {attSummaryClasses().map(pair => <option key={`${pair.cls}|${pair.sec}`} value={`${pair.cls}|${pair.sec}`}>{`${pair.cls} — ${pair.sec}`}</option>)}
          </select>
        </div>
        <div className="search-box" style={{ flex: '1 1 100%' }}>
          <SearchIcon />
          <select
            className="select-pill"
            id="attStudentSummaryStudentSelect"
            style={{ flex: 1, border: 0, background: 'transparent', padding: 0 }}
            value={attStudentSummaryStudent || ''}
            onChange={e => attSelectStudentSummaryStudent(e.target.value)}
            aria-label="Search and select student"
          >
            <option value="">Select a student…</option>
            {attStudentSummaryList().map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, flex: '1 1 100%' }}>
          <button className="btn" onClick={attOpenStudentSummaryYearModal} title="Select year" aria-label="Select year">
            <span id="attStudentSummaryYearLabel">{`${attStudentSummaryYear} B.S.`}</span>
            <CalendarIcon />
          </button>
          <div className="search-box" style={{ flex: '0 0 130px', minWidth: 0 }}>
            <SearchIcon />
            <select
              className="select-pill"
              id="attStudentSummaryMonthSelect"
              style={{ flex: 1, border: 0, background: 'transparent', padding: 0 }}
              value={attStudentSummaryMonth}
              onChange={e => attSelectStudentSummaryMonth(e.target.value)}
              aria-label="Search and select month"
            >
              <option value="All Months">All Months</option>
              {NEPALI_MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
      </div>
      <div id="attStudentSummaryArea"><StudentSummaryResult /></div>
    </>
  );
}
registerView('att-summary-student', StudentSummary);

/* ============================= MODULE EXPORTS ============================= */
expose({
  setAttStatus,
  attendanceMarkTable,
  attInitRecord,
  attSectionOptions,
  attShowClasses,
  attPickClass,
  attSelectClassPair,
  attStudents,
  attSortedStudents,
  attCounts,
  attRows,
  attSetStatus,
  attOpenLateModal,
  attSaveLate,
  attQuickStatus,
  attStudentCards,
  attChangeSort,
  attAbsenteeSort,
  attSummaryValues,
  attRenderStats,
  attDateLabel,
  attCalendarHTML,
  attCalNavigate,
  attPickDate,
  attDateDetail,
  attCalOK,
  attCalCancel,
  attSubmit,
  attDateStamp,
  attSaveAttendance,
  attScrollSubjects,
  attToggleCal,
  attSubjectSetClass,
  attSubjectPick,
  bioSetClass,
  bioRoster,
  qrSetAttendanceType,
  qrSelectImage,
  attOpenClassAttendanceSummary,
  attIntervalLabel,
  attIntervalBadgeDate,
  attIsAbsentForInterval,
  attIntervalDescription,
  attRefreshAbsenteeView,
  attOpenIntervalModal,
  attSelectInterval,
  attOpenQuarterModal,
  attSelectQuarter,
  attOpenHalfYearModal,
  attSelectHalfYear,
  attOpenYearModal,
  attSelectYear,
  attOpenMonthModal,
  attSelectMonth,
  attRangeFormat,
  attRangeCalendarHTML,
  attOpenCustomRangeCalendar,
  attRenderRangeCalendarModal,
  attRangeNavigate,
  attPickRangeDate,
  attSaveCalendarRange,
  attOpenCustomRangeModal,
  attApplyCustomRange,
  attClassPairs,
  attSummaryClasses,
  renderAttSummarySuggestions,
  chooseAttSummaryClass,
  clearAttSummary,
  attSummaryStudents,
  attSummaryTable,
  renderAttSummary,
  attSelectSubjectSummaryClass,
  renderAttSubjectSummary,
  attSelectSummarySubject,
  attScrollSubjectSummary,
  attStudentSummaryList,
  attSelectStudentSummaryClass,
  attSelectStudentSummaryStudent,
  attStudentMonthWise,
  attSelectStudentSummaryYear,
  attOpenStudentSummaryYearModal,
  attSelectStudentSummaryMonth,
  renderAttStudentSummary,
});