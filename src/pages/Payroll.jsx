/* ============================= ATTENDANCE & PAYROLL ============================= */
import { D } from '../data/index.js';
import { expose, openModal, closeModal, toast } from '../lib/helpers.js';
import { renderView } from '../lib/router.js';
import { registerView } from '../lib/registry.js';

let myLeaveRequests = [
  { from: '2083-03-02', to: '2083-03-03', type: 'Sick Leave', reason: 'Viral fever', status: 'Approved' },
  { from: '2083-02-14', to: '2083-02-14', type: 'Casual Leave', reason: 'Family function', status: 'Rejected' },
];

export function PayLog(){
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Date</th><th>Check-in</th><th>Check-out</th><th>Status</th></tr>
        </thead>
        <tbody>
          {D.attendanceLog.map(a => (
            <tr key={a.date}>
              <td>{a.date}</td>
              <td>{a.in}</td>
              <td>{a.out}</td>
              <td><span className={`chip ${a.status === 'On time' ? 'ok' : 'warn'}`}>{a.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
registerView('pay-log', PayLog);

function leaveOpenModal(){
  openModal('Request Leave',
    `<div class="form-grid">
      <div class="form-row"><label>From</label><input id="leaveFrom" type="date"></div>
      <div class="form-row"><label>To</label><input id="leaveTo" type="date"></div>
    </div>
    <div class="form-row"><label>Leave type</label><select id="leaveType"><option>Casual Leave</option><option>Sick Leave</option><option>Festival Leave</option><option>Maternity / Paternity</option></select></div>
    <div class="form-row"><label>Reason</label><textarea id="leaveReason" placeholder="Briefly describe the reason…"></textarea></div>`,
    '<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="leaveSubmit()">Submit Request</button>'
  );
}

function leaveSubmit(){
  const from = document.getElementById('leaveFrom')?.value;
  const to = document.getElementById('leaveTo')?.value;
  const type = document.getElementById('leaveType')?.value || 'Casual Leave';
  const reason = document.getElementById('leaveReason')?.value?.trim() || '';
  if(!from || !to){ toast('Please pick both dates'); return; }
  if(to < from){ toast('"To" date cannot be before "From"'); return; }
  if(!reason){ toast('Please add a reason'); return; }
  myLeaveRequests.unshift({ from, to, type, reason, status: 'Pending' });
  closeModal();
  toast('Leave request submitted for approval');
  renderView('pay-leave-request');
}

function leaveCancel(i){
  if(!myLeaveRequests[i]) return;
  myLeaveRequests.splice(i, 1);
  toast('Request cancelled');
  renderView('pay-leave-request');
}

export function PayLeaveRequest(){
  return (
    <>
      <div className="toolbar">
        <div />
        <button className="btn primary" style={{ marginLeft: 'auto' }} onClick={leaveOpenModal}>+ Request Leave</button>
      </div>
      {myLeaveRequests.length === 0
        ? (
          <div className="empty">
            <div className="glyph">🗓️</div>
            <b>No leave requests yet</b>
            <span>Use “Request Leave” to submit your first request.</span>
          </div>
        )
        : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>From</th><th>To</th><th>Type</th><th>Reason</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {myLeaveRequests.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{r.from}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{r.to}</td>
                    <td>{r.type}</td>
                    <td>{r.reason}</td>
                    <td>
                      <span className={`chip ${r.status === 'Approved' ? 'ok' : r.status === 'Rejected' ? 'bad' : 'warn'}`}>{r.status}</span>
                    </td>
                    <td>
                      {r.status === 'Pending'
                        ? <button className="btn ghost sm" onClick={() => leaveCancel(i)}>Cancel</button>
                        : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </>
  );
}
registerView('pay-leave-request', PayLeaveRequest);

export function PayLeaveBalance(){
  return (
    <div className="grid-3">
      {D.leaveBalance.map(l => (
        <div className="card" key={l.type}>
          <div className="card-body">
            <div style={{ fontWeight: 700 }}>{l.type}</div>
            <div className="progress" style={{ margin: '10px 0 6px' }}>
              <span style={{ width: `${100 * l.used / l.total}%` }} />
            </div>
            <div className="name-sub">{l.used} used of {l.total} days</div>
          </div>
        </div>
      ))}
    </div>
  );
}
registerView('pay-leave-balance', PayLeaveBalance);

export function PayPayslip(){
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Month</th><th>Net Pay</th><th>Status</th><th /></tr>
        </thead>
        <tbody>
          {D.payslips.map(p => (
            <tr key={p.month}>
              <td>{p.month}</td>
              <td style={{ fontFamily: 'var(--font-mono)' }}>{p.net}</td>
              <td><span className="chip ok">{p.status}</span></td>
              <td><button className="btn ghost sm" onClick={() => toast('Downloading payslip PDF')}>Download</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
registerView('pay-payslip', PayPayslip);

expose({ leaveOpenModal, leaveSubmit, leaveCancel });