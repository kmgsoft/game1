// 훔칠 것 하나와 골인 지점, 그 사이 험난한 길을 맵에 얹음. 맵(gen.js)을 지은 뒤 실제 길 찾기로 길을 정하고 그 위에 장애물을 놓음
import {World} from './sim.js'; import {OBST,low as lowOf,tall as tallOf} from './obst.js';
const C=(...v)=>v, RED=C(.80,.09,.07), WHITE=C(.90,.90,.88), YEL=C(.95,.70,.05), DARK=C(.07,.07,.08), GOLD=C(.95,.72,.18);
const seeded=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; };
// 한 자리에서 모든 칸까지의 걸음 거리 (갈 수 없으면 -1)
export function flood(W,x,z){ const D=new Float32Array(W.N).fill(-1), s=W.snap(x,z,0); if(s<0) return D; const w=W.W, Q=new Int32Array(W.N); let a=0, b=0; Q[b++]=s; D[s]=0; while(a<b){ const c=Q[a++], i=c%w; for(const n of[i?c-1:-1,i<w-1?c+1:-1,c-w,c+w]) if(n>=0&&n<W.N&&D[n]<0&&W.walk[n]&&Math.abs(W.hgt[n]-W.hgt[c])<.5){ D[n]=D[c]+.3; Q[b++]=n; } } return D; }
// 꺾인 길을 따라 일정한 거리마다 자리와 방향을 뽑음
const along=(P,from,gap,skip,tail,put)=>{ let [x,z]=from, d=0, next=skip, L=0, px=x, pz=z; for(const p of P){ L+=Math.hypot(p[0]-px,p[1]-pz); px=p[0]; pz=p[1]; } for(const p of P){ const l=Math.hypot(p[0]-x,p[1]-z), ux=(p[0]-x)/(l||1), uz=(p[1]-z)/(l||1); while(next<d+l&&next<L-tail){ put(x+ux*(next-d),z+uz*(next-d),ux,uz); next+=gap(); } d+=l; [x,z]=p; } return L; };
export function course(made,seed,q,theme){
const {meta:m,geo:g}=made, r=seeded(seed), R=(a,b)=>a+r()*(b-a); let W=new World(m); const S=m.start, E=m.exit, A=flood(W,S[0],S[1]), B=flood(W,E[0],E[1]);
// 훔칠 것: 출발점에서도 골인에서도 먼 구석
const L=[]; for(let i=0;i<5000;i++){ const c=Math.floor(r()*W.N); if(A[c]<12||B[c]<12||W.hgt[c]>.05) continue; const [x,z]=W.at(c); if(W.near(x,z).some(b=>b[4]>.2&&W.hit(b,x,z,.75))) continue; L.push([Math.min(A[c],B[c]*1.05)+.25*(A[c]+B[c]),x,z]); } L.sort((a,b)=>b[0]-a[0]); if(!L.length) return null; const [,tx,tz]=L[Math.floor(r()*Math.max(1,Math.min(12,L.length*.03)))]; m.toy=[+tx.toFixed(2),+tz.toFixed(2),0];
const P1=W.path(S[0],S[1],tx,tz), P2=W.path(tx,tz,E[0],E[1]); if(!P1||!P2) return null; // 골인과 훔칠 것 위를 가리는 나무는 치우고, 골인 앞 풀도 길로 바꿈
const off=(x,z)=>Math.hypot(x-E[0],z-E[1])<6.5||Math.hypot(x-tx,z-tz)<4; m.inst=(m.inst||[]).filter(v=>!off(v[1],v[2])); m.boxes=m.boxes.filter(b=>!(b[5]==='나무'&&off(b[0],b[1]))); if(m.paths?.length) m.paths.push([[E[0]-1.6,E[1],E[0]+1.6,E[1]],5.6],[[tx-.3,tz,tx+.3,tz],3]); const boxes0=[...m.boxes], cubes0=g.cubes.length; let G=900000; m.movers=[]; m.slick=[...(m.slick||[])]; m.water=[...(m.water||[])]; const used=[];
const add=(x,z,w,d,h,name,gid)=>{ const b=[x,z,w,d,h,name].map(v=>typeof v==='number'?+v.toFixed(2):v); b.g=gid; m.boxes.push(b); }, cube=(mat,x,z,w,d,y0,y1,c,gid=0,sh='b')=>g.cubes.push({m:mat,x,z,w,d,y0,y1,c,g:gid,sh,a:0});
const HH=m.grav>1.5?.33:m.grav<.4?.62:.46;
// 옆으로 얼마나 트였는지
const room=(x,z,ax,s,max)=>{ let d=.2; for(;d<max;d+=.1){ const X=x+(ax?0:s*d), Z=z+(ax?s*d:0); if(X<W.x0+.3||X>W.x1-.3||Z<W.z0+.3||Z>W.z1-.3||W.near(X,Z).some(b=>b[4]>.25&&!(b[6]>1)&&W.hit(b,X,Z,.04))) break; } return d; };
const O=OBST[theme]||OBST.골목, rock={rock:theme==='달'?'moon':theme==='화성'?'mars':'moon',rc:theme==='달'?C(1.05,1.05,1.08):theme==='화성'?C(.95,.90,.88):C(.95,.93,.88)}, pick=L=>L[Math.floor(r()*L.length)];
// 길 방향에 맞춰 그리는 붓. u=길을 가로지르는 쪽, v=길을 따라가는 쪽
const brush=(X,Z,ax,id,ky)=>(mat,u,v,du,dv,y0,y1,c,sh='b')=>{ const s=sh==='L'?(ax?'y':'x'):sh==='W'?(ax?'x':'y'):sh; ax?cube(mat,X+v,Z+u,dv,du,y0*ky,y1*ky,c,id,s):cube(mat,X+u,Z+v,du,dv,y0*ky,y1*ky,c,id,s); };
// 뛰어넘는 낮은 것: 길 가운데를 막되 물건다운 길이로 놓아 옆으로 돌아갈 틈도 남김
const hurdle=(x,z,ux,uz)=>{ const ax=Math.abs(ux)>Math.abs(uz)?1:0, a=room(x,z,ax,-1,2.7), b=room(x,z,ax,1,2.7), w=a+b; if(w<1.1) return false; const D=lowOf(pick(O.low)); let l=Math.min(w,R(D.w[0],D.w[1])), o=(b-a)/2; if(w-l>.7){ const s=Math.max(0,l/2-.4); o=Math.max(-a+l/2,Math.min(b-l/2,R(-s,s))); } else l=Math.min(w,D.w[1]*1.15); const X=x+(ax?0:o), Z=z+(ax?o:0), id=D.hard?0:++G; if(W.near(X,Z).some(q=>q[4]>.2&&!(q[6]>1)&&W.hit(q,X,Z,.1))) return false; add(X,Z,ax?D.d:l,ax?l:D.d,HH,D.n,id); Object.assign(m.boxes.at(-1),{jump:1,hard:D.hard?1:0}); D.draw(brush(X,Z,ax,id,HH/.46),l,r,rock); return true; };
// 돌아가는 높은 것
const posts=(x,z,ux,uz)=>{ let k=0; const D=tallOf(pick(O.tall)), ax=Math.abs(ux)>Math.abs(uz)?1:0, n=r()<.5?1:2, s0=r()<.5?-1:1; for(let i=0;i<n;i++){ const f=n>1?(i-.5)*2.4:0, s=s0*(i?-1:1)*R(.25,.6), X=x+ux*f-uz*s, Z=z+uz*f+ux*s; if(W.near(X,Z).some(b=>b[4]>.2&&W.hit(b,X,Z,.75))) continue; const id=D.hard?0:++G, d=D.d||D.w; add(X,Z,ax?d:D.w,ax?D.w:d,D.h,D.n,id); m.boxes.at(-1).hard=D.hard?1:0; D.draw(brush(X,Z,ax,id,1),r,rock); k++; } return k>0; };
// 왔다 갔다 움직이는 것 (공, 수레, 버스…). 뛰어넘거나 때를 맞춰 지나감
const roller=(x,z,ux,uz)=>{ const ax=Math.abs(ux)>Math.abs(uz)?1:0, a=room(x,z,ax,-1,3.6), b=room(x,z,ax,1,3.6), w=a+b; if(w<2.6) return false; const o=(b-a)/2; m.movers.push({x:+(x+(ax?0:o)).toFixed(2),z:+(z+(ax?o:0)).toFixed(2),ax,amp:+(w/2-.5).toFixed(2),sp:+R(1.3,1.9+.7*q).toFixed(2),ph:+R(0,6.28).toFixed(2),r:O.roll[1],kind:O.roll[0],name:O.roll[2]}); return true; };
const slip=(x,z)=>{ const a=R(1.0,1.5), b=R(.8,1.2); m.slick.push([+x.toFixed(2),+z.toFixed(2),a,b]); m.water.push([+x.toFixed(2),+z.toFixed(2),a,b,.012]); if(m.indoor) m.loose.push(['WetFloorSign_01',+(x+a*.9).toFixed(2),+(z+b*.9).toFixed(2),0,+R(0,6).toFixed(2),1]); return true; };
const put=back=>(x,z,ux,uz)=>{ if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<3.6)||Math.hypot(x-tx,z-tz)<3.2||Math.hypot(x-E[0],z-E[1])<4.2||Math.hypot(x-S[0],z-S[1])<3.4) return; const k=r(), t=k<(back?.56:.62)?hurdle(x,z,ux,uz):k<.76?posts(x,z,ux,uz):k<.92?roller(x,z,ux,uz):O.wet&&slip(x,z); if(t||hurdle(x,z,ux,uz)) used.push([x,z]); };
m.route=Math.round(along(P2,[tx,tz],()=>R(6.4-1.6*q,9-2*q),5,5,put(true))+along(P1,S,()=>R(11-2*q,16-3*q),7,5,put(false)));
// 막혔으면 말뚝부터 치우고, 그래도 안 되면 처음으로
W=new World(m); if(!W.path(S[0],S[1],tx,tz)||!W.path(tx,tz,E[0],E[1])){ m.boxes=[...boxes0]; g.cubes.length=cubes0; m.movers=[]; W=new World(m); }
// 골인: 바둑판 바닥, 큰 문, 깃발, 빨간 길
{ const p=P2.length>1?P2[P2.length-2]:[tx,tz], ax=Math.abs(p[0]-E[0])>Math.abs(p[1]-E[1])?1:0, f=Math.sign(ax?p[0]-E[0]:p[1]-E[1])||1, X=E[0], Z=E[1], at=(u,v)=>ax?[X+u,Z+v]:[X+v,Z+u]; for(let i=-3;i<3;i++) for(let j=-3;j<3;j++){ const [a,b]=at((i+.5)*.5,(j+.5)*.5); cube('plain',a,b,.5,.5,0,.016+((i+j)&1)*.001,(i+j)&1?WHITE:DARK,0,'r'); }
for(const s of[-1,1]){ const [a,b]=at(0,s*1.75); add(a,b,.26,.26,2.6,'골인 기둥',0); for(let i=0;i<7;i++) cube('plain',a,b,.24,.24,i*.4,i*.4+.4,i%2?WHITE:RED,0,'c'); cube('glow',a,b,.34,.34,2.8,3.14,GOLD,0,'s'); for(let k=0;k<3;k++){ const [c,d]=at(f*(1.6+k*1.1),s*1.5); if(W.near(c,d).some(b=>b[4]>.2&&W.hit(b,c,d,.15))) continue; cube('plain',c,d,.05,.05,0,1.5,WHITE,0,'c'); cube('plain',c+(ax?0:s*-.2),d+(ax?s*-.2:0),ax?.03:.38,ax?.38:.03,1.18,1.46,k%2?RED:GOLD); } }
const [a,b]=at(0,0); cube('plain',a,b,ax?.22:3.7,ax?3.7:.22,2.35,3.0,RED); for(const s of[0,1]) g.signs.push({text:'골 인',x:a+(ax?(s?.12:-.12):0),y:2.675,z:b+(ax?0:(s?.12:-.12)),w:2.2,h:.56,r:ax?(s?1:3):(s?0:2),bg:'#c4161c',fg:'#fff6d8',st:'goal'}); const [c,d]=at(f*3.4,0); cube('plain',c,d,ax?3.6:1.5,ax?1.5:3.6,0,.010,C(.62,.05,.06),0,'r'); }
// 훔칠 것 자리: 동그란 단
cube('plain',tx,tz,1.5,1.5,0,.05,C(.42,.08,.10),0,'c'); cube('plain',tx,tz,1.2,1.2,.04,.07,GOLD,0,'c');
W=new World(m); return {...made,world:W}; }
