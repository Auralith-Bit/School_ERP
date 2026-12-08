import React from 'react';
import { GROUP_OF, LABELS } from '../../data/index.js';
import { go } from '../../lib/router.js';
import { toast } from '../../lib/helpers.js';
import { getUnreadCount } from '../../pages/Messages.jsx';
import NotificationPanel from './NotificationPanel.jsx';

export default function Topbar({ view, onMenu }){
  const crumb = <><b>{GROUP_OF[view] || 'Overview'}</b> / {LABELS[view] || 'Dashboard'}</>;
  const title = view === 'dashboard' ? 'Good afternoon, Parwesh' : (LABELS[view] || 'Dashboard');
  const unreadMsgs = getUnreadCount();

  return (
    <header className="topbar">
      <button className="hamburger" aria-label="Menu" onClick={onMenu}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
      </button>
      <div>
        <div className="crumb">{crumb}</div>
        <h1 className="page-title">{title}</h1>
      </div>
      <div className="topbar-right">
        <button className="icon-btn" title="Messages" onClick={() => go('msg-inbox')}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          {unreadMsgs > 0 && <span className="badge-dot">{unreadMsgs}</span>}
        </button>
        <NotificationPanel />
        <button className="icon-btn" title="QR" onClick={() => toast('Scan to check in')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM21 14v7h-4"/></svg>
        </button>
        <div className="profile-chip" onClick={() => go('setup-settings')}>
          <div className="avatar">PK</div>
          <div className="who"><div className="n">Parwesh Karn</div><div className="r">Class Teacher · E.4</div></div>
        </div>
      </div>
    </header>
  );
}