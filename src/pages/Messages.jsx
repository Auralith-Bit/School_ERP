/* ============================= MESSAGING ============================= */
import React from 'react';
import { D } from '../data/index.js';
import { expose, initials, openModal, closeModal, toast } from '../lib/helpers.js';
import { renderView } from '../lib/router.js';
import { registerView } from '../lib/registry.js';

const CHAT_KEY = 'aura_chats_v1';
const READ_KEY = 'aura_chat_read_v1';
const BCAST_KEY = 'aura_broadcast_v1';

function loadJSON(key, fallback){
  try{ const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }catch{ return fallback; }
}
function saveJSON(key, value){
  try{ localStorage.setItem(key, JSON.stringify(value)); }catch{}
}
function stamp(){
  const n = new Date();
  const p = x => String(x).padStart(2, '0');
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())} ${p(n.getHours())}:${p(n.getMinutes())}`;
}

function seedChats(){
  return D.chats.map(c => ({ id: c.id, student: c.student, guardian: c.guardian, cls: c.cls, relation: c.relation, messages: c.messages.map(m => ({ ...m })) }));
}

let chats = loadJSON(CHAT_KEY, null) || seedChats();
let readState = loadJSON(READ_KEY, {});
let broadcasts = loadJSON(BCAST_KEY, null) || D.broadcasts.slice();
let activeChatId = null;

function persistChats(){ saveJSON(CHAT_KEY, chats); }
function persistRead(){ saveJSON(READ_KEY, readState); }
function persistBroadcasts(){ saveJSON(BCAST_KEY, broadcasts); }

export function getUnreadCount(){
  return chats.reduce((n, c) => {
    const last = readState[c.id] ?? -1;
    return n + c.messages.filter((m, i) => m.from === 'guardian' && i > last).length;
  }, 0);
}

function markRead(chatId){
  const chat = chats.find(c => c.id === chatId);
  if(chat){ readState[chatId] = chat.messages.length - 1; persistRead(); }
}

function openChat(chatId){
  activeChatId = chatId;
  markRead(chatId);
  renderView('msg-inbox');
}

function sendMessage(chatId, text){
  const chat = chats.find(c => c.id === chatId);
  if(!chat || !text.trim()) return;
  chat.messages.push({ from: 'teacher', text: text.trim(), time: stamp() });
  persistChats();
  readState[chatId] = chat.messages.length - 1;
  persistRead();
}

function untrackedBroadcast(){
  const cls = document.getElementById('bcastClass').value;
  const sec = document.getElementById('bcastSec').value;
  const subject = document.getElementById('bcastSubject').value;
  const message = document.getElementById('bcastMsg').value.trim();
  const link = document.getElementById('bcastLink').value.trim();
  if(!message){ toast('Please write a message before sending'); return; }
  broadcasts.unshift({
    audience: `${cls}${sec !== 'All sections' ? ` · ${sec}` : ''}`,
    subject,
    message,
    link,
    date: stamp(),
  });
  persistBroadcasts();
  closeModal();
  toast(`Broadcast sent to ${cls} · ${sec}`);
  renderView('msg-compose');
}

function openBroadcastModal(){
  openModal('Send class broadcast',
    `<div class="form-grid">
      <div class="form-row"><label>Class</label>
        <select id="bcastClass"><option>Seven</option><option>Eight</option><option>Nine</option><option>Ten</option></select>
      </div>
      <div class="form-row"><label>Section</label>
        <select id="bcastSec"><option>All sections</option><option>Lumbini</option><option>Bagmati</option><option>Gandaki</option></select>
      </div>
    </div>
    <div class="form-row"><label>Subject</label>
      <select id="bcastSubject"><option>Mathematics</option><option>Science</option><option>English</option><option>General Notice</option></select>
    </div>
    <div class="form-row"><label>Message</label><textarea id="bcastMsg" placeholder="e.g. Homework for Friday is posted on the LMS. Please check the class group."></textarea></div>
    <div class="form-row"><label>Link (optional)</label><input id="bcastLink" placeholder="https://…"></div>`,
    `<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="untrackedBroadcast()">Send to all parents</button>`);
}

function newChatStart(){
  const studentId = document.getElementById('newChatStudent').value;
  const student = D.students.find(s => s.id === studentId);
  if(!student) return;
  const existing = chats.find(c => c.student === student.name && c.guardian === student.guardian);
  if(existing){ openChat(existing.id); return; }
  const id = `c-${Date.now()}`;
  chats.unshift({ id, student: student.name, guardian: student.guardian, cls: student.cls, relation: 'Guardian', messages: [] });
  persistChats();
  closeModal();
  openChat(id);
  toast(`Conversation with ${student.guardian} started`);
}

function openNewChatModal(){
  const options = D.students
    .map(s => `<option value="${s.id}">${s.name} — ${s.guardian} (${s.cls})</option>`)
    .join('');
  openModal('Start a conversation',
    `<div class="form-row"><label>Choose a student</label><select id="newChatStudent">${options}</select></div>
     <div class="form-row" style="font-size:12.5px;color:var(--muted)">The guardian on record will be contacted.</div>`,
    `<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="newChatStart()">Open chat</button>`);
}

function ConversationRow({ chat, active }){
  const last = chat.messages[chat.messages.length - 1];
  const unread = getUnreadFor(chat);
  return (
    <button
      type="button"
      className={`chat-row ${active ? 'active' : ''}`}
      onClick={() => openChat(chat.id)}
    >
      <div className="chat-avatar">{initials(chat.guardian)}</div>
      <div className="grow">
        <div className="row-top">
          <div className="t">{chat.student}</div>
          <div className="time">{last ? last.time.slice(11, 16) : ''}</div>
        </div>
        <div className="row-sub">
          <span className="s">{chat.guardian} · {chat.relation}</span>
        </div>
        <div className="preview">
          {last ? (last.from === 'teacher' ? 'You: ' : '') + last.text : 'No messages yet'}
        </div>
      </div>
      {unread > 0 && <span className="dot-unread">{unread}</span>}
      <span className="chip" style={{ flex: 'none' }}>{chat.cls}</span>
    </button>
  );
}

function getUnreadFor(chat){
  const last = readState[chat.id] ?? -1;
  return chat.messages.filter((m, i) => m.from === 'guardian' && i > last).length;
}

function ChatThread({ tick, bump }){
  const chat = chats.find(c => c.id === activeChatId);
  const [text, setText] = React.useState('');
  const scroller = React.useRef(null);

  React.useEffect(() => {
    if(scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [tick, activeChatId]);

  if(!chat){
    return (
      <div className="empty chat-empty">
        <div className="glyph">💬</div>
        <b>No conversation selected</b>
        <span>Pick a guardian on the left, or start a new conversation.</span>
      </div>
    );
  }

  const send = () => {
    if(!text.trim()) return;
    sendMessage(chat.id, text);
    setText('');
    bump();
  };

  return (
    <div className="chat-thread">
      <header className="chat-head">
        <div className="chat-avatar">{initials(chat.guardian)}</div>
        <div>
          <strong>{chat.guardian}</strong>
          <span className="name-sub">{chat.student} · {chat.cls}</span>
        </div>
        <span className="chip teal">{chat.relation}</span>
      </header>
      <div className="chat-bubbles" ref={scroller}>
        {chat.messages.map((m, i) => (
          <div key={`${chat.id}-${i}`} className={`bubble ${m.from === 'teacher' ? 'me' : 'them'}`}>
            <div className="b-text">{m.text}</div>
            <div className="b-time">{m.time}</div>
          </div>
        ))}
        {chat.messages.length === 0 && (
          <div className="empty">
            <div className="glyph">👋</div>
            <b>Say hello</b>
            <span>Start the conversation with {chat.guardian}.</span>
          </div>
        )}
      </div>
      <div className="chat-composer">
        <textarea
          rows={2}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); send(); } }}
          placeholder={`Write to ${chat.guardian}…`}
        />
        <button type="button" className="btn primary" onClick={send} title="Send">Send</button>
      </div>
    </div>
  );
}

export function MsgInbox(){
  const [query, setQuery] = React.useState('');
  const [tick, setTick] = React.useState(0);
  const filtered = chats
    .filter(c => !query || `${c.student} ${c.guardian} ${c.cls}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => {
      const la = a.messages[a.messages.length - 1];
      const lb = b.messages[b.messages.length - 1];
      if(!la && !lb) return 0;
      if(!la) return 1;
      if(!lb) return -1;
      return la.time < lb.time ? 1 : -1;
    });
  const unread = getUnreadCount();

  return (
    <>
      <div className="toolbar" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="search-box">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <input placeholder="Search conversations…" value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        {unread > 0 && <span className="chip warn">{unread} unread</span>}
        <button className="btn primary" style={{ marginLeft: 'auto' }} onClick={openNewChatModal}>＋ New conversation</button>
      </div>
      <div className="chat-shell">
        <div className="chat-list">
          {filtered.length === 0 ? (
            <div className="empty">
              <div className="glyph">🔍</div>
              <b>No conversations</b>
              <span>Try a different search.</span>
            </div>
          ) : filtered.map(c => <ConversationRow key={c.id} chat={c} active={c.id === activeChatId} />)}
        </div>
        <ChatThread tick={tick} bump={() => setTick(t => t + 1)} />
      </div>
    </>
  );
}
registerView('msg-inbox', MsgInbox);

