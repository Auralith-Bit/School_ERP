/* ============================= STUDENT ============================= */
import { registerView } from '../lib/registry.js';
import { D } from '../data/index.js';
import { expose, closeModal, initials, openModal, toast } from '../lib/helpers.js';
import { renderView, go } from '../lib/router.js';

let studentClassFilter = '';
let studentSortOrder = 'asc';
let studentSortField = 'Name';
let studentSortFilter = 'Name';
let selectedStudents = new Set();
let leaveSearch = '';
let leaveClassFilter = '';
let remarkFilterType = 'All';
let remarkSelectedStudent = '';
let remarkSearch = '';
let remarkSuggestOpen = false;

function getStudentClasses(){
  return [...new Set(D.students.map(s => s.cls))].sort((a, b) => {
    if(studentSortOrder === 'asc') return a.localeCompare(b);
    return b.localeCompare(a);
  });
}

function getStudentList(){
  const cls = studentClassFilter;
  if(!cls) return [];
  let list = D.students;
  if(cls !== 'All') list = list.filter(s => s.cls === cls);
  return [...list].sort((a, b) => {
    const aValue = getStudentSortValue(a);
    const bValue = getStudentSortValue(b);
    if(aValue < bValue) return -1;
    if(aValue > bValue) return 1;
    return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  });
}

function toggleStudentSelectAll(checked){
  const cls = studentClassFilter;
  let list = D.students;
  if(cls && cls !== 'All') list = list.filter(s => s.cls === cls);
  if(checked){
    list.forEach(s => selectedStudents.add(s.id));
  } else {
    list.forEach(s => selectedStudents.delete(s.id));
  }
  renderView('student-list');
}

function updateStudentSelect(id, checked){
  if(checked){
    selectedStudents.add(id);
  } else {
    selectedStudents.delete(id);
  }
  renderView('student-list');
}

function chooseStudentClass(cls){
  studentClassFilter = cls;
  renderView('student-list');
}

function showStudentCard(id){
  const student = D.students.find(s => s.id === id);
  if(!student) return;
  openModal(`Student ID — ${student.name}`, `
    <div style="padding:14px 0 8px; display:grid; gap:10px;">
      <div style="display:flex; align-items:center; gap:12px;">
        <div class="mini-avatar" style="width:44px; height:44px; font-size:14px;">${initials(student.name)}</div>
        <div>
          <div style="font-weight:700; font-size:16px;">${student.name}</div>
          <div class="name-sub">${student.id} · ${student.cls} — ${student.sec}</div>
        </div>
      </div>
      <div style="display:grid; gap:8px; padding:12px 14px; border:1px solid var(--line); border-radius:14px; background:#FAFBFD;">
        <div><strong>Roll No:</strong> ${student.roll}</div>
        <div><strong>Attendance:</strong> ${student.attendance}%</div>
        <div><strong>Guardian:</strong> ${student.guardian}</div>
        <div><strong>Contact:</strong> ${student.contact}</div>
      </div>
    </div>
  `, `<button class="btn" onclick="closeModal()">Close</button>`);
}

function sortStudentList(field){
  studentSortFilter = field;
  studentSortField = field;
  renderView('student-list');
}

function getStudentSortValue(student){
  switch(studentSortField){
    case 'User Name':
      return (student.username || student.name).toString().toLowerCase();
    case 'Student Id':
      return student.id.toString().toLowerCase();
    case 'Roll No':
      return Number(student.roll || 0);
    case 'Male':
      return (student.gender === 'Male' ? 0 : 1);
    case 'Female':
      return (student.gender === 'Female' ? 0 : 1);
    default:
      return student.name.toString().toLowerCase();
  }
}

