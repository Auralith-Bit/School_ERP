/* ============================= ACADEMICS ============================= */
import { D } from '../data/index.js';
import { expose, approxAdToBs, approxBsToAd, calendarMonthNames, ring, openModal, closeModal, toast } from '../lib/helpers.js';
import { renderView, go } from '../lib/router.js';
import { registerView } from '../lib/registry.js';

let ttTab = 'class';
let ttDay = 'Mon';
let ttClass = 'Seven - Lumbini';
let ttClassPickerOpen = false;
let ttExamType = 'Unit Test';
let ttExamPickerOpen = false;
let ttExamQuery = '';
const ttDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ttAllClasses = ['Seven - Lumbini', 'Eight - Lumbini', 'Nine - Lumbini', 'Ten - Gandaki'];
const ttExamTypes = ['Unit Test', 'Weekly Test', 'First Term Exam'];
const ttHolidays = ['Sun', 'Sat'];

function setTTTab(tab){
  ttTab = tab;
  renderView('acad-timetable');
}

function PeriodScheduleCards(){
  const periods = [
    ['10:10AM - 10:50AM', 'Senior (7 to 10)'],
    ['10:50AM - 11:30AM', 'Senior (7 to 10)'],
    ['11:30AM - 12:10PM', 'Senior (7 to 10)'],
    ['1:00PM - 1:40PM', 'Senior (7 to 10)'],
    ['1:45PM - 2:25PM', 'Senior (7 to 10)'],
  ];
  const subs = ['Mathematics', 'Science', 'English', 'Nepali', 'Social Studies'];
  const teachers = [
    ['CK Gurung', '9867723978'],
    ['Sayara Begam Idrisi', '9705823909'],
    ['Ramnewash Gautam', '9804435448'],
    ['Nisha Karki', '9841123456'],
    ['Bikash Thapa', '9812345678'],
  ];
  const dayIndex = ttDays.indexOf(ttDay);
  return (
    <section className="tt-period-list">
      {periods.map(([time, level], periodIndex) => {
        const index = (dayIndex + periodIndex) % subs.length;
        const [teacher, phone] = teachers[index];
        return (
          <article className="tt-period-card" key={periodIndex}>
            <header><strong>{subs[index]}</strong><b>Period : {periodIndex + 1}</b></header>
            <div className="tt-period-info">
              <p><span>☀</span>{level}</p>
              <p><span>◷</span>{time}</p>
              <p><span>♟</span>Section: {ttClass.split(' - ')[1] || 'Lumbini'}</p>
            </div>
            <footer>
              <span>♟ {teacher}</span>
              <a href={`tel:${phone}`} aria-label={`Call ${teacher}`}>☎ {phone}</a>
            </footer>
          </article>
        );
      })}
    </section>
  );
}

function ExamScheduleTable(){
  const exams = D.examSchedule.filter(exam => !ttExamType || exam.exam === ttExamType);
  if(!exams.length){
    return (
      <div className="empty" style={{ padding: '40px 20px' }}>
        <div className="glyph">▣</div>
        <b>No exam schedule</b>
        <span>There are no exams scheduled for {ttExamType}.</span>
      </div>
    );
  }
  return (
    <section className="exam-schedule-list">
      {exams.map((exam, index) => (
        <article className="exam-schedule-card" key={`${exam.subject}-${index}`}>
          <header><strong>{exam.subject}</strong><b>Exam {index + 1}</b></header>
          <div className="exam-schedule-info">
            <p><span>▣</span>{exam.exam}</p>
            <p><span>◷</span>{exam.date} · {exam.time}</p>
            <p><span>♟</span>Class: {exam.cls}</p>
          </div>
        </article>
      ))}
    </section>
  );
}

function TimetableBody(){
  if(ttTab === 'exam') return <ExamScheduleTable />;
  return <DayData />;
}