export function MsgCompose(){
  const [cls, setCls] = React.useState('Seven');
  const [sec, setSec] = React.useState('All sections');
  const [subject, setSubject] = React.useState('Mathematics');
  const [message, setMessage] = React.useState('');
  const [link, setLink] = React.useState('');

  function send(){
    if(!message.trim()){ toast('Please write a message first'); return; }
    broadcasts.unshift({
      audience: `${cls}${sec !== 'All sections' ? ` · ${sec}` : ''}`,
      subject,
      message: message.trim(),
      link: link.trim(),
      date: stamp(),
    });
    persistBroadcasts();
    setMessage('');
    setLink('');
    toast(`Broadcast sent to ${cls} · ${sec}`);
  }

  return (
    <>
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-head">
            <h3>New class broadcast</h3>
            <span className="chip info">SMS · Push</span>
          </div>
          <div className="card-body">
            <div className="form-row"><label>Class</label>
              <select value={cls} onChange={e => setCls(e.target.value)}>
                {['Seven', 'Eight', 'Nine', 'Ten'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-row"><label>Section</label>
              <select value={sec} onChange={e => setSec(e.target.value)}>
                {['All sections', 'Lumbini', 'Bagmati', 'Gandaki'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-row"><label>Subject / category</label>
              <select value={subject} onChange={e => setSubject(e.target.value)}>
                {['Mathematics', 'Science', 'English', 'General Notice'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-row"><label>Message to parents</label>
              <textarea rows={5} value={message} onChange={e => setMessage(e.target.value)} placeholder="e.g. Reminder: Unit test for Algebra starts Monday. Please help your child revise."></textarea>
            </div>
            <div className="form-row"><label>Link (optional)</label>
              <input value={link} onChange={e => setLink(e.target.value)} placeholder="https://meet.school/… or a document link" />
            </div>
            <div className="form-row" style={{ marginBottom: 0 }}>
              <button type="button" className="btn primary" onClick={send}>Send broadcast</button>
              <button type="button" className="btn ghost" style={{ marginLeft: 8 }} onClick={openBroadcastModal}>Use quick modal</button>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Recent broadcasts</h3><button className="btn ghost sm" onClick={() => renderView('msg-compose')}>Refresh</button></div>
          <div className="card-body list-plain">
            {broadcasts.length === 0 ? (
              <div className="empty">
                <div className="glyph">📮</div>
                <b>No broadcasts yet</b>
                <span>Sent messages will appear here.</span>
              </div>
            ) : broadcasts.slice(0, 8).map((b, i) => (
              <div className="list-row" key={i}>
                <div className="ic-box" style={{ background: 'var(--sky-light)', color: 'var(--royal)' }}>📤</div>
                <div className="grow">
                  <div className="t">{b.message}</div>
                  <div className="s">To {b.audience} · {b.subject} · {b.date}</div>
                </div>
                {b.link && <span className="chip info">link</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
registerView('msg-compose', MsgCompose);

expose({
  getUnreadCount,
  openChat,
  newChatStart,
  openNewChatModal,
  untrackedBroadcast,
  openBroadcastModal,
});