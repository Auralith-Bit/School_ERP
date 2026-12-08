/* ============================= SERVICE & FACILITIES ============================= */
import { D } from '../data/index.js';
import { expose } from '../lib/helpers.js';
import { registerView } from '../lib/registry.js';

export function ServicePrograms(){
  return (
    <div className="list-plain">
      {D.programs.map(p => (
        <div className="list-row" key={p}>
          <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>📘</div>
          <div className="grow"><div className="t">{p}</div></div>
        </div>
      ))}
    </div>
  );
}
registerView('svc-programs', ServicePrograms);

export function ServiceFacilities(){
  return (
    <div className="grid-3">
      {D.facilities.map(f => (
        <div className="card" key={f}>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>🏫</div>
            <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{f}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
registerView('svc-facilities', ServiceFacilities);

export function ServiceAdmission(){
  return (
    <div className="card">
      <div className="card-body">
        <ol style={{ margin: 0, paddingLeft: '20px', fontSize: '13.5px', color: 'var(--muted)', lineHeight: 2 }}>
          <li>Collect and submit the admission form from the office.</li>
          <li>Attend the placement interaction for the applicable grade.</li>
          <li>Submit transfer certificate and previous mark sheets.</li>
          <li>Complete fee payment to confirm the seat.</li>
          <li>Receive class and section allocation before the term begins.</li>
        </ol>
      </div>
    </div>
  );
}
registerView('svc-admission', ServiceAdmission);

expose({});