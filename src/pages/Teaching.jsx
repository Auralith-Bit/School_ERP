/* ============================= MY TEACHING ============================= */
import React from 'react';
import { expose, approxAdToBs, openModal, closeModal, toast } from '../lib/helpers.js';
import { renderView, go } from '../lib/router.js';
import { registerView } from '../lib/registry.js';

/* ---------- schedule data ---------- */
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const PERIOD_TIMES = ['10:10–10:50', '10:50–11:30', '11:30–12:10', '1:00–1:40', '1:45–2:25'];
const MY_SCHEDULE = {
  Sun: [
    ['Mathematics', 'Seven', 'Lumbini', 'Room 4'],
    ['Mathematics', 'Seven', 'Bagmati', 'Room 5'],
    ['Mathematics', 'Eight', 'Gandaki', 'Room 3'],
    ['Maths Club', 'Activity', '—', 'Lab 2'],
    ['Dept. Meeting', 'Staff', '—', 'Staff Room'],
  ],
  Mon: [
    ['Mathematics', 'Seven', 'Lumbini', 'Room 4'],
    ['Mathematics', 'Eight', 'Gandaki', 'Room 3'],
    ['Mathematics', 'Nine', 'Lumbini', 'Room 6'],
    ['Supervision Duty', '8th grade corridor', '—', 'Block B'],
    ['Mathematics', 'Eight', 'Lumbini', 'Room 3'],
  ],
  Tue: [
    ['Mathematics', 'Seven', 'Bagmati', 'Room 5'],
    ['Mathematics', 'Nine', 'Lumbini', 'Room 6'],
    ['Mathematics', 'Seven', 'Lumbini', 'Room 4'],
    ['Remedial Class', 'Slow learners', '—', 'Room 4'],
    ['Free Period', '—', '—', '—'],
  ],
  Wed: [
    ['Mathematics', 'Eight', 'Lumbini', 'Room 3'],
    ['Mathematics', 'Seven', 'Lumbini', 'Room 4'],
    ['Mathematics', 'Nine', 'Bagmati', 'Room 6'],
    ['Supervision Duty', 'Playground', '—', 'Field'],
    ['Mathematics', 'Seven', 'Bagmati', 'Room 5'],
  ],
  Thu: [
    ['Mathematics', 'Nine', 'Lumbini', 'Room 6'],
    ['Mathematics', 'Eight', 'Gandaki', 'Room 3'],
    ['Mathematics', 'Seven', 'Lumbini', 'Room 4'],
    ['Maths Lab', 'Lab 2', '—', 'Lab 2'],
    ['Free Period', '—', '—', '—'],
  ],
  Fri: [
    ['Mathematics', 'Seven', 'Lumbini', 'Room 4'],
    ['Mathematics', 'Eight', 'Lumbini', 'Room 3'],
    ['Mathematics', 'Nine', 'Bagmati', 'Room 6'],
    ['Supervision Duty', 'Main gate', '—', 'Gate'],
    ['Staff Meeting', 'All staff', '—', 'Hall'],
  ],
  Sat: [],
};

/* ---------- storage ---------- */
const DIARY_KEY = 'aura_diary_v1';

function loadJSON(key, fallback){
  try{ const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }catch{ return fallback; }
}
function saveJSON(key, value){
  try{ localStorage.setItem(key, JSON.stringify(value)); }catch{}
}

