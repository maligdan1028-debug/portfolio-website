import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import * as THREE from 'three';
import { spiralPose } from './spiral-motion';
import data from '../content/portfolio.json';

type Motion = { position: number; velocity: number; panX: number; panY: number; hovering: boolean };
type Project = (typeof data.projects)[number];
type Props = { motion: RefObject<Motion>; scale: number; onSelect: (p: Project) => void; onHover: (index: number | null) => void };
function CameraZoom({ scale }: { scale: number }) {
  const { camera } = useThree();
  useEffect(() => { camera.zoom = scale; camera.updateProjectionMatrix(); }, [camera, scale]);
  return null;
}
function SpiralRig({ motion, children }: { motion: RefObject<Motion>; children: React.ReactNode }) {
  const rig = useRef<THREE.Group>(null);
  const reduced = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useFrame((_, dt) => {
    if (!rig.current) return;
    const state = motion.current;
    const spread = (state as Motion & { unfold?: number }).unfold ?? 1;
    const follow = 1 - Math.exp(-Math.min(dt, .05) * 4);
    const lean = reduced ? 0 : Math.tanh(state.velocity / 4) * .035;
    rig.current.rotation.x += ((reduced ? 0 : state.panY * .07) * spread - rig.current.rotation.x) * follow;
    rig.current.rotation.z += ((-.075 + (reduced ? 0 : state.panX * .055) + lean) * spread - rig.current.rotation.z) * follow;
  });
  return <group ref={rig}>{children}</group>;
}
function Card({ project, index, motion, onSelect, onHover }: Omit<Props, 'scale'> & {project: Project; index: number}) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.MeshBasicMaterial>(null);
  const edgeMaterial = useRef<THREE.LineBasicMaterial>(null);
  const { size, camera } = useThree();
  const bendUniform = useMemo(() => ({value:0}), []);
  const bendShader = (shader: any) => {
    shader.uniforms.uCardBend=bendUniform;
    shader.vertexShader="uniform float uCardBend;\n"+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nfloat r = max(uCardBend, 210.0); transformed.x = r * sin(position.x / r); transformed.z = r * (cos(position.x / r) - 1.0);");
  };
  const blurUniform = useMemo(() => ({value:null as THREE.Texture | null}), []);
  const focusUniform = useMemo(() => ({value: 0}), []);
  const brightnessUniform = useMemo(() => ({value: 1}), []);
  const prepareMaterial = useMemo(() => (shader: Parameters<THREE.MeshBasicMaterial['onBeforeCompile']>[0]) => {
    bendShader(shader);
    shader.uniforms.uDefocus = focusUniform;
    shader.uniforms.uBlurMap = blurUniform;
    shader.uniforms.uBrightness = brightnessUniform;
    shader.fragmentShader = 'uniform sampler2D uBlurMap;\nuniform float uDefocus;\nuniform float uBrightness;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #ifdef USE_MAP
        float blurAmount = max(uDefocus, gl_FrontFacing ? 0.0 : 1.0);
        vec4 sampledDiffuseColor = mix(texture2D(map,vMapUv),texture2D(uBlurMap,vMapUv),blurAmount);
        sampledDiffuseColor.rgb *= uBrightness * (gl_FrontFacing ? 1.0 : 0.76);
        diffuseColor *= sampledDiffuseColor;
      #endif
    `);
  }, [focusUniform, brightnessUniform]);
  const resources = useMemo(() => {
    const surface = new THREE.PlaneGeometry(340, 222, 24, 2);
    const perimeter: number[] = [];
    for (const [cx, cy, start] of [[158,-99,-90],[158,99,0],[-158,99,90],[-158,-99,180]]) {
      for (let k=0;k<=12;k++) {
        const a=(start+k*90/12)*Math.PI/180;
        perimeter.push(cx+12*Math.cos(a),cy+12*Math.sin(a),0);
      }
      const a=(start+90)*Math.PI/180, ex=cx+12*Math.cos(a),ey=cy+12*Math.sin(a);
      // Include straight-edge samples so their depth bend follows the surface.
      const corners=[[158,-99,-90],[158,99,0],[-158,99,90],[-158,-99,180]];
      const next=corners[(corners.findIndex(c=>c[2]===start)+1)%4];
      const nx=next[0]+12*Math.cos(next[2]*Math.PI/180),ny=next[1]+12*Math.sin(next[2]*Math.PI/180);
      for(let k=1;k<32;k++) perimeter.push(ex+(nx-ex)*k/32,ey+(ny-ey)*k/32,0);
    }
    const outline = new THREE.BufferGeometry();
    outline.setAttribute('position', new THREE.Float32BufferAttribute(perimeter, 3));
    const canvas=document.createElement('canvas');canvas.width=680;canvas.height=444;
    const context=canvas.getContext('2d')!;
    context.fillStyle='#050505';context.fillRect(0,0,680,444);
    context.fillStyle='#eeeeee';context.font='32px Arial';context.textAlign='center';context.fillText('placeholder',340,232);
    context.font='20px Arial';context.textAlign='left';context.fillText(String(index+1).padStart(2,'0'),30,410);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const blurCanvas=document.createElement('canvas');blurCanvas.width=680;blurCanvas.height=444;
    const blurTexture=new THREE.CanvasTexture(blurCanvas);blurTexture.colorSpace=THREE.SRGBColorSpace;
    return {surface,outline,texture,canvas,blurCanvas,blurTexture};
  }, [index]);
  blurUniform.value=resources.blurTexture;
  useEffect(() => {
    if(!project.image) return;
    const image=new Image();let cancelled=false;
    image.onload=()=>{if(cancelled)return;const c=resources.canvas.getContext('2d')!;c.fillStyle='#050505';c.fillRect(0,0,680,444);const scale=Math.max(680/image.width,444/image.height);c.drawImage(image,(680-image.width*scale)/2,(444-image.height*scale)/2,image.width*scale,image.height*scale);resources.texture.needsUpdate=true;
    const blurred=resources.blurCanvas.getContext('2d')!;blurred.filter='blur(12px)';blurred.drawImage(resources.canvas,-12,-12,704,468);resources.blurTexture.needsUpdate=true;};
    image.src=project.image;
    return ()=>{cancelled=true;};
  }, [project.image,resources]);
  useEffect(()=>()=>{resources.surface.dispose();resources.outline.dispose();resources.texture.dispose();resources.blurTexture.dispose();},[resources]);
  useFrame(()=>{
    const g=group.current;if(!g)return;
    const state=motion.current;
    const radius = Math.max(210, size.width / camera.zoom * 0.23 - 55);
    // Match the arc step to card width, so wide screens do not stretch the gaps.
    const angularStep = (340 + 12) / radius;
    const p=spiralPose(index,state.position,data.projects.length,state.velocity,angularStep);
    const unfold=(state as typeof state & {unfold?:number}).unfold ?? 1;
    g.visible=Math.abs(p.t)<5.4 && (unfold>.005 || Math.abs(p.t)<.01);
    if (!g.visible) return;
    // Keep the central pair sharp; progressively soften cards above and below.
    focusUniform.value = THREE.MathUtils.smoothstep(Math.abs(p.t), 1.3, 4.5);
    const screenY = -p.y-state.panY*10;
    const edgeDistance = Math.abs(screenY) * camera.zoom / (size.height * 0.5);
    const brightness = 1 - 0.55 * THREE.MathUtils.smoothstep(edgeDistance, 0.12, 1.0);
    brightnessUniform.value = brightness;
    if (edgeMaterial.current) edgeMaterial.current.color.setScalar(brightness * 0.7);
    const spread=unfold*unfold*(3-2*unfold);
    const angle=-p.t*angularStep*spread + Math.PI*2*spread;
    g.position.set(Math.sin(angle)*radius, p.t*108*spread, Math.cos(angle)*radius*spread);
    g.rotation.set(0,angle,0);
    g.scale.setScalar(index===0?1:spread);
    g.renderOrder=0;
    bendUniform.value=radius;


  });
  return <group ref={group}>
    <mesh geometry={resources.surface} onClick={e=>{e.stopPropagation();onSelect(project);}}>
      <meshBasicMaterial depthTest={true} depthWrite={true} onBeforeCompile={prepareMaterial} ref={material} map={resources.texture} color="#ffffff" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1}/>
    </mesh>
    <lineLoop geometry={resources.outline}><lineBasicMaterial onBeforeCompile={bendShader} depthTest={true} depthWrite={true} ref={edgeMaterial} color="#f5f6f0"/></lineLoop>
  </group>;
}
export function SpiralThree(props: Props) {
  return <Canvas orthographic camera={{position:[0,0,1200],zoom:props.scale,near:1,far:2500}} dpr={1} gl={{alpha:true,antialias:true}} fallback={<p className="canvas-fallback">3D unavailable. Please use the list view.</p>}>
    <CameraZoom scale={props.scale}/>
    <SpiralRig motion={props.motion}>{data.projects.map((project,index)=><Card key={project.id} {...props} project={project} index={index}/>)}</SpiralRig>
  </Canvas>;
}
