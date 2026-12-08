/* ============================= FEES & FINANCE ============================= */
import { D } from '../data/index.js';
import { expose, initials, openModal, closeModal, toast, approxAdToBs } from '../lib/helpers.js';
import { renderView } from '../lib/router.js';
import { registerView } from '../lib/registry.js';

const studentById = Object.fromEntries(D.students.map(s => [s.id, s]));

const feeState = {
  search: '',
  cls: 'All',
  payments: D.feePayments.map(p => ({ ...p })),
  accounts: Object.fromEntries(D.feeAccounts.map(a => [a.id, { ...a }])),
};

function money(n){
  return 'NPR ' + Number(n).toLocaleString('en-IN');
}

function todayBs(){
  const now = new Date();
  const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return approxAdToBs(iso) || iso;
}

function feeClasses(){
  return ['All', ...new Set(D.students.map(s => s.cls))];
}

function matchesFilter(name, id){
  const q = feeState.search.trim().toLowerCase();
  return !q || name.toLowerCase().includes(q) || id.toLowerCase().includes(q);
}

function feeStats(){
  const accounts = Object.values(feeState.accounts);
  return {
    collected: feeState.payments.reduce((sum, p) => sum + p.amount, 0),
    outstanding: accounts.reduce((sum, a) => sum + a.due, 0),
    defaulters: accounts.filter(a => a.due > 0).length,
    receipts: feeState.payments.length,
  };
}

function EmptyRow({ cols, glyph, title, sub }){
  return (
    <tr>
      <td colSpan={cols}>
        <div className="empty">
          <div className="glyph">{glyph}</div>
          <b>{title}</b>
          <span>{sub}</span>
        </div>
      </td>
    </tr>
  );
}

function FeeStatCard({ icon, iconStyle, val, lbl, trend, trendStyle }){
  return (
    <div className="stat-card">
      <div className="ic" style={iconStyle}>{icon}</div>
      <div className="val">{val}</div>
      <div className="lbl">{lbl}</div>
      <div className="trend" style={trendStyle}>{trend}</div>
    </div>
  );
}

function FeeToolbar({ searchPlaceholder, action }){
  return (
    <div className="toolbar">
      <div className="search-box">
        🔎<input
          id="feeSearch"
          placeholder={searchPlaceholder}
          value={feeState.search}
          onChange={e => feeSetSearch(e.target.value)}
        />
      </div>
      <select className="select-pill" value={feeState.cls} onChange={e => feeSetClass(e.target.value)}>
        {feeClasses().map(c => (
          <option key={c} value={c}>{c === 'All' ? 'All classes' : c}</option>
        ))}
      </select>
      {action}
    </div>
  );
}

/* ------------------------------- Fee Collection ------------------------------- */
function collectRows(){
  const list = D.students.filter(s => (feeState.cls === 'All' || s.cls === feeState.cls) && matchesFilter(s.name, s.id));
  if(!list.length){
    return <EmptyRow cols={7} glyph="💳" title="No students found" sub="Try a different search or class filter." />;
  }
  return list.map(s => {
    const acc = feeState.accounts[s.id] || { due: 0, paid: 0, last: '—' };
    const statusClass = acc.due <= 0 ? 'ok' : acc.due > 8000 ? 'bad' : 'warn';
    const statusLabel = acc.due <= 0 ? 'Cleared' : acc.due > 8000 ? 'Overdue' : 'Pending';
    return (
      <tr key={s.id}>
        <td>
          <div className="cell-main">
            <div className="mini-avatar">{initials(s.name)}</div>
            <div><div>{s.name}</div><div className="name-sub">{s.id}</div></div>
          </div>
        </td>
        <td>{s.cls}-{s.sec}</td>
        <td>{s.guardian}</td>
        <td style={{ fontFamily: 'var(--font-mono)' }}>{money(acc.paid)}</td>
        <td style={{ fontFamily: 'var(--font-mono)', color: acc.due > 0 ? '#E5484D' : 'var(--muted)' }}>{money(acc.due)}</td>
        <td><span className={`chip ${statusClass}`}>{statusLabel}</span></td>
        <td>
          {acc.due > 0
            ? <button className="btn primary sm" onClick={() => feeOpenCollect(s.id)}>Collect</button>
            : <button className="btn ghost sm" onClick={() => feeDownload(s.id)}>Receipt</button>}
        </td>
      </tr>
    );
  });
}

