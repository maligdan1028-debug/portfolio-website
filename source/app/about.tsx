import {useLayoutEffect,useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {SplitText} from 'gsap/SplitText';
gsap.registerPlugin(ScrollTrigger,SplitText);
const brands = [
 ['美的',235,280,200,90],['华为',500,280,300,90],['荣耀',860,280,230,90],
 ['ABB',1180,280,140,90],['日立',1400,280,290,90],['立白',235,435,225,90],
 ['王老吉',510,435,185,90],['国地科技',730,435,215,90],['越秀西湖花市',1010,435,195,90],
 ['MANN+HUMMEL',1280,435,180,90],['妙洁丝',1510,435,200,90],
] as const;
export function About(){
 const root=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  const element=root.current!;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const splits: SplitText[]=[];
  const context=gsap.context(()=>{
   element.querySelectorAll('[data-lines]').forEach(text=>{
    const headline = text.matches('.headline');
    const characters = headline || text.matches('[lang="zh-CN"]');
    splits.push(SplitText.create(text,{type:characters?'chars,words,lines':'lines',
     // Keep closing punctuation with the preceding character while measuring lines.
     ...(characters ? {wordDelimiter: /(?<![（《「『【“‘])(?=[^，。！？；：、…）》」』】”’,.!?;:])/u} : {}),
     autoSplit:true,mask:'lines',onSplit(self){
     return gsap.from(characters?self.chars:self.lines,{yPercent:105,opacity:0,stagger:headline ? .035 : characters ? {amount:1.8,from:"start"} : .1,duration:.85,ease:'power3.out',scrollTrigger:{trigger:text,scroller:element,start:'top 90%',toggleActions:'play none none reverse'}});
    }}));
   });
  },element);
  return ()=>{context.revert();splits.forEach(split=>split.revert());};
 },[]);
 return <div ref={root} className="about-page"><span className="about-label">about</span><article className="about-copy">
 <header className="about-identity"><h1>麻灵丹</h1><p>资深品牌设计&nbsp; 美术指导</p></header>
 <p lang="zh-CN" className="about-philosophy">设计不必追求惊世骇俗。我更向往如茶包浸入水中般的创作，不急于彰显，而是在时间里慢慢浸润、释放，让设计的价值与影响力自然生长。</p>
 <div className="about-biography" lang="zh-CN"><p>拥有近10年品牌创意与视觉设计经验，兼具4A广告创意与品牌商业化实践背景。曾服务华为、荣耀、美的、日立、立白等知名品牌，涉及品牌整合营销、社会化传播及发布会视觉设计。</p>
 <p>曾于辛选负责0-1品牌孵化与包装全链路设计，参与推动相关品牌实现亿级销售规模。</p>
 <p>擅长品牌创意、视觉体系构建及跨媒介设计，能够独立推进项目从创意构想到商业落地，兼顾审美表达、执行成本与商业价值。</p></div>
 <p lang="en" className="about-english">Lingdan Ma | Senior Brand Designer &amp; Art Director</p>
 <p lang="en" className="about-english">With nearly 10 years of experience in brand creativity and visual design, I combine a background in 4A advertising with hands-on experience in bringing brands to market. I have worked with leading brands including Huawei, Honor, Midea, Hitachi and Liby across integrated brand marketing, social campaigns and visual design for launch events.</p>
 <p lang="en" className="about-english">At Xinxuan, I was responsible for building brands from the ground up and managing packaging design from concept through delivery, contributing to projects that helped brands achieve sales on the scale of hundreds of millions of yuan.</p>
 <p lang="en" className="about-english">I specialize in brand creativity, visual systems and design across media. I can independently lead projects from creative concept to commercial execution, balancing aesthetic expression, production costs and business value.</p>
 </article>
 <section className="about-brands" aria-label="合作品牌">
 <h2 className="brands-title">合作品牌</h2>
 <div className="brand-marquee"><div className="brand-track">
 {[0,1].map(copy=><div className="brand-group" key={copy} aria-hidden={copy===1 ? true : undefined}>
 {brands.map(([name,x,y,w,h])=><svg className="brand-logo" key={name} viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label={name}>
 <image href="./images/about/brands.png" width="1900" height="560" />
 </svg>)}
 </div>)}
 </div></div>
 </section>
 <footer className="about-disclaimer"><p lang="zh-CN">页面展示标识为本人曾直接或通过代理机构合作服务的品牌。所有商标与标识归其各自权利人所有，仅用于作品集展示。</p><p lang="en">The logos displayed represent brands I’ve had the opportunity to work with, either directly or through agency collaborations.<br/>All trademarks and logos are the property of their respective owners and are used here solely for portfolio illustration.</p></footer>
 </div>;
}