function renderStudentTable(){
  const cls = studentClassFilter;
  if(!cls){
    return (
      <div className="empty" style={{ padding: '60px 20px' }}>
        <div className="glyph">🔎</div>
        <b>Select a class to view students</b>
        <span>Choose a class from the dropdown above to show student data</span>
      </div>
    );
  }
  const list = getStudentList();
  if(list.length === 0){
    return (
      <div className="empty" style={{ padding: '50px 20px' }}>
        <div className="glyph">🔍</div>
        <b>No students found</b>
        <span>Try a different class or search term</span>
      </div>
    );
  }
  return (
    <>
      <div className="student-list-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 20 }}>
        <div style={{ fontSize: 13, color: 'var(--muted)' }}>Total No.of Student: {list.length}</div>
      </div>
      <div className="table-wrap"><table>
        <thead>
          <tr>
            <th style={{ width: 48 }}><input type="checkbox" id="studentSelectAll" checked={selectedStudents.size === list.length} onChange={(e) => toggleStudentSelectAll(e.target.checked)} /></th>
            <th>Student</th>
            <th>Class</th>
            <th>Roll</th>
            <th>Attendance</th>
            <th>Contact</th>
          </tr>
        </thead>
        <tbody>
          {list.map(s => (
            <tr key={s.id}>
              <td><input type="checkbox" className="student-select-checkbox" checked={selectedStudents.has(s.id)} onChange={(e) => updateStudentSelect(s.id, e.target.checked)} /></td>
              <td>
                <div className="cell-main">
                  <div className="mini-avatar">{initials(s.name)}</div>
                  <div>
                    <span style={{ fontWeight: 700, cursor: 'pointer' }} onClick={() => showStudentCard(s.id)}>{s.name}</span>
                    <span className="name-sub" style={{ marginLeft: 6 }}>{s.sec}</span>
                  </div>
                </div>
              </td>
              <td>{s.cls}</td>
              <td>{s.roll}</td>
              <td>{s.attendance}%</td>
              <td>{s.contact}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <div className="student-action-footer" style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 20, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,.05)' }}>
        <button className="btn primary" style={{ flex: 1, borderRadius: 999, padding: '10px 16px' }} onClick={() => openAddRemark()}>Add Remarks</button>
        <button className="btn primary" style={{ flex: 1, borderRadius: 999, padding: '10px 16px' }} onClick={() => go('student-notice')}>Send Notice</button>
      </div>
    </>
  );
}

function openStudentModal(){
  openModal('Add Student', `
    <div class="form-grid">
      <div class="form-row"><label>First name</label><input placeholder="e.g. Sita"></div>
      <div class="form-row"><label>Last name</label><input placeholder="e.g. Adhikari"></div>
    </div>
    <div class="form-grid">
      <div class="form-row"><label>Class</label><select><option>Seven</option><option>Eight</option><option>Nine</option></select></div>
      <div class="form-row"><label>Section</label><select><option>Lumbini</option><option>Gandaki</option><option>Bagmati</option></select></div>
    </div>
    <div class="form-row"><label>Guardian contact</label><input placeholder="98xxxxxxxx"></div>
  `);
}

export function StudentList(){
  return (
    <>
      <div className="toolbar">
        <select className="select-pill" id="studentClassFilter" style={{ minWidth: 320, maxWidth: 520, flex: '1 1 320px' }} value={studentClassFilter} onChange={(e) => chooseStudentClass(e.target.value)}>
          <option value="">Select Class</option>
          <option value="All">All Classes</option>
          {getStudentClasses().map(cls => <option key={cls} value={cls}>{cls}</option>)}
        </select>
        <select className="select-pill" id="studentSortFilter" style={{ minWidth: 220, maxWidth: 260 }} value={studentSortFilter} onChange={(e) => sortStudentList(e.target.value)}>
          <option value="Name">Name</option>
          <option value="User Name">User Name</option>
          <option value="Student Id">Student Id</option>
          <option value="Roll No">Roll No</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
      </div>
      <div id="studentTableArea">{renderStudentTable()}</div>
    </>
  );
}
registerView('student-list', StudentList);

/* ---------- STUDENT LEAVE REQUESTS ---------- */
function approveLeave(index){
  if(D.leaveReq[index]){
    D.leaveReq[index].status = 'Approved';
    renderView('student-leave');
    toast('Leave approved');
  }
}

function renderLeaveTable(){
  const search = (leaveSearch || '').toLowerCase().trim();
  const cls = leaveClassFilter || '';

  if(!cls){
    return (
      <div className="empty" style={{ padding: '60px 20px' }}>
        <div className="glyph">🗓️</div>
        <b>Select a class to view leave requests</b>
        <span>Choose “All Classes” or a specific class from the dropdown above</span>
      </div>
    );
  }

  let list = D.leaveReq.map((l, idx) => ({...l, _idx: idx}));

  if(cls !== 'All'){
    list = list.filter(l => l.cls.toLowerCase().includes(cls.toLowerCase()));
  }
  if(search){
    list = list.filter(l => l.student.toLowerCase().includes(search));
  }

  if(list.length === 0){
    return (
      <div className="empty" style={{ padding: '50px 20px' }}>
        <div className="glyph">🔍</div>
        <b>No leave requests found</b>
        <span>Try a different search or class</span>
      </div>
    );
  }

  return (
    <div className="table-wrap"><table>
      <thead>
        <tr>
          <th>Student</th><th>Class</th><th>From</th><th>To</th>
          <th>Reason</th><th>Status</th><th />
        </tr>
      </thead>
      <tbody>
        {list.map(l => (
          <tr key={l._idx}>
            <td>{l.student}</td>
            <td>{l.cls}</td>
            <td>{l.from}</td>
            <td>{l.to}</td>
            <td>{l.reason}</td>
            <td><span className={`chip ${l.status === 'Approved' ? 'ok' : 'warn'}`}>{l.status}</span></td>
            <td>
              {l.status === 'Pending'
                ? <button className="btn sm primary" onClick={() => approveLeave(l._idx)}>Approve</button>
                : '—'}
            </td>
          </tr>
        ))}
      </tbody>
    </table></div>
  );
}

export function StudentLeave(){
  return (
    <>
      <div className="grid-2" style={{ gap: 12, marginBottom: 14 }}>
        <div className="card"><div className="card-body">
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>Total Leave Request</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>{D.leaveReq.length}</div>
        </div></div>
        <div className="card"><div className="card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Shravan 16, 2083</div>
          </div>
          <button className="btn ghost" style={{ padding: 10, minWidth: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" /></svg>
          </button>
        </div></div>
      </div>
      <div className="toolbar">
        <div className="search-box">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <input id="leaveSearch" placeholder="Search…" value={leaveSearch} onChange={(e) => { leaveSearch = e.target.value; renderView('student-leave'); }} />
        </div>
        <select className="select-pill" id="leaveClassFilter" value={leaveClassFilter} onChange={(e) => { leaveClassFilter = e.target.value; renderView('student-leave'); }}>
          <option value="">Select Class</option>
          <option value="All">All Classes</option>
          <option value="Seven">Seven</option>
          <option value="Eight">Eight</option>
          <option value="Nine">Nine</option>
        </select>
      </div>
      <div id="leaveTableArea">{renderLeaveTable()}</div>
    </>
  );
}
registerView('student-leave', StudentLeave);

/* ---------- STUDENT REMARKS ---------- */
function setRemarkTypeFilter(type){
  remarkFilterType = type;
  renderView(window.currentView);
}

function setRemarkSearch(value){
  remarkSearch = value;
  remarkSuggestOpen = true;
  if(!value.trim()) remarkSelectedStudent = '';
  renderView(window.currentView);
}

function renderStudentSuggestions(){
  const query = remarkSearch.trim().toLowerCase();
  if(!query) return null;
  const matches = D.students.filter(s =>
    s.name.toLowerCase().includes(query) ||
    s.cls.toLowerCase().includes(query) ||
    s.sec.toLowerCase().includes(query) ||
    s.id.toLowerCase().includes(query)
  );
  if(matches.length === 0){
    return <div className="student-suggestion-list"><div className="row">No students found</div></div>;
  }
  return (
    <div className="student-suggestion-list">
      {matches.map(s => <div className="row" key={s.id} onClick={() => chooseRemarkStudent(s.name)}>{s.name} — {s.cls} ({s.sec})</div>)}
    </div>
  );
}

function chooseRemarkStudent(name){
  remarkSelectedStudent = name;
  remarkSearch = name;
  remarkSuggestOpen = false;
  renderView(window.currentView);
  openAddRemark(name);
}

function openAddRemark(selectedStudent){
  const studentOptions = D.students.map(s=>`<option value="${s.name}" ${s.name===selectedStudent?'selected':''}>${s.name} — ${s.cls}</option>`).join('');
  const today = new Date().toISOString().slice(0,10);
  openModal('Add Remarks', `
    <div style="color:var(--muted); font-size:13px; margin-bottom:20px;">Add remarks for ${D.students.length} students</div>

    <div style="display:flex; align-items:center; gap:12px; margin-bottom:16px;">
      <div style="font-size:18px;">👥</div>
      <div style="flex:1;">
        <div style="font-size:12px; color:var(--muted); margin-bottom:4px;">Remarks For</div>
        <select id="remarkStudent" style="width:100%; padding:8px 10px; border:1px solid var(--line); border-radius:8px; font-size:13px;">${studentOptions}</select>
      </div>
    </div>

    <div style="display:flex; align-items:center; gap:12px; margin-bottom:16px;">
      <div style="font-size:18px;">📅</div>
      <div style="flex:1;">
        <div style="font-size:12px; color:var(--muted); margin-bottom:4px;">Date</div>
        <input type="date" id="remarkDate" value="${today}" style="width:100%; padding:8px 10px; border:1px solid var(--line); border-radius:8px; font-size:13px;">
      </div>
    </div>

    <div style="display:flex; align-items:center; gap:12px; margin-bottom:16px;">
      <div style="font-size:18px;">💬</div>
      <div style="flex:1;">
        <div style="font-size:12px; color:var(--muted); margin-bottom:4px;">Remarks Type</div>
        <select id="remarkTypeModal" style="width:100%; padding:8px 10px; border:1px solid var(--line); border-radius:8px; font-size:13px;"><option>Merits</option><option>Demerits</option><option>Others</option></select>
      </div>
    </div>

    <div style="display:flex; align-items:center; gap:12px; margin-bottom:16px;">
      <div style="font-size:18px;">⭐</div>
      <div style="flex:1;">
        <div style="font-size:12px; color:var(--muted); margin-bottom:4px;">Points <span style="background:#FFE5E5; color:#D32F2F; padding:2px 6px; border-radius:4px; font-size:11px;">Max 10</span></div>
        <input type="number" id="remarkPoint" placeholder="Enter Point" max="10" style="width:100%; padding:8px 10px; border:1px solid var(--line); border-radius:8px; font-size:13px;">
      </div>
    </div>

    <div style="display:flex; gap:12px; margin-bottom:16px;">
      <div style="font-size:18px;">📝</div>
      <div style="flex:1;">
        <div style="font-size:12px; color:var(--muted); margin-bottom:4px;">Description</div>
        <textarea id="remarkDescription" placeholder="Enter Description" style="width:100%; padding:8px 10px; border:1px solid var(--line); border-radius:8px; font-size:13px; min-height:80px; resize:vertical;"></textarea>
      </div>
    </div>

    <div style="display:flex; gap:12px; margin-bottom:16px;">
      <div style="font-size:18px;">📎</div>
      <div style="flex:1;">
        <div style="font-size:12px; color:var(--muted); margin-bottom:4px;">Attachment (Optional)</div>
        <label style="display:flex; align-items:center; gap:12px; padding:14px; border:1px dashed var(--line); border-radius:8px; cursor:pointer; background:#FAFBFD;">
          <div style="font-size:18px;">☁️</div>
          <div>
            <div style="font-weight:600; font-size:13px;">Add Attachment</div>
            <div style="font-size:11px; color:var(--muted);">Supports files or images</div>
          </div>
          <input type="file" id="remarkFile" style="display:none;" onchange="previewRemarkAttachment()">
        </label>
        <div id="remarkAttachmentPreview"></div>
      </div>
    </div>
  `, `<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" style="width:100%;" onclick="submitRemark()">✓ Add Remarks</button>`);
}

function previewRemarkAttachment(){
  const fileInput = document.getElementById('remarkFile');
  const preview = document.getElementById('remarkAttachmentPreview');
  if(!fileInput || !preview){
    return;
  }
  const file = fileInput.files?.[0];
  if(!file){
    preview.innerHTML = '';
    return;
  }

  if(file.type.startsWith('image/')){
    const reader = new FileReader();
    reader.onload = ()=>{
      preview.innerHTML = `<div class="remark-attachment-preview"><img src="${reader.result}" alt="Attachment preview"></div>`;
    };
    reader.readAsDataURL(file);
  } else {
    preview.innerHTML = `<div class="remark-attachment-preview"><span>${file.name}</span></div>`;
  }
}

function submitRemark(){
  const student = document.getElementById('remarkStudent')?.value || '';
  const date = document.getElementById('remarkDate')?.value || new Date().toISOString().slice(0,10);
  const type = document.getElementById('remarkTypeModal')?.value || 'Others';
  const point = document.getElementById('remarkPoint')?.value.trim();
  const note = document.getElementById('remarkDescription')?.value.trim();
  const fileInput = document.getElementById('remarkFile');
  const file = fileInput?.files?.[0];
  let attachment = '';
  let attachmentSrc = '';

  if(file){
    attachment = file.name;
    if(file.type.startsWith('image/')){
      const reader = new FileReader();
      reader.onload = ()=>{
        const studentRec = D.students.find(s=>s.name === student);
        const cls = studentRec ? `${studentRec.cls}-${studentRec.sec}` : '';
        D.remarks.unshift({ student, cls, type, point, note, date, attachment, attachmentSrc: reader.result });
        closeModal();
        toast('Remark added successfully');
        renderView(window.currentView);
      };
      reader.readAsDataURL(file);
      return;
    }
  }

  if(!student){
    toast('Please select a student');
    return;
  }
  if(!note){
    toast('Please enter a description');
    return;
  }

  const studentRec = D.students.find(s=>s.name === student);
  const cls = studentRec ? `${studentRec.cls}-${studentRec.sec}` : '';
  D.remarks.unshift({ student, cls, type, point, note, date, attachment, attachmentSrc });
  closeModal();
  toast('Remark added successfully');
  renderView(window.currentView);
}

function renderRemarkList(){
  const search = (remarkSearch || '').toLowerCase().trim();
  const type = remarkFilterType || 'All';

  let list = D.remarks;
  if(type !== 'All'){
    list = list.filter(r => r.type === type);
  }
  if(remarkSelectedStudent){
    list = list.filter(r => r.student === remarkSelectedStudent);
  } else if(search){
    list = list.filter(r => r.student.toLowerCase().includes(search) || r.note.toLowerCase().includes(search));
  }

  if(list.length === 0){
    return (
      <div className="empty" style={{ padding: '50px 20px' }}>
        <div className="glyph">🔍</div>
        <b>No remarks found</b>
        <span>Try a different search or filter, or add a new remark.</span>
      </div>
    );
  }

  return (
    <div className="list-plain">
      {list.map(r => (
        <div className="list-row" key={`${r.student}-${r.date}-${r.note}`}>
          <div className="ic-box" style={{ background: r.type === 'Merits' ? 'var(--ok-bg)' : r.type === 'Demerits' ? 'var(--warn-bg)' : 'var(--sky-light)', color: r.type === 'Merits' ? 'var(--ok)' : r.type === 'Demerits' ? 'var(--warn)' : 'var(--royal)' }}>{r.type === 'Merits' ? '★' : r.type === 'Demerits' ? '⚠' : 'ℹ'}</div>
          <div className="grow">
            <div className="t">{r.student} <span className="name-sub">· {r.cls}</span></div>
            <div className="s">{r.point ? <><strong>{r.point}</strong> — </> : null}{r.note}</div>
            {r.attachmentSrc ? <div className="remark-attachment"><img src={r.attachmentSrc} alt="Attachment" /></div> : r.attachment ? <div className="remark-attachment"><span>{r.attachment}</span></div> : null}
          </div>
          <span className={`chip ${r.type === 'Merits' ? 'ok' : r.type === 'Demerits' ? 'warn' : 'info'}`}>{r.type}</span>
          <div className="name-sub" style={{ marginLeft: 10, whiteSpace: 'nowrap' }}>{r.date}</div>
        </div>
      ))}
    </div>
  );
}

export function StudentRemarks(){
  return (
    <>
      <div className="toolbar">
        <div className="search-box" style={{ flex: '1 1 320px' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <input id="remarkSearch" placeholder="Search student…" value={remarkSearch} onChange={(e) => setRemarkSearch(e.target.value)} autoComplete="off" />
        </div>
        <div className="remark-filters">
          <button type="button" className={`filter-pill ${remarkFilterType === 'All' ? 'active' : ''}`} id="filter-All" onClick={() => setRemarkTypeFilter('All')}>All</button>
          <button type="button" className={`filter-pill ${remarkFilterType === 'Merits' ? 'active' : ''}`} id="filter-Merits" onClick={() => setRemarkTypeFilter('Merits')}>Merits</button>
          <button type="button" className={`filter-pill ${remarkFilterType === 'Demerits' ? 'active' : ''}`} id="filter-Demerits" onClick={() => setRemarkTypeFilter('Demerits')}>Demerits</button>
          <button type="button" className={`filter-pill ${remarkFilterType === 'Others' ? 'active' : ''}`} id="filter-Others" onClick={() => setRemarkTypeFilter('Others')}>Others</button>
        </div>
        <button className="btn primary" style={{ marginLeft: 'auto', width: 42 }} onClick={() => openAddRemark()}>+</button>
      </div>
      <div id="remarkStudentSuggestions" className="student-suggestions">
        {remarkSuggestOpen ? renderStudentSuggestions() : null}
      </div>
      <div id="remarkListArea">{renderRemarkList()}</div>
    </>
  );
}
registerView('student-remarks', StudentRemarks);

function openSendNotice(){
  openModal(
    'Send Notice',
    `<div class="form-row">
      <label>Notice Title</label>
      <input id="noticeTitle" placeholder="Enter Title">
    </div>
    <div class="form-row">
      <label>Description</label>
      <textarea id="noticeDescription" placeholder="Enter Description"></textarea>
    </div>
    <div class="form-row">
      <label>Attachment <span style="font-size:12px; color:var(--muted); font-weight:400;">(Optional)</span></label>
      <label style="display:block; cursor:pointer; border:1px dashed var(--line); border-radius:12px; padding:16px; background:#FAFBFD;">
        <div style="display:flex; align-items:center; gap:12px;">
          <div style="font-size:18px;">☁️</div>
          <div>
            <div style="font-weight:600; font-size:13px;">Add Attachment</div>
            <div style="font-size:11px; color:var(--muted);">Tap to browse files or images</div>
          </div>
        </div>
        <input type="file" id="noticeAttachment" style="display:none;" onchange="previewNoticeAttachment()">
      </label>
      <div id="noticeAttachmentPreview" style="margin-top:10px;"></div>
    </div>`,
    `<button class="btn" onclick="closeModal()">Cancel</button>
     <button class="btn primary" onclick="submitNotice()">Send Notice</button>`
  );
}

function submitNotice(){
  const title = document.getElementById('noticeTitle')?.value?.trim();
  const description = document.getElementById('noticeDescription')?.value?.trim();
  if(!title){
    toast('Please enter a notice title');
    return;
  }
  if(!description){
    toast('Please enter a description');
    return;
  }

  const attachmentInput = document.getElementById('noticeAttachment');
  const attachmentName = attachmentInput?.files?.[0]?.name || '';

  const overlay = document.querySelector('.overlay.show');
  if(overlay) closeModal();

  toast('Notice sent successfully' + (attachmentName ? ` with ${attachmentName}` : ''));
  if(typeof window.currentView !== 'undefined' && window.currentView === 'student-notice') go('student-quick');
}

function previewNoticeAttachment(){
  const input = document.getElementById('noticeAttachment');
  const preview = document.getElementById('noticeAttachmentPreview');
  if(!input || !preview){
    return;
  }
  const file = input.files?.[0];
  if(!file){
    preview.innerHTML = '';
    return;
  }
  preview.innerHTML = `<div style="padding:10px 12px; border:1px solid var(--line); border-radius:10px; background:#fff; font-size:13px;">${file.name}</div>`;
}
/* ---------- STUDENT QUICK ACCESS ---------- */
export function StudentQuick(){
  return (
    <div className="grid-3">
      <div className="card" style={{ cursor: 'pointer' }} onClick={() => openSendNotice()}>
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
          <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)', width: 40, height: 40 }}>📢</div>
          <div style={{ fontWeight: 700, fontSize: 13.8 }}>Send Notice</div>
          <div className="name-sub">Notify students / parents</div>
        </div>
      </div>

      <div className="card" style={{ cursor: 'pointer' }} onClick={() => openAddRemark()}>
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
          <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)', width: 40, height: 40 }}>💬</div>
          <div style={{ fontWeight: 700, fontSize: 13.8 }}>Add Remark</div>
          <div className="name-sub">Write student remarks</div>
        </div>
      </div>

      <div className="card" style={{ cursor: 'pointer' }} onClick={() => go('acad-homework')}>
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
          <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)', width: 40, height: 40 }}>📗</div>
          <div style={{ fontWeight: 700, fontSize: 13.8 }}>Assign Homework</div>
          <div className="name-sub">Create & track homework</div>
        </div>
      </div>

      <div className="card" style={{ cursor: 'pointer' }} onClick={() => openModal('Send Notice', "<div class='form-row'><label>Title</label><input placeholder='Notice title'></div><div class='form-row'><label>Audience</label><select><option>All Classes</option><option>Seven</option><option>Eight</option><option>Nine</option></select></div><div class='form-row'><label>Message</label><textarea placeholder='Write your notice…'></textarea></div>", "<button class='btn' onclick='closeModal()'>Cancel</button><button class='btn primary' onclick='closeModal(); toast(\\'Notice sent successfully\\')'>Send Notice</button>")}>
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
          <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)', width: 40, height: 40 }}>📢</div>
          <div style={{ fontWeight: 700, fontSize: 13.8 }}>Send Notice</div>
          <div className="name-sub">Notify students / parents</div>
        </div>
      </div>

      <div className="card" style={{ cursor: 'pointer' }} onClick={() => go('acad-timetable')}>
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
          <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)', width: 40, height: 40 }}>🗓️</div>
          <div style={{ fontWeight: 700, fontSize: 13.8 }}>View Timetable</div>
          <div className="name-sub">Class schedule</div>
        </div>
      </div>

      <div className="card" style={{ cursor: 'pointer' }} onClick={() => go('exam-subject-mark')}>
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
          <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)', width: 40, height: 40 }}>✏️</div>
          <div style={{ fontWeight: 700, fontSize: 13.8 }}>Mark Entry</div>
          <div className="name-sub">Enter exam marks</div>
        </div>
      </div>
    </div>
  );
}
registerView('student-quick', StudentQuick);