export function FeeCollect(){
  const s = feeStats();
  return (
    <>
      <div className="stat-row">
        <FeeStatCard icon="💰" iconStyle={{ background: 'var(--ok-bg)', color: 'var(--ok)' }} val={money(s.collected)} lbl="Total collected" trend="▲ this session" trendStyle={{ color: 'var(--ok)' }} />
        <FeeStatCard icon="⏳" iconStyle={{ background: 'var(--warn-bg)', color: 'var(--warn)' }} val={money(s.outstanding)} lbl="Outstanding dues" trend={`${s.defaulters} students`} trendStyle={{ color: 'var(--warn)' }} />
        <FeeStatCard icon="🧾" iconStyle={{ background: '#FBE9F1', color: '#B8447A' }} val={s.receipts} lbl="Receipts issued" trend="2083 B.S." trendStyle={{ color: 'var(--muted)' }} />
        <FeeStatCard icon="👥" iconStyle={{ background: 'var(--sky-light)', color: 'var(--royal)' }} val={D.students.length} lbl="Students on roll" trend="Grade 7–9" trendStyle={{ color: 'var(--muted)' }} />
      </div>
      <FeeToolbar
        searchPlaceholder="Search student or ID…"
        action={<button className="btn primary" style={{ marginLeft: 'auto' }} onClick={() => feeOpenCollect()}>+ Collect Fee</button>}
      />
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Student</th><th>Class</th><th>Guardian</th><th>Paid</th><th>Outstanding</th><th>Status</th><th /></tr>
          </thead>
          <tbody>{collectRows()}</tbody>
        </table>
      </div>
    </>
  );
}
registerView('fee-collect', FeeCollect);

/* ------------------------------- Outstanding Dues ------------------------------- */
function duesRows(){
  const list = D.students
    .filter(s => (feeState.cls === 'All' || s.cls === feeState.cls) && matchesFilter(s.name, s.id))
    .map(s => ({ s, acc: feeState.accounts[s.id] || { due: 0, paid: 0, last: '—' } }))
    .filter(({ acc }) => acc.due > 0)
    .sort((a, b) => b.acc.due - a.acc.due);
  if(!list.length){
    return <EmptyRow cols={6} glyph="🎉" title="No outstanding dues" sub="Every student in this filter has cleared their fees." />;
  }
  return list.map(({ s, acc }) => (
    <tr key={s.id}>
      <td>
        <div className="cell-main">
          <div className="mini-avatar">{initials(s.name)}</div>
          <div><div>{s.name}</div><div className="name-sub">{s.id}</div></div>
        </div>
      </td>
      <td>{s.cls}-{s.sec}</td>
      <td>{s.guardian}</td>
      <td style={{ fontFamily: 'var(--font-mono)', color: '#E5484D' }}><b>{money(acc.due)}</b></td>
      <td className="name-sub">Last paid {acc.last}</td>
      <td style={{ display: 'flex', gap: '6px' }}>
        <button className="btn primary sm" onClick={() => feeOpenCollect(s.id)}>Collect</button>
        <button className="btn ghost sm" onClick={() => feeRemind(s.id)}>Remind</button>
      </td>
    </tr>
  ));
}

