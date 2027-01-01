// 3인칭 무기 동작: 무기마다 다른 자세표. 자리는 몸 기준(발밑이 원점, 앞이 -z, 오른쪽이 +x), p=오른손 자리, y=자루 방향, N=휘두르는 면의 축
import * as T from './lib/lib.js';
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), K=(p,y,o={})=>({p:v(...p),y:v(...y).normalize(),tw:0,ln:0,cr:0,...o}), e2=x=>x<0?0:x>1?1:x*x*(3-2*x), cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const OVER=v(1,0,0), RL=v(.42,-1,0).normalize(), LR=v(-.30,1,0).normalize(), FLAT=v(.10,-1,0).normalize();
// 평소 들고 다니는 자세: 긴 건 어깨에 걸치고(왼손은 놓음), 짧은 건 옆에 늘어뜨림. two=두 손으로 쥐는 정도
const SHO=K([.235,1.20,-.20],[.10,.60,.80],{two:0}), LOW=K([.255,.80,-.05],[.0,-.30,-1],{two:0}), HIP=K([.24,.94,-.22],[-.30,.28,-.92],{two:1});
export const CARRY=[LOW,SHO,SHO,SHO,K([.255,.81,-.05],[.0,-.35,-1],{two:0}),SHO,SHO,SHO,SHO];
// 싸울 태세
const G1=K([.26,1.20,-.34],[.02,.86,-.5],{two:0}), G2=K([.20,1.10,-.34],[-.05,.80,-.55],{two:1}), GB=K([.27,1.28,-.14],[.22,.95,.25],{two:1,tw:-.35});
export const READY=[G1,GB,G2,G2,K([.25,1.16,-.34],[.04,.88,-.46],{two:1}),G2,G2,G2,G2];
// 동작표: w=들어올림(가장 뒤), m=도중에 지나는 자세, f=끝까지 휘두른 자세. st=맞고 나서 멈칫하는 정도
const M={
hammer:{N:OVER,w:K([.27,1.56,-.02],[.14,.62,.77],{tw:-.38,ln:-.06}),f:K([.20,.95,-.44],[-.05,.05,-1],{tw:.25,ln:.22}),st:.5},
bat:{N:FLAT,w:K([.30,1.34,.02],[.30,.80,.52],{tw:-.85,ln:-.02,cr:.06}),m:K([.34,1.16,-.22],[.96,.10,.02],{tw:-.1}),f:K([-.24,1.36,-.16],[-.52,.45,.72],{tw:.95,ln:.04})},
sledge:{N:OVER,w:K([.12,1.66,-.06],[.06,.42,.91],{tw:-.2,ln:-.20}),f:K([.12,.72,-.46],[0,-.10,-1],{tw:.1,ln:.5,cr:.20}),st:1},
cutR:{N:RL,w:K([.27,1.50,.0],[.34,.70,.62],{tw:-.75,ln:-.06}),m:K([.34,1.28,-.28],[.80,.42,-.30],{tw:-.1}),f:K([-.27,.90,-.28],[-.86,-.34,.15],{tw:.85,ln:.16,cr:.07})},
cutL:{N:LR,w:K([-.25,1.16,-.20],[-.80,.30,.52],{tw:.85,ln:.05,cr:.05}),m:K([-.06,1.16,-.42],[-.80,.12,-.55],{tw:.35}),f:K([.38,1.30,-.20],[.74,.42,.52],{tw:-.75,ln:.0})},
chop:{N:OVER,w:K([.08,1.70,-.02],[.02,.30,.95],{tw:-.1,ln:-.20}),f:K([.07,.78,-.48],[0,-.24,-.97],{tw:.1,ln:.42,cr:.14})},
mace:{N:RL,w:K([.32,1.54,.02],[.40,.58,.70],{tw:-.8,ln:-.06}),m:K([.36,1.30,-.26],[.82,.38,-.28],{tw:-.15}),f:K([-.22,.92,-.32],[-.80,-.30,-.30],{tw:.8,ln:.2,cr:.07})},
sky:{N:OVER,w:K([.17,1.86,-.10],[.02,1,.10],{tw:-.05,ln:-.24}),f:K([.12,.74,-.46],[0,-.12,-1],{tw:.1,ln:.5,cr:.22}),st:1},
quake:{N:OVER,w:K([.10,1.78,.02],[.03,.34,.94],{tw:-.15,ln:-.28}),f:K([.10,.58,-.46],[0,-.08,-1],{tw:.05,ln:.62,cr:.34}),st:1.4},
axe:{N:RL,w:K([.24,1.62,.0],[.26,.60,.75],{tw:-.6,ln:-.12}),m:K([.28,1.40,-.28],[.50,.66,-.45],{tw:-.1}),f:K([-.16,.80,-.38],[-.62,-.45,-.62],{tw:.55,ln:.32,cr:.12})}};
// 무기마다 이어 치는 순서. 글자는 1인칭에서 쓰는 방향(r=오른쪽에서, l=왼쪽에서, ''=위에서)
export const SEQ=[[['','hammer']],[['r','bat']],[['','sledge']],[['r','cutR'],['l','cutL'],['','chop']],[['r','mace'],['l','cutL'],['','chop']],[['','sky']],[['r','cutR'],['l','cutL'],['','chop']],[['r','axe'],['','chop']],[['','quake']]];
const mix=(a,b,k,o)=>{ o.p.lerpVectors(a.p,b.p,k); slerp(a.y,b.y,k,o.y); for(const q of['tw','ln','cr','two']) o[q]=(a[q]??0)+((b[q]??0)-(a[q]??0))*k; return o; };
function slerp(a,b,k,o){ const d=cl(a.dot(b),-1,1), t=Math.acos(d); if(t<.02) return o.copy(b).lerp(a,1-k).normalize(); if(t>3.1) return o.copy(a).lerp(v(1,0,0),k<.5?k*2:0).lerp(b,k>.5?k*2-1:0).normalize(); const s=Math.sin(t), A=Math.sin((1-k)*t)/s, B=Math.sin(k*t)/s; return o.set(a.x*A+b.x*B,a.y*A+b.y*B,a.z*A+b.z*B).normalize(); }
const blank=()=>K([0,1,0],[0,1,0],{two:0});
export class Motion{
constructor(){ this.c=blank(); this.a=blank(); this.q=blank(); this.N=v(1,0,0); this.N0=v(1,0,0); this.go=0; this.st=0; this.alert=0; this.walk=0; }
// i=무기, sw=휘두르기 상태, hit=겨눈 곳(몸 기준), L=손에서 머리까지, mv=걷는 정도
step(i,sw,hit,L,mv,dt){
const c=this.c; if(sw.t<0||!sw.mv){ this.on=null; this.alert=Math.max(0,this.alert-dt); const R=this.alert>0?READY[i]:CARRY[i], k=1-Math.exp(-dt*(this.alert>0?9:5)); mix(c,R,k,c); this.N.lerp(OVER,k).normalize(); return c; }
const m=M[sw.mv], u=sw.t/sw.T; this.alert=1.0; if(this.on!==sw.id){ this.on=sw.id; mix(c,c,0,this.a); this.N0.copy(this.N); }
// 맞는 순간의 자세는 겨눈 곳에 맞춰 그때그때 구함: 어깨 앞에서 그쪽으로 팔과 무기를 뻗음
const I=this.q, C=v(.07,1.24-(m.cr||0),-.14), D=v().subVectors(hit,C), dl=D.length(); D.normalize(); I.y.copy(D); if(m===M.hammer||m===M.sledge||m===M.chop||m===M.sky||m===M.quake) I.y.addScaledVector(v(0,1,0),.10).normalize(); I.p.copy(C).addScaledVector(D,cl(dl-L,.16,.44)); I.tw=(m.w.tw+m.f.tw)*.5; I.ln=m.f.ln*.75; I.cr=m.f.cr*.7; I.two=1;
const F=m.f, W=m.w, two=i===0?0:1; W.two=F.two=two; if(m.m) m.m.two=two; I.two=two; if(u<.30){ const k=e2(u/.30); mix(this.a,W,k,c); this.N.lerpVectors(this.N0,m.N,k).normalize(); } else if(u<.42){ const k=((u-.30)/.12)**1.7; this.N.copy(m.N); if(m.m){ const z=.45; k<z?mix(W,m.m,k/z,c):mix(m.m,I,(k-z)/(1-z),c); } else mix(W,I,k,c); } else{ const s=sw.thru?0:(m.st||.6)*.10, z=u-.42; if(z<s){ mix(I,I,0,c); } else if(!sw.thru){ const k=e2((z-s)/(.58-s)); mix(I,READY[i],k,c); this.N.lerpVectors(m.N,OVER,k).normalize(); } else{ const a=.17; if(z<a){ const k=1-(1-z/a)**2.2; mix(I,F,k,c); } else{ const k=e2((z-a-(m.st||0)*.05)/(.58-a-(m.st||0)*.05)); mix(F,READY[i],k,c); this.N.lerpVectors(m.N,OVER,k).normalize(); } } } return c;
}
// 때리는 면이 가는 쪽
face(out=v()){ return out.crossVectors(this.c.y,this.N).normalize(); }
}
