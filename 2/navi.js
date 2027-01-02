// 길 안내: 강아지 발밑에서 지금 가야 할 곳까지 걸어갈 수 있는 길을 찾아 바닥에 초록 선으로 그림
import * as T from './lib/three.js';
const STEP=.28, MOST=130, HALF=.115;
const V=`attribute float along; varying vec2 vU; varying float vA; void main(){ vU=uv; vA=along; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const F=`uniform float t; uniform float dim; uniform float end; varying vec2 vU; varying float vA; void main(){ float x=abs(vU.x*2.-1.), p=fract(vA/.62+x*.40-t), c=smoothstep(.0,.08,p)*(1.-smoothstep(.42,.50,p)), e=1.-smoothstep(.86,1.,x), a=smoothstep(.35,1.1,vA)*smoothstep(0.,3.,end-vA+.6); vec3 g=mix(vec3(.05,.62,.18),vec3(.62,1.,.46),c); gl_FragColor=vec4(g,e*a*mix(.62,.97,c)*dim); }`;
export class Navi{
constructor(scene){
const g=this.geo=new T.BufferGeometry(), I=[]; this.pos=new Float32Array(MOST*6); this.al=new Float32Array(MOST*2); const uv=new Float32Array(MOST*4); for(let i=0;i<MOST;i++){ uv[i*4]=0; uv[i*4+2]=1; if(i<MOST-1){ const a=i*2; I.push(a,a+1,a+2,a+1,a+3,a+2); } } g.setAttribute('position',new T.BufferAttribute(this.pos,3).setUsage(35048)); g.setAttribute('along',new T.BufferAttribute(this.al,1).setUsage(35048)); g.setAttribute('uv',new T.BufferAttribute(uv,2)); g.setIndex(I);
const mat=(dim,o)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:F,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,uniforms:{t:{value:0},dim:{value:dim},end:{value:0}},...o}); this.mats=[mat(1,{}),mat(.13,{depthFunc:6})]; this.meshes=this.mats.map((m,i)=>{ const o=new T.Mesh(g,m); o.frustumCulled=false; o.renderOrder=3-i; o.visible=false; scene.add(o); return o; }); this.clear();
}
clear(){ this.P=null; this.wait=0; this.key=''; this.meshes.forEach(o=>o.visible=false); }
// 갈 곳이 바뀌거나 조금 지나면 길을 다시 찾음. 찾는 데 걸린 시간만큼 다음 찾기를 미뤄 버벅임을 막음
aim(g,W,to,dt){
const key=to?to.map(v=>Math.round(v*2)).join():''; if(!to){ this.clear(); return; } if(key!==this.key){ this.key=key; this.wait=0; } // 지금 길이 아직 곧장 보이면 다시 찾지 않음
this.wait-=dt; const Q=this.P?.[0]; if(this.wait<=0&&Q&&this.wait>-4&&W.straight(g.x,g.z,Q[0],Q[1],g.y,Q[2])){} else if(this.wait<=0){ const s=performance.now(), p=W.path(g.x,g.z,to[0],to[1],g.y,to[2]||0), ms=performance.now()-s; this.ms=ms; this.wait=Math.min(1.6,Math.max(.3,ms*.05)); if(p) this.P=[...p.slice(0,-1),[to[0],to[1],p.at(-1)[2]]]; }
const P=this.P; if(P) while(P.length>1&&(Math.hypot(P[0][0]-g.x,P[0][1]-g.z)<.5||W.straight(g.x,g.z,P[1][0],P[1][1],g.y,P[1][2]))) P.shift();
}
// 바닥 높이를 따라 띠를 깜. 꺾이는 곳은 둥글게
draw(g,W,dip,dt,on){
const P=this.P; if(!P||!on){ this.meshes.forEach(o=>o.visible=false); return; } const A=[[g.x,g.z,W.base(g.x,g.z,g.y)],...P], L=[A[0]]; for(let i=1;i<A.length-1;i++){ const a=A[i-1], b=A[i], c=A[i+1], u=Math.hypot(a[0]-b[0],a[1]-b[1])||1, v=Math.hypot(c[0]-b[0],c[1]-b[1])||1, p=Math.min(.9,u*.45)/u, q=Math.min(.9,v*.45)/v, s=[b[0]+(a[0]-b[0])*p,b[1]+(a[1]-b[1])*p], e=[b[0]+(c[0]-b[0])*q,b[1]+(c[1]-b[1])*q]; for(let k=0;k<=5;k++){ const t=k/5, w=1-t; L.push([w*w*s[0]+2*w*t*b[0]+t*t*e[0],w*w*s[1]+2*w*t*b[1]+t*t*e[1],b[2]]); } } if(A.length>1) L.push(A.at(-1)); this.line=L;
let n=0, far=0, y=A[0][2]; const pos=this.pos, al=this.al, put=(x,z,ux,uz)=>{ y=W.base(x,z,y+.1); const h=y+.045; for(let s=0;s<2;s++){ const k=s?HALF:-HALF, X=x-uz*k, Z=z+ux*k, j=(n*2+s)*3; pos[j]=X; pos[j+1]=h-dip(X,Z); pos[j+2]=Z; al[n*2+s]=far; } n++; }; let carry=0, last=null;
for(let i=0;i<L.length-1&&n<MOST;i++){ const a=L[i], b=L[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1]); if(l<1e-4) continue; const ux=(b[0]-a[0])/l, uz=(b[1]-a[1])/l; let d=carry; for(;d<=l&&n<MOST;d+=STEP){ put(a[0]+ux*d,a[1]+uz*d,ux,uz); far+=STEP; } carry=d-l; }
const ok=n>2; this.meshes.forEach(o=>o.visible=ok); if(!ok) return; this.geo.setDrawRange(0,(n-1)*6); this.geo.attributes.position.needsUpdate=true; this.geo.attributes.along.needsUpdate=true; for(const m of this.mats){ m.uniforms.t.value=(m.uniforms.t.value+dt*1.5)%1; m.uniforms.end.value=far; }
}
// 지도 위에 같은 길을 그림 (x=그림판, to=자리를 그림 칸으로 바꾸는 식)
map(x,to,w,level=()=>true){ const L=this.line; if(!L||!this.P) return; const go=()=>{ x.beginPath(); let up=true; for(const p of L){ if(!level(p[2])){ up=true; continue; } const [u,v]=to(p[0],p[1]); up?x.moveTo(u,v):x.lineTo(u,v); up=false; } x.stroke(); }; x.lineJoin=x.lineCap='round'; x.strokeStyle='#0c2a12'; x.lineWidth=w*1.8; go(); x.strokeStyle='#4cf26a'; x.lineWidth=w; go(); }
}
