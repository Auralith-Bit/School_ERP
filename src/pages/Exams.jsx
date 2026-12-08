/* ============================= EXAMS & RESULTS ============================= */
import { D } from '../data/index.js';
import { expose, ring, initials, toast } from '../lib/helpers.js';
import { renderView } from '../lib/router.js';
import { registerView } from '../lib/registry.js';
import { AttendanceMarkTable } from './Attendance.jsx';
import { StudentRemarks } from './Student.jsx';

let reexamRequests = [
  { student: 'Chiran Gurung', cls: 'Seven-Bagmati', subject: 'Mathematics', reason: 'Scored 32/80 in the first terminal', status: 'Pending' },
  { student: 'Elisha Rai', cls: 'Eight-Lumbini', subject: 'Science', reason: 'Missed the exam on medical grounds', status: 'Pending' },
  { student: 'Falguni Basnet', cls: 'Eight-Gandaki', subject: 'English', reason: 'Applied for mark review', status: 'Approved' },
];

function reexamApprove(i){
  if(!reexamRequests[i]) return;
  reexamRequests[i].status = 'Approved';
  toast(`Re-exam approved for ${reexamRequests[i].student}`);
  renderView('exam-reexam');
}

function MarksTable({ editable }){
  return (
    <div className="table-wrap"><table>
      <thead>
        <tr><th>Roll</th><th>Student</th><th>Theory (80)</th><th>Practical (20)</th><th>Total</th></tr>
      </thead>
      <tbody>
        {D.marks.map((m, i) => (
          <tr key={i}>
            <td>{m.roll}</td>
            <td>{m.student}</td>
            <td>{editable
              ? <input defaultValue={m.theory} style={{ width: 60, border: '1px solid var(--line)', borderRadius: 7, padding: '5px 8px' }} />
              : m.theory}</td>
            <td>{editable
              ? <input defaultValue={m.practical} style={{ width: 60, border: '1px solid var(--line)', borderRadius: 7, padding: '5px 8px' }} />
              : m.practical}</td>
            <td><b>{m.total}</b></td>
          </tr>
        ))}
      </tbody>
    </table></div>
  );
}

export function ExamSchedule(){
  return (
    <div className="table-wrap"><table>
      <thead><tr><th>Exam</th><th>Subject</th><th>Class</th><th>Date</th><th>Time</th></tr></thead>
      <tbody>
        {D.examSchedule.map((e, i) => (
          <tr key={i}>
            <td><span className="chip violet">{e.exam}</span></td>
            <td>{e.subject}</td>
            <td>{e.cls}</td>
            <td>{e.date}</td>
            <td>{e.time}</td>
          </tr>
        ))}
      </tbody>
    </table></div>
  );
}
registerView('exam-schedule', ExamSchedule);

export function ExamSubjectMark(){
  return (
    <>
      <div className="toolbar">
        <select className="select-pill" defaultValue="Mathematics — Eight">
          <option>Mathematics — Eight</option>
          <option>Science — Seven</option>
        </select>
        <button className="btn primary" style={{ marginLeft: 'auto' }} onClick={() => toast('Marks saved')}>Save Marks</button>
      </div>
      <MarksTable editable />
    </>
  );
}
registerView('exam-subject-mark', ExamSubjectMark);

export function ExamCasTypewise(){
  return (
    <>
      <div className="toolbar">
        <select className="select-pill" defaultValue="Class Work">
          <option>Class Work</option>
          <option>Project Work</option>
          <option>Terminal Exam</option>
        </select>
      </div>
      <MarksTable editable />
    </>
  );
}
registerView('exam-cas-typewise', ExamCasTypewise);

export function ExamCas(){
  return (
    <>
      <div className="toolbar"><select className="select-pill" defaultValue="CAS — First Term"><option>CAS — First Term</option></select></div>
      <MarksTable editable />
    </>
  );
}
registerView('exam-cas', ExamCas);

export function ExamReexam(){
  if(!reexamRequests.some(r => r.status === 'Pending')){
    return (
      <div className="empty"><div className="glyph">🔁</div><b>No pending re-exam requests</b><span>Students who need a re-sit will appear here</span></div>
    );
  }
  return (
    <div className="table-wrap"><table>
      <thead><tr><th>Student</th><th>Class</th><th>Subject</th><th>Reason</th><th>Status</th><th></th></tr></thead>
      <tbody>
        {reexamRequests.map((r, i) => (
          <tr key={i}>
            <td><div className="cell-main"><div className="mini-avatar">{initials(r.student)}</div>{r.student}</div></td>
            <td>{r.cls}</td>
            <td>{r.subject}</td>
            <td>{r.reason}</td>
            <td><span className={`chip ${r.status === 'Approved' ? 'ok' : 'warn'}`}>{r.status}</span></td>
            <td>
              {r.status === 'Pending'
                ? <button className="btn primary sm" onClick={() => reexamApprove(i)}>Approve</button>
                : <button className="btn ghost sm" onClick={() => toast('Result notified via SMS')}>Notify</button>}
            </td>
          </tr>
        ))}
      </tbody>
    </table></div>
  );
}
registerView('exam-reexam', ExamReexam);

