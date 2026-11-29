import {useEffect,useRef,useState} from 'react';
export function ContactType({text}:{text:string}) {
 const [display,setDisplay]=useState(text);
 const timer=useRef<ReturnType<typeof setInterval>|null>(null);
 const stop=()=>{if(timer.current)clearInterval(timer.current);timer.current=null;};
 const play=()=>{
  stop();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setDisplay(text);return;}
  const start=performance.now();
  timer.current=setInterval(()=>{
   const progress=(performance.now()-start)/650;
   if(progress>=1){stop();setDisplay(text);return;}
   const glyphs='ABCDEFGHIJKLMNOPQRSTUVWXYZ✳+#/';
   setDisplay([...text].map((c,i)=>c===' '||i<progress*text.length?c:glyphs[Math.floor(Math.random()*glyphs.length)]).join(''));
  },55);
 };
 useEffect(()=>{play();return stop;},[text]);
 return <span onPointerEnter={play} aria-label={text} style={{display:'inline-grid'}}><span aria-hidden="true" style={{gridArea:'1/1',visibility:'hidden'}}>{text}</span><span aria-hidden="true" style={{gridArea:'1/1'}}>{display}</span></span>;
}