export function FeeDues(){
  const s = feeStats();
  return (
    <>
      <div className="stat-row">
        <FeeStatCard icon="⚠️" iconStyle={{ background: '#FBE9F1', color: '#B8447A' }} val={money(s.outstanding)} lbl="Total outstanding" trend="across all classes" trendStyle={{ color: 'var(--warn)' }} />
        <FeeStatCard icon="👤" iconStyle={{ background: 'var(--warn-bg)', color: 'var(--warn)' }} val={s.defaulters} lbl="Defaulters" trend="needs follow-up" trendStyle={{ color: 'var(--warn)' }} />
        <FeeStatCard icon="✅" iconStyle={{ background: 'var(--ok-bg)', color: 'var(--ok)' }} val={D.students.length - s.defaulters} lbl="Cleared accounts" trend="fully paid" trendStyle={{ color: 'var(--ok)' }} />
        <FeeStatCard icon="📊" iconStyle={{ background: 'var(--sky-light)', color: 'var(--royal)' }} val={s.defaulters ? Math.round(s.outstanding / s.defaulters).toLocaleString('en-IN') : 0} lbl="Average due" trend="per defaulter" trendStyle={{ color: 'var(--muted)' }} />
      </div>
      <FeeToolbar
        searchPlaceholder="Search student or ID…"
        action={<button className="btn" style={{ marginLeft: 'auto' }} onClick={feeRemindAll}>Remind all defaulters</button>}
      />
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Student</th><th>Class</th><th>Guardian</th><th>Outstanding</th><th>Last paid</th><th /></tr>
          </thead>
          <tbody>{duesRows()}</tbody>
        </table>
      </div>
    </>
  );
}
registerView('fee-dues', FeeDues);