function todayIso(){
  const n = new Date();
  const p = x => String(x).padStart(2, '0');
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
}
function isoToDayName(iso){
  return DAYS[new Date(`${iso}T00:00:00`).getDay()];
}
function stamp(){
  const n = new Date();
  const p = x => String(x).padStart(2, '0');
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())} ${p(n.getHours())}:${p(n.getMinutes())}`;
}

/* ---------- module state ---------- */
let diary = loadJSON(DIARY_KEY, {});
let mtMode = 'day';
let mtDay = isoToDayName(todayIso());
let mtDate = todayIso();
let diaryDate = todayIso();

function loadDiary(){
  diary = loadJSON(DIARY_KEY, {});
}

function setMtMode(mode){ mtMode = mode; renderView('my-timetable'); }
function setMtDay(day){ mtDay = day; renderView('my-timetable'); }
function setDiaryDate(date){ diaryDate = date; renderView('my-diary'); }
function todayStamp(){
  const iso = todayIso();
  diaryDate = iso;
  renderView('my-diary');
}

function diarySubmit(){
  const title = document.getElementById('diaryAdTitle').value.trim();
  const notes = document.getElementById('diaryAdNotes').value.trim();
  const hw = document.getElementById('diaryAdHw').value.trim();
  if(!title){ toast('Please add a topic title'); return; }
  const key = `${diaryDate}:adhoc:${Date.now()}`;
  diary[key] = { type: 'adhoc', title, notes, hw, done: false, updated: stamp() };
  saveJSON(DIARY_KEY, diary);
  closeModal();
  toast('Diary note added');
  renderView('my-diary');
}

function diaryOpenAdhoc(){
  openModal('Add a diary note',
    `<div>
      <div class="form-row"><label>Topic / activity</label><input id="diaryAdTitle" placeholder="e.g. Introduced LCM — worked examples"></div>
      <div class="form-row"><label>Notes</label><textarea id="diaryAdNotes" placeholder="What was covered, student response…"></textarea></div>
      <div class="form-row"><label>Homework given</label><input id="diaryAdHw" placeholder="e.g. Exercise 3.2, Q1–5"></div>
    </div>`,
    `<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="diarySubmit()">Add note</button>`);
}

function DiaryPeriodCard({ date, periodIndex, subject, cls, time, room }){
  const key = `${date}:${periodIndex}`;
  const saved = diary[key] || {};
  const [topic, setTopic] = React.useState(saved.topic || '');
  const [notes, setNotes] = React.useState(saved.notes || '');
  const [hw, setHw] = React.useState(saved.hw || '');
  const [done, setDone] = React.useState(Boolean(saved.done));
  const [flash, setFlash] = React.useState(false);

  function save(){
    diary[key] = { topic, notes, hw, done, updated: stamp() };
    saveJSON(DIARY_KEY, diary);
    setFlash(true);
    setTimeout(() => setFlash(false), 1800);
    toast('Diary saved');
  }

  return (
    <article className="diary-period">
      <header>
        <div className="dp-title">
          <span className={`dp-badge ${done ? 'done' : ''}`}>{subject}</span>
          <div>
            <strong>Period {periodIndex + 1}</strong>
            <span className="dp-time">{time}</span>
          </div>
        </div>
        <div className="dp-meta">
          {cls && <span className="chip info">{cls} · {room}</span>}
          {flash ? <span className="chip ok">Saved ✓</span> : Boolean(diary[key]) && <span className="chip teal">Logged</span>}
        </div>
      </header>
      <div className="diary-fields">
        <div className="diary-field span-2">
          <label>Topic taught</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Factorisation — common factor method" />
        </div>
        <div className="diary-field span-2">
          <label>Notes</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Coverage, pace, student response…"></textarea>
        </div>
        <div className="diary-field">
          <label>Homework given</label>
          <input value={hw} onChange={e => setHw(e.target.value)} placeholder="e.g. Exercise 4.1, Q1–4" />
        </div>
        <div className="diary-field diary-save">
          <label className="done-toggle">
            <input type="checkbox" checked={done} onChange={e => setDone(e.target.checked)} />
            <span>Completed</span>
          </label>
          <button type="button" className="btn primary" onClick={save}>Save entry</button>
        </div>
      </div>
    </article>
  );
}

export function MyTimetable(){
  const todayDay = isoToDayName(todayIso());
  const daySchedule = MY_SCHEDULE[mtDay] || [];
  const classesToday = daySchedule.filter(p => p[0] !== 'Free Period').length;
  const freeToday = daySchedule.filter(p => p[0] === 'Free Period').length;
  const weekTotal = DAYS.reduce((n, d) => n + (MY_SCHEDULE[d] || []).filter(p => p[0] !== 'Free Period' && p[0] !== 'Dept. Meeting' && p[0] !== 'Staff Meeting').length, 0);
  const subjects = new Set(DAYS.flatMap(d => (MY_SCHEDULE[d] || []).map(p => p[0]))).size;

  return (
    <>
      <div className="toolbar" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="tab-strip" style={{ marginBottom: 0 }}>
          <button className={`tab-btn ${mtMode === 'day' ? 'active' : ''}`} onClick={() => setMtMode('day')}>Day view</button>
          <button className={`tab-btn ${mtMode === 'week' ? 'active' : ''}`} onClick={() => setMtMode('week')}>Week view</button>
        </div>
        <button className="btn ghost" style={{ marginLeft: 'auto' }} onClick={() => go('my-diary')}>Open diary →</button>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <div className="top"><div className="ic" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>📘</div></div>
          <div className="val">{classesToday}</div>
          <div className="lbl">Classes on {mtDay}</div>
          <div className="trend" style={{ color: 'var(--muted)' }}>{mtDay === todayDay ? 'Today' : 'Selected day'}</div>
        </div>
        <div className="stat-card">
          <div className="top"><div className="ic" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>☕</div></div>
          <div className="val">{freeToday}</div>
          <div className="lbl">Free periods</div>
          <div className="trend" style={{ color: 'var(--muted)' }}>{mtDay}</div>
        </div>
        <div className="stat-card">
          <div className="top"><div className="ic" style={{ background: 'var(--warn-bg)', color: 'var(--warn)' }}>🗓️</div></div>
          <div className="val">{weekTotal}</div>
          <div className="lbl">Teaching periods this week</div>
          <div className="trend" style={{ color: 'var(--muted)' }}>Sun – Fri</div>
        </div>
        <div className="stat-card">
          <div className="top"><div className="ic" style={{ background: '#EEEBFC', color: 'var(--violet)' }}>📐</div></div>
          <div className="val">{subjects}</div>
          <div className="lbl">Subjects I teach</div>
          <div className="trend" style={{ color: 'var(--muted)' }}>Mathematics + activities</div>
        </div>
      </div>

      {mtMode === 'day' ? (
        <>
          <div className="chip-row">
            {DAYS.filter(d => d !== 'Sat').map(d => (
              <button key={d} type="button" className={`filter-pill ${mtDay === d ? 'active' : ''}`} onClick={() => setMtDay(d)}>
                {d}{d === todayDay ? ' · today' : ''}
              </button>
            ))}
          </div>
          {daySchedule.length === 0 ? (
            <div className="empty">
              <div className="glyph">🏖️</div>
              <b>No classes on {mtDay}</b>
              <span>Enjoy your day off — or plan next week from the diary.</span>
            </div>
          ) : (
            <section className="tt-period-list">
              {daySchedule.map((p, i) => {
                const [subject, cls, sec, room] = p;
                const isFree = subject === 'Free Period';
                return (
                  <article className={`tt-period-card ${isFree ? 'free' : ''}`} key={`${mtDay}-${i}`}>
                    <header>
                      <strong>{subject}</strong>
                      <b>Period {i + 1}</b>
                    </header>
                    <div className="tt-period-info">
                      <p><span>♟</span>{cls === '—' ? 'Not assigned' : `Class ${cls}${sec !== '—' ? ` · ${sec}` : ''}`}</p>
                      <p><span>◷</span>{PERIOD_TIMES[i]}</p>
                      <p><span>☷</span>Room: {room}</p>
                    </div>
                    <footer>
                      <span>{isFree ? 'Planning / prep time' : `${cls} · ${sec}`}</span>
                      <button type="button" className="btn sm" onClick={() => { diaryDate = todayIso(); go('my-diary'); }}>
                        <span style={{ fontSize: 14 }}>＋</span> Log in diary
                      </button>
                    </footer>
                  </article>
                );
              })}
            </section>
          )}
        </>
      ) : (
        <div className="table-wrap">
          <table className="timetable" style={{ minWidth: 760 }}>
            <thead>
              <tr>
                <th style={{ minWidth: 140 }}>Period</th>
                {DAYS.map(d => <th key={d}>{d === isoToDayName(todayIso()) ? `${d} · today` : d}</th>)}
              </tr>
            </thead>
            <tbody>
              {PERIOD_TIMES.map((time, i) => (
                <tr key={time}>
                  <td style={{ fontWeight: 700, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{time}</td>
                  {DAYS.map(d => {
                    const p = (MY_SCHEDULE[d] || [])[i];
                    const isToday = d === isoToDayName(todayIso());
                    if(!p) return <td className="tt-cell" key={d}><span className="room">—</span></td>;
                    const [subject, cls, sec, room] = p;
                    const isFree = subject === 'Free Period';
                    return (
                      <td className="tt-cell" key={d} style={isToday ? { background: 'var(--sky-light)' } : undefined}>
                        <div className="sub" style={isFree ? { color: 'var(--muted)' } : undefined}>{subject}</div>
                        {!isFree && <div style={{ marginTop: 2 }}>{cls !== '—' ? cls : ''}{sec !== '—' && sec !== 'Staff' ? ` · ${sec}` : ''}</div>}
                        <div className="room">{room}</div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
registerView('my-timetable', MyTimetable);

function DiaryEntries(){
  const dayName = isoToDayName(diaryDate);
  const daySchedule = MY_SCHEDULE[dayName] || [];
  const prefix = `${diaryDate}:`;
  const dayEntries = Object.entries(diary).filter(([k]) => k.startsWith(prefix));
  const scheduleCount = daySchedule.filter(p => p[0] !== 'Free Period').length;
  const loggedCount = daySchedule.filter((p, i) => dayEntries.some(([k]) => k === `${diaryDate}:${i}`)).length;
  const bs = approxAdToBs(diaryDate);
  const isToday = diaryDate === todayIso();

  return (
    <>
      <div className="diary-bar">
        <div className="diary-date-nav">
          <button className="btn icon-only" title="Previous day" onClick={() => { const d = new Date(`${diaryDate}T00:00:00`); d.setDate(d.getDate() - 1); setDiaryDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); }}>‹</button>
          <button className="btn ghost sm" onClick={todayStamp}>Today</button>
          <div className="diary-date-label">
            <div>{isToday ? 'Today' : dayName} · {diaryDate}</div>
            {bs && <div className="name-sub">{bs} B.S.</div>}
          </div>
          <button className="btn icon-only" title="Next day" onClick={() => { const d = new Date(`${diaryDate}T00:00:00`); d.setDate(d.getDate() + 1); setDiaryDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); }}>›</button>
        </div>
        <button className="btn" style={{ marginLeft: 'auto' }} onClick={diaryOpenAdhoc}>
          <span style={{ fontSize: 14 }}>＋</span> Add note
        </button>
      </div>

      {dayName === 'Sat' ? (
        <div className="empty">
          <div className="glyph">🏖️</div>
          <b>Saturday — weekly holiday</b>
          <span>No scheduled periods. Use “Add note” for planning or catch-up.</span>
        </div>
      ) : (
        <>
          <div className="diary-summary">
            {scheduleCount > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 200 }}>
                <div style={{ flex: 1 }}>
                  <div className="progress" style={{ maxWidth: 340 }}>
                    <span style={{ width: `${Math.round(100 * loggedCount / scheduleCount)}%`, background: 'var(--ok)' }} />
                  </div>
                </div>
                <span className="name-sub">{loggedCount}/{scheduleCount} periods logged</span>
              </div>
            )}
            <span className="chip info">{daySchedule.length} periods</span>
          </div>

          {daySchedule.length === 0 ? (
            <div className="empty">
              <div className="glyph">📓</div>
              <b>No periods scheduled</b>
              <span>Nothing to log for this day.</span>
            </div>
          ) : (
            <section className="diary-list">
              {daySchedule.map((p, i) => {
                const [subject, cls, sec, room] = p;
                if(subject === 'Free Period') return (
                  <div className="diary-free" key={`${diaryDate}-${i}`}>
                    <span>☕</span> Period {i + 1} — Free period ({PERIOD_TIMES[i]})
                  </div>
                );
                return <DiaryPeriodCard key={`${diaryDate}-${i}`} date={diaryDate} periodIndex={i} subject={subject} cls={`${cls}${sec !== '—' ? ` · ${sec}` : ''}`} time={PERIOD_TIMES[i]} room={room} />;
              })}
              {dayEntries.filter(([k]) => k.includes(':adhoc:')).map(([k, e]) => (
                <article className="diary-period" key={k}>
                  <header>
                    <div className="dp-title">
                      <span className="dp-badge">{e.type === 'adhoc' ? '✎' : '📓'}</span>
                      <div><strong>{e.title}</strong><span className="dp-time">{e.updated || diaryDate}</span></div>
                    </div>
                    <div className="dp-meta"><span className="chip violet">Ad-hoc note</span></div>
                  </header>
                  {e.notes && <div className="diary-note-body">{e.notes}</div>}
                  {e.hw && <div className="diary-note-body"><b>HW:</b> {e.hw}</div>}
                </article>
              ))}
            </section>
          )}
        </>
      )}
    </>
  );
}

export function MyDiary(){
  return (
    <>
      <div className="diary-shell">
        <DiaryEntries />
      </div>
    </>
  );
}
registerView('my-diary', MyDiary);

expose({
  diarySubmit,
  diaryOpenAdhoc,
  setDiaryDate,
  todayStamp,
  setMtDay,
  setMtMode,
  loadDiary,
});

loadDiary();