export function ExamBulkAtt(){
  return (
    <>
      <div className="toolbar">
        <select className="select-pill" defaultValue="First Terminal — Mathematics"><option>First Terminal — Mathematics</option></select>
        <button className="btn primary" style={{ marginLeft: 'auto' }} onClick={() => toast('Bulk attendance marked present for all')}>Mark All Present</button>
      </div>
      <AttendanceMarkTable />
    </>
  );
}
registerView('exam-bulk-att', ExamBulkAtt);

const ExamTeacherRemarks = StudentRemarks;
registerView('exam-teacher-remarks', ExamTeacherRemarks);

export function ExamHeightWeight(){
  return (
    <div className="table-wrap"><table>
      <thead><tr><th>Student</th><th>Height</th><th>Weight</th><th>BMI</th></tr></thead>
      <tbody>
        {D.heightWeight.map((h, i) => (
          <tr key={i}><td>{h.student}</td><td>{h.height}</td><td>{h.weight}</td><td>{h.bmi}</td></tr>
        ))}
      </tbody>
    </table></div>
  );
}
registerView('exam-height-weight', ExamHeightWeight);

export function ExamAchievements(){
  return (
    <div className="list-plain">
      {D.achievements.map((a, i) => (
        <div className="list-row" key={i}>
          <div className="ic-box" style={{ background: '#FDF3E0', color: 'var(--amber)' }}>🏆</div>
          <div className="grow"><div className="t">{a.title}</div><div className="s">{a.student} · {a.cls}</div></div>
          <div className="name-sub">{a.date}</div>
        </div>
      ))}
    </div>
  );
}
registerView('exam-achievements', ExamAchievements);

export function ExamResultsDispatch(){
  return (
    <div className="card"><div className="card-body" style={{ textAlign: 'center', padding: 40 }}>
      <div style={{ fontSize: 38 }}>📤</div>
      <h3 style={{ fontFamily: 'var(--font-display)', margin: '12px 0 6px' }}>Dispatch First Terminal Results</h3>
      <p className="name-sub">Results will be published to the parent portal for Grade 7–9.</p>
      <button className="btn primary" style={{ marginTop: 12 }} onClick={() => toast('Results dispatched to 86 guardians')}>Dispatch Now</button>
    </div></div>
  );
}
registerView('exam-results-dispatch', ExamResultsDispatch);

export function ExamEvaluation(){
  return <MarksTable editable={false} />;
}
registerView('exam-evaluation', ExamEvaluation);

export function ExamResultSummary(){
  return (
    <div className="table-wrap"><table>
      <thead><tr><th>Class</th><th>Average %</th><th>Pass rate</th><th>Top scorer</th></tr></thead>
      <tbody>
        {D.resultSummary.map((r, i) => (
          <tr key={i}><td>{r.cls}</td><td>{r.avg}%</td><td><span className="chip ok">{r.pass}%</span></td><td>{r.top}</td></tr>
        ))}
      </tbody>
    </table></div>
  );
}
registerView('exam-result-summary', ExamResultSummary);

const examGroups = ['Science Group', 'Management Group', 'Humanities Group'];
const examGroupPass = [82, 76, 71];

export function ExamGroupSummary(){
  return (
    <div className="grid-3">
      {examGroups.map((g, i) => (
        <div className="card" key={g}>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span dangerouslySetInnerHTML={{ __html: ring(examGroupPass[i], '#1B4F9C') }} />
            <div>
              <div style={{ fontWeight: 700 }}>{g}</div>
              <div className="name-sub">Average pass rate</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
registerView('exam-group-summary', ExamGroupSummary);

export function ExamCasTypeSummary(){
  return (
    <div className="table-wrap"><table>
      <thead><tr><th>CAS Type</th><th>Weight</th><th>Avg. Score</th></tr></thead>
      <tbody>
        <tr><td>Class Work</td><td>10%</td><td>8.4/10</td></tr>
        <tr><td>Project Work</td><td>10%</td><td>7.9/10</td></tr>
        <tr><td>Attendance</td><td>5%</td><td>4.6/5</td></tr>
      </tbody>
    </table></div>
  );
}
registerView('exam-cas-type-summary', ExamCasTypeSummary);

export function ExamOnline(){
  return (
    <div className="list-plain">
      <div className="list-row">
        <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>💻</div>
        <div className="grow"><div className="t">Unit Test — Algebra Basics</div><div className="s">Eight · 20 questions · 30 min</div></div>
        <span className="chip info">Scheduled</span>
      </div>
      <div className="list-row">
        <div className="ic-box" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>💻</div>
        <div className="grow"><div className="t">Quiz — Photosynthesis</div><div className="s">Seven · 15 questions · 20 min</div></div>
        <span className="chip ok">Completed</span>
      </div>
    </div>
  );
}
registerView('exam-online', ExamOnline);

export function ExamMarkSubmit(){
  return (
    <div className="table-wrap"><table>
      <thead><tr><th>Subject</th><th>Class</th><th>Status</th></tr></thead>
      <tbody>
        <tr><td>Mathematics</td><td>Eight</td><td><span className="chip ok">Submitted</span></td></tr>
        <tr><td>Science</td><td>Seven</td><td><span className="chip warn">Pending</span></td></tr>
      </tbody>
    </table></div>
  );
}
registerView('exam-mark-submit', ExamMarkSubmit);

expose({ reexamApprove });