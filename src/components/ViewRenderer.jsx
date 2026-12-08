import React from 'react';
import { RENDER, VIEWS } from '../lib/registry.js';
import { LABELS } from '../data/index.js';
import useSyncedView from '../hooks/useSyncedView.js';
import { attachPageListeners } from '../pages/index.jsx';

class ErrorBoundary extends React.Component {
  constructor(props){
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error){
    return { error };
  }
  render(){
    if(this.state.error){
      return (
        <div className="empty">
          <div className="glyph">⚠️</div>
          <b>{this.props.label}</b>
          <span>Something went wrong rendering this view.</span>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function ViewRenderer({ view }){
  const { v } = useSyncedView();

  React.useEffect(() => {
    if(typeof attachPageListeners === 'function'){
      attachPageListeners(view);
    }
  }, [view, v]);

  const Component = VIEWS[view];
  const legacyHtml = typeof RENDER[view] === 'function' ? RENDER[view]() : null;

  let body;
  if(Component){
    body = <Component />;
  } else if(legacyHtml !== null){
    body = <div dangerouslySetInnerHTML={{ __html: legacyHtml }} />;
  } else {
    body = (
      <div className="empty">
        <div className="glyph">🚧</div>
        <b>{LABELS[view] || view}</b>
        <span>This module view is being finalised.</span>
      </div>
    );
  }

  return (
    <div className="view active" key={`${view}-${v}`}>
      <ErrorBoundary label={LABELS[view] || view}>{body}</ErrorBoundary>
    </div>
  );
}