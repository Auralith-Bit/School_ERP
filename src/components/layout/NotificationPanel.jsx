import React from 'react';
import { D } from '../../data/index.js';
import { go } from '../../lib/router.js';

const TYPE_ICON = {
  Notice: { icon: '📌', bg: 'var(--warn-bg)', color: 'var(--warn)' },
  Exam: { icon: '📝', bg: 'var(--sky-light)', color: 'var(--royal)' },
  Attendance: { icon: '✅', bg: 'var(--ok-bg)', color: 'var(--ok)' },
  Event: { icon: '🎉', bg: '#FBE9F1', color: '#B8447A' },
};

export default function NotificationPanel(){
  const [open, setOpen] = React.useState(false);
  const [read, setRead] = React.useState(() => new Set());
  const notifications = D.notifications || [];
  const unread = notifications.filter(n => !read.has(n.title)).length;

  React.useEffect(() => {
    if(!open) return undefined;
    const onKey = (e) => { if(e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const markRead = (title) => setRead(prev => new Set(prev).add(title));
  const markAll = () => setRead(new Set(notifications.map(n => n.title)));
  const showAll = () => { setOpen(false); go('more-notifications'); };

  return (
    <div className="notif-wrapper">
      <button className="icon-btn" title="Notifications" onClick={() => setOpen(o => !o)} aria-label="Notifications">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>
        {unread > 0 && <span className="badge-dot">{unread}</span>}
      </button>

      {open && (
        <>
          <div className="notif-mask" onClick={() => setOpen(false)}></div>
          <div className="notif-panel">
            <div className="notif-panel-head">
              <h3>Notifications</h3>
              {unread > 0 && <button onClick={markAll}>Mark all read</button>}
            </div>

            <div className="notif-panel-body">
              {notifications.length === 0 ? (
                <div className="notif-empty">
                  <div className="glyph">🔕</div>
                  <b>No notifications</b>
                  <span>You're all caught up.</span>
                </div>
              ) : notifications.map(n => {
                const tone = TYPE_ICON[n.type] || TYPE_ICON.Notice;
                const isRead = read.has(n.title);
                return (
                  <div
                    key={n.title}
                    className={`notif-item ${isRead ? '' : 'unread'}`}
                    onClick={() => { markRead(n.title); showAll(); }}
                  >
                    <div className="ic" style={{ background: tone.bg, color: tone.color }}>{tone.icon}</div>
                    <div className="grow">
                      <div className="t">{n.title}</div>
                      <div className="s">{n.audience} · {n.date}</div>
                    </div>
                    {!isRead && <span className="dot-unread"></span>}
                  </div>
                );
              })}
            </div>

            {notifications.length > 0 && (
              <div className="notif-panel-foot">
                <button onClick={showAll}>View all →</button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}