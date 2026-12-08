import React from 'react';
import { closeModal } from '../lib/helpers.js';

export default function Modal(){
  React.useEffect(() => {
    const overlay = document.getElementById('overlay');
    if(!overlay) return undefined;
    const handleClick = (event) => {
      if(event.target.id === 'overlay') closeModal();
    };
    overlay.addEventListener('click', handleClick);
    return () => overlay.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="overlay" id="overlay">
      <div className="modal" id="modalBox"></div>
    </div>
  );
}