/* ------------------------------- Fee Structure ------------------------------- */
export function FeeStructure(){
  return (
    <div className="card">
      <div className="card-head">
        <h3>Monthly Fee Structure — 2083 B.S.</h3>
        <span className="chip info">NPR</span>
      </div>
      <div className="card-body" style={{ paddingTop: 6 }}>
        <div className="table-wrap" style={{ border: 0 }}>
          <table>
            <thead>
              <tr><th>Class</th><th>Tuition</th><th>Transport</th><th>Exam</th><th>Misc.</th><th>Monthly Total</th></tr>
            </thead>
            <tbody>
              {D.feeHeads.map(h => {
                const total = h.tuition + h.transport + h.exam + h.misc;
                return (
                  <tr key={h.cls}>
                    <td><b>{h.cls}</b></td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{money(h.tuition)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{money(h.transport)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{money(h.exam)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{money(h.misc)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}><b>{money(total)}</b></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="name-sub" style={{ marginTop: 10 }}>
          Transport and hostel charges are optional and billed only when availed. Exam fee is charged per terminal.
        </div>
      </div>
    </div>
  );
}
registerView('fee-structure', FeeStructure);

/* ------------------------------- Payment History ------------------------------- */
function historyRows(){
  const list = feeState.payments
    .filter(p => (feeState.cls === 'All' || p.cls.startsWith(feeState.cls)) && matchesFilter(p.student, p.receipt))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  if(!list.length){
    return <EmptyRow cols={7} glyph="🧾" title="No payments found" sub="Adjust the search or class filter." />;
  }
  return list.map(p => (
    <tr key={p.receipt}>
      <td style={{ fontFamily: 'var(--font-mono)' }}>{p.receipt}</td>
      <td>{p.student}</td>
      <td>{p.cls}</td>
      <td style={{ fontFamily: 'var(--font-mono)' }}><b>{money(p.amount)}</b></td>
      <td>{p.method}</td>
      <td>{p.date}</td>
      <td style={{ display: 'flex', gap: '6px' }}>
        <span className="chip ok">{p.status}</span>
        <button className="btn ghost sm" onClick={() => feeDownload(p.receipt)}>Download</button>
      </td>
    </tr>
  ));
}

export function FeeHistory(){
  return (
    <>
      <FeeToolbar
        searchPlaceholder="Search student or receipt…"
        action={
          <button className="btn" style={{ marginLeft: 'auto' }} onClick={() => toast(`Exported ${feeState.payments.length} receipts to CSV`)}>Export CSV</button>
        }
      />
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Receipt</th><th>Student</th><th>Class</th><th>Amount</th><th>Method</th><th>Date</th><th /></tr>
          </thead>
          <tbody>{historyRows()}</tbody>
        </table>
      </div>
    </>
  );
}
registerView('fee-history', FeeHistory);

/* ------------------------------- Handlers ------------------------------- */
function feeSetSearch(value){
  feeState.search = value;
  renderView(window.currentView);
}

function feeSetClass(value){
  feeState.cls = value;
  renderView(window.currentView);
}

function feeOpenCollect(id){
  const payable = D.students.filter(s => (feeState.accounts[s.id]?.due || 0) > 0);
  if(!payable.length){ toast('All fees are collected 🎉'); return; }
  const sid = id && feeState.accounts[id]?.due > 0 ? id : payable[0].id;
  const due = feeState.accounts[sid].due;
  const body = `
    <div class="form-row"><label>Student</label>
      <select id="feeStudent" onchange="feePickStudent(this.value)">
        ${payable.map(p => `<option value="${p.id}" ${p.id === sid ? 'selected' : ''}>${p.name} — ${p.cls}-${p.sec}</option>`).join('')}
      </select>
    </div>
    <div class="form-row"><label>Outstanding due</label><input id="feeDueDisplay" value="${money(due)}" disabled></div>
    <div class="form-grid">
      <div class="form-row"><label>Amount (NPR)</label><input id="feeAmount" type="number" min="1" value="${due}"></div>
      <div class="form-row"><label>Payment method</label><select id="feeMethod"><option>Cash</option><option>eSewa</option><option>Khalti</option><option>Bank Transfer</option><option>Cheque</option></select></div>
    </div>
    <div class="form-row"><label>Remark (optional)</label><input id="feeRemark" placeholder="e.g. Second instalment"></div>`;
  openModal('Collect Fee', body, '<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="feeSubmitCollect()">Record Payment</button>');
}

function feePickStudent(id){
  const acc = feeState.accounts[id];
  const dueInput = document.getElementById('feeDueDisplay');
  const amountInput = document.getElementById('feeAmount');
  if(dueInput) dueInput.value = money(acc ? acc.due : 0);
  if(amountInput) amountInput.value = acc ? acc.due : 0;
}

function feeSubmitCollect(){
  const sid = document.getElementById('feeStudent')?.value;
  const student = studentById[sid];
  const acc = feeState.accounts[sid];
  if(!student || !acc){ toast('Select a student'); return; }
  const amount = Number(document.getElementById('feeAmount')?.value || 0);
  if(!amount || amount <= 0){ toast('Enter a valid amount'); return; }
  if(amount > acc.due){ toast(`Amount exceeds the outstanding due of ${money(acc.due)}`); return; }
  const method = document.getElementById('feeMethod')?.value || 'Cash';
  const remark = document.getElementById('feeRemark')?.value?.trim() || '';
  acc.paid += amount;
  acc.due -= amount;
  acc.last = todayBs();
  const seq = String(feeState.payments.length + 413).padStart(4, '0');
  feeState.payments.unshift({
    receipt: `RCP-2083-${seq}`,
    student: student.name,
    cls: `${student.cls}-${student.sec}`,
    amount,
    method: remark ? `${method} · ${remark}` : method,
    date: acc.last,
    status: 'Paid',
  });
  closeModal();
  toast(`Recorded ${money(amount)} from ${student.name}`);
  renderView(window.currentView);
}

function feeDownload(key){
  const byReceipt = feeState.payments.find(p => p.receipt === key);
  if(byReceipt){ toast(`Downloading receipt ${byReceipt.receipt}`); return; }
  const student = studentById[key];
  const acc = student ? feeState.accounts[key] : null;
  toast(student ? `Downloading statement for ${student.name} (${money(acc ? acc.paid : 0)} paid)` : 'Preparing download…');
}

function feeRemind(id){
  const student = studentById[id];
  toast(student ? `Payment reminder sent to ${student.guardian}` : 'Reminder sent');
}

function feeRemindAll(){
  const n = D.students.filter(s => (feeState.accounts[s.id]?.due || 0) > 0).length;
  toast(n ? `Reminders sent to ${n} guardians` : 'No defaulters to remind');
}

expose({
  feeSetSearch,
  feeSetClass,
  feeOpenCollect,
  feePickStudent,
  feeSubmitCollect,
  feeDownload,
  feeRemind,
  feeRemindAll,
});