export function StudentQuickNotice(){
  return (
    <div className="card"><div className="card-body">
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>Send Notice</div>
      <div className="name-sub" style={{ marginBottom: 16 }}>Open the notice composer to send news to students or parents.</div>
      <button className="btn primary" onClick={() => go('student-notice')}>Open Send Notice</button>
    </div></div>
  );
}
registerView('student-quick-notice', StudentQuickNotice);

export function StudentQuickRemark(){
  return (
    <div className="card"><div className="card-body">
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>Add Remark</div>
      <div className="name-sub" style={{ marginBottom: 16 }}>Write a remark for a student.</div>
      <button className="btn primary" onClick={() => go('student-remarks')}>Go to Remarks</button>
    </div></div>
  );
}
registerView('student-quick-remark', StudentQuickRemark);

export function StudentNotice(){
  return (
    <div className="view-page">
      <div className="section-head"><h2>Send Notice</h2></div>
      <div className="card"><div className="card-body">
        <div className="form-row"><label>Notice Title</label><input id="noticeTitle" placeholder="Enter Title" /></div>
        <div className="form-row"><label>Description</label><textarea id="noticeDescription" placeholder="Enter Description" /></div>
        <div className="form-row">
          <label>Attachment <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 400 }}>(Optional)</span></label>
          <label style={{ display: 'block', cursor: 'pointer', border: '1px dashed var(--line)', borderRadius: 12, padding: 16, background: '#FAFBFD' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ fontSize: 18 }}>☁️</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Add Attachment</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>Tap to browse files or images</div>
              </div>
            </div>
            <input type="file" id="noticeAttachment" style={{ display: 'none' }} onChange={() => previewNoticeAttachment()} />
          </label>
          <div id="noticeAttachmentPreview" style={{ marginTop: 10 }}></div>
        </div>
        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}><button className="btn" onClick={() => go('student-quick')}>Cancel</button><button className="btn primary" onClick={() => submitNotice()}>Send Notice</button></div>
      </div></div>
    </div>
  );
}
registerView('student-notice', StudentNotice);

