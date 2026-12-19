import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  return <main className="app"><iframe title="MemCanvas Chapter 7 interactive memory lab" src="/memory-lab.html" /></main>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
