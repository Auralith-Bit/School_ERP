/* ============================= WHO WE ARE ============================= */
import { D } from '../data/index.js';
import { expose, initials } from '../lib/helpers.js';
import { registerView } from '../lib/registry.js';

export function WhoAbout(){
  return (
    <div className="card">
      <div className="card-body">
        <h3 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>About Paschimanchal English School</h3>
        <p style={{ fontSize: '13.5px', color: 'var(--muted)', lineHeight: 1.7 }}>
          Established in 1996, the school serves students from Playgroup through Grade 10 in Sinapa-06, Rupandehi. The
          school focuses on holistic development through academics, sports, and community engagement.
        </p>
        <div className="kv" style={{ marginTop: '16px' }}>
          <div className="item"><div className="k">Founded</div><div className="v">1996 (2053 B.S.)</div></div>
          <div className="item"><div className="k">Board</div><div className="v">CDC / SEE</div></div>
          <div className="item"><div className="k">Students</div><div className="v">640+</div></div>
          <div className="item"><div className="k">Staff</div><div className="v">48</div></div>
        </div>
      </div>
    </div>
  );
}
registerView('who-about', WhoAbout);

export function WhoExecutives(){
  return (
    <div className="grid-3">
      {D.executives.map(e => (
        <div className="card" key={e.name}>
          <div className="card-body" style={{ textAlign: 'center' }}>
            <div className="mini-avatar" style={{ width: 52, height: 52, fontSize: 15, margin: '0 auto 10px' }}>{initials(e.name)}</div>
            <div style={{ fontWeight: 700 }}>{e.name}</div>
            <div className="name-sub">{e.role}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
registerView('who-executives', WhoExecutives);

export function WhoNotice(){
  return (
    <div className="list-plain">
      {D.notifications.map(n => (
        <div className="list-row" key={n.title}>
          <div className="ic-box" style={{ background: 'var(--warn-bg)', color: 'var(--warn)' }}>📌</div>
          <div className="grow"><div className="t">{n.title}</div><div className="s">{n.audience}</div></div>
          <div className="name-sub">{n.date}</div>
        </div>
      ))}
    </div>
  );
}
registerView('who-notice', WhoNotice);

expose({});