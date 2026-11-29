import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import projects from '../content/list-projects.json';

type Project = (typeof projects)[number];
export function ProjectList({ onSelect }: { onSelect: (project: Project) => void }) {
  const [active, setActive] = useState<Project | null>(null);
  const [visible, setVisible] = useState(false);
  const preview = useRef<HTMLDivElement>(null);
  const point = useRef({x: 0, y: 0, currentX: 0, currentY: 0, initialized: false});
  const hide = () => {setVisible(false);point.current.initialized=false;};
  useEffect(() => {
    if (!visible) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, previous = performance.now();
    const render = (now: number) => {
      const p = point.current;
      const amount = reduced.matches ? 1 : 1 - Math.exp(-Math.min(now - previous, 50) / 65);
      previous = now;
      p.currentX += (p.x - p.currentX) * amount;
      p.currentY += (p.y - p.currentY) * amount;
      if (preview.current) preview.current.style.transform = `translate3d(${p.currentX}px,${p.currentY}px,0) translate(-50%,-50%)`;
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    window.addEventListener('blur',hide);
    window.addEventListener('resize',hide);
    window.addEventListener('scroll',hide,true);
    return () => {cancelAnimationFrame(frame);window.removeEventListener('blur',hide);window.removeEventListener('resize',hide);window.removeEventListener('scroll',hide,true);};
  }, [visible]);
  function move(x: number, y: number) {
    const p = point.current;
    const width = Math.min(380, innerWidth * .42), height = width * 248 / 481;
    p.x = Math.max(width/2+12,Math.min(innerWidth-width/2-12,x));
    p.y = Math.max(height/2+12,Math.min(innerHeight-height/2-12,y));
    if (!p.initialized) {p.currentX=p.x;p.currentY=p.y;p.initialized=true;}
  }
  return <><div className="cursor-project-list" onPointerLeave={hide}>
    {projects.map(project => <button className="cursor-project-row" key={project.id}
      onPointerEnter={e => {if(e.pointerType==='touch')return;move(e.clientX,e.clientY);setActive(project);setVisible(true);}}
      onPointerMove={e => {if(e.pointerType!=='touch'){move(e.clientX,e.clientY);setActive(project);setVisible(true);}}}
      onFocus={e => {const r=e.currentTarget.getBoundingClientRect();move(innerWidth*.72,r.top+r.height/2);setActive(project);setVisible(true);}}
      onBlur={hide} onClick={() => {hide();onSelect(project);}}>
      <span>{project.title}</span>
    </button>)}
  </div>{active && createPortal(<div ref={preview} className={`cursor-project-preview ${visible ? 'is-visible' : ''}`} aria-hidden="true" style={{transform:`translate3d(${point.current.currentX}px,${point.current.currentY}px,0) translate(-50%,-50%)`}}><img key={active.id} src={active.image} alt="" /></div>,document.body)}</>;
}
