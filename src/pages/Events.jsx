/* ============================= EVENTS & MEDIA ============================= */
import { D } from '../data/index.js';
import { registerView } from '../lib/registry.js';

export function EventCalendar({ monthLabel, tagged }){
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const blanks = 3;
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  return (
    <div className="calendar">
      <div className="cal-head"><span>‹</span><span>{monthLabel}</span><span>›</span></div>
      <div className="cal-grid">
        {dow.map(d => <div className="dow" key={d}>{d}</div>)}
        {Array.from({ length: blanks }).map((_, i) => <div className="cal-day blank" key={`b${i}`} />)}
        {days.map(d => {
          const t = tagged[d];
          return (
            <div className={`cal-day ${t ? 'event' : ''} ${d === 28 ? 'today' : ''}`} key={d}>
              <div className="n">{d}</div>
              {t ? <div className="tag">{t}</div> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EvAcademicCal(){
  return <EventCalendar monthLabel="July 2026" tagged={{ 3: 'Constitution Day', 12: 'Unit Test', 18: 'Holiday' }} />;
}
registerView('ev-academic-cal', EvAcademicCal);

export function EvEventCal(){
  return <EventCalendar monthLabel="July 2026" tagged={{ 18: 'Sports Week', 22: 'Sports Week', 30: 'Science Fair' }} />;
}
registerView('ev-event-cal', EvEventCal);

export function EvHolidays(){
  return (
    <div className="list-plain">
      {D.holidays.map(h => (
        <div className="list-row" key={h.name}>
          <div className="ic-box" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>🏖️</div>
          <div className="grow"><div className="t">{h.name}</div></div>
          <div className="name-sub">{h.date}</div>
        </div>
      ))}
    </div>
  );
}
registerView('ev-holidays', EvHolidays);

export function EvUpcoming(){
  return (
    <div className="list-plain">
      {D.events.filter(e => e.type === 'Upcoming').map(e => (
        <div className="list-row" key={e.title}>
          <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>📅</div>
          <div className="grow"><div className="t">{e.title}</div><div className="s">{e.date}</div></div>
          <span className="chip info">Upcoming</span>
        </div>
      ))}
    </div>
  );
}
registerView('ev-upcoming', EvUpcoming);

export function EvPast(){
  return (
    <div className="list-plain">
      {D.events.filter(e => e.type === 'Past').map(e => (
        <div className="list-row" key={e.title}>
          <div className="ic-box" style={{ background: '#EEF1F6', color: 'var(--muted)' }}>📷</div>
          <div className="grow"><div className="t">{e.title}</div><div className="s">{e.date}</div></div>
          <span className="chip">Past</span>
        </div>
      ))}
    </div>
  );
}
registerView('ev-past', EvPast);

export function EvGallery(){
  return (
    <div className="gallery-grid">
      {D.gallery.map(g => (
        <div className="gallery-tile" style={{ background: g.c }} key={g.t}><span>{g.t}</span></div>
      ))}
    </div>
  );
}
registerView('ev-gallery', EvGallery);

export function EvVideos(){
  const videos = ['Annual Day Highlights', 'Science Exhibition Walkthrough', 'Sports Week Finals'];
  return (
    <div className="grid-3">
      {videos.map(v => (
        <div className="card" key={v}>
          <div className="card-body">
            <div style={{ aspectRatio: '16/9', background: 'var(--navy)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 26 }}>▶</div>
            <div style={{ fontWeight: 600, marginTop: 10, fontSize: '13.5px' }}>{v}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
registerView('ev-videos', EvVideos);