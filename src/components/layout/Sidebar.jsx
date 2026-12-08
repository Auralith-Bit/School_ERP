import React from 'react';
import { NAV } from '../../data/index.js';
import { go } from '../../lib/router.js';
import { toast } from '../../lib/helpers.js';

const QUICK_VIEW_MAP = {
  'student-quick-notice': 'student-notice',
  'student-quick-remark': 'student-remarks',
  'student-quick-homework': 'acad-homework',
  'student-quick-timetable': 'acad-timetable',
  'student-quick-mark-entry': 'exam-subject-mark',
};

function groupContainsView(group, view){
  return group.items.some(item =>
    item.id === view || (item.children && item.children.some(child => child.id === view))
  );
}

export default function Sidebar({ view, open, onClose }){
  const [filter, setFilter] = React.useState('');
  const [openGroups, setOpenGroups] = React.useState(() => new Set(['main']));
  const [openParents, setOpenParents] = React.useState(() => new Set());

  const toggleGroup = (id) => {
    setOpenGroups(prev => {
      const next = new Set(prev);
      if(next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleParent = (id) => {
    setOpenParents(prev => {
      const next = new Set(prev);
      if(next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  React.useEffect(() => {
    setOpenGroups(prev => {
      const next = new Set(prev);
      NAV.forEach(group => { if(groupContainsView(group, view)) next.add(group.id); });
      return next;
    });
    setOpenParents(prev => {
      const next = new Set(prev);
      NAV.forEach(group => group.items.forEach(item => {
        if(item.children && item.children.some(child => child.id === view)) next.add(item.id);
      }));
      return next;
    });
  }, [view]);

  const handleClick = (event, item) => {
    event.stopPropagation();
    if(item.children){ toggleParent(item.id); return; }
    go(QUICK_VIEW_MAP[item.id] || item.id);
    onClose();
  };

  const filteredGroups = NAV
    .map(group => ({
      group,
      items: group.items.filter(item =>
        !filter || item.label.toLowerCase().includes(filter.toLowerCase())
      ),
    }))
    .filter(({ items }) => (filter ? items.length > 0 : items.length > 0));

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand">
        <img src="/logo.png" alt="AuraTrack" className="brand-logo" />
        <div className="brand-text">
          <div className="name">AuraTrack</div>
          <div className="sub">smart. simple. secure</div>
        </div>
      </div>
      <div className="nav-search">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input placeholder="Search modules…" value={filter} onChange={event => setFilter(event.target.value)} />
      </div>
      <nav>
        {filteredGroups.map(({ group, items }) => {
          const groupOpen = filter ? true : openGroups.has(group.id);

          if(group.id === 'main'){
            return (
              <div key={group.id} className="nav-group open">
                <div className="nav-items" style={{ maxHeight: 'none', overflow: 'visible' }}>
                  {items.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      className={`nav-item ${view === item.id ? 'active' : ''}`}
                      onClick={event => handleClick(event, item)}
                    >
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          }

          return (
            <div key={group.id} className={`nav-group ${groupOpen ? 'open' : ''}`}>
              <button type="button" className="nav-group-btn" onClick={() => toggleGroup(group.id)}>
                <span>{group.label}</span>
                <span className="chev">›</span>
              </button>
              <div className="nav-items">
                {items.map(item => {
                  if(item.children){
                    return (
                      <div key={item.id} className="nav-parent">
                        <button
                          type="button"
                          className={`nav-item parent ${openParents.has(item.id) ? 'open' : ''}`}
                          onClick={event => handleClick(event, item)}
                        >
                          <span>{item.label}</span>
                          <span className="chev">›</span>
                        </button>
                        <div className="nav-subitems">
                          {item.children.map(child => (
                            <button
                              key={child.id}
                              type="button"
                              className={`nav-item ${view === child.id ? 'active' : ''}`}
                              onClick={event => handleClick(event, child)}
                            >
                              <span>{child.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`nav-item ${view === item.id ? 'active' : ''}`}
                      onClick={event => handleClick(event, item)}
                    >
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
      <div className="sidebar-foot">
        <button className="logout-btn" onClick={() => toast('Signed out — see you tomorrow!')}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
          Log out
        </button>
      </div>
    </aside>
  );
}