function DayData(){
  return (
    <>
      <div className="tab-strip" id="ttDaysStrip" style={{ margin: '0 0 16px' }}>
        {ttDays.map(d => (
          <button type="button" className={`tab-btn ${d === ttDay ? 'active' : ''}`} key={d} onClick={() => setTTDay(d)}>
            {d}{ttHolidays.includes(d) ? ' · Holiday' : ''}
          </button>
        ))}
      </div>
      {ttHolidays.includes(ttDay)
        ? (
          <div className="empty" style={{ padding: '40px 20px' }}>
            <div className="glyph">🎉</div>
            <b>{ttDay} — Holiday</b>
            <span>No classes on this day.</span>
          </div>
        )
        : (
          <>
            <div className="tt-class-label">Class : {ttClass.split(' - ')[0]}</div>
            <div id="ttDayBody"><PeriodScheduleCards /></div>
          </>
        )}
    </>
  );
}

function setTTClass(v){
  ttClass = v;
  ttClassPickerOpen = false;
  renderView('acad-timetable');
}

function ttToggleClassPicker(){
  ttClassPickerOpen = !ttClassPickerOpen;
  renderView('acad-timetable');
}

function setTTExamType(v){
  ttExamType = v;
  ttExamPickerOpen = false;
  renderView('acad-timetable');
}

function ttToggleExamPicker(){
  ttExamPickerOpen = !ttExamPickerOpen;
  renderView('acad-timetable');
}

function ttFilterExamTypes(query){
  ttExamQuery = query;
  renderView('acad-timetable');
}

function setTTDay(d){
  ttDay = d;
  renderView('acad-timetable');
}