export function StudentQuickHomework(){
  return (
    <div className="card"><div className="card-body">
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>Assign Homework</div>
      <div className="name-sub" style={{ marginBottom: 16 }}>Create and track homework assignments.</div>
      <button className="btn primary" onClick={() => go('acad-homework')}>Go to Homework</button>
    </div></div>
  );
}
registerView('student-quick-homework', StudentQuickHomework);

export function StudentQuickTimetable(){
  return (
    <div className="card"><div className="card-body">
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>View Timetable</div>
      <div className="name-sub" style={{ marginBottom: 16 }}>See class schedules and daily timetable.</div>
      <button className="btn primary" onClick={() => go('acad-timetable')}>View Timetable</button>
    </div></div>
  );
}
registerView('student-quick-timetable', StudentQuickTimetable);

export function StudentQuickMarkEntry(){
  return (
    <div className="card"><div className="card-body">
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>Mark Entry</div>
      <div className="name-sub" style={{ marginBottom: 16 }}>Enter exam marks quickly.</div>
      <button className="btn primary" onClick={() => go('exam-subject-mark')}>Open Mark Entry</button>
    </div></div>
  );
}
registerView('student-quick-mark-entry', StudentQuickMarkEntry);

/* ---------- Event listeners are attached by ViewRenderer after render ---------- */

export function attachStudentListeners(/* id */){
  /* no-op: views are self-contained JSX */
}

expose({
  getStudentClasses,
  toggleStudentSelectAll,
  updateStudentSelect,
  chooseStudentClass,
  showStudentCard,
  sortStudentList,
  getStudentSortValue,
  openStudentModal,
  renderStudentTable,
  approveLeave,
  renderLeaveTable,
  setRemarkTypeFilter,
  renderStudentSuggestions,
  chooseRemarkStudent,
  openAddRemark,
  previewRemarkAttachment,
  submitRemark,
  renderRemarkList,
  openSendNotice,
  submitNotice,
  previewNoticeAttachment,
  renderView,
});