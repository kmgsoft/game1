// 불꽃·연기·냉기. 유체 계산으로 미리 찍어 둔 그림판(fx/)을 돌려 가며 보여 줌. 전부 한 번에 그려서 많아도 가벼움
import * as T from './lib/lib.js';
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), TL=new T.TextureLoader(), tx=(n,c)=>{ const q=TL.load(`fx/${n}.webp`); if(c) q.colorSpace=T.SRGBColorSpace; q.premultiplyAlpha=false; return q; }; let TX=null; export const pix=()=>TX||={flame:tx('flame',1),puff:tx('puff'),frost:tx('frost'),soot:tx('soot')};
const N=260, C=new T.Color();
export class Smoke{
constructor(s){
this.s=s; this.L=Array.from({length:N},()=>({t:0})); this.k=0; this.k0=1; this.lit=1; const g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3)); g.setIndex([0,1,2,0,2,3]); const A=(n,z)=>{ const a=new T.InstancedBufferAttribute(new Float32Array(N*z),z); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n,a); return a; }; this.P=A('iP',4); this.A=A('iA',4); this.C=A('iC',4); this.D=A('iD',3); g.instanceCount=0; const X=pix();
this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,uniforms:{f:{value:X.flame},p:{value:X.puff}},
// iP=자리+크기, iA=[돌림, 몇 번째 그림(0~1), 짙기, 종류(1불 0연기)], iC=색+밝기, iD=불꽃이 눕는 쪽
vertexShader:`attribute vec4 iP,iA,iC; attribute vec3 iD; varying vec2 u; varying vec4 a,c; void main(){ u=uv_(position.xy); a=iA; c=iC; vec4 m=modelViewMatrix*vec4(iP.xyz,1.); if(iA.w>.5){ vec3 ax=(modelViewMatrix*vec4(iD,0.)).xyz; float l=length(ax.xy); vec2 y=l>.05?ax.xy/l:vec2(0.,1.); float h=iP.w*mix(.62,1.,clamp(l,0.,1.)); m.xy+=vec2(y.y,-y.x)*position.x*iP.w*.5714+y*(position.y-.06)*h; } else{ vec2 q=position.xy-vec2(0.,.5); float s=sin(iA.x), k=cos(iA.x); m.xy+=vec2(q.x*k-q.y*s,q.x*s+q.y*k)*iP.w; } m.z+=iP.w*.12; gl_Position=projectionMatrix*m; }`.replace('uv_(position.xy)','vec2(position.x+.5,position.y)'),
fragmentShader:`uniform sampler2D f,p; varying vec2 u; varying vec4 a,c; vec4 at(sampler2D t,float n,vec2 g){ float i=floor(n); vec2 q=vec2(mod(i,g.x),g.y-1.-floor(i/g.x)); return texture2D(t,(q+clamp(u,.01,.99))/g); } void main(){ if(a.w>.5){ float n=mod(a.y,64.), k=fract(n); vec3 q=mix(at(f,n,vec2(8.)).rgb,at(f,mod(n+1.,64.),vec2(8.)).rgb,k); q*=q*.35+.65; gl_FragColor=vec4(q*c.rgb*c.a*a.z,0.); } else{ float n=clamp(a.y,0.,1.)*34.99, k=fract(n); vec4 q=mix(at(p,n,vec2(6.)),at(p,n+1.,vec2(6.)),k); float o=min(1.,q.a*1.25)*a.z; gl_FragColor=vec4(c.rgb*c.a*(.25+q.r*.95)*o,o); } if(a.w>.5){ gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(9.)); }
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})); this.m.frustumCulled=false; this.m.renderOrder=6; s.add(this.m);
}
// 하나 넣기
put(o){ const q=this.L[this.k]; this.k=(this.k+1)%N; Object.assign(q,{fire:0,r:rnd(6.3),w:rnd(-.5,.5),g:.5,dx:0,dy:1,dz:0,n0:rnd(64),up:0,drag:1.6,lum:1},o); q.T=q.t; return q; }
// 연기·먼지: 흙먼지, 그을음 연기, 찬 김까지 색만 바꿔 씀
puff(p,col,z=.5,n=4,life=.8,add=false){ if(add){ for(let i=0;i<Math.min(2,n);i++) this.flame([p[0]+rnd(-.1,.1)*z,p[1],p[2]+rnd(-.1,.1)*z],z*.7); return; } z*=this.k0||1; C.set(col); for(let i=0;i<n;i++) this.put({x:p[0]+rnd(-.14,.14)*z,y:p[1]+rnd(-.05,.16)*z,z:p[2]+rnd(-.14,.14)*z,vx:rnd(-.8,.8)*z,vy:rnd(.1,.8)*z,vz:rnd(-.8,.8)*z,s:z*rnd(.9,1.5),t:life*rnd(1,1.9),o:rnd(.34,.52),c:[C.r,C.g,C.b]}); }
// 불꽃 한 자락. d=눕는 쪽
flame(p,z,d,life=.5){ const k=d?Math.hypot(...d)||1:1; this.put({fire:1,x:p[0],y:p[1],z:p[2],vx:0,vy:.15+z*.25,vz:0,s:z*rnd(2,3),t:life*rnd(.8,1.3),o:1,lum:rnd(2.2,3.4),c:[1,.86,.74],dx:d?d[0]/k:rnd(-.12,.12),dy:d?d[1]/k:1,dz:d?d[2]/k:rnd(-.12,.12),n0:rnd(64)}); }
fire(p,R){ for(let i=0;i<9;i++){ const a=rnd(6.28), q=rnd(.5)*R; this.flame([p[0]+Math.cos(a)*q,p[1]-.1+rnd(-.1,.3)*R,p[2]+Math.sin(a)*q],R*rnd(.35,.6),[Math.cos(a)*.7,1,Math.sin(a)*.7],.55); } this.puff([p[0],p[1]+R*.3,p[2]],'#1e1b19',R*1.1,8,1.9); this.puff(p,'#6a6058',R*.9,5,1.3); }
// 찬 김: 무거워서 바닥으로 깔리며 퍼짐
cold(p,z=.5,n=5,life=1.5){ for(let i=0;i<n;i++){ const a=rnd(6.28); this.put({x:p[0]+Math.cos(a)*z*.2,y:p[1]+rnd(-.05,.1),z:p[2]+Math.sin(a)*z*.2,vx:Math.cos(a)*rnd(.3,1)*z*1.6,vy:-rnd(.1,.5),vz:Math.sin(a)*rnd(.3,1)*z*1.6,s:z*rnd(.8,1.5),t:life*rnd(.8,1.5),o:rnd(.16,.30),c:[.86,.93,1],up:-.25,fl:.06,drag:1.1}); } }
step(dt){
const now=this.L, O=[]; for(const q of now) if(q.t>0){ q.t-=dt; if(q.t<=0) continue; const k=Math.exp(-dt*q.drag); q.vx*=k; q.vz*=k; q.vy=q.vy*k+q.up*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt; if(q.fl!==undefined&&q.y<q.fl){ q.y=q.fl; q.vy=0; } q.r+=q.w*dt; O.push(q); } const e=this.eye; if(e) for(const q of O) q.d=(q.x-e.x)**2+(q.y-e.y)**2+(q.z-e.z)**2; if(e) O.sort((a,b)=>b.d-a.d); const P=this.P.array, A=this.A.array, K=this.C.array, D=this.D.array;
O.forEach((q,i)=>{ const u=1-q.t/q.T, j=i*4; P[j]=q.x; P[j+1]=q.y; P[j+2]=q.z; if(q.fire){ P[j+3]=q.s*(.72+.35*Math.min(1,u*3)); A[j+1]=q.n0+(q.T-q.t)*52; A[j+2]=Math.min(1,u*7)*Math.min(1,(1-u)*2.4); } else{ P[j+3]=q.s*(.75+u*.95); A[j+1]=Math.pow(u,.7); A[j+2]=q.o*Math.min(1,u*9)*Math.pow(1-u,1.15); } A[j]=q.r; A[j+3]=q.fire; K[j]=q.c[0]; K[j+1]=q.c[1]; K[j+2]=q.c[2]; K[j+3]=q.fire?q.lum:this.lit; D[i*3]=q.dx; D[i*3+1]=q.dy; D[i*3+2]=q.dz; }); this.m.geometry.instanceCount=O.length; this.m.visible=O.length>0; if(O.length) for(const a of[this.P,this.A,this.C,this.D]) a.needsUpdate=true;
}
free(){ this.s.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}
// 물건 표면과 바닥에 남는 자국: 서리는 가운데서 번지며 자라다 녹고, 그을음은 오래 남음
export class Stain{
constructor(s){ this.s=s; const X=pix(); this.L=Array.from({length:12},()=>{ const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:T.DoubleSide,uniforms:{m:{value:X.frost},g:{value:0},o:{value:1},c:{value:new T.Color(1,1,1)},h:{value:0}},vertexShader:`varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:`uniform sampler2D m; uniform float g,o,h; uniform vec3 c; varying vec2 u; void main(){ vec4 q=texture2D(m,u); float a=q.a*smoothstep(q.r-.16,q.r+.02,g)*o; if(a<.004) discard; vec3 k=c*(.72+.5*q.a); if(h>0.){ float e=smoothstep(.10,.0,abs(q.r-g*.75))*h; k+=vec3(3.2,.72,.08)*e; a=max(a,e*.7*step(.02,q.a)); } gl_FragColor=vec4(k,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})); m.visible=false; m.renderOrder=2; s.add(m); return {m,t:0}; }); }
// p=자리, n=면 방향, z=크기
add(kind,p,n,z,life){ const q=this.L.reduce((a,b)=>b.t<a.t?b:a), U=q.m.material.uniforms, X=pix(); q.t=q.T=life; q.k=kind; U.m.value=X[kind]; U.c.value.set(kind==='frost'?0xdfeef7:0x0b0908); q.m.position.set(p[0]+n[0]*.006,p[1]+n[1]*.006,p[2]+n[2]*.006); q.m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...n)); q.m.rotateZ(rnd(6.3)); q.m.scale.setScalar(z); q.m.visible=true; }
step(dt,lit=1){ for(const q of this.L) if(q.t>0){ q.t-=dt; if(q.t<=0){ q.m.visible=false; continue; } const e=q.T-q.t, U=q.m.material.uniforms; U.g.value=1.15*(1-Math.exp(-e*(q.k==='frost'?6:5))); U.o.value=Math.min(1,q.t/(q.k==='frost'?2.2:3))*(q.k==='frost'?.95:.85); U.h.value=q.k==='soot'?Math.max(0,1-e/1.6):0; if(q.k==='frost') U.c.value.setRGB(.74*lit,.85*lit,.92*lit); } }
free(){ for(const q of this.L){ this.s.remove(q.m); q.m.geometry.dispose(); q.m.material.dispose(); } }
}
// 진짜 얼음: 맑고, 속에 금과 기포가 있고, 뒤쪽 풍경이 꺾여 비침
export function iceMat(){ const m=new T.MeshStandardMaterial({color:0xb8c8d0,roughness:.05,metalness:0,transparent:true,opacity:1,envMapIntensity:1.3,side:T.DoubleSide}); m.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;\n#ifdef USE_INSTANCING\nvO+=vec3(instanceMatrix[3].xz*7.,instanceMatrix[3].y);\n#endif'); s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vO; float h3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); } float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec3 wob=vec3(n3(vO*vec3(5.,3.,5.)),n3(vO*vec3(5.,3.,5.)+9.),n3(vO*vec3(5.,3.,5.)+21.))-.5; normal=normalize(normal+wob*.42);`).replace('#include <opaque_fragment>',`float cr=smoothstep(.035,.0,abs(n3(vO*vec3(3.4,1.7,3.4)+3.)-.5))*.55+smoothstep(.72,.95,n3(vO*23.))*.25, fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2), fg=smoothstep(.55,.0,vO.y);
#ifdef ENVMAP_TYPE_PMREM
vec3 rf=refract(-normalize(vViewPosition),normal,.76); rf=inverseTransformDirection(rf,viewMatrix); vec3 back=textureLod(envMap,envMapRotation*rf,2.).rgb*envMapIntensity; outgoingLight=outgoingLight*.55+back*vec3(.74,.88,.96)*.30*(1.-fr);
#endif
outgoingLight+=vec3(.50,.62,.68)*cr*.5; diffuseColor.a=clamp(.20+fr*.55+cr*.42+fg*.22,0.,.94);
#include <opaque_fragment>`); }; return m; }
// 얼음 결정 모양: 여섯 모 기둥이 비스듬히 잘려 뾰족해짐
export function iceGeo(){ const P=[], n=6, R=i=>{ const a=i/n*6.2832; return [Math.cos(a),Math.sin(a)*.82]; }, y=i=>.58+.16*Math.sin(i*2.1+1), tip=[.22,1,-.1]; for(let i=0;i<n;i++){ const a=R(i), b=R(i+1), ya=y(i), yb=y((i+1)%n), A=[a[0],0,a[1]], B=[b[0],0,b[1]], C1=[b[0]*.72,yb,b[1]*.72], D=[a[0]*.72,ya,a[1]*.72]; P.push(...A,...C1,...B,...A,...D,...C1,...D,...tip,...C1); } const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.computeVertexNormals(); return g; }
