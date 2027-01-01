// 실물을 스캔한 모델(폴리헤이븐, CC0)을 부술 수 있는 덩어리로 바꿈. 겉모습은 스캔 그물 그대로, 부서질 때마다 그 그물을 금 따라 실제로 자름
import * as T from './lib/lib.js'; import {box,shatter,clip,move,measure,sub,len} from './cut.js'; import {MAT,mats} from './look.js'; import {chunk} from './world.js';
let LIST=null; const PEND={}, RAW={}, CUT=new Map(), busy={};
// 하나 받기: 점·번호를 세모 배열(한 점에 자리3 방향3 그림자리2)로 풂
async function one(id){
LIST||=await (await fetch('r/list.json')).json(); const I=LIST[id], b=await (await fetch(`r/${id}.bin`)).arrayBuffer(), n=I.n, P=new Int16Array(b,0,n*4), U=new Uint16Array(b,n*8,n*2), N=new Int8Array(b,n*12,n*4), X=new Uint16Array(b,n*16,I.t*3), V=new Float32Array(I.t*24); for(let i=0;i<X.length;i++){ const q=X[i], o=i*8; for(let k=0;k<3;k++){ V[o+k]=P[q*4+k]/32767*I.m; V[o+3+k]=N[q*4+k]/127; } V[o+6]=I.u[0]+U[q*2]/65535*I.u[2]; V[o+7]=I.u[1]+U[q*2+1]/65535*I.u[2]; }
// 그림을 여럿이 같이 쓰는 모델(자동차)은 재료를 한 번만 만듦
const tx=I.tx||id; if(mats['r:'+tx]||PEND[tx]){ await PEND[tx]; RAW[id]={V,s:I.s,tx,I}; return; } let ok; PEND[tx]=new Promise(r=>ok=r); const L=new T.TextureLoader(), t=async(s,c)=>{ const q=await L.loadAsync(`r/${tx}${s}.webp`); q.wrapS=q.wrapT=T.RepeatWrapping; if(c) q.colorSpace=T.SRGBColorSpace; q.anisotropy=c?8:4; return q; }, [a,c,r]=await Promise.all([t('',1),t('_n'),t('_r')]); const m=new T.MeshStandardMaterial({map:a,normalMap:c,roughnessMap:r,metalnessMap:r,roughness:1,metalness:1,vertexColors:true,side:T.DoubleSide,alphaTest:I.a?.45:0});
// 안쪽 면(깨진 뒤에 보임)은 어둡게
m.onBeforeCompile=s=>{ s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n if(!gl_FrontFacing) diffuseColor.rgb*=.34;'); }; mats['r:'+tx]=m; RAW[id]={V,s:I.s,tx,I}; ok(); delete PEND[tx];
}
export const load=L=>Promise.all([...new Set(L)].map(id=>RAW[id]?0:busy[id]||=one(id).catch(e=>{ console.warn('모델 없음',id,e); delete busy[id]; })));
// 안 쓰는 모델은 그래픽 메모리에서 내림
export function drop(keep){ for(const id in RAW) if(!keep.includes(id)){ const x=RAW[id].tx, m=mats['r:'+x]; delete RAW[id]; if(m&&!Object.values(RAW).some(r=>r.tx===x)){ for(const k of['map','normalMap','roughnessMap']) m[k]?.dispose(); m.dispose(); delete mats['r:'+x]; } delete busy[id]; for(const k of[...CUT.keys()]) if(k.startsWith(id+'|')) CUT.delete(k); } }
// 세모들을 평면 안쪽만 남기고 자름
function slice(V,n,d){
const out=[], D=[0,0,0]; let whole=true; for(let t=0;t<V.length;t+=24){ let k=0; for(let i=0;i<3;i++){ const o=t+i*8; D[i]=V[o]*n[0]+V[o+1]*n[1]+V[o+2]*n[2]-d; if(D[i]>1e-6) k++; } if(!k){ for(let j=0;j<24;j++) out.push(V[t+j]); continue; } whole=false; if(k===3) continue; const R=[]; for(let i=0;i<3;i++){ const j=(i+1)%3, a=t+i*8, b=t+j*8; if(D[i]<=1e-6) R.push(Array.from(V.subarray(a,a+8))); if(D[i]>1e-6!==D[j]>1e-6){ const q=D[i]/(D[i]-D[j]), p=[]; for(let x=0;x<8;x++) p.push(V[a+x]+(V[b+x]-V[a+x])*q); R.push(p); } } for(let i=1;i<R.length-1;i++) out.push(...R[0],...R[i],...R[i+1]); } return whole?V:new Float32Array(out);
}
// 덩어리의 겉그물. 부모 것을 새로 난 금으로 잘라 처음 그릴 때 만듦
export function skinOf(c){ const s=c.sk; if(s.V) return s.V; let V=s.from; for(const f of c.F) if(f.m){ V=slice(V,f.n,f.n[0]*f.p[0][0]+f.n[1]*f.p[0][1]+f.n[2]*f.p[0][2]); if(!V.length) break; } s.from=null; return s.V=V; }
export const kin=c=>c.sk&&{n:c.sk.n,in:c.sk.in,tn:c.sk.tn,from:skinOf(c),V:null};
// 모델 → 덩어리들. n=처음 덩어리 수, kg=무게, k=크기 배율, in=속이 찬 재료 이름(돌·나무). 같은 모델은 한 번만 자름
export function scan(id,o={}){
const R=RAW[id], k=o.k||1, key=`${id}|${k}|${o.n||12}|${o.ry||0}`; if(!R){ const s=[.5,.5,.5]; return [chunk(move(box(...s),0,.25),o.mat||'plas',o.col||'#999')]; } let C=CUT.get(key);
if(!C){ let V=R.V; if(k!==1||o.ry){ V=new Float32Array(V); const c=Math.cos(o.ry||0), s=Math.sin(o.ry||0); for(let i=0;i<V.length;i+=8){ const x=V[i],z=V[i+2],a=V[i+3],b=V[i+5]; V[i]=(x*c+z*s)*k; V[i+1]*=k; V[i+2]=(z*c-x*s)*k; V[i+3]=a*c+b*s; V[i+5]=b*c-a*s; } } const B=ext(V), size=sub(B[1],B[0]), F=move(box(...size.map(v=>v+.004)),...[0,1,2].map(i=>(B[0][i]+B[1][i])/2)), n=o.n||12;
// 씨앗: 겉그물 위에서 서로 가장 먼 점들. 모양이 있는 곳에만 덩어리가 생김
const M=[]; for(let t=0;t<V.length;t+=24*Math.max(1,Math.floor(V.length/24/500))) M.push([(V[t]+V[t+8]+V[t+16])/3,(V[t+1]+V[t+9]+V[t+17])/3,(V[t+2]+V[t+10]+V[t+18])/3]); const S=[M[0]], D=M.map(()=>1e9); while(S.length<n){ let w=0,bi=0; const a=S.at(-1); M.forEach((p,i)=>{ D[i]=Math.min(D[i],len(sub(p,a))); if(D[i]>w){ w=D[i]; bi=i; } }); if(w<.02) break; S.push(M[bi]); }
C=[]; for(const G of shatter(F,S)){ let W=V; for(const f of G) if(f.m){ W=slice(W,f.n,f.n[0]*f.p[0][0]+f.n[1]*f.p[0][1]+f.n[2]*f.p[0][2]); } if(!W.length) continue; let H=G; const [a,b]=ext(W), e=.003; for(let i=0;i<3;i++) for(const s of[-1,1]){ const q=[0,0,0]; q[i]=s; H=clip(H,q,s>0?b[i]+e:-a[i]+e,0)||H; } const v=measure(H).v; if(v>1e-9) C.push({F:H,V:W,v}); } CUT.set(key,C); }
const mat=o.mat||'plas', vol=C.reduce((a,c)=>a+c.v,0), dn=(o.kg||10)/(vol*MAT[mat].den); return C.map(c=>chunk(c.F,o.pick?.(c)||mat,o.col||'#8a8a8a',o.ic||'#55504a',{dn,hp:o.hp,rt:o.rt,sk:{n:id,V:c.V,in:o.in}}));
}
const ext=V=>{ const a=[1e9,1e9,1e9], b=[-1e9,-1e9,-1e9]; for(let i=0;i<V.length;i+=8) for(let k=0;k<3;k++){ if(V[i+k]<a[k]) a[k]=V[i+k]; if(V[i+k]>b[k]) b[k]=V[i+k]; } return [a,b]; };
// 자동차: 미리 칼집 낸 판(문, 후드, 범퍼, 바퀴 …)마다 덩어리 하나. 유리창은 진짜 유리라 거미줄처럼 금이 감. 칠 색은 그때그때 정함
const KG={bumperF:5,bumperR:5,hood:16,trunk:14,door:24,roof:26,fenderF:9,fenderR:16,sillM:18,floor:260,engine:190,dash:14,seat:16,steer:2,tire:9,rim:9,disc:6,head:2,tail:1.2,grille:1.5,low:1,plate:.3,platepan:2,handle:.2,mirror:1,mirrorG:.1,liner:1,frame:120,bedfloor:60,rib:3,side:14,rack:4,sign:2,trim:.4};
const TOUGH={bumperF:1.6,bumperR:1.6,hood:3.2,trunk:3.2,door:4.2,roof:9,fenderF:3,fenderR:6,sillM:9,floor:40,engine:30,seat:4,dash:3,tire:3,rim:6,disc:8,frame:30,bedfloor:3,side:3,mirror:.5}; let CN=0;
export function car(id,col='#c8ccd0',o={}){ const cg=1+CN++%11; const R=RAW[id]; if(!R) return [chunk(move(box(1.7,1.2,4),0,.8),'metal',col)]; const C=[]; for(const [nm,mat,st,n,tn] of R.I.p){ const V=R.V.subarray(st*24,(st+n)*24), [a,b]=ext(V), e=.002, F=move(box(...[0,1,2].map(i=>Math.max(.012,b[i]-a[i]+e))),(a[0]+b[0])/2,a[1]-e/2,(a[2]+b[2])/2), v=measure(F).v; C.push(chunk(F,mat,col,'#3a3e44',{dn:(KG[nm]||5)/(v*MAT[mat].den),sk:{n:R.tx,V,tn},cg,hp:TOUGH[nm]||1,nc:/handle|mirrorG|steer|liner|trim|rib/.test(nm)||undefined,rt:undefined})); }
for(const [k,Q] of R.I.g){ const F=pane(Q,.010); if(F) C.push(chunk(F,'glass',o.glass||(k==='wind'?'#9ab0b0':'#4a5a60'),'#b8d0cc',{cg})); } return C; }
// 모서리 점들로 얇은 유리판 만들기. 살짝 휜 점들은 한 평면에 눕힘
function pane(Q,h){ let n=[0,0,0]; const m=Q.length, c=[0,1,2].map(k=>Q.reduce((s,q)=>s+q[k],0)/m); for(let i=0;i<m;i++){ const a=sub(Q[i],c), b=sub(Q[(i+1)%m],c); n[0]+=a[1]*b[2]-a[2]*b[1]; n[1]+=a[2]*b[0]-a[0]*b[2]; n[2]+=a[0]*b[1]-a[1]*b[0]; } const l=len(n); if(l<1e-6) return null; n=n.map(v=>v/l); const P=Q.map(q=>{ const d=(q[0]-c[0])*n[0]+(q[1]-c[1])*n[1]+(q[2]-c[2])*n[2]; return q.map((v,k)=>v-n[k]*d); }), A=P.map(q=>q.map((v,k)=>v+n[k]*h/2)), B=P.map(q=>q.map((v,k)=>v-n[k]*h/2)), F=[{n,p:A},{n:n.map(v=>-v),p:[...B].reverse()}]; for(let i=0;i<m;i++){ const j=(i+1)%m, e=sub(P[j],P[i]), s=[e[1]*n[2]-e[2]*n[1],e[2]*n[0]-e[0]*n[2],e[0]*n[1]-e[1]*n[0]], q=len(s)||1; F.push({n:s.map(v=>v/q),p:[B[i],B[j],A[j],A[i]]}); } return F; }
// 손에 들 무기처럼 안 부서지는 그물
export function solid(id){ const V=RAW[id]?.V; if(!V) return null; const n=V.length/8, p=new Float32Array(n*3), q=new Float32Array(n*3), u=new Float32Array(n*2), g=new T.BufferGeometry(); for(let i=0;i<n;i++){ p.set(V.subarray(i*8,i*8+3),i*3); q.set(V.subarray(i*8+3,i*8+6),i*3); u.set(V.subarray(i*8+6,i*8+8),i*2); } g.setAttribute('position',new T.BufferAttribute(p,3)); g.setAttribute('normal',new T.BufferAttribute(q,3)); g.setAttribute('uv',new T.BufferAttribute(u,2)); const m=mats['r:'+id].clone(); m.vertexColors=false; m.side=T.FrontSide; return new T.Mesh(g,m); }
