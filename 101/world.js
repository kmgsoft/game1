// 부서지는 세상: 물건은 덩어리들의 묶음. 맞은 덩어리만 쪼개 떼어내고, 받침이 끊기면 남은 쪽이 무너짐
import * as T from './lib/lib.js';
import {shatter,measure,bound,sub,add,dot,len} from './cut.js';
import {MAT,mats,mesh} from './look.js';
const {RAPIER}=T, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), V=(x,y,z)=>({x,y,z}), Q=new T.Quaternion(), A=new T.Vector3(), M4=new T.Matrix4(), ONE=new T.Vector3(1,1,1);
export const LIM={junk:130,bit:700};
// 덩어리 하나 만들기: 면, 재료, 겉색, 속색
export function chunk(F,mat='plas',col='#ccc',ic,o={}){ const m=measure(F), [a,b]=bound(F); return {F,mat,col,ic:ic||(MAT[mat].inn?'#d9b98c':col),v:m.v,c:m.c,a,b,dm:0,...o}; }
const near=(c,p)=>{ let s=0; for(let k=0;k<3;k++){ const d=p[k]<c.a[k]?c.a[k]-p[k]:p[k]>c.b[k]?p[k]-c.b[k]:0; s+=d*d; } return Math.sqrt(s); }, big=c=>Math.max(c.b[0]-c.a[0],c.b[1]-c.a[1],c.b[2]-c.a[2]);
export class World{
constructor(scene,say){ this.scene=scene; this.say=say; this.list=new Set(); this.things=[]; this.junk=[]; this.byCol=new Map(); this.statics=[]; this.t=0; this.acc=0; this.grav=-11; this.phys=new RAPIER.World(V(0,this.grav,0)); this.bits=new Bits(this); this.fx=new Smoke(scene); this.crackM=new T.MeshBasicMaterial({map:crack(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}); this.crackG=new T.PlaneGeometry(1,1); this.later=[]; }
// 안 부서지는 바닥·천장·바깥벽
slab(w,h,d,x,y,z,mat,ry=0){ const b=this.phys.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x,y,z)); const c=this.phys.createCollider(RAPIER.ColliderDesc.cuboid(w/2,h/2,d/2).setFriction(.8),b); this.byCol.set(c.handle,{hard:true}); if(mat){ const g=new T.BoxGeometry(w,h,d), p=g.attributes.position, n=g.attributes.normal, u=g.attributes.uv; for(let i=0;i<p.count;i++){ if(Math.abs(n.getY(i))>.5) u.setXY(i,p.getX(i),p.getZ(i)); else if(Math.abs(n.getX(i))>.5) u.setXY(i,p.getZ(i),p.getY(i)); else u.setXY(i,p.getX(i),p.getY(i)); } const m=new T.Mesh(g,mat); m.position.set(x,y,z); m.receiveShadow=true; this.scene.add(m); this.statics.push(m); } return b; }
// 물건 놓기. loose=들썩이는 것, 아니면 바닥(또는 anchor)에 붙어 있음
put(d,x,y,z,ry=0){
const O={name:d.name,price:d.price||0,v:0,done:false,bonus:d.bonus,fxs:d.fx,anchor:d.loose?null:d.anchor||(c=>c.a[1]<.03),solid:d.solid,ox:x,oy:y,oz:z,cost:0}; for(const c of d.parts) O.v+=c.v; const lo=Math.min(...d.parts.map(c=>c.a[1])), hi=Math.max(...d.parts.map(c=>c.b[1])); O.lo=lo; O.hi=hi; O.stand=!d.loose&&!d.anchor; O.parts=d.parts; O.size=Math.max(hi-lo,...[0,2].map(k=>Math.max(...d.parts.map(c=>c.b[k]))-Math.min(...d.parts.map(c=>c.a[k]))));
const B=this.body(d.parts.map(c=>({...c})),O,V(x,y,z),Q.setFromAxisAngle(A.set(0,1,0),ry).clone(),!d.loose); if(d.loose) B.rb.sleep(); O.main=B; O.b=B; if(!d.bonus) this.things.push(O); return O;
}
// 덩어리 묶음 하나를 실제 몸으로
body(L,O,p,q,fixed,v,w){
const D=(fixed?RAPIER.RigidBodyDesc.fixed():RAPIER.RigidBodyDesc.dynamic()).setTranslation(p.x,p.y,p.z).setRotation({x:q.x,y:q.y,z:q.z,w:q.w}); if(!fixed) D.setLinearDamping(.12).setAngularDamping(.5); const rb=this.phys.createRigidBody(D), B={L,O,rb,fixed,born:this.t,pv:null,hurt:0,vol:0}; this.shape(B,L); if(!fixed){ if(v) rb.setLinvel(v,true); if(w) rb.setAngvel(w,true); } this.skin(B); this.list.add(B); return B;
}
shape(B,L){ for(const c of L){ if(c.nc) continue; const P=[], k=.985, s=new Set(); for(const f of c.F) for(const q of f.p){ const h=q[0].toFixed(4)+q[1].toFixed(4)+q[2].toFixed(4); if(s.has(h)) continue; s.add(h); P.push(c.c[0]+(q[0]-c.c[0])*k,c.c[1]+(q[1]-c.c[1])*k,c.c[2]+(q[2]-c.c[2])*k); } const m=MAT[c.mat]; let d=null; try{ d=RAPIER.ColliderDesc.convexHull(new Float32Array(P)); }catch{} if(!d) d=RAPIER.ColliderDesc.cuboid(...[0,1,2].map(i=>Math.max(.004,(c.b[i]-c.a[i])/2*k))).setTranslation(...[0,1,2].map(i=>(c.a[i]+c.b[i])/2)); const col=this.phys.createCollider(d.setDensity(m.den*(c.dn||1)).setFriction(.75).setRestitution(m.spark?.22:.12),B.rb); c.h=col; this.byCol.set(col.handle,{B,c}); } }
// 그림 다시 만들기
skin(B){ if(B.mesh){ this.scene.remove(B.mesh); B.mesh.geometry.dispose(); } B.mesh=mesh(B.L); B.vol=B.L.reduce((s,c)=>s+c.v,0); this.scene.add(B.mesh); this.pose(B); }
pose(B){ const p=B.rb.translation(), q=B.rb.rotation(); B.mesh.position.set(p.x,p.y,p.z); B.mesh.quaternion.set(q.x,q.y,q.z,q.w); }
uncol(c){ if(c.h){ this.byCol.delete(c.h.handle); this.phys.removeCollider(c.h,true); c.h=null; } }
kill(B){ if(B.dead) return; B.dead=true; for(const c of B.L) if(c.h) this.byCol.delete(c.h.handle); this.phys.removeRigidBody(B.rb); this.scene.remove(B.mesh); B.mesh.geometry.dispose(); this.list.delete(B); }
toL(B,p){ A.set(p[0],p[1],p[2]).sub(B.mesh.position).applyQuaternion(Q.copy(B.mesh.quaternion).invert()); return [A.x,A.y,A.z]; }
toW(B,p){ A.set(p[0],p[1],p[2]).applyQuaternion(B.mesh.quaternion).add(B.mesh.position); return [A.x,A.y,A.z]; }
dirL(B,d){ A.set(d[0],d[1],d[2]).applyQuaternion(Q.copy(B.mesh.quaternion).invert()); return [A.x,A.y,A.z]; }
// 눈에서 쏜 선이 처음 닿는 곳
ray(o,d,max=60,skip){ const h=this.phys.castRayAndGetNormal(new RAPIER.Ray(V(...o),V(...d)),max,true,undefined,undefined,undefined,undefined,skip); if(!h) return null; const e=this.byCol.get(h.collider.handle)||{hard:true}, t=h.timeOfImpact; return {t,p:[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t],n:[h.normal.x,h.normal.y,h.normal.z],B:e.B,c:e.c}; }
// 한 대. p=맞은 자리, d=치는 방향, R=반지름, w=힘, f=날리는 힘. 깨진 덩어리 수를 돌려줌
hit(p,d,R,w,f=1,src='hit'){
const S=this.around(p,R); let n=0; for(const B of S) if(!B.dead) n+=this.harm(B,p,d,R,w,f,src); return n;
}
// 물건 하나에 힘 주기
harm(B,p,d,R,w,f,src){
const P=this.toL(B,p), O=B.O, out=new Set(), brk=[]; let hard=null, hb=0; for(const c of B.L){ const r=near(c,P); if(r>R) continue; const m=MAT[c.mat], g=w*(1-.55*r/R); c.dm+=g; if(c.v>hb){ hb=c.v; hard=m; } if(c.dm>=m.hp*(c.hp||1)) brk.push(c); }
if(!hard) return 0; const wp=p; if(!brk.length){ this.say('thump',{p:wp,m:hard,w}); if(src==='hit') this.scar(B,P,this.dirL(B,d),R); if(hard.spark) this.bits.spark(wp,d,5); if(!B.fixed){ const M=Math.max(.05,B.rb.mass()), k=Math.min(4,w*1.6*f/Math.sqrt(M)); B.rb.applyImpulseAtPoint(V(d[0]*k*M,(d[1]*.4+.35)*k*M,d[2]*k*M),V(...wp),true); } return 0; }
// 한 대에 새로 쪼개는 덩어리 수를 묶어 둠. 안 그러면 큰 나무 같은 게 수천 조각으로 불어남
brk.sort((a,b)=>near(a,P)-near(b,P)); let cuts=src==='fall'?4:9; if(B.L.length>O.parts.length+90) cuts=2; const free=[]; for(const c of brk){ out.add(c); const m=MAT[c.mat], z=big(c), S=c.b.map((q,k)=>q-c.a[k]); if(z<R*.75||c.nc){ if(m.brit&&z>.05) this.split(c,P,R,m,5).forEach(q=>free.push(q)); else free.push(c); continue; } if(cuts--<=0){ if(src==='fall'||c.v>.02){ out.delete(c); c.dm*=.6; } else free.push(c); continue; } const K=this.split(c,P,R,m); c.kids=[]; for(const q of K){ const l=len(sub(q.c,P)); if(m.brit?(z<1.7||l<R*3):l<R*.95||near(q,P)<R*.22) free.push(q); else c.kids.push(q); } if(!K.length) free.push(c); }
if(!free.length&&brk.length){ const c=brk[0]; if(c.kids?.length){ let j=0; c.kids.forEach((k,i)=>{ if(len(sub(k.c,P))<len(sub(c.kids[j].c,P))) j=i; }); free.push(...c.kids.splice(j,1)); } }
const stay=[]; for(const c of B.L){ if(!out.has(c)) stay.push(c); else if(c.kids) for(const k of c.kids) stay.push(k); }
const lv=B.fixed?V(0,0,0):B.rb.linvel(), av=B.fixed?V(0,0,0):B.rb.angvel(), pos=B.rb.translation(), rot=B.rb.rotation(), W0=free.map(c=>[c,this.toW(B,c.c)]); const loud=[...new Set(brk.map(c=>c.mat))];
this.say('break',{p:wp,mats:loud,n:brk.length,v:free.reduce((s,c)=>s+c.v,0),w}); const du=brk.find(c=>MAT[c.mat].dust); if(du) this.fx.puff(wp,MAT[du.mat].dust,Math.min(1.6,.35+R*2),Math.min(8,2+brk.length)); if(brk.some(c=>MAT[c.mat].spark)) this.bits.spark(wp,d,9);
this.regroup(B,stay,out,P,d,lv,av);
for(const [c,q] of W0){ const o=[q[0]-wp[0],q[1]-wp[1],q[2]-wp[2]], l=len(o)||1, k=f*(1.2+w*.35)*rnd(.6,1.25), v=[lv.x+d[0]*k*1.5+o[0]/l*k*.9,lv.y+d[1]*k*.6+Math.abs(o[1]/l)*k*.6+k*.75,lv.z+d[2]*k*1.5+o[2]/l*k*.9]; this.scrap(c,O,pos,rot,q,v); }
this.wake(wp,R+.9); this.judge(O,wp); return brk.length;
}
// 맞은 자리 둘레는 잘게, 멀리는 크게 쪼갬
split(c,P,R,m,n0){ const S=c.b.map((q,k)=>Math.max(1e-4,q-c.a[k])), z=Math.max(...S), n=n0||Math.round(m.n*Math.min(1.5,.6+z/R*.18)), s=[], at=[0,1,2].map(k=>Math.min(c.b[k],Math.max(c.a[k],P[k]))), g=[1,1,1]; if(m.grain&&z>S.slice().sort((a,b)=>b-a)[1]*1.3) g[S.indexOf(z)]=1/m.grain; for(let i=0;i<n;i++) s.push([0,1,2].map(k=>i<n*.68?Math.min(c.b[k],Math.max(c.a[k],at[k]+(Math.random()+Math.random()-1)*R*1.25)):rnd(c.a[k],c.b[k]))); return shatter(c.F,s,g).map(F=>{ const o={...chunk(F,c.mat,c.col,c.ic),inn:c.inn,hp:(c.hp||1)*.8,dn:c.dn,h:null}; return o; }).filter(q=>q.v>1e-9); }
// 남은 덩어리를 이어진 것끼리 묶고, 못 버티는 쪽은 떨어뜨림
regroup(B,stay,out,P,d,lv,av){
for(const c of out) this.uncol(c); const O=B.O; if(!stay.length){ this.kill(B); return; } const G=this.groups(stay), pos=B.rb.translation(), rot=B.rb.rotation(); let keep=[], fall=[]; if(B.fixed) for(const g of G) (g.some(c=>O.anchor(c))?keep:fall).push(g); else{ G.sort((a,b)=>b.length-a.length); keep=[G[0]]; fall=G.slice(1); }
if(B.fixed&&O.stand){ const K=[]; for(const g of keep){ const y=this.weak(g,O,P[1]); if(y===null) K.push(g); else{ const up=g.filter(c=>c.c[1]>y&&!O.anchor(c)||c.a[1]>y-.02), dn=g.filter(c=>!up.includes(c)); if(dn.length) K.push(...this.groups(dn)); if(up.length) fall.push(...this.groups(up)); } } keep=K; }
const L=keep.flat(), S=new Set(L); for(const c of stay) if(!S.has(c)&&c.h) this.uncol(c); if(!L.length) this.kill(B); else{ B.L=L; const nw=L.filter(c=>!c.h&&!c.nc); this.shape(B,nw); this.skin(B); }
for(const g of fall){ const vol=g.reduce((s,c)=>s+c.v,0); if(g.length===1&&(g[0].nc||big(g[0])<.05)){ const q=g[0], w=[pos.x+q.c[0],pos.y+q.c[1],pos.z+q.c[2]]; A.set(...q.c).applyQuaternion(Q.set(rot.x,rot.y,rot.z,rot.w)); this.scrap(q,O,pos,rot,[A.x+pos.x,A.y+pos.y,A.z+pos.z],[lv.x,lv.y,lv.z]); continue; } for(const c of g) c.nc=c.nc&&g.length>1; const N=this.body(g,O,pos,Q.set(rot.x,rot.y,rot.z,rot.w).clone(),false,V(lv.x+d[0]*.5,lv.y,lv.z+d[2]*.5),V(av.x+d[2]*.5+rnd(-.2,.2),av.y,av.z-d[0]*.5+rnd(-.2,.2))); this.junk.push(N); }
}
groups(L){ const e=.006, n=L.length, seen=new Uint8Array(n), R=[]; for(let i=0;i<n;i++){ if(seen[i]) continue; const g=[], st=[i]; seen[i]=1; while(st.length){ const a=L[st.pop()]; g.push(a); for(let j=0;j<n;j++) if(!seen[j]){ const b=L[j]; if(a.a[0]<b.b[0]+e&&b.a[0]<a.b[0]+e&&a.a[1]<b.b[1]+e&&b.a[1]<a.b[1]+e&&a.a[2]<b.b[2]+e&&b.a[2]<a.b[2]+e){ seen[j]=1; st.push(j); } } } R.push(g); } return R; }
// 어느 높이가 너무 약해졌는지 봄: 남은 굵기가 적거나 무게중심이 받침 밖이면 그 높이를 돌려줌
weak(g,O,y0){ const H=O.hi-O.lo; if(H<.25) return null; for(const y of[y0,O.lo+H*.07,O.lo+H*.3,O.lo+H*.55]){ if(y>O.hi-.05) continue; let a=0,a0=0,x1=1e9,x2=-1e9,z1=1e9,z2=-1e9,m=0,mx=0,mz=0; for(const c of O.parts) if(c.a[1]<y&&c.b[1]>y) a0+=c.v/(c.b[1]-c.a[1]); for(const c of g){ if(c.a[1]<y&&c.b[1]>y){ a+=c.v/(c.b[1]-c.a[1]); x1=Math.min(x1,c.a[0]); x2=Math.max(x2,c.b[0]); z1=Math.min(z1,c.a[2]); z2=Math.max(z2,c.b[2]); } if(c.c[1]>y){ const w=c.v*MAT[c.mat].den; m+=w; mx+=c.c[0]*w; mz+=c.c[2]*w; } } if(m<1e-6) continue; mx/=m; mz/=m; if(a<a0*(this.fine?.46:.32)||mx<x1||mx>x2||mz<z1||mz>z2) return y; } return null; }
// 떨어져 나온 조각: 아주 작으면 가벼운 알갱이, 크면 진짜 물체
scrap(c,O,pos,rot,q,v){ const z=big(c), full=this.junk.length/LIM.junk; if(z<(this.fine||.07)*(full>1.3?3.2:full>.9?2:1)||c.nc){ this.bits.add(q,v,c,z); return; } c.nc=false; const B=this.body([c],O,pos,Q.set(rot.x,rot.y,rot.z,rot.w).clone(),false,V(...v),V(rnd(-9,9),rnd(-9,9),rnd(-9,9))); this.junk.push(B); }
// 주변에 잠든 것들 깨우기 (받치던 게 없어졌을 수 있음)
wake(p,r){ for(const B of this.around(p,r+1.2)) if(!B.fixed) B.rb.wakeUp(); }
// 어떤 자리 둘레의 물체들 (찾는 도중에는 물리를 건드리면 안 돼서 먼저 모아 둠)
around(p,r){ const S=new Set(); this.phys.intersectionsWithShape(V(...p),V4,new RAPIER.Ball(r),c=>{ S.add(c.handle); return true; }); const L=new Set(); for(const h of S){ const e=this.byCol.get(h); if(e?.B) L.add(e.B); } return L; }
// 절반쯤 부서졌으면 이 물건은 끝
judge(O,p){ if(O.done) return; let m=0; for(const B of this.list) if(B.O===O&&B.vol>m) m=B.vol; O.left=m/O.v; if(O.left<(O.size>1.2?.76:.64)){ O.done=true; this.say('done',{O,p}); if(O.fxs) this.later.push({t:.02,f:()=>this.magic(O.fxs,p,O)}); } }
// 물건마다 터지는 재미
magic(k,p,O){ const b=this.bits, f=this.fx; if(k==='water') this.later.push(...Array.from({length:26},(_,i)=>({t:i*.05,f:()=>b.water(p,3)}))); else if(k==='spark'){ b.spark(p,[0,1,0],24); f.puff(p,'#444',.5,4); } else if(k==='paper') b.paper(p,26); else if(k==='money') b.paper(p,34,'#6fae72'); else if(k==='feather') b.paper(p,30,'#ffffff'); else if(k==='fog') this.later.push(...Array.from({length:22},(_,i)=>({t:i*.06,f:()=>f.puff([p[0]+rnd(-.3,.3),p[1],p[2]+rnd(-.3,.3)],'#f4f8fa',.9,2,1.4)}))); else if(k==='beans') b.beans(p); else if(k==='boom2'){ this.later.push({t:.1,f:()=>this.boom(p,.75,4)}); } else if(k==='boom'){ this.later.push({t:.12,f:()=>this.boom(p,2.4,7)}); } this.say('magic',{k,p}); }
// 폭발: 거리에 따라 다 부수고 날림
boom(p,R,w){ this.say('boom',{p,R}); this.fx.fire(p,R); this.bits.spark(p,[0,1,0],40); const S=this.around(p,R); let n=0; for(const B of [...S].sort((a,b)=>b.vol-a.vol)){ if(B.dead) continue; const c=B.L.reduce((m,q)=>near(q,this.toL(B,p))<near(m,this.toL(B,p))?q:m,B.L[0]), w0=this.toW(B,c.c), o=[w0[0]-p[0],w0[1]-p[1]+.25,w0[2]-p[2]], l=len(o)||1, d=o.map(q=>q/l); if(n++<26) this.harm(B,p,d,R*.72,w*(1-.5*Math.min(1,l/R)),1.6,'boom'); if(!B.dead&&!B.fixed){ const v=B.rb.linvel(), k=6*(1-.6*Math.min(1,l/R)); B.rb.setLinvel(V(v.x+d[0]*k,v.y+d[1]*k+2,v.z+d[2]*k),true); } } }
// 안 깨졌을 때 남는 금
scar(B,P,d,R){ let h=null; const o=add(P,d,-.5); let n=null, t=1e9; for(const c of B.L) if(near(c,P)<.03) for(const f of c.F){ const k=dot(f.n,d); if(k>-.05) continue; const q=Math.abs(dot(f.n,sub(P,f.p[0]))); if(q<t){ t=q; n=f.n; } } if(!n||t>.03) return; const m=new T.Mesh(this.crackG,this.crackM); m.position.set(...add(P,n,.002)); m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),A.set(...n)); m.rotateZ(rnd(6)); m.scale.setScalar(Math.min(R*2.2,B.O.size*.6)); B.mesh.add(m); if(B.mesh.children.length>5) B.mesh.remove(B.mesh.children[0]); }
// 시작 전에 물건들을 제자리에 앉힘 (이때는 안 깨짐)
settle(){ const S=[...this.list].filter(B=>!B.fixed); for(const B of S) B.rb.wakeUp(); for(let i=0;i<70;i++){ this.phys.step(); for(const B of S){ const v=B.rb.linvel(), l=Math.hypot(v.x,v.y,v.z); if(l>.6) B.rb.setLinvel(V(v.x*.6/l,v.y*.6/l,v.z*.6/l),true); if(i<40){ const w=B.rb.angvel(); B.rb.setAngvel(V(w.x*.5,w.y*.5,w.z*.5),true); } } } for(const B of S){ this.pose(B); B.rb.setLinvel(V(0,0,0),false); B.rb.setAngvel(V(0,0,0),false); B.rb.sleep(); B.pv=null; } }
// 시간 흐르기
step(dt){
this.t+=dt; this.acc=Math.min(.034,this.acc+dt); while(this.acc>=1/60){ this.acc-=1/60; this.phys.timestep=1/60; this.phys.step(); this.crash(); }
for(const B of this.list) if(!B.fixed&&!B.rb.isSleeping()){ this.pose(B); if(B.mesh.position.y<-12){ this.kill(B); this.judge(B.O,[B.mesh.position.x,0,B.mesh.position.z]); } }
for(const e of this.later) e.t-=dt; if(this.later.length){ const go=this.later.filter(e=>e.t<=0); this.later=this.later.filter(e=>e.t>0); go.forEach(e=>e.f()); } this.bits.step(dt); this.fx.step(dt); this.sweep(dt);
}
// 떨어지거나 세게 부딪힌 물건은 또 깨짐
crash(){
let n=0; for(const B of [...this.list]){ if(B.fixed||B.dead) continue; if(B.rb.isSleeping()){ B.pv=null; continue; } const v=B.rb.linvel(); if(B.pv){ const dv=Math.hypot(v.x-B.pv.x,v.y-B.pv.y-this.grav/60,v.z-B.pv.z); if(dv>1.3&&this.t-B.born>.08){ const m=MAT[B.L[0].mat], p=B.rb.worldCom(); if(this.t-B.hurt>.2&&this.t>.6){ this.say('bump',{p:[p.x,p.y,p.z],m,dv,v:B.vol}); const need=m.brit?2.4:B.L.length>1?3.6:6.2; if(dv>need&&n<1&&this.junk.length<LIM.junk*1.6&&(B.L.length>1||B.vol>.004||m.brit&&B.vol>.0002)){ n++; B.hurt=this.t; this.pose(B); let lo=null,ly=1e9; for(const c of B.L){ const w=this.toW(B,c.c); if(w[1]<ly){ ly=w[1]; lo=w; } } const z=Math.max(.12,B.O.size*.28); this.harm(B,lo,[0,.2,0],z,dv*.62,.5,'fall'); if(B.dead) continue; } } } } B.pv={x:v.x,y:v.y,z:v.z}; }
}
// 너무 많아지면 오래된 작은 조각부터 스르르 치움
sweep(dt){ this.junk=this.junk.filter(B=>!B.dead); let over=this.junk.length-LIM.junk; if(over>0){ const hard=over>LIM.junk*.5; for(const B of this.junk){ if(over<=0) break; if(B.fade){ over--; continue; } if(!B.O.done&&B.vol>B.O.v*.2) continue; if(this.t-B.born>(hard?.25:1.2)&&(B.vol<.03||hard)){ B.fade=1; over--; } } } for(const B of this.junk) if(B.fade){ B.fade-=dt*2.2; if(B.fade<=0) this.kill(B); else B.mesh.scale.setScalar(Math.max(.01,B.fade)); } }
clear(){ for(const B of [...this.list]) this.kill(B); for(const m of this.statics){ this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); m.dispose?.(); } this.bits.free(); this.fx.free(); this.crackG.dispose(); this.crackM.map.dispose(); this.crackM.dispose(); this.phys.free(); }
}
const V4={x:0,y:0,z:0,w:1};
// 금 간 무늬
function crack(){ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.strokeStyle='#000c'; g.lineCap='round'; for(let i=0;i<11;i++){ let a=i/11*6.28+rnd(.5), x=64,y=64; g.lineWidth=rnd(1.4,3); g.beginPath(); g.moveTo(x,y); for(let j=0;j<5;j++){ a+=rnd(-.6,.6); x+=Math.cos(a)*rnd(5,14); y+=Math.sin(a)*rnd(5,14); g.lineTo(x,y); } g.stroke(); } const r=g.createRadialGradient(64,64,0,64,64,18); r.addColorStop(0,'#000a'); r.addColorStop(1,'#0000'); g.fillStyle=r; g.fillRect(0,0,128,128); return new T.CanvasTexture(c); }
// 작은 알갱이 수백 개를 한 번에 그림: 유리 가루, 자판, 종이, 물, 불똥
class Bits{
constructor(W){ this.W=W; const mk=(g,m,n)=>{ const I=new T.InstancedMesh(g,m,n); I.frustumCulled=false; I.instanceMatrix.setUsage(T.DynamicDrawUsage); I.setColorAt(0,new T.Color(1,1,1)); I.count=n; for(let i=0;i<n;i++) I.setMatrixAt(i,Z0); W.scene.add(I); return {I,n,k:0,P:Array(n).fill(null)}; }; const s=new T.TetrahedronGeometry(.62), b=new T.BoxGeometry(1,1,1); this.S={shard:mk(s,new T.MeshStandardMaterial({roughness:.5,envMapIntensity:.6}),LIM.bit),box:mk(b,new T.MeshStandardMaterial({roughness:.5,envMapIntensity:.5}),500),glass:mk(s,new T.MeshStandardMaterial({roughness:.05,transparent:true,opacity:.55,envMapIntensity:1.6,color:0xd8f0f4}),500),paper:mk(new T.PlaneGeometry(1,1.35),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.9}),160),glow:mk(b,new T.MeshBasicMaterial({toneMapped:false}),160),drop:mk(new T.IcosahedronGeometry(.5,1),new T.MeshStandardMaterial({roughness:.05,transparent:true,opacity:.6,envMapIntensity:1.5}),200)}; this.S.shard.I.castShadow=false; this.c=new T.Color(); this.q=new T.Quaternion(); this.e=new T.Euler(); }
one(k,p,v,s,col,o={}){ const S=this.S[k], i=S.k; S.k=(i+1)%S.n; S.P[i]={x:p[0],y:p[1],z:p[2],vx:v[0],vy:v[1],vz:v[2],s,rx:rnd(6),ry:rnd(6),rz:rnd(6),w:rnd(-14,14),w2:rnd(-14,14),life:1e9,rest:false,...o}; S.I.setColorAt(i,this.c.set(col)); S.I.instanceColor.needsUpdate=true; }
add(p,v,c,z){ if(c.nc){ const s=c.b.map((q,k)=>Math.max(.002,q-c.a[k])); this.one('box',p,v.map(q=>q*rnd(.7,1.5)),s,c.col); return; } const n=z>.045?3:2, r=Math.cbrt(c.v)*1.1+.004; for(let i=0;i<n;i++) this.one(c.mat==='glass'?'glass':'shard',p.map(q=>q+rnd(-r,r)),v.map(q=>q*rnd(.6,1.6)+rnd(-.7,.7)),[r*rnd(.6,1.5),r*rnd(.5,1.2),r*rnd(.4,1)],Math.random()<.5?c.ic:c.col); }
spark(p,d,n){ for(let i=0;i<n;i++) this.one('glow',p,[rnd(-3,3)-d[0]*2,rnd(.5,4),rnd(-3,3)-d[2]*2],[.008,.008,.035],['#fff2b0','#ffc24a','#ff8a2a'][i%3],{life:rnd(.2,.6),fly:1}); }
paper(p,n,col){ for(let i=0;i<n;i++) this.one('paper',p.map(q=>q+rnd(-.1,.1)),[rnd(-2,2),rnd(1.5,4.5),rnd(-2,2)],[.15,.15,1],col||['#ffffff','#f4f1e6','#e8eef8'][i%3],{leaf:1}); }
water(p,n){ for(let i=0;i<n;i++) this.one('drop',p,[rnd(-1.3,1.3),rnd(1.5,3.6),rnd(-1.3,1.3)],[.05,.05,.05].map(q=>q*rnd(.6,1.5)),'#9fd8f0',{life:rnd(.8,1.6),fly:1}); }
beans(p){ for(let i=0;i<60;i++) this.one('shard',p,[rnd(-1.6,1.6),rnd(.5,3),rnd(-1.6,1.6)],[.016,.012,.012],'#3a2214'); }
step(dt){
const W=this.W; for(const k in this.S){ const S=this.S[k]; let dirty=false; const lim=k==='glow'?99:1; for(let i=0;i<S.n;i++){ const b=S.P[i]; if(!b) continue; if(b.rest){ if((i+W.tick)%90===0){ const h=W.phys.castRay(new RAPIER.Ray(V(b.x,b.y+.02,b.z),V(0,-1,0)),.09,true); if(!h){ b.rest=false; b.vy=0; } } else continue; }
b.life-=dt; if(b.life<=0){ S.P[i]=null; S.I.setMatrixAt(i,Z0); dirty=true; continue; } if(b.leaf){ const q=Math.exp(-dt*2.2); b.vx=b.vx*q+Math.sin(W.t*3+i)*dt*2; b.vz=b.vz*q+Math.cos(W.t*2.6+i*2)*dt*2; b.vy=Math.max(-.9,b.vy-6*dt); } else b.vy+=W.grav*dt*(b.fly&&k==='glow'?.6:1);
const l=Math.hypot(b.vx,b.vy,b.vz)*dt; if(l>1e-6&&k!=='glow'){ const h=W.phys.castRayAndGetNormal(new RAPIER.Ray(V(b.x,b.y,b.z),V(b.vx*dt/l,b.vy*dt/l,b.vz*dt/l)),l+.006,true); if(h&&h.timeOfImpact>0){ const n=h.normal, d=b.vx*n.x+b.vy*n.y+b.vz*n.z; if(d<0){ const e=b.leaf?1:1.32; b.vx=(b.vx-n.x*d*e)*.6; b.vy=(b.vy-n.y*d*e)*.6; b.vz=(b.vz-n.z*d*e)*.6; } b.w*=.5; b.w2*=.5; if(k==='drop') b.life=Math.min(b.life,.12); if(n.y>.5&&Math.hypot(b.vx,b.vy,b.vz)<.5){ b.rest=true; b.y+=Math.max(0,h.timeOfImpact*(b.vy<0?0:0)); if(b.leaf){ b.rx=-Math.PI/2; b.ry=0; b.y+=.003; } } } else if(h){ b.rest=true; } }
b.x+=b.vx*dt; b.y+=b.vy*dt; b.z+=b.vz*dt; if(b.y<-8){ S.P[i]=null; S.I.setMatrixAt(i,Z0); dirty=true; continue; } if(!b.rest){ b.rx+=b.w*dt; b.rz+=b.w2*dt; } this.q.setFromEuler(this.e.set(b.rx,b.ry,b.rz)); const f=b.life<.25?b.life*4:1; M4.compose(A.set(b.x,b.y,b.z),this.q,ONE.set(b.s[0]*f,b.s[1]*f,b.s[2]*f)); S.I.setMatrixAt(i,M4); dirty=true; } if(dirty) S.I.instanceMatrix.needsUpdate=true; } W.tick=(W.tick||0)+1;
}
free(){ for(const k in this.S){ const I=this.S[k].I; this.W.scene.remove(I); I.geometry.dispose(); I.material.dispose(); I.dispose(); } }
}
const Z0=new T.Matrix4().makeScale(0,0,0);
// 먼지와 불길
class Smoke{
constructor(s){ this.s=s; this.L=[]; const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), r=g.createRadialGradient(32,32,2,32,32,32); r.addColorStop(0,'#fffc'); r.addColorStop(.5,'#fff5'); r.addColorStop(1,'#fff0'); g.fillStyle=r; g.fillRect(0,0,64,64); this.map=new T.CanvasTexture(c); for(let i=0;i<70;i++){ const m=new T.Sprite(new T.SpriteMaterial({map:this.map,transparent:true,depthWrite:false,opacity:0})); m.visible=false; s.add(m); this.L.push({m,t:0}); } this.k=0; }
puff(p,col,z=.5,n=4,life=.8,add=false){ z*=this.k0||1; for(let i=0;i<n;i++){ const o=this.L[this.k]; this.k=(this.k+1)%this.L.length; o.t=o.T=life*rnd(.7,1.4); o.z=z*rnd(.6,1.2); o.o=add?.95:.42; o.v=[rnd(-.7,.7)*z,rnd(.1,.8)*z,rnd(-.7,.7)*z]; o.m.position.set(p[0]+rnd(-.12,.12)*z,p[1]+rnd(-.05,.15)*z,p[2]+rnd(-.12,.12)*z); o.m.material.color.set(col); o.m.material.blending=add?T.AdditiveBlending:T.NormalBlending; o.m.material.rotation=rnd(6); o.m.visible=true; } }
fire(p,R){ this.puff(p,'#ffd27a',R*.9,5,.28,true); this.puff(p,'#ff7a2a',R*.8,8,.5,true); this.puff(p,'#3a3430',R*.8,10,1.5); }
step(dt){ for(const o of this.L){ if(o.t<=0) continue; o.t-=dt; if(o.t<=0){ o.m.visible=false; continue; } const q=1-o.t/o.T; o.m.position.x+=o.v[0]*dt; o.m.position.y+=o.v[1]*dt; o.m.position.z+=o.v[2]*dt; o.m.scale.setScalar(o.z*(.5+q*1.1)); o.m.material.opacity=o.o*(1-q)*(1-q*.3); } }
free(){ for(const o of this.L){ this.s.remove(o.m); o.m.material.dispose(); } this.map.dispose(); }
}
