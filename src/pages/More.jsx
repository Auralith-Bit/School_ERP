/* ============================= MORE ============================= */
import { D } from '../data/index.js';
import { expose, initials, toolbar } from '../lib/helpers.js';
import { registerView } from '../lib/registry.js';

export function MoreRemarks(){
  return (
    <div className="list-plain">
      <div className="list-row">
        <div className="ic-box" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>★</div>
        <div className="grow">
          <div className="t">Commended for organising the science fair</div>
          <div className="s">From Principal · 2083-03-14</div>
        </div>
      </div>
    </div>
  );
}
registerView('more-remarks', MoreRemarks);

export function MoreDirectory(){
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: toolbar('Search staff…') }} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Role</th><th>Department</th><th>Contact</th></tr>
          </thead>
          <tbody>
            {D.employees.map(e => (
              <tr key={e.name}>
                <td>
                  <div className="cell-main">
                    <div className="mini-avatar">{initials(e.name)}</div>
                    {e.name}
                  </div>
                </td>
                <td>{e.role}</td>
                <td>{e.dept}</td>
                <td>{e.phone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
registerView('more-directory', MoreDirectory);

export function MoreLibrary(){
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Book</th><th>Student</th><th>Issued</th><th>Due</th><th>Status</th></tr>
        </thead>
        <tbody>
          {D.library.map(l => (
            <tr key={l.book}>
              <td>{l.book}</td>
              <td>{l.student}</td>
              <td>{l.issued}</td>
              <td>{l.due}</td>
              <td><span className={`chip ${l.status === 'Overdue' ? 'bad' : 'info'}`}>{l.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
registerView('more-library', MoreLibrary);

export function MoreTransport(){
  return (
    <div className="grid-3">
      {D.transport.map(t => (
        <div className="card" key={t.route}>
          <div className="card-body">
            <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)', marginBottom: '10px' }}>🚌</div>
            <div style={{ fontWeight: 700 }}>{t.route}</div>
            <div className="name-sub">Driver: {t.driver}</div>
            <div className="name-sub">Vehicle: {t.vehicle}</div>
            <div className="chip info" style={{ marginTop: 8 }}>{t.students} students</div>
          </div>
        </div>
      ))}
    </div>
  );
}
registerView('more-transport', MoreTransport);

export function MoreNotifications(){
  return (
    <div className="list-plain">
      {D.notifications.map(n => (
        <div className="list-row" key={n.title}>
          <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>🔔</div>
          <div className="grow"><div className="t">{n.title}</div><div className="s">Sent to {n.audience}</div></div>
          <div className="name-sub">{n.date}</div>
        </div>
      ))}
    </div>
  );
}
registerView('more-notifications', MoreNotifications);

expose({});