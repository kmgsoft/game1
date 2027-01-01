// 현실 모드: 재료를 실험으로 잰 값으로 계산. Y=탄성률(Pa), f=버티는 세기(Pa, 연강은 항복), K=파괴인성(MPa√m), rho=밀도, t=실제 두께(m, 0이면 통짜)
// 출처: 유리·콘크리트·화강암·연강·가문비나무·PVC = Roylance, Mechanics of Materials 부록 / 가구판 = ANSI A208.1 M-2. est=자료를 못 찾아 비슷한 재료로 어림한 값
export const RL={on:false};
export const REAL={glass:{rho:2500,Y:65e9,f:35e6,K:.71,t:.005},glow:{rho:2500,Y:65e9,f:35e6,K:.71,t:.002},dead:{rho:2500,Y:65e9,f:35e6,K:.71,t:.002},conc:{rho:2500,Y:48e9,f:25e6,K:.75,t:0},granite:{rho:2600,Y:66e9,f:60e6,K:1.5,t:0},metal:{rho:7800,Y:210e9,f:200e6,K:140,t:.0008},steel:{rho:7800,Y:210e9,f:200e6,K:140,t:.006},rust:{rho:7800,Y:210e9,f:200e6,K:140,t:.0012},bark:{rho:600,Y:9e9,f:48e6,K:2.5,t:0},wood:{rho:720,Y:2e9,f:13e6,K:1,t:.025},ply:{rho:720,Y:2e9,f:13e6,K:1,t:.018},plas:{rho:1400,Y:1.5e9,f:53e6,K:.54,t:.0025},pic:{rho:800,Y:2e9,f:13e6,K:.6,t:.004,est:1},cer:{rho:2400,Y:60e9,f:40e6,K:1,t:.005,est:1},brick:{rho:1900,Y:15e9,f:15e6,K:.5,t:0,est:1},clad:{rho:1900,Y:15e9,f:15e6,K:.5,t:0,est:1},tile:{rho:1900,Y:15e9,f:15e6,K:.5,t:0,est:1},sign:{rho:1200,Y:2.7e9,f:70e6,K:2.6,t:.004},plaster:{rho:850,Y:3e9,f:1.5e6,K:.3,t:.025,est:1},fabric:{rho:45,Y:1e6,f:1e5,K:.1,t:0,est:1},leaf:{rho:8,Y:1e6,f:1e5,K:.1,t:0,est:1},paper:{rho:750,Y:3e9,f:2e6,K:.3,t:0,est:1}};
// 금 1㎡ 내는 에너지: 어윈 식 G=K²/Y
export const Gc=q=>q.K*q.K*1e12/q.Y;
// 진짜 무게: 얇은 판은 실제 두께로, 속 빈 통은 껍데기만 셈
export function weigh(mat,v,area,s,rt){ const q=REAL[mat]; if(!q) return 0; const t=rt||q.t; if(!t||s<=t) return q.rho*v; return q.rho*Math.min(v,t*(s<.06?area/2:area)); }
// 부서지는 데 드는 에너지. o={z 긴 쪽,w 중간,s 얇은 쪽}, r=도구 반지름. [방법, 줄]
export function toll(mat,o,r,brit){
const q=REAL[mat], t=q.t?Math.min(q.t,o.s):o.s, G=Gc(q), out=[]; if(brit){ const R=Math.min(o.z/2,10*t); return [o.z<Math.max(.06,r*2.6)?'free':'hole',Math.max(.3,1.5*q.f*q.f/q.Y*Math.PI*R*R*t+G*t*R*12)]; }
// 으깸: 세기 × 파낸 부피. 얇으면 마개처럼 뚫림
const dig=t>r?q.f*2.1*r*r*r:q.f*Math.PI*r*t*t; if(o.z<Math.max(.05,r*2)) return ['free',Math.max(.2,Math.min(q.f*q.f/(18*q.Y)*o.z*o.w*t+G*o.w*t,dig))]; out.push(['hole',dig]);
// 휘어서 부러짐: 보에 쌓이는 탄성에너지 f²/18Y × 부피 + 새로 생기는 금. 굵은 통나무는 파고든 만큼 더
if(o.z>o.w*1.25&&o.z>.1) out.push(['snap',q.f*q.f/(18*q.Y)*o.z*o.w*t+G*o.w*t+(t>.08?q.f*o.w*t*.0015:0)]); return out.sort((a,b)=>a[1]-b[1])[0];
}
// 철판이 패는 깊이: 에너지 = π·항복세기·두께·깊이²
export const sink=(mat,E,s)=>{ const q=REAL[mat]; return Math.sqrt(E/(Math.PI*q.f*Math.min(q.t||s,s))); };
