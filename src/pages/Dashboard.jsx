/* ============================= DASHBOARD ============================= */
import { D } from '../data/index.js';
import { expose, approxAdToBs, buildCalendarHTML, ring, dashboardCalendarState } from '../lib/helpers.js';
import { go } from '../lib/router.js';
import { registerView } from '../lib/registry.js';

export function Dashboard(){
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const adIso = `${yyyy}-${mm}-${dd}`;
  const bs = approxAdToBs(adIso);
  const adHuman = `${dd}/${mm}/${yyyy}`;
  const dateChip = `Today · ${bs || '—'} (${adHuman})`;

  return (
    <>
      <div className="quote-banner">
        <div>
          <h2>Good afternoon, Parwesh 👋</h2>
          <p>"Education is the ability to listen to almost anything without losing your temper or your self-confidence."</p>
        </div>
        <div className="date-chip">{dateChip}</div>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <div className="top"><div className="ic" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>📘</div></div>
          <div className="val">2</div>
          <div className="lbl">Classes today</div>
          <div className="trend" style={{ color: 'var(--ok)' }}>On schedule</div>
        </div>
        <div className="stat-card">
          <div className="top"><div className="ic" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>✅</div></div>
          <div className="val">100%</div>
          <div className="lbl">My attendance</div>
          <div className="trend" style={{ color: 'var(--ok)' }}>▲ full month</div>
        </div>
        <div className="stat-card">
          <div className="top"><div className="ic" style={{ background: 'var(--warn-bg)', color: 'var(--warn)' }}>📝</div></div>
          <div className="val">2</div>
          <div className="lbl">Homework pending review</div>
          <div className="trend" style={{ color: 'var(--warn)' }}>Due this week</div>
        </div>
        <div className="stat-card">
          <div className="top"><div className="ic" style={{ background: '#EEEBFC', color: 'var(--violet)' }}>🎓</div></div>
          <div className="val">8</div>
          <div className="lbl">Students under my care</div>
          <div className="trend" style={{ color: 'var(--muted)' }}>2 sections</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head"><h3>Class Attendance — Today</h3><span className="chip info">Live</span></div>
          <div className="card-body" style={{ display: 'flex', gap: '18px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <span dangerouslySetInnerHTML={{ __html: ring(100, '#12967F') }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '13.5px' }}>Seven, Sec Lumbini</div>
                <div className="name-sub">Working days: 22</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <span dangerouslySetInnerHTML={{ __html: ring(0, '#E5484D') }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '13.5px' }}>Seven, Sec Bagmati</div>
                <div className="name-sub">Not marked yet</div>
              </div>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Calendar</h3></div>
          <div className="card-body">
            <div dangerouslySetInnerHTML={{ __html: buildCalendarHTML(dashboardCalendarState.year, dashboardCalendarState.month, { 6: 'Class Trip', 15: 'Exam Day', 24: 'Staff Meeting' }) }} />
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="card-head">
            <h3>Homework due soon</h3>
            <button className="btn ghost sm" onClick={() => go('acad-homework')}>View all</button>
          </div>
          <div className="card-body list-plain">
            {D.homework.slice(0, 3).map(h => (
              <div className="list-row" key={`${h.subject}-${h.title}`}>
                <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>📗</div>
                <div className="grow">
                  <div className="t">{h.subject} — {h.title}</div>
                  <div className="s">{h.cls} · due {h.due}</div>
                </div>
                <span className={`chip ${h.submitted / h.total > 0.7 ? 'ok' : 'warn'}`}>{Math.round(100 * h.submitted / h.total)}% submitted</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Quick Links</h3></div>
          <div className="card-body list-plain">
            <div className="list-row" style={{ cursor: 'pointer' }} onClick={() => go('att-classwise')}>
              <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>✅</div>
              <div className="grow"><div className="t">Mark Attendance</div><div className="s">Classwise</div></div>
            </div>
            <div className="list-row" style={{ cursor: 'pointer' }} onClick={() => go('acad-homework')}>
              <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>📗</div>
              <div className="grow"><div className="t">Homework</div><div className="s">Assign & review</div></div>
            </div>
            <div className="list-row" style={{ cursor: 'pointer' }} onClick={() => go('exam-schedule')}>
              <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>📝</div>
              <div className="grow"><div className="t">Exam Schedule</div><div className="s">Upcoming exams</div></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
registerView('dashboard', Dashboard);

expose({});