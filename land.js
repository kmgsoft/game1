// 땅 위 물건이 놓이는 자리와 부딪히는 크기. 그림(arena.js)과 규칙(vs.js)이 같은 자리를 씀
export const CELL=460;
export const hash=(a,b,c)=>{ let q=Math.imul(a*73856093^b*19349663^c*83492791,0x2c1b3c6d); q=Math.imul(q^q>>>15,0x297a2d39); return ((q^q>>>13)>>>0)/4294967296; };
// 소품이 나올 비율. pit=불 피운 화로
export const LAND=[{fir:3,stump:1.4,trunk:1.2,rock:1.4,moss:1.4,fern:3,dead:1.6,shrub:2,statue:.25,pit:.8},{dead1:2.2,dead2:2,tomb0:2.4,tomb1:2,tomb2:2,fence:1.8,gate:.35,barrels:.8,statue:.35,lantern:.7,pit:1.0},{lamp:1.6,bags:1.8,hydrant:1,barrier:1.4,bench:1.2,car:.7,trash:1.6,box:.9,horse:.3,pit:.7},{crate:1.8,crate2:1.8,barrier:1.4,drum:1.6,drum2:1,can:1.2,cannon:.7,bags:2,quiver:1.4,rock:1.4,pit:.8},{crys0:1.6,crys1:1.6,crys2:1.8,moon1:1.6,moon3:1.6,cliff:.9,dead:1.4,rock:1.4,pit:.4}];
// 부딪히는 모양: [가로로 뻗은 반길이, 두께]. 풀처럼 밟고 지나가는 것은 없음
const BODY=[{fir:[0,20],stump:[8,32],trunk:[85,24],rock:[15,38],dead:[0,30],statue:[15,42]},{dead1:[0,34],dead2:[0,34],tomb0:[12,16],tomb1:[10,16],tomb2:[12,16],fence:[72,12],gate:[125,14],barrels:[22,26],statue:[15,42],lantern:[0,14]},{lamp:[0,13],bags:[14,18],hydrant:[0,15],barrier:[70,15],bench:[52,19],car:[120,55],trash:[20,22],box:[12,24],horse:[40,26]},{crate:[20,32],crate2:[20,32],barrier:[70,15],drum:[0,25],drum2:[0,25],can:[0,16],cannon:[50,36],bags:[65,25],quiver:[0,24],rock:[18,38]},{crys0:[40,38],crys1:[20,32],crys2:[18,28],moon1:[45,38],moon3:[25,30],cliff:[90,48],dead:[0,30],rock:[15,38]}], PIT=[10,44];
const memo=new Map(), keys=LAND.map(Object.keys);
// 단계마다 같은 물건을 다른 비율·다른 자리로 놓음: 어떤 곳은 숲이 빽빽하고 어떤 곳은 바위뿐. now=[맵, 단계]
let now='', seed=0, rare=.20, bag=[], sum=1;
export function lay(w,stage){ const k=w+'/'+stage; if(k===now) return; now=k; memo.clear(); seed=(stage-1)*7919; rare=stage===1?.20:.06+.34*hash(w,stage,5); bag=keys[w].map((nm,i)=>LAND[w][nm]*(stage===1?1:nm==='pit'?.5+hash(w,stage,i*3+11)*1.2:[.12,.5,1,1.7,2.6][Math.min(/statue|gate|horse|car|cannon|cliff/.test(nm)?2:4,Math.floor(hash(w*31+stage,i,17)*5))])); sum=bag.reduce((a,b)=>a+b,0); }
// 한 칸(460x460)에 놓인 물건 0~2개
export function spots(w,i0,j){
if(!now.startsWith(w+'/')) lay(w,1); const i=i0+seed, id=w+','+i+','+j; let A=memo.get(id); if(A) return A; A=[]; for(let n=0;n<2;n++){ if(hash(i,j,n*9+1)<rare) continue; const N=keys[w]; let q=hash(i,j,n*9+2)*sum, f=0; while(f<N.length-1&&(q-=bag[f])>0) f++; const nm=N[f], x=(i0+.08+.84*hash(i,j,n*9+3))*CELL, y=(j+n*.5+.08+.34*hash(i,j,n*9+4))*CELL, k=.88+.24*hash(i,j,n*9+5); if(Math.hypot(x,y)<170) continue; const b=nm==='pit'?PIT:BODY[w][nm]; A.push({nm,x,y,k,n,w:b?b[0]*k:0,r:b?b[1]*k:0}); } if(memo.size>900) memo.clear(); memo.set(id,A); return A;
}
// (x,y)에 있는 반지름 r짜리 몸이 물건에 박혔으면 빠져나갈 만큼과, 옆으로 비켜 갈 쪽을 알려 줌
export function block(w,x,y,r){
const I=Math.floor(x/CELL), J=Math.floor(y/CELL), u=x-I*CELL, v=y-J*CELL, i0=u<230?I-1:I, j0=v<230?J-1:J; let out=null; for(let i=i0;i<=i0+1;i++) for(let j=j0;j<=j0+1;j++) for(const o of spots(w,i,j)){ if(!o.r) continue; const dx=x-o.x, dy=y-o.y, R=o.r+r; if(dy>R||dy<-R||dx>o.w+R||dx<-o.w-R) continue; const px=dx-Math.max(-o.w,Math.min(o.w,dx)), d=Math.hypot(px,dy); if(d>=R) continue; const nx=d>.01?px/d:0, ny=d>.01?dy/d:1; out??={x:0,y:0,sx:0,sy:0}; out.x+=nx*(R-d); out.y+=ny*(R-d); const s=dx>=0?1:-1; out.sx+=Math.abs(ny)>.3?s:-ny*s; out.sy+=Math.abs(ny)>.3?0:nx; } return out;
}
