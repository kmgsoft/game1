// 판 만들기: 번호 하나로 맵·물건 자리·쫓는 이·특별 규칙이 정해짐 (같은 번호는 언제나 같은 판). 규모와 난이도 숫자는 전부 여기
import {MAPS,RULES,LOOT} from './config.js';
import {build} from './gen.js';
import {World} from './sim.js';
import {course} from './course.js';
// 사진 조각: 큰 조각(장) 50개 × 작은 조각(판) 50개 = 2,500판
export const CHAPTER=50, CHAPTERS=50, TOTAL=CHAPTER*CHAPTERS;
// 씨앗이 같은 난수
export const seeded=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; };
// n번째 판의 맵: 첫 판은 우리 집, 그 뒤로는 판마다 새로 짓는 큰 맵. 배경을 섞은 순서로 돌려 같은 배경이 잇따라 나오지 않음
const CODE=MAPS.filter(m=>!m.baked), HANDS=1, FIRST=['g_town','g_mart','g_moon','g_house','g_street','g_mars','g_museum','g_heavy'];
function order(b){ if(!b) return [...FIRST.map(id=>CODE.find(m=>m.id===id)),...CODE.filter(m=>!FIRST.includes(m.id))]; const r=seeded(b*6007+5), L=[...CODE]; for(let i=L.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; } return L; }
export function mapOf(n){ if(n<HANDS) return MAPS[0]; const k=n-HANDS, b=Math.floor(k/CODE.length), L=order(b), p=k%CODE.length; if(b&&L[0]===order(b-1).at(-1)) [L[0],L[1]]=[L[1],L[0]]; return L[p]; }
// 코드 맵의 설계 번호: 같은 판은 언제나 같은 맵
export const mapSeed=n=>n*7349+11, mapSize=n=>n<6?.1:Math.min(1,.15+.75*ramp(n)+.1*seeded(n*31+3)());
// 뒤로 갈수록 0에서 1로 완만하게 올라가는 난이도
export const ramp=n=>1-Math.exp(-n/220);
// 코드 맵 짓기: 출구까지 걸어갈 수 있는지 확인하고, 막혔으면 다음 설계 번호로 다시 지음. 못 가는 순찰 자리는 뺌
export function land(n){ const M=mapOf(n); let made, world; for(let t=0;t<12;t++){ made=course(build(M.theme,mapSeed(n)+t*100003,mapSize(n)*(TIGHT.has(M.theme)?.55:1)),mapSeed(n)*3+t,ramp(n),M.theme); if(!made) continue; world=made.world; const [x,z]=made.meta.start, e=made.meta.exit, P=made.meta.patrol.filter(p=>world.path(x,z,p[0],p[1])); if(P.length>=4&&world.path(x,z,e[0],e[1])){ made.meta.patrol=P; break; } } return {...made,world}; }
// 이 판의 특별 규칙 (처음 한 바퀴는 없음. 그 뒤로 하나, 가끔 둘)
export function rulesOf(n){ if(n<10||n%4===1) return []; const r=seeded(n*7919+13), L=Object.keys(RULES).filter(k=>!RULES[k].not?.includes(mapOf(n).id)), a=L[Math.floor(r()*L.length)], b=r()<.12+.3*ramp(n)?L[Math.floor(r()*L.length)]:a; return a===b?[a]:[a,b]; }
// 물건을 놓을 수 있는 바닥 자리 하나 (출발점에서 걸어서 갈 수 있는 곳)
function spot(W,r,far){ const [sx,sz]=W.map.start, L=W.levels.length; for(let i=0;i<90;i++){ const c=Math.floor(r()*W.N*L); if(!W.walk[c]||Math.abs(W.hgt[c]-W.levels[Math.floor(c/W.N)])>.01) continue; const [x,z]=W.at(c), y=W.hgt[c]; if(Math.hypot(x-sx,z-sz)<far||Math.hypot(x-W.map.exit[0],z-W.map.exit[1])<W.map.exit[2]+1) continue; if(W.path(sx,sz,x,z,0,y)) return [x,z,y]; } return null; }
// 방과 문으로 나뉜 맵은 피할 데가 적어 쫓는 이를 적게, 덜 빠르게 함
const TIGHT=new Set(['저택','학교','회사','박물관','우주선','성']);
// n번째 판의 설정: 훔칠 것 하나, 쫓는 이들, 목표 시간. fails=이 판에서 진 횟수 (질 때마다 쫓는 이가 조금씩 느려짐)
export function level(n,W,fails=0){
const M=mapOf(n), r=seeded(n*104729+7), q=ramp(n), names=rulesOf(n), mod=Object.assign({},...names.map(k=>RULES[k].mod)), m=W.map, first=!!M.baked, [sx,sz]=m.start, [ex,ez]=m.exit, size=P=>P.reduce((a,p)=>[a[0]+Math.hypot(p[0]-a[1],p[1]-a[2]),p[0],p[1]],[0,P.from[0],P.from[1]])[0], walk=(a,b,c,d,y=0,Y=0)=>{ const P=W.path(a,b,c,d,y,Y); if(!P) return 40; P.from=[a,b]; return size(P); };
let item; if(first){ const [,,x,z,y]=[...m.steal].filter(s=>s[4]>2).sort((a,b)=>Math.hypot(b[2]-sx,b[3]-sz)-Math.hypot(a[2]-sx,a[3]-sz))[0]; item=['panty','주인 하트 팬티',x,z,y]; } else{ const L=[...M.loot,...M.loot,...LOOT[M.who[0]],...(LOOT[M.who[1]]||[])]; item=[...L[Math.floor(r()*L.length)],...m.toy]; item[4]=.07; }
const tight=TIGHT.has(M.theme), [,,tx,tz,ty]=item, who=first?m.who.map(w=>[...w]):[], count=first?0:Math.min(tight?4:m.indoor?6:8,3+Math.floor(q*(tight?1.6:m.indoor?3:4.8)+r()*.7))+(mod.crowd||0), spots=[...m.patrol].filter(p=>Math.hypot(p[0]-sx,p[1]-sz)>13), near=(x,z,a)=>{ const L=spots.filter(p=>Math.hypot(p[0]-x,p[1]-z)>a).sort((p,q)=>Math.hypot(p[0]-x,p[1]-z)-Math.hypot(q[0]-x,q[1]-z)); return L[0]; };
// 하나는 훔칠 것 근처, 하나는 골인 가는 길목, 나머지는 온 맵에 흩어짐
for(let i=0;i<count;i++){ const p=i===0?near(tx,tz,4):i===1?near(ex*.7+tx*.3,ez*.7+tz*.3,3):spots[Math.floor(r()*spots.length)]||spot(W,r,11); if(p){ const j=spots.indexOf(p); if(j>=0) spots.splice(j,1); who.push([M.who[i%M.who.length],p[0],p[1],p[2]||0]); } }
const way=walk(sx,sz,tx,tz,0,ty)+walk(tx,tz,ex,ez,ty,0), par=Math.round(10+way/2.04);
return {id:M.id,n,name:M.name,line:M.line,floors:M.floors,need:1,items:[item],who,mod,rules:names,way:Math.round(way),par,limit:mod.limit?Math.round(par*mod.limit):0,q,hard:M.hard*(tight?.88+.14*q:.96+.32*q)*(mod.speed||1)*(1-.07*Math.min(8,fails))};
}
