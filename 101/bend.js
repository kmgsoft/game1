// 휘고 찌그러지는 철·천: 덩어리 모양은 그대로 두고, 찌그러진 기록(ds)대로 겉면을 밀어 넣어 그림
import {dot,sub,add,cross,len,unit} from './cut.js';
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
// 한 점이 어디로 밀리는지. t:0=움푹, t:1=막대가 활처럼 휨
export function bendAt(ds,v){
let x=v[0],y=v[1],z=v[2]; for(const d of ds){ const a=[v[0]-d.p[0],v[1]-d.p[1],v[2]-d.p[2]]; let k; if(d.t){ const s=Math.abs(dot(a,d.ax)); if(s>=d.r) continue; const q=Math.cos(s/d.r*Math.PI/2); k=d.h*q*(.35+.65*q); } else{ const l=len(a); if(l>=d.r) continue; const q=l/d.r, w=Math.atan2(dot(a,d.v),dot(a,d.u)); k=d.h*((1-q*q)**2*(1+.09*Math.sin(w*5+d.s))+.07*Math.sin(w*3+d.s*2)*q*(1-q)*2.2); } x+=d.d[0]*k; y+=d.d[1]*k; z+=d.d[2]*k; } return [x,y,z];
}
// 찌그러진 자리 둘레만 촘촘한 세모로 나눔. 모서리마다 같은 규칙이라 틈이 안 생김
export function fine(ds,a,b,c,n,out){
const need=(p,q)=>{ const e=sub(q,p), l=len(e); for(const d of ds){ const R=d.r*(d.t?1:1.05), h=d.t?Math.max(.03,R/5):Math.max(.014,R/4), q=d.t?Math.abs(dot(e,d.ax)):l; if(q<=h) continue; const k=Math.max(0,Math.min(1,dot(sub(d.p,p),e)/(l*l))), m=add(p,e,k); if(d.t?Math.abs(dot(sub(m,d.p),d.ax))<R:len(sub(m,d.p))<R||l>R*2.2&&len(sub(m,d.p))<R*1.6) return true; } return false; }, md=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2];
if(n<=0||out.length>660){ out.push(a,b,c); return; } const A=need(a,b),B=need(b,c),C=need(c,a), k=A+B+C; if(!k){ out.push(a,b,c); return; } const x=A&&md(a,b), y=B&&md(b,c), z=C&&md(c,a), f=(p,q,r)=>fine(ds,p,q,r,n-1,out); if(k===3){ f(a,x,z); f(x,b,y); f(z,y,c); f(x,y,z); } else if(k===2){ if(!A){ f(y,c,z); f(a,b,y); f(a,y,z); } else if(!B){ f(a,x,z); f(x,b,c); f(x,c,z); } else{ f(x,b,y); f(a,x,y); f(a,y,c); } } else if(A){ f(a,x,c); f(x,b,c); } else if(B){ f(a,b,y); f(a,y,c); } else{ f(a,b,z); f(z,b,c); }
}
// 면 하나 → [원래 자리, 밀린 자리, 새 방향, 눌린 정도]들
export function dented(ds,f,nor){ const P=f.p, T=[]; for(let i=1;i<P.length-1;i++) fine(ds,P[0],P[i],P[i+1],5,T); return T.map(v=>{ const n=nor(v), u=unit(Math.abs(n[1])<.9?cross(n,[0,1,0]):cross(n,[1,0,0])), w=cross(n,u), e=.003, p=bendAt(ds,v), a=sub(bendAt(ds,add(v,u,e)),p), b=sub(bendAt(ds,add(v,w,e)),p), m=unit(cross(a,b)), g=dot(m,n)<-.2?n:m; return [v,p,g,len(sub(p,v))]; }); }
// 찌그러짐 더하기. 가까운 자리를 또 치면 더 깊어짐
export function press(c,p,d,r,h,o={}){ c.ds=c.ds?[...c.ds]:[]; for(let i=0;i<c.ds.length;i++){ const q=c.ds[i]; if(!q.t===!o.t&&len(sub(q.p,p))<q.r*.45){ c.ds[i]={...q,h:Math.min(o.cap||.3,q.h+h*.7),r:Math.min(o.rcap||.5,q.r*1.1)}; return; } } const u=unit(Math.abs(d[1])<.9?cross(d,[0,1,0]):cross(d,[1,0,0])); if(c.ds.length>8) c.ds.shift(); c.ds.push({t:o.t||0,p,d,r,h:Math.min(h,o.cap||.3),ax:o.ax,u,v:cross(d,u),s:Math.random()*6.28}); }
