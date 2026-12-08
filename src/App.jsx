import React from 'react';
import Sidebar from './components/layout/Sidebar.jsx';
import Topbar from './components/layout/Topbar.jsx';
import ViewRenderer from './components/ViewRenderer.jsx';
import Modal from './components/Modal.jsx';
import ToastHost from './components/ToastHost.jsx';
import useSyncedView from './hooks/useSyncedView.js';
import { go } from './lib/router.js';

export default function App(){
  const { id: view } = useSyncedView();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  React.useEffect(() => {
    go('dashboard');
  }, []);

  React.useEffect(() => {
    setSidebarOpen(false);
  }, [view]);

  return (
    <div className="app">
      <div className={`backdrop ${sidebarOpen ? 'show' : ''}`} onClick={() => setSidebarOpen(false)}></div>
      <Sidebar view={view} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div>
        <Topbar view={view} onMenu={() => setSidebarOpen(true)} />
        <main className="content" id="content">
          <ViewRenderer view={view} />
        </main>
      </div>
      <Modal />
      <ToastHost />
    </div>
  );
}