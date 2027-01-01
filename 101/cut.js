// 볼록 덩어리를 자르고 쪼개는 셈. 덩어리={F:[면]}, 면={p:점들,n:바깥 방향,m:0겉/1속,sm:둥근 면 정보,pic:그림 자리}
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], len=a=>Math.hypot(a[0],a[1],a[2]), unit=a=>{ const l=len(a)||1; return [a[0]/l,a[1]/l,a[2]/l]; };
const EPS=1e-6;
// 평면 n·x<=d 쪽만 남김. 잘린 자리는 속살 면으로 막음
export function clip(F,n,d,m=1){
let any=false, out=[], cut=[]; for(const f of F){ const P=f.p, L=P.length, D=P.map(q=>dot(n,q)-d); if(D.every(v=>v<=EPS)){ out.push(f); for(let i=0;i<L;i++) if(D[i]>-EPS) cut.push(P[i]); continue; } any=true; const R=[]; for(let i=0;i<L;i++){ const a=P[i], b=P[(i+1)%L], da=D[i], db=D[(i+1)%L]; if(da<=EPS){ R.push(a); if(da>-EPS) cut.push(a); } if(da>EPS&&db<-EPS||da<-EPS&&db>EPS){ const t=da/(da-db), q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; R.push(q); cut.push(q); } } if(R.length>2) out.push({...f,p:R}); }
if(!any) return F; if(!out.length) return null; const U=[]; for(const q of cut) if(!U.some(o=>Math.abs(o[0]-q[0])+Math.abs(o[1]-q[1])+Math.abs(o[2]-q[2])<1e-5)) U.push(q); if(U.length>2){ const c=U.reduce((a,q)=>add(a,q,1/U.length),[0,0,0]), u=unit(Math.abs(n[1])<.9?cross(n,[0,1,0]):cross(n,[1,0,0])), v=cross(n,u); U.sort((a,b)=>Math.atan2(dot(sub(a,c),v),dot(sub(a,c),u))-Math.atan2(dot(sub(b,c),v),dot(sub(b,c),u))); out.push({p:U,n:[...n],m}); } return out.length>3?out:null;
}
// 씨앗 점마다 가까운 땅을 나눠 가지게 쪼갬. S=결 방향으로 길쭉하게 갈라지게 하는 비율
export function shatter(F,seeds,S=[1,1,1],only=seeds.length){
const out=[]; for(let i=0;i<only;i++){ let P=F; const a=seeds[i]; for(let j=0;j<seeds.length&&P;j++){ if(i===j) continue; const b=seeds[j], n=[(b[0]-a[0])*S[0]*S[0],(b[1]-a[1])*S[1]*S[1],(b[2]-a[2])*S[2]*S[2]], l=len(n); if(l<1e-7) continue; const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]; P=clip(P,[n[0]/l,n[1]/l,n[2]/l],dot(n,mid)/l); } if(P||only===1) out.push(P); } return out;
}
// 부피와 무게중심
export function measure(F){
let v=0, c=[0,0,0]; const o=F[0].p[0]; for(const f of F) for(let i=1;i<f.p.length-1;i++){ const a=sub(f.p[0],o), b=sub(f.p[i],o), d=sub(f.p[i+1],o), q=dot(a,cross(b,d))/6; v+=q; for(let k=0;k<3;k++) c[k]+=q*(a[k]+b[k]+d[k])/4; } v=Math.abs(v)<1e-12?1e-12:v; return {v:Math.abs(v),c:[o[0]+c[0]/v,o[1]+c[1]/v,o[2]+c[2]/v]};
}
// 감싸는 상자
export function bound(F){ const a=[1e9,1e9,1e9], b=[-1e9,-1e9,-1e9]; for(const f of F) for(const q of f.p) for(let k=0;k<3;k++){ if(q[k]<a[k]) a[k]=q[k]; if(q[k]>b[k]) b[k]=q[k]; } return [a,b]; }
const face=(p,x={})=>({p,n:unit(cross(sub(p[1],p[0]),sub(p[2],p[0]))),m:0,...x});
// 네모. bev=모서리 깎기
export function box(w,h,d,bev=0){
const x=w/2,y=h/2,z=d/2, q=(a,b,c)=>[a*x,b*y,c*z]; let F=[face([q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1)]),face([q(1,-1,-1),q(-1,-1,-1),q(-1,1,-1),q(1,1,-1)]),face([q(1,-1,1),q(1,-1,-1),q(1,1,-1),q(1,1,1)]),face([q(-1,-1,-1),q(-1,-1,1),q(-1,1,1),q(-1,1,-1)]),face([q(-1,1,1),q(1,1,1),q(1,1,-1),q(-1,1,-1)]),face([q(-1,-1,-1),q(1,-1,-1),q(1,-1,1),q(-1,-1,1)])];
if(bev>0){ const s=Math.SQRT1_2; for(const [a,b,i,j] of[[x,y,0,1],[x,z,0,2],[y,z,1,2]]) for(const u of[-1,1]) for(const v of[-1,1]){ const n=[0,0,0]; n[i]=u*s; n[j]=v*s; F=clip(F,n,(a+b-bev)*s,0)||F; } } return F;
}
// 둥근 기둥·원뿔대 (세로)
export function cyl(r1,r2,h,n=12){
const F=[], P=(r,y)=>Array.from({length:n},(_,i)=>{ const a=i/n*Math.PI*2; return [Math.cos(a)*r,y,-Math.sin(a)*r]; }), A=P(r2,-h/2), B=P(r1,h/2), sm={o:[0,0,0],a:[0,1,0]}; for(let i=0;i<n;i++){ const j=(i+1)%n; F.push(r1<1e-4?face([A[i],A[j],B[i]],{sm}):r2<1e-4?face([A[i],B[j],B[i]],{sm}):face([A[i],A[j],B[j],B[i]],{sm})); } if(r1>1e-4) F.push(face(B)); if(r2>1e-4) F.push(face([...A].reverse())); return F;
}
// 둥근 공 (납작·길쭉 가능)
export function ball(x,y,z,n=10,k=6){
const F=[], at=(i,j)=>{ const a=i/n*Math.PI*2, b=j/k*Math.PI-Math.PI/2; return [Math.cos(a)*Math.cos(b)*x,Math.sin(b)*y,-Math.sin(a)*Math.cos(b)*z]; }, sm={o:[0,0,0]}; for(let j=0;j<k;j++) for(let i=0;i<n;i++){ const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1); if(j===0) F.push(face([a,c,d],{sm})); else if(j===k-1) F.push(face([a,b,c],{sm})); else{ F.push(face([a,b,c,d],{sm})); } } return F;
}
// 돌리고 옮김 (라디안, X→Y→Z 순서)
export function move(F,x=0,y=0,z=0,rx=0,ry=0,rz=0){
const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz), R=p=>{ let [a,b,c]=p; [b,c]=[b*cx-c*sx,b*sx+c*cx]; [a,c]=[a*cy+c*sy,-a*sy+c*cy]; [a,b]=[a*cz-b*sz,a*sz+b*cz]; return [a,b,c]; }, T=p=>add(R(p),[x,y,z]), G=new Map(), S=s=>{ if(!G.has(s)) G.set(s,{o:T(s.o),a:s.a&&R(s.a)}); return G.get(s); };
return F.map(f=>({...f,p:f.p.map(T),n:R(f.n),sm:f.sm&&S(f.sm),pic:f.pic&&{k:f.pic.k,o:T(f.pic.o),u:R(f.pic.u),v:R(f.pic.v)}}));
}
