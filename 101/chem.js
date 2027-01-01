// 열과 불: 재료마다 불붙는 온도·타는 시간·연기가 다름. 옆으로 번지고, 물을 만나면 꺼지고, 달궈진 유리는 금이 감
import {MAT} from './look.js';
// ign=발화점(℃), t=타는 시간(초), heat=내는 열, smoke=연기색, left=타고 남는 무게 비율
export const CHEM={paper:{ign:230,t:5,heat:1.1,smoke:'#8a857c'},leaf:{ign:260,t:5,heat:1,smoke:'#9a978e'},fabric:{ign:255,t:9,heat:1.1,smoke:'#6a6660'},wood:{ign:300,t:16,heat:1.3,smoke:'#77736c'},ply:{ign:290,t:12,heat:1.3,smoke:'#77736c'},bark:{ign:320,t:22,heat:1.2,smoke:'#77736c'},plas:{ign:390,t:12,heat:1.5,smoke:'#1c1a19'},pic:{ign:260,t:7,heat:1,smoke:'#55504a'}};
// EA=타는 반응이 넘어야 할 에너지(J/mol), COND=쇠의 열전도(게임 시간에 맞춤)
const EA=42000, COND=9;
// 플랑크 흑체복사: 온도(℃)만으로 달궈진 쇠의 빛깔을 계산. 525℃쯤부터 검붉게, 올라갈수록 주황
export function black(t){ const K=t+273, b=[610,550,465].map(l=>{ const m=l*1e-9; return 1/(m**5*(Math.exp(.0143878/(m*K))-1)); }), k=Math.min(1,((t-480)/330)**1.3); return b.map(v=>Math.min(1,Math.sqrt(v/b[0]))*k*1.6).map((v,i)=>v*[1,.55,.3][i]); }
const rnd=(a,b)=>a+Math.random()*(b-a), MAXF=9, char=(h,k)=>{ const n=parseInt(h.slice(1).length===3?h.slice(1).split('').map(q=>q+q).join(''):h.slice(1),16); return '#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(v*(1-k)+[26,22,20][0]*k).toString(16).padStart(2,'0')).join(''); };
export class Heat{
constructor(W){ this.W=W; this.hot=new Set(); this.n=0; this.acc=0; this.pt=null; }
// 어떤 자리를 데움. e=열량, r=닿는 거리
warm(p,e,r,skip,o){ const W=this.W; for(const B of W.around(p,r)) { if(B.dead||o&&!W.sees(o,B)) continue; const P=W.toL(B,p); let k=0; for(const c of B.L){ if(c===skip||c.nc||c.ash) continue; let s=0; for(let i=0;i<3;i++){ const d=P[i]<c.a[i]?c.a[i]-P[i]:P[i]>c.b[i]?P[i]-c.b[i]:0; s+=d*d; } const d=Math.sqrt(s); if(d>r||k++>10) continue; const thin=Math.min(1,.05/Math.cbrt(c.v+1e-6)+.15); c.T=Math.min(900,(c.T||20)+e*(1-d/r)**2*thin); if(c.T>60){ c.B=B; this.hot.add(c); } } } }
// 물·소화약제: 식히고 끔
cool(p,r=.55,k=260){ for(const c of this.hot){ const B=c.B; if(!B||B.dead) continue; const w=this.W.toW(B,c.c), R=r+Math.cbrt(c.v)*.6; if(Math.hypot(w[0]-p[0],w[1]-p[1],w[2]-p[2])>R) continue; const was=c.T; c.T=Math.max(20,c.T-k); if(c.fire&&c.T<200){ this.out(c); this.W.fx.puff(w,'#eef2f4',.5,3,1.3); this.W.say('hiss',{p:w}); } if(was>170&&MAT[c.mat].brit) this.shock(c); } }
out(c){ if(c.fire){ c.fire=false; this.n--; } }
// 급히 뜨거워지거나 식은 유리는 깨짐
shock(c){ const B=c.B, w=this.W.toW(B,c.c); c.T=20; this.hot.delete(c); this.W.harm(B,w,[0,-.3,-.95],{m:.3,v:3,r:.04,E:14},'fall'); }
step(dt){
this.acc+=dt; if(!this.hot.size){ this.acc=0; this.pt=null; return; } if(this.acc<.2) return; const h=this.acc, W=this.W; this.acc=0; this.pt=null; let big=0, skins=0; for(const c of [...this.hot]){ const B=c.B; if(!B||B.dead||!B.L.includes(c)){ this.out(c); this.hot.delete(c); continue; } const C=CHEM[c.mat], w=W.toW(B,c.c);
// 푸리에 열전도: 맞닿은 면적과 온도차만큼 흐름. 쇠는 금세 퍼지고 나무는 거의 안 통함
const m0=MAT[c.mat]; if(m0.spark&&c.nb&&c.T>70){ let n=0; for(const [q,a] of c.nb){ if(!a||q.B!==B||!MAT[q.mat].spark||n++>5) continue; const f=Math.min(.22,COND*a*h/Math.cbrt(Math.min(c.v,q.v)))*(c.T-(q.T||20))/2; if(f>0){ c.T-=f; q.T=(q.T||20)+f; if(q.T>60) this.hot.add(q); } } } if(m0.spark){ const g=c.T>525?Math.min(5,1+Math.floor((c.T-525)/75)):0; if(g!==(c.glow||0)&&skins<3){ skins++; c.glow=g; W.skin(B); } }
if(!c.fire){ c.T-=(c.T-20)*h*Math.min(.5,Math.max(.05,.035/Math.cbrt(c.v))); if(c.T<45){ this.hot.delete(c); continue; } if(MAT[c.mat].brit&&c.T>260){ this.shock(c); continue; } if((B.O.fxs==='boom'||B.O.fxs==='boom2')&&c.T>210&&!B.O.lit){ B.O.lit=true; B.O.fxs=null; W.later.push({t:.05,f:()=>W.boom(w,W.fine?.8:2.6,W.fine?1500:16000)}); continue; } if(C&&c.T>C.ign&&!c.ash&&this.n<MAXF){ c.fire=true; this.n++; c.burn=0; c.fuel=C.t*Math.min(2.2,.5+Math.cbrt(c.v)*3); W.say('fire',{p:w}); } continue; }
c.T=Math.min(950,Math.max(c.T,650)); c.burn+=h*Math.exp(-EA/8.314*(1/(c.T+273)-1/923)); // 아레니우스 식: 뜨거울수록 빨리 탐
 const k=c.burn/c.fuel, S=c.b.map((q,i)=>q-c.a[i]), z=Math.max(...S), size=Math.min(W.fine?.35:.95,.16+z*.55)*Math.sin(Math.min(1,k*4,(1-k)*3+.25)*1.57), at=W.toW(B,c.c.map((q,i)=>q+(Math.random()-.5)*S[i]*.8)); at[1]+=size*.2; W.fx.flame(at,size); if(Math.random()<.45) W.fx.puff([at[0],at[1]+size*.9,at[2]],C.smoke,size*1.1,1,2.2); if(size>big){ big=size; this.pt=at; } this.warm([w[0],w[1]+z*.3,w[2]],400*C.heat*h*Math.min(1.4,.4+z),.3+z*.4,c);
const lv=Math.min(3,Math.floor(k*4)); if(lv!==(c.cl||0)&&skins++<2){ c.cl=lv; c.col0||=c.col; c.col=char(c.col0,lv/3.3); c.ic=char(c.ic,.55); c.hp=(c.hp||1)*.6; W.skin(B); } if(k>=1){ this.out(c); c.ash=true; c.T=200; W.say('ash',{p:w}); W.fx.puff(w,'#2a2624',z*.8,3,1.2); W.ash(B,c); } }
}
}
