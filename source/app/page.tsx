import {Portfolio} from './portfolio';
function returnHome() {
  const home = new URL('../index.html', window.location.href).href;
  // The portfolio can be embedded in the homepage transition frame.
  // Navigate the whole window so the homepage animation starts fresh.
  if (window.top && window.top !== window) window.top.location.href = home;
  else window.location.href = home;
}
export default function Home(){return <main><Portfolio initialMenu={false} onHome={returnHome} /></main>;}