function ClassPicker(){
  return (
    <div className="exam-picker-wrap" style={{ margin: 0 }}>
      <button type="button" className="exam-picker-trigger" onClick={ttToggleClassPicker}>
        <span>▣</span><strong>{ttClass}</strong><b>⌄</b>
      </button>
      {ttClassPickerOpen && (
        <div className="exam-picker-panel">
          <div className="exam-picker-handle" />
          <div id="ttClassList">
            {ttAllClasses.map(c => (
              <button type="button" className={`exam-picker-option ${c === ttClass ? 'selected' : ''}`} key={c} onClick={() => setTTClass(c)}>
                {c}{c === ttClass ? <b>✓</b> : null}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ExamTypePicker(){
  return (
    <div className="exam-picker-wrap" style={{ margin: 0 }}>
      <button type="button" className="exam-picker-trigger" onClick={ttToggleExamPicker}>
        <span>▣</span><strong>{ttExamType}</strong><b>⌄</b>
      </button>
      {ttExamPickerOpen && (
        <div className="exam-picker-panel">
          <div className="exam-picker-handle" />
          <label className="exam-search">
            <span>⌕</span>
            <input type="search" placeholder="Search exams..." value={ttExamQuery} onChange={e => ttFilterExamTypes(e.target.value)} />
          </label>
          <div id="ttExamTypeList">
            {ttExamTypes
              .filter(type => type.toLowerCase().includes(ttExamQuery.trim().toLowerCase()))
              .map(type => (
                <button type="button" className={`exam-picker-option ${type === ttExamType ? 'selected' : ''}`} key={type} onClick={() => setTTExamType(type)}>
                  {type}{type === ttExamType ? <b>✓</b> : null}
                </button>
              ))
            }
            {ttExamTypes.every(type => !type.toLowerCase().includes(ttExamQuery.trim().toLowerCase()))
              ? <p className="exam-picker-empty">No exams found.</p>
              : null}
          </div>
        </div>
      )}
    </div>
  );
}

export function TimetablePage(){
  return (
    <>
      <div className="tab-strip" style={{ margin: '0 0 16px' }}>
        <button type="button" className={`tab-btn ${ttTab === 'my' ? 'active' : ''}`} id="tt-my" onClick={() => setTTTab('my')}>My Timetable</button>
        <button type="button" className={`tab-btn ${ttTab === 'class' ? 'active' : ''}`} id="tt-class" onClick={() => setTTTab('class')}>Class Timetable</button>
        <button type="button" className={`tab-btn ${ttTab === 'exam' ? 'active' : ''}`} id="tt-exam" onClick={() => setTTTab('exam')}>Exam Timetable</button>
      </div>
      {(ttTab === 'class' || ttTab === 'exam') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16, maxWidth: 340 }}>
          <ClassPicker />
          {ttTab === 'exam' ? <ExamTypePicker /> : null}
        </div>
      )}
      <div id="ttBody"><TimetableBody /></div>
    </>
  );
}
registerView('acad-timetable', TimetablePage);

/* ------------------------------- Homework ------------------------------- */
let hwFilterOpen = false;
let hwFilterClass = 'All Classes';
let hwFilterSubject = 'All Subjects';
let hwCalPicked = null;
const hwCalState = { year: new Date().getFullYear(), month: new Date().getMonth() };
const hwDayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
let hwActiveDay = 14;
let hwActiveMonthBs = 'Falgun';
let hwActiveYearBs = 2083;
let hwSelectedClass = 'All Classes';
const hwBsMonths = ['Baishakh', 'Jestha', 'Ashad', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];

function hwTodayBs(){
  const now = new Date();
  const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return approxAdToBs(iso);
}

function isHwActive(h){
  const todayBs = hwTodayBs();
  return todayBs ? h.due >= todayBs : true;
}

function hwClasses(){
  return [...new Set(D.homework.map(h => h.cls))].sort();
}

function hwSubjects(){
  return [...new Set(D.homework.map(h => h.subject))].sort();
}

function hwFiltered(){
  return D.homework.filter(h =>
    isHwActive(h) &&
    (hwFilterClass === 'All Classes' || h.cls === hwFilterClass) &&
    (hwFilterSubject === 'All Subjects' || h.subject === hwFilterSubject)
  );
}

function hwToggleFilter(){
  hwFilterOpen = !hwFilterOpen;
  renderView('acad-homework-calendar');
}

function hwSetFilter(kind, value){
  if(kind === 'class'){ hwFilterClass = value; hwSelectedClass = value; }
  else hwFilterSubject = value;
  hwFilterOpen = false;
  renderView(window.currentView);
}

function hwSelectMobileDay(day){
  hwActiveDay = day;
  renderView('acad-homework');
}

function hwNavigateMonth(step){
  let idx = hwBsMonths.indexOf(hwActiveMonthBs) + step;
  if(idx < 0){ idx = 11; hwActiveYearBs -= 1; }
  if(idx > 11){ idx = 0; hwActiveYearBs += 1; }
  hwActiveMonthBs = hwBsMonths[idx];
  hwActiveDay = 1;
  renderView('acad-homework');
}

function hwCalendarTags(year, month){
  const tags = {};
  D.homework.forEach(h => {
    if(!isHwActive(h)) return;
    const ad = approxBsToAd(h.due);
    if(!ad) return;
    const [y, m, d] = ad.split('-').map(Number);
    if(y === year && m - 1 === month) tags[d] = (tags[d] || []).concat(h.subject);
  });
  return tags;
}

function hwPickDay(day){
  const { year, month } = hwCalState;
  const ad = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  hwCalPicked = { year, month, day, ad };
  renderView('acad-homework-calendar');
}

function HomeworkCalendar(){
  const { year, month } = hwCalState;
  const tags = hwCalendarTags(year, month);
  const today = new Date();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const bsYear = month < 4 ? year + 56 : year + 57;
  const picked = hwCalPicked && hwCalPicked.day ? hwCalPicked : null;
  const pickedBar = picked
    ? (
      <div className="hw-picked">
        <span className="ad">{hwDayNames[new Date(picked.year, picked.month, picked.day).getDay()]}, {picked.day} {calendarMonthNames[picked.month]} {picked.year}</span>
        <span className="bs">{approxAdToBs(picked.ad) || picked.ad} B.S.</span>
      </div>
    )
    : null;
  const cells = [];
  for(let i = 0; i < firstDayIndex; i += 1) cells.push(<div className="cal-day blank" key={`blank-${i}`} />);
  for(let day = 1; day <= daysInMonth; day += 1){
    const isToday = year === today.getFullYear() && month === today.getMonth() && day === today.getDate();
    const isPicked = picked && picked.day === day;
    const tag = tags[day];
    cells.push(
      <div className={`cal-day ${isToday ? 'today' : ''} ${isPicked ? 'picked' : ''}`} key={day} onClick={() => hwPickDay(day)}>
        <span className="n">{day}</span>
        {tag ? <span className="tag">{tag.join(', ')}</span> : null}
      </div>
    );
  }
  return (
    <div className="calendar hw-cal" id="hwCalendar">
      {pickedBar}
      <div className="cal-head">
        <span onClick={() => hwCalNavigate(-1)} style={{ cursor: 'pointer' }}>‹</span>
        <span>{calendarMonthNames[month]} {year} · {bsYear} B.S.</span>
        <span onClick={() => hwCalNavigate(1)} style={{ cursor: 'pointer' }}>›</span>
      </div>
      <div className="cal-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div className="dow" key={d}>{d}</div>)}
        {cells}
      </div>
    </div>
  );
}

function HomeworkPicked(){
  if(!hwCalPicked){
    return (
      <div className="empty" style={{ padding: '40px 20px' }}>
        <div className="glyph">📅</div>
        <b>Pick a date</b>
        <span>Click any date on the calendar to see the homework due that day.</span>
      </div>
    );
  }
  const list = hwFiltered().filter(h => approxBsToAd(h.due) === hwCalPicked.ad);
  if(!list.length){
    return (
      <div className="empty" style={{ padding: '40px 20px' }}>
        <div className="glyph">🗓</div>
        <b>No homework on this day</b>
        <span>{hwDayNames[new Date(hwCalPicked.year, hwCalPicked.month, hwCalPicked.day).getDay()]}, {hwCalPicked.day} {calendarMonthNames[hwCalPicked.month]} {hwCalPicked.year} — nothing due.</span>
      </div>
    );
  }
  return (
    <div className="list-plain">
      {list.map(h => (
        <div className="list-row" key={`${h.subject}-${h.title}`}>
          <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>📗</div>
          <div className="grow">
            <div className="t">{h.subject} — {h.title}</div>
            <div className="s">{h.cls} · due {h.due}</div>
          </div>
          <span className={`chip ${h.submitted / h.total > 0.7 ? 'ok' : 'warn'}`}>{Math.round(100 * h.submitted / h.total)}%</span>
        </div>
      ))}
    </div>
  );
}

function hwCalNavigate(direction){
  hwCalState.month += direction;
  if(hwCalState.month < 0){ hwCalState.month = 11; hwCalState.year -= 1; }
  if(hwCalState.month > 11){ hwCalState.month = 0; hwCalState.year += 1; }
  renderView('acad-homework-calendar');
}

function acaClassOptions(){
  const base = hwClasses().length ? hwClasses() : ['Seven-Lumbini', 'Seven-Bagmati', 'Eight-Gandaki', 'Eight-Lumbini', 'Nine-Lumbini'];
  return base.map(c => `<option>${c}</option>`).join('');
}

function hwOpenAdd(){
  openModal('Assign Homework',
    `<div class="form-grid">
      <div class="form-row"><label>Class</label><select id="hwCls">${acaClassOptions()}</select></div>
      <div class="form-row"><label>Subject</label><input id="hwSubject" list="hwSubjectList" placeholder="e.g. Mathematics"><datalist id="hwSubjectList">${hwSubjects().map(s => `<option value="${s}">`).join('')}</datalist></div>
    </div>
    <div class="form-row"><label>Homework title</label><input id="hwTitle" placeholder="e.g. Factorize – Algebra"></div>
    <div class="form-row"><label>Instructions (optional)</label><textarea id="hwDetails" placeholder="What students should complete…"></textarea></div>
    <div class="form-row"><label>Due date (B.S., YYYY-MM-DD)</label><input id="hwDue" value="${hwTodayBs() || ''}" placeholder="2083-04-12"></div>`,
    '<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="hwSubmitAdd()">Assign Homework</button>'
  );
}

function hwSubmitAdd(){
  const cls = document.getElementById('hwCls')?.value?.trim();
  const subject = document.getElementById('hwSubject')?.value?.trim();
  const title = document.getElementById('hwTitle')?.value?.trim();
  const details = document.getElementById('hwDetails')?.value?.trim() || '';
  const due = document.getElementById('hwDue')?.value?.trim();
  if(!cls || !subject || !title){ toast('Please fill in class, subject and title'); return; }
  if(!/^\d{4}-\d{2}-\d{2}$/.test(due || '')){ toast('Enter a valid due date like 2083-04-12'); return; }
  D.homework.unshift({ cls, subject, title, details, assigned: hwTodayBs() || '2083-01-01', due, submitted: 0, total: 30 });
  hwFilterClass = 'All Classes';
  hwFilterSubject = 'All Subjects';
  hwSelectedClass = 'All Classes';
  closeModal();
  toast(`Homework assigned to ${cls}`);
  renderView(window.currentView);
}

function assignOpenAdd(){
  openModal('New Assignment',
    `<div class="form-grid">
      <div class="form-row"><label>Class</label><select id="asCls">${acaClassOptions()}</select></div>
      <div class="form-row"><label>Subject</label><input id="asSubject" list="asSubjectList" placeholder="e.g. Science"><datalist id="asSubjectList">${hwSubjects().map(s => `<option value="${s}">`).join('')}</datalist></div>
    </div>
    <div class="form-row"><label>Assignment title</label><input id="asTitle" placeholder="e.g. Model of a Volcano"></div>
    <div class="form-grid">
      <div class="form-row"><label>Due date (B.S., YYYY-MM-DD)</label><input id="asDue" value="${hwTodayBs() || ''}" placeholder="2083-04-20"></div>
      <div class="form-row"><label>Weight</label><select id="asWeight"><option>5%</option><option>8%</option><option>10%</option><option>15%</option></select></div>
    </div>`,
    '<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="assignSubmitAdd()">Create Assignment</button>'
  );
}

function assignSubmitAdd(){
  const cls = document.getElementById('asCls')?.value?.trim();
  const subject = document.getElementById('asSubject')?.value?.trim();
  const title = document.getElementById('asTitle')?.value?.trim();
  const due = document.getElementById('asDue')?.value?.trim();
  const weight = document.getElementById('asWeight')?.value || '10%';
  if(!cls || !subject || !title){ toast('Please fill in class, subject and title'); return; }
  if(!/^\d{4}-\d{2}-\d{2}$/.test(due || '')){ toast('Enter a valid due date like 2083-04-20'); return; }
  D.assignments.unshift({ cls, subject, title, due, weight });
  closeModal();
  toast(`Assignment created for ${cls}`);
  renderView(window.currentView);
}

export function HomeworkPage(){
  const weekDays = [
    { date: 13, day: 'Thu' },
    { date: 14, day: 'Fri' },
    { date: 15, day: 'Sat' },
    { date: 16, day: 'Sun' },
    { date: 17, day: 'Mon' },
    { date: 18, day: 'Tue' },
    { date: 19, day: 'Wed' }
  ];

  const filteredList = hwFiltered().filter(h => hwSelectedClass === 'All Classes' || h.cls === hwSelectedClass);

  return (
    <div className="hw-mobile-view" style={{ maxWidth: 520, margin: '0 auto', background: '#ffffff', minHeight: 'calc(100vh - 150px)', fontFamily: 'var(--font-body)', border: '1px solid #e2e8f0', borderRadius: 16, boxShadow: '0 2px 12px rgba(15, 23, 42, .06)', overflow: 'hidden' }}>
      <div style={{ padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 15, fontWeight: 600, color: '#1e293b' }}>
          <button type="button" style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: '#475569' }} onClick={() => hwNavigateMonth(-1)}>‹</button>
          <span>{hwActiveDay} {hwActiveMonthBs} , {hwActiveYearBs}</span>
          <button type="button" style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: '#475569' }} onClick={() => hwNavigateMonth(1)}>›</button>
        </div>

        <div style={{ position: 'relative' }}>
          <select
            value={hwFilterClass}
            onChange={e => hwSetFilter('class', e.target.value)}
            style={{ appearance: 'none', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 32px 8px 12px', fontSize: 14, color: '#334155', fontWeight: 500, outline: 'none', cursor: 'pointer' }}
          >
            <option value="All Classes">Class</option>
            {hwClasses().map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#64748b', fontSize: 10 }}>▼</span>
        </div>

        <button type="button" className="btn primary" style={{ marginLeft: 'auto', borderRadius: 8, padding: '8px 14px', fontSize: 13 }} onClick={hwOpenAdd}>+ Add Homework</button>
      </div>

      <div style={{ padding: '0 16px 8px', fontSize: 13, fontWeight: 600, color: '#475569' }}>
        Total Homework ({filteredList.length})
      </div>

      <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', padding: '0 8px', overflowX: 'auto' }}>
        {weekDays.map(item => {
          const isActive = item.date === hwActiveDay;
          return (
            <div
              key={item.date}
              onClick={() => hwSelectMobileDay(item.date)}
              style={{ flex: 1, minWidth: 44, textAlign: 'center', padding: '10px 0 8px', cursor: 'pointer', position: 'relative' }}
            >
              <div style={{ fontSize: 15, fontWeight: 700, color: isActive ? '#22c55e' : '#1e293b' }}>{item.date}</div>
              <div style={{ fontSize: 12, fontWeight: 500, color: isActive ? '#22c55e' : '#64748b', marginTop: 2 }}>{item.day}</div>
              {isActive ? <div style={{ position: 'absolute', bottom: 0, left: '15%', right: '15%', height: 3, backgroundColor: '#22c55e', borderRadius: '2px 2px 0 0' }} /> : null}
            </div>
          );
        })}
      </div>

      <div style={{ padding: '60px 20px', textAlign: 'center' }}>
        {filteredList.length === 0 ? (
          <>
            <div style={{ width: 72, height: 72, borderRadius: '50%', backgroundColor: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>No data available</div>
            <div style={{ fontSize: 13, color: '#64748b' }}>Try changing filters or check back later.</div>
          </>
        ) : (
          <div className="list-plain" style={{ textAlign: 'left' }}>
            {filteredList.map(h => (
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, marginBottom: 10 }} key={`${h.subject}-${h.title}-${h.due}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>{h.subject}</span>
                  <span style={{ fontSize: 11, background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: 12 }}>{h.cls}</span>
                </div>
                <div style={{ fontSize: 13, color: '#334155', marginBottom: 6 }}>{h.title}</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Due: {h.due}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
registerView('acad-homework', HomeworkPage);

export function HomeworkCalendarPage(){
  return (
    <>
      <div className="toolbar" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div className="exam-picker-wrap" style={{ margin: 0, maxWidth: 360 }}>
          <button type="button" className="exam-picker-trigger" onClick={hwToggleFilter}>
            <span>▣</span><strong>{hwFilterClass} · {hwFilterSubject}</strong><b>⌄</b>
          </button>
          {hwFilterOpen && (
            <div className="exam-picker-panel">
              <div className="exam-picker-handle" />
              <div className="hw-picker-label">Class</div>
              {['All Classes', ...hwClasses()].map(c => (
                <button type="button" className={`exam-picker-option ${c === hwFilterClass ? 'selected' : ''}`} key={c} onClick={() => hwSetFilter('class', c)}>
                  {c}{c === hwFilterClass ? <b>✓</b> : null}
                </button>
              ))}
              <div className="hw-picker-label">Subject</div>
              {['All Subjects', ...hwSubjects()].map(s => (
                <button type="button" className={`exam-picker-option ${s === hwFilterSubject ? 'selected' : ''}`} key={s} onClick={() => hwSetFilter('subject', s)}>
                  {s}{s === hwFilterSubject ? <b>✓</b> : null}
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="btn ghost" style={{ marginLeft: 'auto' }} onClick={() => go('acad-homework')}>← Back to Homework</button>
      </div>
      <div className="grid-2" style={{ marginTop: 16, alignItems: 'start' }}>
        <div className="card">
          <div className="card-head"><h3>Homework Calendar</h3></div>
          <div className="card-body"><HomeworkCalendar /></div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Homework on selected date</h3></div>
          <div className="card-body"><HomeworkPicked /></div>
        </div>
      </div>
    </>
  );
}
registerView('acad-homework-calendar', HomeworkCalendarPage);

export function HomeworkSummaryPage(){
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Class</th><th>Subject</th><th>Title</th><th>Submission</th></tr>
        </thead>
        <tbody>
          {D.homework.map(h => (
            <tr key={`${h.cls}-${h.subject}-${h.title}`}>
              <td>{h.cls}</td>
              <td>{h.subject}</td>
              <td>{h.title}</td>
              <td style={{ minWidth: 180 }}>
                <div className="progress"><span style={{ width: `${Math.round(100 * h.submitted / h.total)}%` }} /></div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
registerView('acad-homework-summary', HomeworkSummaryPage);

export function AssignmentPage(){
  return (
    <>
      <div className="toolbar">
        <div />
        <button className="btn primary" style={{ marginLeft: 'auto' }} onClick={assignOpenAdd}>+ New Assignment</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Class</th><th>Subject</th><th>Title</th><th>Due</th><th>Weight</th></tr>
          </thead>
          <tbody>
            {D.assignments.map(a => (
              <tr key={`${a.cls}-${a.title}`}>
                <td>{a.cls}</td>
                <td>{a.subject}</td>
                <td>{a.title}</td>
                <td>{a.due}</td>
                <td><span className="chip info">{a.weight}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
registerView('acad-assignment', AssignmentPage);

export function AssignmentSummaryPage(){
  if(!D.assignments.length){
    return (
      <div className="empty">
        <div className="glyph">📊</div>
        <b>No assignments yet</b>
        <span>Use “New Assignment” to create one and it will appear here.</span>
      </div>
    );
  }
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Class</th><th>Subject</th><th>Title</th><th>Due</th><th>Submission</th></tr>
        </thead>
        <tbody>
          {D.assignments.map(a => (
            <tr key={`${a.cls}-${a.title}`}>
              <td>{a.cls}</td>
              <td>{a.subject}</td>
              <td>{a.title}</td>
              <td>{a.due}</td>
              <td style={{ minWidth: 160 }}>
                <div className="progress"><span style={{ width: '0%' }} /></div>
                <div className="name-sub" style={{ marginTop: 5 }}>0 turned in</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
registerView('acad-assignment-summary', AssignmentSummaryPage);

export function OnlineClassPage(){
  return (
    <div className="list-plain">
      {D.onlineClasses.map(o => (
        <div className="list-row" key={`${o.subject}-${o.cls}`}>
          <div className="ic-box" style={{ background: o.status === 'Upcoming' ? 'var(--sky-light)' : 'var(--ok-bg)', color: o.status === 'Upcoming' ? 'var(--royal)' : 'var(--ok)' }}>🎥</div>
          <div className="grow">
            <div className="t">{o.subject} — {o.cls}</div>
            <div className="s">{o.time} · {o.link}</div>
          </div>
          <span className={`chip ${o.status === 'Upcoming' ? 'info' : 'ok'}`}>{o.status}</span>
        </div>
      ))}
    </div>
  );
}
registerView('acad-online-class', OnlineClassPage);

export function AddLessonPage(){
  return (
    <div className="card">
      <div className="card-body">
        <div className="form-grid">
          <div className="form-row"><label>Class</label><select defaultValue="Seven"><option>Seven</option><option>Eight</option></select></div>
          <div className="form-row"><label>Subject</label><select defaultValue="Science"><option>Science</option><option>Mathematics</option></select></div>
        </div>
        <div className="form-row"><label>Lesson / Topic</label><input placeholder="e.g. Newton's Laws of Motion" /></div>
        <div className="form-row"><label>Notes</label><textarea placeholder="Key points to cover…" /></div>
        <button className="btn primary" onClick={() => toast('Lesson topic added')}>Add Topic</button>
      </div>
    </div>
  );
}
registerView('acad-add-lesson', AddLessonPage);

export function LessonPlanPage(){
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Class</th><th>Subject</th><th>Topic</th><th>Week</th><th>Status</th></tr>
        </thead>
        <tbody>
          {D.lessonPlans.map(l => (
            <tr key={`${l.cls}-${l.topic}`}>
              <td>{l.cls}</td>
              <td>{l.subject}</td>
              <td>{l.topic}</td>
              <td>{l.week}</td>
              <td><span className={`chip ${l.status === 'Completed' ? 'ok' : l.status === 'In progress' ? 'warn' : 'info'}`}>{l.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
registerView('acad-lesson-plan', LessonPlanPage);

export function UpdateLessonPage(){
  return (
    <div className="card">
      <div className="card-body">
        <div className="form-row">
          <label>Select lesson</label>
          <select>
            {D.lessonPlans.map(l => <option key={`${l.subject}-${l.topic}`}>{l.subject} — {l.topic}</option>)}
          </select>
        </div>
        <div className="form-row"><label>Progress note</label><textarea placeholder="What was covered in this session?" /></div>
        <button className="btn primary" onClick={() => toast('Lesson plan updated')}>Update</button>
      </div>
    </div>
  );
}
registerView('acad-update-lesson', UpdateLessonPage);

export function SyllabusPage(){
  return (
    <div className="grid-2">
      {D.syllabus.map(s => (
        <div className="card" key={s.subject}>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span dangerouslySetInnerHTML={{ __html: ring(s.done, s.done > 70 ? '#12967F' : s.done > 45 ? '#C9822A' : '#E5484D') }} />
            <div>
              <div style={{ fontWeight: 700 }}>{s.subject}</div>
              <div className="name-sub">{s.cls}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
registerView('acad-syllabus', SyllabusPage);

export function LmsPage(){
  return (
    <>
      <div className="toolbar">
        <div />
        <button className="btn primary" style={{ marginLeft: 'auto' }} onClick={() => toast('Upload dialog opened')}>+ Upload Material</button>
      </div>
      <div className="list-plain">
        {D.lms.map(f => (
          <div className="list-row" key={`${f.title}-${f.cls}`}>
            <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>{f.type === 'PDF' ? '📕' : f.type === 'Video' ? '🎬' : '📄'}</div>
            <div className="grow">
              <div className="t">{f.title}</div>
              <div className="s">{f.cls} · {f.size}</div>
            </div>
            <button className="btn ghost sm" onClick={() => toast('Downloading…')}>Download</button>
          </div>
        ))}
      </div>
    </>
  );
}
registerView('acad-lms', LmsPage);

expose({
  setTTTab,
  setTTClass,
  ttToggleClassPicker,
  setTTExamType,
  ttToggleExamPicker,
  ttFilterExamTypes,
  setTTDay,
  hwToggleFilter,
  hwSetFilter,
  hwSelectMobileDay,
  hwNavigateMonth,
  hwPickDay,
  hwCalNavigate,
  hwOpenAdd,
  hwSubmitAdd,
  assignOpenAdd,
  assignSubmitAdd,
});