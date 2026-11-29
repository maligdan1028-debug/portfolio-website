import React from 'react';
import { createRoot } from 'react-dom/client';
import Home from '../app/page';
import { DotBackground } from '../app/dot-background';
import '../app/globals.css';
import '../app/refinement.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><DotBackground /><Home /></React.StrictMode>);
