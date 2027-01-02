import * as T from './lib/three.js';
const N=420;
// 먼지·불꽃·파편·물방울을 한 번에 그리는 알갱이 묶음
export class Fx{
constructor(scene){
const g=new T.BufferGeometry(); this.p=new Float32Array(N*3); this.c=new Float32Array(N*4); this.s=new Float32Array(N*2); g.setAttribute('position',new T.BufferAttribute(this.p,3)); g.setAttribute('col',new T.BufferAttribute(this.c,4)); g.setAttribute('sz',new T.BufferAttribute(this.s,2)); this.g=g; this.L=Array.from({length:N},()=>({t:1,life:1})); this.i=0; this.h={value:800};
this.o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:this.h},vertexShader:'attribute vec4 col; attribute vec2 sz; uniform float h; varying vec4 vC; varying float vK; void main(){ vC=col; vK=sz.y; vec4 p=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=min(180.,sz.x*h/max(.2,-p.z)); }',fragmentShader:'varying vec4 vC; varying float vK; void main(){ vec2 u=gl_PointCoord-.5; float d=length(u)*2., a; if(vK<.5) a=pow(max(0.,1.-d),1.4)*.8; else if(vK<1.5) a=smoothstep(1.,.2,d)+smoothstep(.35,0.,d); else a=step(max(abs(u.x+u.y*.6),abs(u.y-u.x*.35)),.32); if(a*vC.a<.01) discard; gl_FragColor=vec4(vC.rgb,min(1.,a)*vC.a); }'})); this.o.frustumCulled=false; this.o.renderOrder=5; scene.add(this.o);
}
// 알갱이 하나. k: 0 연기, 1 불꽃, 2 조각
add(x,y,z,vx,vy,vz,size,life,color,k=0,grow=0,grav=0,alpha=1){ const q=this.L[this.i]; this.i=(this.i+1)%N; Object.assign(q,{x,y,z,vx,vy,vz,size,life,t:0,color,k,grow,grav,alpha}); }
burst(x,y,z,n,o){ for(let i=0;i<n;i++){ const a=Math.random()*6.283, v=o.v*(.4+Math.random()*.8); this.add(x+(Math.random()-.5)*(o.w||.1),y+Math.random()*(o.h||.05),z+(Math.random()-.5)*(o.w||.1),Math.cos(a)*v,(o.up||1)*(.4+Math.random()),Math.sin(a)*v,o.size*(.6+Math.random()*.8),o.life*(.6+Math.random()*.6),Array.isArray(o.color[0])?o.color[i%o.color.length]:o.color,o.k||0,o.grow||0,o.g||0,o.alpha||1); } }
update(dt){ this.L.forEach((q,i)=>{ if(q.t<q.life){ q.t+=dt; q.vy-=q.grav*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt; if(q.grav&&q.y<.012){ q.y=.012; q.vy*=-.35; q.vx*=.6; q.vz*=.6; } if(!q.grav){ const d=Math.exp(-2.6*dt); q.vx*=d; q.vz*=d; q.vy*=d; } const k=Math.max(0,1-q.t/q.life); this.p.set([q.x,q.y,q.z],i*3); this.c.set([...q.color,q.alpha*(q.k===2?Math.min(1,k*3):k)],i*4); this.s[i*2]=q.size*(1+q.grow*(1-k))*(q.k===1?k:1); this.s[i*2+1]=q.k; } else this.s[i*2]=0; }); for(const n of['position','col','sz']) this.g.attributes[n].needsUpdate=true; }
}

// 드리프트로 바닥에 남는 두 줄 미끄럼 자국. 정해진 칸을 돌려 쓰고 4초쯤 지나면 옅어짐
const M=160; export class Skids{
constructor(scene){ const g=new T.BufferGeometry(), ix=[]; this.p=new Float32Array(M*12); this.a=new Float32Array(M*4); this.t=new Float32Array(M).fill(9); for(let i=0;i<M;i++){ const k=i*4; ix.push(k,k+1,k+2,k+1,k+3,k+2); } g.setIndex(ix); g.setAttribute('position',new T.BufferAttribute(this.p,3)); g.setAttribute('al',new T.BufferAttribute(this.a,1)); this.g=g; this.i=0; this.was=null; this.o=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'attribute float al; varying float v; void main(){ v=al; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',fragmentShader:'varying float v; void main(){ if(v<.01) discard; gl_FragColor=vec4(.05,.04,.035,v); }'})); this.o.frustumCulled=false; this.o.renderOrder=3; scene.add(this.o); }
clear(){ this.t.fill(9); this.a.fill(0); this.was=null; this.g.attributes.al.needsUpdate=true; }
draw(dt,on,g){
let live=false; for(let i=0;i<M;i++) if(this.t[i]<4.2){ live=true; this.t[i]+=dt; const v=.42*Math.min(1,Math.max(0,(4.2-this.t[i])/2)); this.a.fill(v,i*4,i*4+4); } if(live) this.g.attributes.al.needsUpdate=true;
if(!on){ this.was=null; return; } const s=g.speed||1, px=-g.vz/s, pz=g.vx/s, y=g.y+.012, now=[-1,1].map(d=>[g.x+px*d*.1,y,g.z+pz*d*.1]); if(!this.was||Math.abs(this.was[0][1]-y)>.05){ this.was=now; return; } if(Math.hypot(now[0][0]-this.was[0][0],now[0][2]-this.was[0][2])<.07) return;
now.forEach((q,n)=>{ const b=this.was[n], i=this.i, w=.026; this.i=(i+1)%M; this.p.set([b[0]-px*w,b[1],b[2]-pz*w,b[0]+px*w,b[1],b[2]+pz*w,q[0]-px*w,q[1],q[2]-pz*w,q[0]+px*w,q[1],q[2]+pz*w],i*12); this.t[i]=0; }); this.was=now; this.g.attributes.position.needsUpdate=true;
}
}
