/* ============================= SETUP ============================= */
import { expose, toast, openModal, closeModal, convertBsToAd, convertAdToBs } from '../lib/helpers.js';
import { registerView } from '../lib/registry.js';

function confirmDeleteAccount(){
  openModal('Delete Account',
    '<p style="font-size:13.5px;color:var(--muted)">This permanently removes your staff account and all associated data. This action cannot be undone.</p>',
    '<button class="btn" onclick="closeModal()">Cancel</button><button class="btn danger" onclick="closeModal(); toast(\'Account deletion requested\')">Delete Account</button>'
  );
}

export function SetupSettings(){
  return (
    <>
      <div className="profile-hero">
        <div className="big-avatar">PK</div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>Parwesh Karn</div>
          <div className="name-sub">Employee Code 5 · Class Teacher, Section E.4</div>
        </div>
      </div>
      <div className="card">
        <div className="card-head"><h3>Contact Information</h3></div>
        <div className="card-body kv">
          <div className="item"><div className="k">Institute</div><div className="v">Paschimanchal English School</div></div>
          <div className="item"><div className="k">Email</div><div className="v">passchool.edu1996@gmail.com</div></div>
          <div className="item"><div className="k">Address</div><div className="v">Sinapa-06, Rupandehi</div></div>
          <div className="item"><div className="k">App version</div><div className="v">2026.07.29</div></div>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <button className="btn danger" onClick={confirmDeleteAccount}>Delete this Account</button>
      </div>
    </>
  );
}
registerView('setup-settings', SetupSettings);

export function SetupDate(){
  return (
    <div className="card">
      <div className="card-body">
        <div className="form-row">
          <label>Date format</label>
          <select defaultValue="YYYY-MM-DD (Bikram Sambat)">
            <option>YYYY-MM-DD (Bikram Sambat)</option>
            <option>DD/MM/YYYY (Gregorian)</option>
            <option>MM/DD/YYYY (Gregorian)</option>
          </select>
        </div>
        <button className="btn primary" onClick={() => toast('Date format updated')}>Save Preference</button>
        <hr style={{ margin: '22px 0', border: 'none', borderTop: '1px solid var(--line)' }} />
        <div className="form-row"><label>AD Date</label><input id="adDateInput" type="date" /></div>
        <div className="form-row"><label>BS Date</label><input id="bsDateInput" placeholder="2083-04-06" /></div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: 10 }}>
          <button className="btn primary" onClick={convertBsToAd}>Convert BS → AD</button>
          <button className="btn primary" onClick={convertAdToBs}>Convert AD → BS</button>
        </div>
        <div className="form-row" style={{ marginTop: 14 }}>
          <label>Conversion result</label>
          <div id="dateConvertResult" style={{ padding: '12px 14px', border: '1px solid var(--line)', borderRadius: 9, background: '#FAFBFD', minHeight: 44 }} />
        </div>
      </div>
    </div>
  );
}
registerView('setup-date', SetupDate);

export function SetupPassword(){
  return (
    <div className="card">
      <div className="card-body" style={{ maxWidth: 360 }}>
        <div className="form-row"><label>Current password</label><input type="password" /></div>
        <div className="form-row"><label>New password</label><input type="password" /></div>
        <div className="form-row"><label>Confirm new password</label><input type="password" /></div>
        <button className="btn primary" onClick={() => toast('Password changed')}>Update Password</button>
      </div>
    </div>
  );
}
registerView('setup-password', SetupPassword);

export function SetupSwitchAcc(){
  return (
    <div className="list-plain">
      <div className="list-row">
        <div className="mini-avatar">PK</div>
        <div className="grow"><div className="t">Parwesh Karn</div><div className="s">Class Teacher · Current</div></div>
        <span className="chip ok">Active</span>
      </div>
      <div className="list-row" style={{ cursor: 'pointer' }} onClick={() => toast('Switched account')}>
        <div className="mini-avatar">GA</div>
        <div className="grow"><div className="t">Guardian Account — Aarav Thapa</div><div className="s">Parent access</div></div>
        <button className="btn sm">Switch</button>
      </div>
    </div>
  );
}
registerView('setup-switch-acc', SetupSwitchAcc);

export function SetupSwitchYear(){
  const years = ['2083 B.S. (Current)', '2082 B.S.', '2081 B.S.'];
  return (
    <div className="list-plain">
      {years.map((y, i) => (
        <div className="list-row" key={y}>
          <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>🗓️</div>
          <div className="grow"><div className="t">{y}</div></div>
          {i === 0
            ? <span className="chip ok">Active</span>
            : <button className="btn sm" onClick={() => toast(`Switched to ${y}`)}>Switch</button>}
        </div>
      ))}
    </div>
  );
}
registerView('setup-switch-year', SetupSwitchYear);

expose({ confirmDeleteAccount });