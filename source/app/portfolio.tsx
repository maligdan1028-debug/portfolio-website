'use client';

import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import data from '@/content/portfolio.json';
import { wrap } from './spiral-motion';
import { SpiralThree } from './spiral-three';
import { About } from './about';
import { ContactType } from './contact-type';
import { ProjectList } from './project-list';
import listProjects from '../content/list-projects.json';

type Project = (typeof data.projects)[number];
type Panel = 'About' | 'Service' | 'Contact' | null;
const ROTATING_STATEMENT_WORDS = ['something', 'stories', 'future'] as const;
function Artwork({ project, label = 'placeholder' }: { project: Project; label?: string }) {
  return project.image ? <img className="project-image" src={project.image} alt={project.title} /> : <div className="artwork-placeholder"><span>{label}</span><span className="placeholder-cross cross-one">+</span><span className="placeholder-cross cross-two">+</span></div>;
}

export function Portfolio({ initialMenu, onHome }: { initialMenu: boolean; onHome: () => void }) {
  const [menu, setMenu] = useState(initialMenu);
  const [panel, setPanel] = useState<Panel>(null);
  const [statementWordIndex, setStatementWordIndex] = useState(0);
  const [emailCopied, setEmailCopied] = useState(false);
  const [view, setView] = useState('spiral');
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<Project | null>(null);
  const [scale, setScale] = useState(.8);
  const [hover, setHover] = useState<number | null>(null);
  const [gallery, setGallery] = useState<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const motion = useRef({ position: 0, target: 0, velocity: 0, lastInput: 0, mouseX: 0, mouseY: 0, panX: 0, panY: 0, hovering: false, unfold: location.hash === "#single" ? 0 : 1, unfoldTarget: location.hash === "#single" ? 0 : 1 });
  const count = data.projects.length;
  const detailImage = ({'list-6':'./images/details/project-12.jpg','collection1-19':'./images/details/project-12.jpg','list-hitachi':'./images/details/project-11.jpg','collection-hitachi':'./images/details/project-11.jpg','list-2':'./images/details/midea-countdown.jpg','collection1-03':'./images/details/project-08.jpg','collection1-06':'./images/details/project-04.jpg','collection1-07':'./images/details/midea-countdown.jpg','collection1-08':'./images/details/project-05.jpg','collection1-09':'./images/details/project-06.jpg','collection1-15':'./images/details/project-07.jpg','collection1-16':'./images/details/project-09.jpg','collection1-17':'./images/details/project-08.jpg','collection1-18':'./images/details/project-10.jpg','list-5':'./images/details/project-04.jpg','list-3':'./images/details/project-05.jpg','list-4':'./images/details/project-05.jpg','list-7':'./images/details/project-06.jpg','list-8':'./images/details/project-07.jpg','list-9':'./images/details/project-08.jpg','list-11':'./images/details/project-10.jpg'} as Record<string, string>)[selected?.id || ""];
  const detailProjects = selected?.id.startsWith('list-') ? listProjects : data.projects;
  const advance = (direction: number) => {
    motion.current.target = Math.round(motion.current.target) + direction;
    motion.current.lastInput = performance.now();
  };

  useEffect(() => {
    if (!menu) return;
    const timer = window.setInterval(() => {
      setStatementWordIndex(index => (index + 1) % ROTATING_STATEMENT_WORDS.length);
    }, 1900);
    return () => window.clearInterval(timer);
  }, [menu]);

  useEffect(() => {
    const resize = () => setScale(Math.min(window.innerWidth / 1020, window.innerHeight / 830));
    resize(); window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  useEffect(() => {
    const element = gallery;
    if (!element || menu || view !== 'spiral' || selected) return;
    const state = motion.current;
    const enter = (event: MessageEvent) => {
      if(event.source === window.parent && event.data?.type === 'portfolio-enter') {state.unfoldTarget=1;state.lastInput=performance.now();}
    };
    window.addEventListener('message',enter);
    if(window.parent!==window)window.parent.postMessage({type:'portfolio-ready'},'*');
    state.hovering = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let previous = performance.now();
    let currentIndex = -1;
    let sentUnfold = -1;
    const render = (now: number) => {
      const dt = Math.min((now - previous) / 1000, .05);
      previous = now;
      if (!document.hidden) {
        state.unfold += (state.unfoldTarget-state.unfold)*(1-Math.exp(-dt*5));
        if(location.hash === '#single' && Math.abs(state.unfold-sentUnfold)>.001) {
          sentUnfold=state.unfold;
          document.documentElement.style.setProperty('--unfold',String(state.unfold));
          if(window.parent!==window) window.parent.postMessage({type:'portfolio-unfold',progress:state.unfold},'*');
        }
        if (state.unfold > .99 && !reduced.matches && !pointer.current && !state.hovering && now - state.lastInput > 2000) state.target -= dt * .065;
        const old = state.position;
        state.position += (state.target - state.position) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 8));
        state.velocity = dt > 0 ? (state.position - old) / dt : 0;
        state.panX += (state.mouseX - state.panX) * (1 - Math.exp(-dt * 4));
        state.panY += (state.mouseY - state.panY) * (1 - Math.exp(-dt * 4));
        const nearest = wrap(Math.round(state.position), count);
        if (nearest !== currentIndex) { currentIndex = nearest; setActive(nearest); }

      }
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1;
      if(state.unfold < .99){state.unfoldTarget=Math.max(0,Math.min(1,state.unfoldTarget+event.deltaY*unit/700));state.lastInput=performance.now();return;}
      state.target += Math.max(-220, Math.min(220, event.deltaY * unit)) / 430;
      state.lastInput = performance.now();
      setHover(null);
    };
    // The single-card entry covers the whole viewport, including space outside the gallery.
    const wheelTarget = location.hash === '#single' ? window : element;
    wheelTarget.addEventListener('wheel', wheel as EventListener, { passive: false });
    return () => { window.removeEventListener('message',enter); cancelAnimationFrame(frame); wheelTarget.removeEventListener('wheel', wheel as EventListener); };
  }, [menu, view, selected, count, gallery]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (selected) return;
      if (event.key === 'Escape' && menu) { setMenu(false); setPanel(null); menuRef.current?.focus(); }
      if (menu || view !== 'spiral') return;
      if (event.target instanceof HTMLElement && event.target.getAttribute('role') === 'tab') return;
      if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault(); advance(event.key === 'ArrowDown' ? 1 : -1);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [menu, selected, view, count]);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    pointer.current = { x: event.clientX, y: event.clientY }; dragged.current = false;
    motion.current.lastInput = performance.now();
  }
  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    motion.current.mouseX = (event.clientX - rect.left) / rect.width - .5;
    motion.current.mouseY = (event.clientY - rect.top) / rect.height - .5;
    if (!pointer.current) return;
    const distance = event.clientY - pointer.current.y;
    if (dragged.current || Math.abs(distance) > 5) {
      if(motion.current.unfold<.99) motion.current.unfoldTarget=Math.max(0,Math.min(1,motion.current.unfoldTarget+distance/500));
      else motion.current.target -= distance / (230 * Math.max(.5, scale));
      motion.current.lastInput = performance.now();
      pointer.current = { x: event.clientX, y: event.clientY };
      dragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  }
  function endDrag(event: PointerEvent<HTMLDivElement>) {
    pointer.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    motion.current.lastInput = performance.now();
  }
  function openProject(project: Project) { if (!dragged.current) setSelected(project); }
  function openMenu() { setMenu(value => !value); setPanel(null); }

  return <section className={`portfolio-screen ${menu ? 'is-menu' : ''} ${menu && panel === 'Contact' ? 'is-contact' : ''} ${!menu && view === 'list' ? 'is-list' : ''}`} aria-label="作品集">
    <header className="site-header reference-header">
      <button className="mahua-wordmark" onClick={onHome} aria-label="Mahua 首页">mahua</button>
      <nav className="corner-nav" aria-label="页面导航">
        <button className={!menu ? 'is-current' : ''} onClick={onHome}>home</button>
        <button className={panel === 'About' ? 'is-current' : ''} onClick={() => {setMenu(true);setPanel('About');}}>about</button>
        <button className={panel === 'Contact' ? 'is-current' : ''} onClick={() => {setMenu(true);setPanel('Contact');}}>contact</button>
      </nav>
    </header>
    {menu && panel === 'Contact' ? <div className="contact-layout">
      <span className="contact-page-label">contact</span>
      <h1 className="menu-statement contact-statement contact-interrupt" aria-label="Together we create，我们一同创造">
        <span className="interrupt-line"><i className="interrupt-tile tile-glow" aria-hidden="true"/><ContactType text="TOGETHER"/></span>
        <span className="interrupt-line"><ContactType text="WE"/><i className="interrupt-tile tile-ink" aria-hidden="true">✳</i></span>
        <span className="interrupt-line"><ContactType text="CREATE©"/><span>\</span><ContactType text="我们"/><i className="interrupt-tile tile-stripes" aria-hidden="true"/></span>
        <span className="interrupt-line"><ContactType text="一同创造"/></span>
      </h1>
      <div className="contact-details">
        <a href="mailto:maligdan1028@gmail.com">E:maligdan1028@gmail.com</a>
        <a href="tel:18520402210">T:18520402210</a>
        <div className="contact-actions"><a href="mailto:maligdan1028@gmail.com">打开邮件</a><button onClick={async () => {try {await navigator.clipboard.writeText('maligdan1028@gmail.com');setEmailCopied(true);} catch {setEmailCopied(false);window.prompt('复制电子邮件', 'maligdan1028@gmail.com');}}}>{emailCopied ? '已复制' : '复制电子邮件'}</button></div>
      </div>
    </div> : menu && panel === 'About' ? <About /> : menu ? <div className="menu-layout" id="portfolio-menu">
      <h1 className="menu-statement">Let’s<br />create<br /><em className="statement-word" aria-live="polite"><ContactType text={ROTATING_STATEMENT_WORDS[statementWordIndex]}/></em><br /><ContactType text="together"/><span className="statement-period">.</span></h1>
      <nav className="menu-navigation" aria-label="主导航">
        {(['About', 'Work', 'Service', 'Contact'] as const).map((item, index) => <button key={item} aria-pressed={panel === item} onClick={() => { if (item === 'Work') { setMenu(false); setPanel(null); } else setPanel(item); }}><span className="nav-number">0{index + 1}</span>{item}<span className="nav-arrow">↗</span></button>)}
      </nav>
      {panel && <section key={panel} className="info-panel" aria-live="polite">
        <div className="panel-heading"><h2>{panel === 'About' ? 'About me' : panel === 'Service' ? 'What I do' : 'Let’s talk'}</h2><button onClick={() => setPanel(null)} aria-label="关闭信息面板">×</button></div>
        <div className="panel-content">{panel === 'About' ? <><p>{data.about}</p><div className="portrait-placeholder"><span>portrait</span><i>↗</i></div></> : panel === 'Service' ? <div className="services">{data.services.map((service, i) => <p key={service}><span>0{i + 1}</span>{service}</p>)}</div> : <>{data.email ? <a className="contact-email" href={`mailto:${data.email}`}>{data.email} ↗</a> : <p>联系方式待补充。</p>}<span className="contact-flower" aria-hidden="true">✳</span></>}</div>
        <span className="panel-footnote">{panel.toUpperCase()} / PORTFOLIO</span>
      </section>}
    </div> : <Tabs className="works-tabs" value={view} onValueChange={value => setView(String(value))}>
      <TabsList variant="line" className="view-switch" aria-label="作品展示方式"><TabsTrigger value="spiral">spiral</TabsTrigger><span className="switch-divider" aria-hidden="true">/</span><TabsTrigger value="list">list</TabsTrigger></TabsList>
      <TabsContent value="spiral" className="spiral-panel">
        <div ref={setGallery} className="gallery" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerLeave={() => { if (!dragged.current) pointer.current = null; motion.current.mouseX = 0; motion.current.mouseY = 0; }} onPointerCancel={endDrag}>
          <SpiralThree motion={motion} scale={scale} onSelect={openProject} onHover={setHover} />
          <div className="sr-only">{data.projects.map(project => <button key={project.id} onClick={() => setSelected(project)}>查看{project.title}</button>)}</div>
        </div>
      </TabsContent>
      <TabsContent value="list" className="list-panel"><ProjectList onSelect={setSelected} /></TabsContent>
    </Tabs>}

    {menu && panel !== 'About' && panel !== 'Contact' && <span className="menu-bottom-note">LET’S MAKE SOMETHING GOOD.</span>}
    <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent className={`project-dialog ${selected && (detailImage || ['collection1-04', 'list-1'].includes(selected.id)) ? 'yang-detail-dialog' : ''}`} showCloseButton={false}>{selected && (detailImage ? <div className="yang-detail-page"><DialogTitle className="sr-only">{selected.title}</DialogTitle><DialogDescription className="sr-only">完整项目展示</DialogDescription><DialogClose className="detail-close">close ×</DialogClose><div className={["list-11", "collection1-18"].includes(selected.id) ? "motion-detail-artwork" : undefined} style={{position:"relative"}}>{["list-hitachi", "collection-hitachi", "list-6", "collection1-19"].includes(selected.id) && <><span className="baked-close-mask"/><span className="baked-next-mask"/></>}<img src={detailImage} alt={selected.title} style={{display:"block",width:"100%",height:"auto"}} />{["list-11", "collection1-18"].includes(selected.id) && <span className="motion-detail-heading">Motion Design</span>}</div>{["list-11", "collection1-18"].includes(selected.id) && <video className="project-video" controls playsInline preload="metadata" autoPlay muted loop aria-label="动态设计视频" src="./videos/motion.mp4" style={{display:"block",width:"100%",background:"#000"}} />}{["list-2", "collection1-07"].includes(selected.id) && <video className="project-video" controls playsInline preload="metadata" aria-label="美的倒计时视频" src="./videos/midea-countdown.mov" style={{display:"block",width:"100%",background:"#000"}} />}<button className="next-project" onClick={() => setSelected(detailProjects[(detailProjects.findIndex(p => p.id === selected.id) + 1) % detailProjects.length])}>next <span>→</span></button></div> : ['collection1-04' , 'list-1'].includes(selected.id) ? <div className="yang-detail-page">
      <DialogTitle className="sr-only">杨丽萍舞剧《十面埋伏》互动项目</DialogTitle>
      <DialogDescription className="sr-only">项目介绍与完整设计展示</DialogDescription>
      <div className="yang-original-art"><span className="baked-close-mask"/><span className="baked-next-mask"/><img style={{width:"100%",display:"block"}} src="./images/details/yang-liping.jpg" alt="杨丽萍舞剧《十面埋伏》互动项目：行业、服务、交付成果、概述与设计作品" />
      </div><DialogClose className="detail-close" aria-label="关闭项目">close ×</DialogClose>
      <button className="next-project" aria-label="下一个项目" onClick={() => setSelected(detailProjects[(detailProjects.findIndex(p => p.id === selected.id) + 1) % detailProjects.length])}>next <span>→</span></button>
    </div> : <>
      <header className="detail-header"><span>PROJECT / {String(detailProjects.findIndex(p => p.id === selected.id) + 1).padStart(2, '0')}</span><DialogClose className="detail-close">close ×</DialogClose></header>
      <div className="detail-meta"><div><DialogTitle className="detail-title">{selected.title}</DialogTitle><DialogDescription className="detail-description">{selected.description}</DialogDescription></div><span>{selected.category}<br />{selected.year}</span></div>
      <div className="detail-artwork"><Artwork project={selected} /></div>
      
      <button className="next-project" onClick={() => setSelected(detailProjects[(detailProjects.findIndex(p => p.id === selected.id) + 1) % detailProjects.length])}>next <span>→</span></button>
    </>)}</DialogContent></Dialog>
  </section>;
}
