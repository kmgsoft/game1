// 뱀서판 규칙: 그림 없이 숫자만. 피해는 리니지처럼 한계치가 낮음 (무기의 작은 몹/큰 몹 최대 피해 안에서 굴림)
import {WORLDS as OLD} from './worlds.js';
import {block,lay} from './land.js';
import {MATS,matOf,GEMS,sumGems,gemOf} from './craft.js';
import {relic,passive,gain,grow,FX} from './relic.js'; import {tick} from './tick.js'; import {guard,HAND,MAX_HAND,step as handStep,use as handUse} from './hand.js';
import {ZOO,ACTS,KINGS,PLAIN} from './zoo.js'; import {MIX,canMix,mix} from './mix.js';
import {RINGS,SETS,outfit,grade,gradeOf,GROW,FAM,GRADES} from './gear.js';
export {ZOO,ACTS,SETS};
export {gain,grow,FX,HAND,MAX_HAND};
// 캐릭터 레벨: 판에서 잡은 만큼 쌓이고 계속 남음. 레벨마다 능력 하나가 열리고 골드로 배움
// 강화 옮기기: 낀 장비의 강화를 새 장비로. 두 단계 깎이고 옛 장비는 +0
export const MOVE=120, moved=p=>Math.max(0,p-2);
export const TOP=100, expNeed=l=>Math.round(Math.min(205*l**1.42,4500+90*l)), price=l=>l>2&&l<=14&&l%4===2?20+l*9:12+l*5, expOf=g=>Math.round((g.score||0)*(1+Math.min(deep(g.n),75+floorOf(g.n)*.5)*.05)*(g.over==='clear'?1.25:.8));
export const WORLDS=OLD.map((w,i)=>({...w,act:ACTS[i].act,mobs:null,boss:ACTS[i].end[1]}));
export const STAGES=10, DIFF=['보통','악몽','지옥'], LEVELS=WORLDS.length*STAGES*DIFF.length, TIME=211, CAP=92;
// 무한 탑: 판 번호 1000부터. 층마다 맵과 성격이 뒤섞여 나오고(같은 층은 누구에게나 같은 맵), 다섯 층마다 큰 대장
// 발톱 폭풍이 도는 동안 스킬 단계마다 이동속도가 빨라짐 (9단계 +30%)
export const SPIN_V=.30/9;
// 보스 세기 [보통, 악몽, 지옥]. hp=체력 배율, pct=기술 한 방이 깎는 최대 체력의 몫(두목·중간·막 보스), gap=기술 사이 쉬는 시간, top=한 방의 한계
export const KING={atk:[.65,1,1],hp:[1.3,1,.95],pct:[[.09,.11,.12],[.05,.06,.06],[0,0,0]],dash:[.8,.2,.35],gap:[2.5,3.6,4.2],top:[.22,.34,.34]};
// 난이도 숫자는 예전 75판 기준이라 150판을 거기에 맞춤
const deep=n=>n>=TOWER?n:n*74/(LEVELS-1);
export const TOWER=1000, floorOf=n=>n>=TOWER?n-TOWER+1:0;
const mixed=f=>{ const h=k=>{ let x=Math.imul(k^0x5bd1e995,0x27d4eb2d); x^=x>>>15; x=Math.imul(x,0x85ebca6b); return (x^x>>>13)>>>0; }, w=k=>{ const b=Math.floor((k-1)/WORLDS.length), L=WORLDS.map((_,i)=>i); for(let i=L.length-1;i>0;i--){ const j=h(b*31+i)%(i+1); [L[i],L[j]]=[L[j],L[i]]; } return L[(k-1)%WORLDS.length]; }; return {world:w(f),stage:f%10===0?10:f%5===0?5:[1,2,3,4,6,7,8,9][h(f*7+3)%8],diff:2}; };
export const where=n=>n>=TOWER?mixed(floorOf(n)):({world:Math.floor(n/STAGES)%WORLDS.length,stage:n%STAGES+1,diff:Math.floor(n/STAGES/WORLDS.length)});
// 이 판에 나오는 것: 장소 이름, 몬스터 목록과 크기별 묶음, 끝에 나오는 대장 (art=그림, rank 0=두목 1=중간 보스 2=막 보스)
const casts=new Map();
export const castOf=n=>{ if(casts.has(n)) return casts.get(n); const q=where(n), A=ACTS[q.world], [place,s,mood,say]=A.stage[q.stage-1], rate=Object.fromEntries(s.split(' ').map(x=>[x.split(':')[0],+x.split(':')[1]])), all=kinds(q.world);
// 악몽부터는 이미 다 아는 놈들이라 1~4단계에도 다른 놈이 둘씩 끼어듦
if(q.diff&&q.stage<5) all.filter(k=>!rate[k]).filter((_,i,L)=>(i+q.stage+q.diff)%L.length<2).forEach(k=>rate[k]=.6);
const list=Object.keys(rate).sort((a,b)=>rate[b]-rate[a]), by=k=>list.filter(i=>ZOO[i].size===k), C={place,list,rate,mood,say,small:by('small'),medium:by('medium'),large:by('large')}, head=C.large[0]||C.medium[0]||list[0], big=q.stage===10?A.end:q.stage===5?A.mid:null;
// 몸집별 평소 비율에 단계별 비율을 곱해 뽑을 확률을 만듦. pay=한 마리의 평균 값어치가 평소의 몇 배인지 (덩치가 많은 판은 드문드문, 떼거리 판은 많이 나와 전체 양이 맞음)
C.cost=k=>({small:1,medium:2.2,large:5})[ZOO[k].size]; C.king=big?{art:big[0],sp:big[0].replace('_boss',''),name:big[1],rank:q.stage===10?2:1}:{art:head,sp:head,name:`${CHIEF[(q.world*7+q.stage*3+q.diff)%CHIEF.length]} ${ZOO[head].name}`,rank:0}; if(casts.size>40) casts.clear(); casts.set(n,C); return C; };
// 그 막에 나오는 모든 몬스터 (처음 나오는 순서)
export const kinds=w=>[...new Set(ACTS[w].stage.flatMap(s=>s[1].split(' ').map(x=>x.split(':')[0])))];
// 그 몬스터를 보통 난이도에서 처음 만나는 판
export const debut=id=>{ for(let w=0;w<ACTS.length;w++) for(let k=0;k<STAGES;k++) if(ACTS[w].stage[k][1].split(' ').some(x=>x.split(':')[0]===id)) return w*STAGES+k; return 0; };
const CHIEF=['우두머리','상처투성이','굶주린','늙은','두 배로 큰','외눈박이'];
// 무기: small/large=작은 몹/큰 몹 최대 피해, gap=한 번 휘두르는 시간(초), reach=사거리, wide=부채꼴 반각, at=처음 나오는 맵
export const WEAPONS={
paw:{name:'맨발톱',small:6,large:6,gap:.80,reach:135,wide:.8,color:0xffe0b0,at:0,note:'기본'},
wood:{name:'나무 발톱',small:8,large:7,gap:.80,reach:140,wide:.85,color:0xd9a45a,at:0,note:'작은 몹에 좋음'},
iron:{name:'강철 발톱',small:11,large:11,gap:.82,reach:145,wide:.85,color:0xc8d4e0,at:0,note:'고른 발톱'},
hound:{name:'사냥개 이빨',small:15,large:11,gap:.72,reach:130,wide:.7,color:0xff8a7a,at:1,note:'빠름'},
hammer:{name:'철퇴 앞발',fx:'quake',small:14,large:20,gap:1.0,reach:150,wide:1.0,color:0xb0a0ff,at:1,stun:.25,note:'25% 확률로 기절'},
saw:{name:'톱니 발톱',fx:'bleed',small:22,large:15,gap:.82,reach:150,wide:.9,color:0x9be860,at:2,note:'떼거리 청소용'},
axe:{name:'도끼 앞발',fx:'cull',small:16,large:26,gap:1.0,reach:155,wide:.85,color:0xff9a3d,at:2,note:'큰 몹·대장용'},
scythe:{name:'낫 발톱',fx:'soul',small:23,large:20,gap:.95,reach:185,wide:1.5,color:0xc08bff,at:3,note:'아주 넓게 벰'},
spark:{name:'번개 발톱',fx:'storm',small:24,large:24,gap:.80,reach:155,wide:.85,color:0x5ad8ff,at:3,note:'고르게 셈'},
frost:{name:'얼음 송곳니',fx:'shatter',small:24,large:28,gap:.84,reach:155,wide:.85,color:0x8fe4ff,at:4,cold:.35,note:'35% 확률로 얼림'},
flame:{name:'불꽃 발톱',fx:'corpse',small:30,large:27,gap:.80,reach:160,wide:.9,color:0xff6a2a,at:4,burn:1,note:'맞은 몹이 불탐'},
dragon:{name:'용의 발톱',fx:'meteor',small:36,large:36,gap:.76,reach:175,wide:1.0,color:0xffd21f,at:4,min:1,note:'지옥 대장이 떨어뜨림'}};
// 방어구: hp=체력, ac=받는 피해 줄임
export const ARMORS={none:{name:'맨몸',hp:0,ac:0,at:0,note:'기본'},cloth:{name:'누더기 조끼',hp:8,ac:0,at:0,note:'없는 것보다 나음'},leather:{name:'가죽 갑옷',fx:'soft',hp:14,ac:.5,at:1,note:'가벼움'},chain:{name:'사슬 갑옷',fx:'reflect',hp:22,ac:1,at:2,note:'총알에 강함'},plate:{name:'황금테 판금',fx:'thorns',hp:32,ac:2,at:3,note:'아주 튼튼'},star:{name:'별빛 갑옷',fx:'nova',hp:40,ac:2,res:12,at:4,note:'속성에도 강함'},king:{name:'용비늘 갑옷',fx:'revenge',hp:56,ac:3,res:8,at:4,min:1,note:'용 날개가 달림'}};
// 투구: hp·ac·res(속성 저항 %)
export const HELMS={bald:{name:'맨머리',hp:0,ac:0,at:0,note:'기본'},hrag:{name:'헝겊 두건',hp:5,ac:0,at:0,note:'먼지는 막아 줌'},hhide:{name:'가죽 모자',hp:9,ac:.5,at:1,note:'따뜻함'},hiron:{name:'강철 투구',hp:14,ac:1,at:2,note:'묵직함'},hhorn:{name:'황금 뿔투구',fx:'berserk',hp:18,ac:1,at:3,note:'물러서지 않음'},hstar:{name:'별빛 왕관',fx:'wise',hp:24,ac:1,res:10,at:4,note:'은은하게 빛남'},hdrag:{name:'용뿔 왕관',fx:'wrath',hp:34,ac:2,res:8,at:4,min:1,note:'분노한 왕'}};
// 목걸이: el=속성 피해 %, res=속성 저항 %, crit
export const NECKS={bare:{name:'맨목',el:0,res:0,at:0,note:'기본'},nrope:{name:'노끈 목줄',el:3,res:2,at:0,note:'깡통 조각이 달림'},nbell:{name:'방울 목걸이',fx:'magnet',el:5,res:4,at:1,note:'딸랑딸랑'},nbone:{name:'뼈다귀 목걸이',crit:.06,el:5,res:5,at:2,note:'치명타 +6%'},nsil:{name:'은사슬 목걸이',el:18,res:10,at:3,note:'속성 피해가 큼'},nmoon:{name:'달의 목걸이',fx:'ghost',el:14,res:12,at:4,note:'혼자가 아님'},ndrag:{name:'용심장 목걸이',fx:'three',el:22,res:12,at:4,min:1,note:'심장이 뜀'}};
// 신발: move=이동속도
export const BOOTS={barefoot:{name:'맨발',hp:0,ac:0,move:0,at:0,note:'기본'},bsock:{name:'헝겊 버선',hp:3,ac:0,move:.04,at:0,note:'발이 덜 시림'},bhide:{name:'가죽 장화',hp:6,ac:0,move:.08,at:1,note:'가볍고 빠름'},biron:{name:'강철 군화',hp:12,ac:1,move:.05,at:2,note:'느리지만 튼튼'},bwind:{name:'바람 신발',fx:'gust',hp:7,ac:0,move:.18,at:3,note:'가장 빠름'},bmoon:{name:'달 장화',fx:'frostwalk',hp:14,ac:1,move:.12,at:4,note:'빠르고 튼튼'},bdrag:{name:'용발톱 장화',fx:'firewalk',hp:20,ac:1.5,move:.16,at:4,min:1,note:'땅이 끓음'}};
// 유니크: art=빌려 쓰는 그림, tint=입히는 색. 이름이 주황색이고 저마다 다른 특수능력이 있음
const U=(o,L)=>{ for(const [id,art,tint,v] of L) o[id]={...v,art,tint,uniq:1}; };
U(WEAPONS,[['u_rabbit','hound',0xffa0c8,{name:'성난 토끼의 앞니',fx:'echo',fx2:'cull',small:19,large:12,gap:.58,reach:132,wide:.75,color:0xff9ac0,at:1,note:'아주 빠름'}],['u_miser','saw',0xffd860,{name:'구두쇠의 갈고리',fx:'cull',small:20,large:18,gap:.80,reach:150,wide:.9,color:0xffd84a,at:2,note:'빈틈은 안 놓침'}],['u_giant','hammer',0xa0ffb0,{name:'거인의 앞발',fx:'giant',fx2:'cyclone',small:22,large:32,gap:1.05,reach:165,wide:1.15,color:0x9affa8,at:3,stun:.2,note:'20% 확률로 기절'}],['u_leech','scythe',0xff5a5a,{name:'흡혈귀의 손톱',fx:'bleed',fx2:'soul',small:25,large:24,gap:.88,reach:165,wide:1.1,color:0xff4a5a,at:4,note:'긁힌 자리가 안 아묾'}],['u_zero','frost',0xd0b0ff,{name:'절대영도',fx:'shatter',fx2:'lance',small:33,large:33,gap:.80,reach:165,wide:.95,color:0xc0a0ff,at:4,min:1,cold:.5,note:'절반 확률로 얼림'}],['u_sun','flame',0xfff0a0,{name:'태양을 문 이빨',fx:'corpse',fx2:'meteor',small:37,large:34,gap:.78,reach:168,wide:.95,color:0xffe070,at:4,min:1,burn:1,note:'맞은 몹이 불탐'}]]);
U(ARMORS,[['u_cactus','leather',0x90e070,{name:'선인장 조끼',fx:'thorns',hp:18,ac:.5,at:1,note:'건드리면 따가움'}],['u_mirror','plate',0xa8d8ff,{name:'거울 갑옷',fx:'reflect',fx2:'revenge',hp:30,ac:1.5,res:8,at:3,note:'총알을 튕겨 냄'}],['u_shadow','cloth',0x9080c0,{name:'그림자 망토옷',fx:'soft',fx2:'reflect',hp:26,ac:.5,res:10,at:3,note:'그림자가 대신 맞음'}],['u_lava','king',0xff8060,{name:'용암 비늘',fx:'nova2',fx2:'thorns',hp:52,ac:2.5,res:12,at:4,min:1,note:'맞으면 불이 튐'}]]);
U(HELMS,[['u_luck','hrag',0xffd070,{name:'도박꾼의 두건',fx:'keen',hp:9,ac:.5,at:1,note:'운이 따라옴'}],['u_nurse','hhide',0xffb0c0,{name:'간호사 모자',fx:'daze',hp:14,ac:.5,res:4,at:2,note:'주사가 아주 아픔'}],['u_bull','hhorn',0xff6a6a,{name:'미친 황소 뿔',fx:'berserk',fx2:'daze',hp:22,ac:1,at:3,note:'화나면 앞이 안 보임'}],['u_sage','hstar',0x90ffd0,{name:'현자의 왕관',fx:'wise',fx2:'keen',hp:30,ac:1.5,res:14,at:4,min:1,note:'모르는 게 없음'}]]);
U(NECKS,[['u_tooth','nrope',0xff9090,{name:'젖니 목걸이',fx:'aurafrost',el:5,res:3,at:1,note:'첫 이빨의 기억'}],['u_storm','nbell',0x90b0ff,{name:'천둥 방울',fx:'auraspark',fx2:'cast',el:14,res:8,at:3,note:'울리면 벼락'}],['u_heart','nsil',0xff80a0,{name:'얼어붙은 심장',fx:'aurafrost',fx2:'ghost',el:20,res:14,at:4,note:'차갑게 뜀'}],['u_eye','ndrag',0xb090ff,{name:'심연의 눈',fx:'aurablast',crit:.05,el:24,res:10,at:4,min:1,note:'보는 곳이 터짐'}]]);
U(BOOTS,[['u_mud','bsock',0xc09060,{name:'진흙 묻은 양말',fx:'gust',hp:5,ac:0,move:.07,at:1,note:'미끄러워서 안 잡힘'}],['u_pogo','bhide',0x80e0ff,{name:'깡총 장화',fx:'rush',hp:8,ac:.5,move:.13,at:2,note:'신나면 더 빨라짐'}],['u_comet','bwind',0xffb080,{name:'혜성 신발',fx:'firewalk',hp:14,ac:.5,move:.20,at:4,note:'지나간 자리가 탐'}],['u_ice','bdrag',0x90d8ff,{name:'빙하 군화',fx:'frostwalk',hp:20,ac:2,move:.14,at:4,min:1,note:'땅이 얼어붙음'}]]);
outfit({weapon:WEAPONS,armor:ARMORS,helm:HELMS,neck:NECKS,boots:BOOTS}); grade({weapon:WEAPONS,armor:ARMORS}); export {gradeOf,GROW,FAM,GRADES};
export const GEAR={weapon:WEAPONS,helm:HELMS,armor:ARMORS,neck:NECKS,boots:BOOTS,ring:RINGS}, BARE={weapon:'paw',helm:'bald',armor:'none',neck:'bare',boots:'barefoot',ring:'bareleg'};
// 반짝이는(축복) 주문서가 한 번에 올릴 수 있는 최대치. +8부터는 무조건 1씩, 그 아래에서도 +8을 건너뛰지 못함
export const leap=(p,k)=>Math.max(1,Math.min(p<safeOf(k)?3:2,8-p));
// 강화 확률. 반짝이는 주문서는 확률 두 배. 방어구(투구·갑옷·신발)는 +4까지 무조건, +5는 50%, 그다음부터 절반씩. 무기는 +6까지 무조건, +7은 30%, 그다음부터 절반씩. 장신구는 +6까지 무조건
const GUARDED={helm:1,armor:1,boots:1};
export const MAX_PLUS=12, safeOf=k=>GUARDED[k]?4:6, odds=(p,k,bless)=>{ const s=safeOf(k), v=p>=MAX_PLUS?0:p<s?1:GUARDED[k]?.5**(p-s+1):k==='weapon'?.3*.5**(p-s):[.38,.32,.26,.20,.15,.10][p-s]||0; return bless?Math.min(1,v*2):v; }, oddsText=(p,k,bless)=>{ const v=odds(p,k,bless)*100; return `${+v.toFixed(v<1?2:1)}%`; };
// 속성: 물리·화염·번개·냉기. 약점과 면역은 몬스터마다 (zoo.js)
// 상태이상: 독=계속 아픔, 저주=방어력 절반에 피해 12% 더, 둔화=이동·공격속도 느려짐(마법 쓰는 몹). s=초
export const AIL={poison:{name:'독',s:4,color:'#7ad84a'},curse:{name:'저주',s:5,color:'#c07aff'},hex:{name:'둔화',s:3,color:'#7ab8ff'}};
export const EL={phys:'물리',fire:'화염',volt:'번개',cold:'냉기'};
const immOf=(sp,diff)=>diff?ZOO[sp].imm[diff-1]:null;
// 이 판에 나오는 몬스터가 무엇에 약하고 무엇에 면역인지
export const traits=n=>{ const q=where(n); return castOf(n).list.map(id=>({id,name:ZOO[id].name,weak:ZOO[id].weak,imm:immOf(id,q.diff),ac:Math.round(armorOf(id,q.diff)),say:ZOO[id].say})); };
// 시작 창에서 보여 주는 몹 정보. 실제 판에서 만드는 함수로 처음(0초)과 끝 무렵의 놈을 하나씩 만들어 봄. 레벨은 판 순서를 1~100으로 편 것에 몸집을 더한 값
const WAY=(id,z)=>SHOOT[id]?'멀리서 쏨':LEAP[id]?'뛰어들어 침':POUND[id]?'땅을 내려찍음':z.fly?'날아와 침':'붙어서 침';
export const mobInfo=(n,id,gear)=>{ const z=ZOO[id], g=new Run(n,gear,1), mk=(t,lv)=>{ g.t=t; g.lv=lv; g.r=()=>.5; const m=g.add(z.size,{sp:id,d:900}); g.mobs.length=0; return m; }, a=mk(0,1), b=mk(TIME,15), f=floorOf(n), hit=m=>m.atk.map(v=>Math.max(1,Math.round(v*(1-g.P.near)*(1-g.P.tough)-(g.ac+g.P.ac)))); return {lv:(f?100+f:Math.round(1+n*98/(LEVELS-1)))+({small:0,medium:1,large:2})[z.size],hp:[a.max,b.max],atk:[a.atk[0],b.atk[1]],hurt:[hit(a)[0],hit(b)[1]],ac:Math.round(b.ac),v:Math.round(a.v),me:Math.round(g.speed),way:WAY(id,z),ail:z.ail?AIL[z.ail].name:'',res:b.res,size:({small:'작음',medium:'중간',large:'큼'})[z.size],far:!!SHOOT[id]}; };
// 장비 점수: 이 장비들을 다 끼었을 때의 공격과 버티기. 스킬과 특수능력은 안 넣음 (공격=1초 동안 할퀴는 피해+속성, 버티기=지금 판의 몹에게 몇 대나 버티나)
export const worth=(n,gear)=>{ const g=new Run(n,gear,1), w=g.w, avg=(w.small+w.large)*.375+g.plus*(w.k||1), crit=1+.5*Math.min(1,.06+g.P.crit+g.luck), atk=(avg*g.claws*g.might*(1+(g.S.phys||0))*crit+g.W*.55*g.elem)/g.gap*(1+.12*(g.reach*w.wide/120-1)), T=power(n).atk*5, R=Math.min(75+g.P.cap,g.res+g.P.res-CURSE[g.diff]), ac=g.ac+g.P.ac, blow=.7*Math.max(1,T-ac)+.3*Math.max(1,T*(1-R/100)-ac*.4); return {atk,def:g.max/blow*(1+(g.boot+g.P.move)*.5)*(1+(g.S.leech||0)*2)}; };
// 이 판에 지금 장비로 뭐가 모자란지. 공격=흔한 몹 하나 잡는 데 걸리는 초, 방어·속성=판 끝에 한 대 맞으면 깎이는 체력 몫. 기준은 자동 시험 천 판에서 깨는 비율이 떨어지기 시작한 값 [보통,악몽,지옥]. 기준을 넘으면 약함(0), 절반 아래면 강함(2), 사이는 보통(1)
const LACK={atk:[3,6,9],def:[.15,.30,.50],el:[.15,.35,.50]};
export const lack=(n,gear0)=>{ const gear={...gear0,tree:'aura'}, C=castOf(n), g=new Run(n,gear,1), d=g.diff, I=C.list.map(id=>[C.rate[id],mobInfo(n,id,gear)]), S=I.reduce((a,b)=>a+b[0],0)||1, av=f=>I.reduce((a,[r,m])=>a+r*f(m),0)/S, R=Math.min(75+g.P.cap,g.res+g.P.res-CURSE[d]), v={atk:av(m=>m.hp[1])/worth(n,gear).atk,def:av(m=>m.hurt[1])/g.max,el:Math.max(1,av(m=>m.atk[1])*(1-R/100)*(1-g.P.tough)-g.ac*.4)/g.max}; return Object.fromEntries(Object.keys(LACK).map(k=>[k,v[k]>LACK[k][d]?0:v[k]<LACK[k][d]*.5?2:1])); };
// 몬스터 방어력: 할퀴기의 랜덤 피해에서 빠짐. 강화(+)는 고정 피해라 방어력을 무시함
export const armorOf=(sp,diff)=>(ZOO[sp]?.hard||0)*(1+diff*.25)+diff*.5;
// 카드. 오라도 스킬도 잠기는 것 없이 끝까지 골고루 나옴. 무기 피해 W에 비례
// 스킬 하나는 한 가지 일만 함. 캐릭터 레벨이 오를 때마다 골드로 하나씩 배우고, 배운 것만 판에서 카드로 나옴. of=그 판에서 엄마 스킬을 고른 뒤에 나오는 업그레이드(한 번만 고름)
// 9단계가 끝. 3·6·9단계마다 특수능력. 예전 15단계만큼의 세기를 9단계에 나눠 담음 (WIDE=한 단계가 예전 몇 단계인지)
export const FULL=9, TIER=3, WIDE=14/(FULL-1);
// 단계를 세기로 바꿈. 1단계가 1, 9단계가 7.2
export const str=n=>n>0?1+(n-1)*.444*WIDE:0;
const r0=v=>Math.round(v);
// 매직·정예 몹의 성질 (디아2처럼 이름 앞에 붙음). RARE=정예 이름, TIMES=노란 정예가 강한 부하를 데리고 나오는 때(초), PACKS=파란 매직 무리가 떼로 나오는 때, GANG·GUARD=무리와 부하가 얼마나 센지
export const AFFIX={swift:['재빠른',0xfff080],static:['번개 두른',0x86a8ff],blaze:['불타는',0xff6a30],stone:['돌가죽',0xc8b090],frost:['얼어붙은',0x7ad8ff],vamp:['피 빠는',0xff4060]}, RARE=['피에 굶주린','뼈를 씹는','한밤의','썩은 이빨','미쳐 버린','무덤에서 온','천 개의 상처'], TIMES=[28,56,84,112,140,166,190], PACKS=[16,42,69,98,125,152,178,198], GANG={hp:[2.1,2.3,2.5],atk:1.4,v:1.28}, GUARD={hp:1.9,atk:1.3,v:1.15};
const eff=n=>1+(str(n)-1)*1.75;
// 공격 오라 범위: 1단계 b에서 9단계 860까지 똑같이 늘어남
const wide=(n,b)=>b+(860-b)*Math.max(0,n-1)/(FULL-1);
export const AURA={fana:{el:'phys',r:n=>wide(n,205)},burn:{el:'fire',every:.8,r:n=>wide(n,205)},cold:{el:'cold',every:1.3,r:n=>wide(n,205)},volt:{el:'volt',every:2.0,r:n=>wide(n,205)}};
const up=Math.ceil;
export const power2=Object.fromEntries(Object.entries({volt:(n,W)=>({max:up(W*(1.15+.36*n)),odds:.55+.03*n}),burn:(n,W)=>({dmg:up(W*(.17+.048*n)),dot:up(W*(.07+.016*n))}),cold:(n,W)=>({dmg:up(W*(.20+.056*n)),slow:.7})}).map(([k,f])=>[k,(n,W)=>f(eff(n),W)]));
export const wardT=n=>Math.max(5,+(17-str(n)*1.8).toFixed(1));
// 이 판에서 특히 쓸모 있는 방어 스킬 (카드에 추천으로 표시하고 조금 더 잘 나옴)
export const advise=n=>{ const S=castOf(n).list, m=moodOf(n), L=new Set(), any=s=>S.some(i=>s.split(' ').includes(i)); if(any('zbear beetle guard scorp worker golem minebot')||m==='tough') L.add('ward'); if(m==='horde'||any('ladybug zrat jelly rat wasp bat')) L.add('spin'); if(m==='fierce'||any('mantis alien broom punk dogbot xhound worm')) L.add('curl'); if(any('zrabbit zombie')||m==='king') L.add('fang'); if(n%50>1&&S.filter(i=>ZOO[i].ail).length>1||S.some(i=>ZOO[i].ail&&castOf(n).rate[i]>2)) L.add('cure'); return L; };
// 광분 오라가 몹 공격속도를 깎는 비율
const dullOf=n=>.15*Math.min(FULL,n||0)/FULL;
// 광분 오라: 단계마다 기본공격 닿는 거리가 늘어 9단계면 1.7배
const farOf=n=>.7*Math.min(FULL,n||0)/FULL;
const quickOf=n=>.07+.075*(eff(n)-1)*.75, T1=(k,n)=>`${HAND[k].cd(n).toFixed(1)}초마다`;
// at=캐릭터가 몇 레벨에 배우는지. 오라 셋은 7·14·21레벨. 모든 오라는 1단계부터 시작하고 범위도 같음
// 모두 트리는 6단계까지 (오라 트리가 열리는 캐릭터 7레벨부터. 그전에는 고를 게 없어서 9단계까지)
export const SK_MAX=FULL, ALL_MAX=6;
const C1=(name,at,w,text,o={})=>({name,at,w,text,max:SK_MAX,...o}), UP=(of,name,at,say)=>({of,name,at,w:16,max:1,text:()=>say});
// 날 세우기: 단계마다 물리 피해의 일부(9단계 15%)를 고정 피해로 더함. 고정 피해는 몹의 방어력과 물리 내성을 무시
export const TRUE=.15/FULL;
// 물리 트리에서는 한 마리 잡을 때마다 발톱 폭풍 쿨타임이 이만큼(초) 줄어듦
export const QUICK=.8;
// 스킬트리: 판을 시작할 때 하나 고름. ban=그 판에 안 나오는 스킬(3대 3). 모두는 다 나오지만 6단계까지만
export const TREE={claw:{name:'물리',say:'속성 오라 대신 몸으로',ban:['burn','cold','volt']},aura:{name:'오라',say:'물기·폭풍·날 세우기 없음',ban:['fang','spin','rend'],at:7},all:{name:'모두',say:'전부 나옴, 6단계까지',ban:[]}};
// 날 세우기의 상처: 할퀴기·물기·폭풍에 맞을 때마다 하나씩(열 개까지, 4초). 하나마다 물리 피해가 단계당 이만큼 늘어남
export const WOUND=.072/FULL, CUTS=10;
// 상처 난 놈을 잡으면 단계당 최대 체력의 이만큼 회복(EAT). 상처 하나마다 그놈이 때리는 힘도 단계당 이만큼 약해짐(LIMP)
export const EAT=.002, LIMP=.0045;
// 고를 수 있는 트리인지 (오라는 첫 속성 오라를 배워야 열림). 못 고르면 모두
export const treeOf=(k,pas)=>TREE[k]&&pas>=(TREE[k].at||1)?k:'all';
export const CARDS={
fang:C1('물어뜯기',1,9,n=>`${T1('fang',n)} ${HAND.fang.k(n).toFixed(1)}배로 묾. 문 놈은 방패로 들었다가 던짐`,{hand:1}),
bark:C1('왈왈 짖기',1,7,n=>`${T1('bark',n)} 충격파로 밀쳐냄`,{hand:1,skill:1}),
heal:C1('간식 먹기',1,7,n=>`${T1('heal',n)} 체력 ${r0(HAND.heal.k(n)*100)}% 회복`,{hand:1}),
orbit:C1('도는 뼈다귀',1,8,n=>`뼈다귀 ${1+r0(str(n))}개가 돌며 때림`,{skill:1}),
curl:C1('웅크리기',2,8,n=>`${T1('curl',n)} 2초간 피해 -80%`,{hand:1}),
fana:C1('광분 오라',3,13,n=>`내 공속 +${r0(quickOf(n)*100)}%, 몹 공속 -${r0(dullOf(n)*100)}%, 할퀴기 범위 +${r0(farOf(n)*100)}%`,{aura:1,from:1}),
spin:C1('발톱 폭풍',4,9,n=>`${T1('spin',n)} 2초간 돌며 빨아들이고 총알을 쳐냄`,{hand:1}),
cure:C1('부르르 털기',5,7,n=>`${T1('cure',n)} 상태이상 제거, 2초 면역`,{hand:1}),
ward:C1('보호막',8,7,n=>`${wardT(n)}초마다 한 대 막음`,{def:1}),
rend:C1('날 세우기',1,9,n=>`물리 피해의 ${r0(TRUE*n*100)}%를 고정 피해로. 때릴 때마다 상처(10개까지): 하나에 피해 +${(WOUND*n*100).toFixed(1)}%, 놈은 약해지고 잡으면 체력 회복`),
burn:C1('화염 오라',7,12,(n,W)=>`주변을 ${power2.burn(n,W).dmg}씩 태움`,{aura:1,from:1}),
fang1:UP('fang','물고 늘어지기',9,'같은 놈 연속 공격 시 피해 최대 +20%'),
burn1:UP('burn','펑! 불꽃놀이',13,'불타 죽으면 폭발'),
fana1:UP('fana','한 번 더',11,'할퀴기 +1회'),
bark1:UP('bark','우렁찬 짖기',12,'짖으면 1초 기절'),
spin1:UP('spin','마무리 한 방',16,'다 돌면 둘레에 크게 한 방'),
burn2:UP('burn','번지는 불',18,'불이 옆으로 옮음'),
cure1:UP('cure','물벼락',19,'털 때 주변 2초 느려짐'),
cold:C1('냉기 오라',14,14,(n,W)=>`주변을 ${power2.cold(n,W).dmg}씩 얼리고 ${Math.round((1-power2.cold(n,W).slow)*100)}% 느리게`,{aura:1,from:1}),
cold1:UP('cold','얼음 파편',22,'얼어 죽으면 파편'),
burn3:UP('burn','운석',26,'5초마다 운석'),
curl1:UP('curl','가시 털',27,'웅크릴 때 피해 반사'),
heal1:UP('heal','되살아나기',28,'한 번 부활'),
cold2:UP('cold','얼면 약해짐',30,'느려진 놈 피해 +25%'),
fang2:UP('fang','피 냄새',33,'물린 놈들이 피 흘림. 때리면 체력 회복'),
cold3:UP('cold','눈보라',35,'8초마다 주변 얼림'),
orbit1:UP('orbit','묵직한 뼈',37,'뼈다귀 0.4초 기절'),
ward1:UP('ward','얼음 보호막',38,'보호막이 터지면 주변 얼림'),
spin2:UP('spin','멈추지 않는 폭풍',40,'1초 더 돎'),
curl2:UP('curl','버티기',41,'한 방에 체력 20%까지만 깎임'),
orbit2:UP('orbit','바깥 고리',43,'뼈다귀 고리 +1'),
volt:C1('번개 오라',21,18,(n,W)=>`2초마다 벼락 1~${power2.volt(n,W).max}`,{aura:1,from:1}),
volt1:UP('volt','튀는 벼락',24,'벼락이 2마리에게 튐'),
volt2:UP('volt','감전',32,'벼락 0.5초 기절'),
volt3:UP('volt','천둥',39,'8초마다 화면 전체 벼락')};
// 합체 카드. 레벨을 따로 배우지 않음 (at은 두 스킬 가운데 늦은 쪽)
for(const q in MIX){ const [a,b,name,say]=MIX[q]; CARDS[q]={of:a,mix:b,name,at:Math.max(CARDS[a].at,CARDS[b].at),w:16,max:1,text:()=>say}; }
// 스킬마다 마지막 특수능력 후보. 9단계를 다 배운 뒤 이 가운데 하나만 고를 수 있음
export const UPS={}; for(const k in CARDS){ const c=CARDS[k]; if(c.of&&!c.mix) (UPS[c.of]??=[]).push(k); else if(!c.of) UPS[k]??=[]; }
// 같은 스킬을 3단계 올릴 때마다 붙는 작은 특수능력 (perk(k,1)=3단계, 2=6단계, 3=9단계)
export const PERK={rend:['할퀴면 발톱 칼날이 날아가 꿰뚫음','같은 놈을 때릴수록 고정 피해 +20%씩 (최대 2배)','치명타가 나면 고정 피해 3배'],fang:['대장과 정예는 30% 더 세게 뭄','물리면 0.6초 기절','물어서 잡으면 쿨타임이 절반'],spin:['돌 때 잡으면 0.2초 더 돎 (최대 5초)','0.5초 더 돎','도는 동안 피해 30% 덜 받음'],curl:['웅크린 동안 독과 불에 안 아픔','다 웅크리면 체력 5% 회복','막은 피해의 3배를 펴면서 터뜨림'],cure:['털면 체력 3% 회복','안 걸리는 시간 1초 더','털어 낸 것을 둘레 몹에게 옮김'],heal:['먹으면 3초 동안 피해 +15%','최대 체력 +12%','먹으면 3초 무적'],bark:['짖으면 날아오는 것이 사라짐','짖고 나면 4초 동안 피해 +15%','화면 전체에 짖고 몹이 3초 도망감'],fana:['이동속도 +8%','이어서 할퀼 때 마지막 한 번은 피해 +30%','잡을수록 공속 +3%씩 쌓임 (최대 +60%)'],orbit:['뼈다귀가 날아오는 것을 막아 줌','뼈다귀 피해 +40%','뼈다귀가 2배로 커지고 피해 2배'],ward:['보호막이 터지면 둘레를 밀쳐냄','보호막을 두 장까지 쌓음','세 장까지 쌓이고 깨질 때마다 폭발'],burn:['불이 더 오래 탐','불타는 놈은 피해를 8% 더 받음','불타다 죽으면 폭발하며 옆으로 번짐'],cold:['가끔 꽁꽁 얼려 버림','느려진 놈은 공격력 15% 약해짐','10초마다 오라 안의 몹을 모두 2초 얼림'],volt:['벼락 맞을 확률 +15%','대장에게 벼락 피해 +40%','벼락이 한 번에 두 줄기']};
// 둘째 기능: 캐릭터가 골드로 한 번 배우면 그 뒤로 그 스킬은 늘 두 가지 일을 함 (카드로 고르는 것이 아님). [배우는 레벨, 이름, 설명]
export const TWIN={rend:[6,'파고드는 발톱','체력이 절반 넘게 남은 놈에게 할퀴기 피해 +15%'],fang:[15,'꿰뚫는 이빨','할퀴기도 몹의 방어력을 절반만 침'],spin:[31,'속성 폭풍','도는 동안 붙는 오라 속성 피해가 1.4배'],curl:[34,'두툼한 살','단계마다 최대 체력도 3.5% 늘어남'],burn:[10,'불타는 발톱','할퀴기에 화염 피해가 붙음'],cold:[17,'얼음 발톱','할퀴기에 냉기 피해가 붙고 느려짐'],heal:[20,'사냥꾼의 식사','잡을 때도 체력을 회복함'],volt:[23,'번개 발톱','할퀴기에 번개 피해가 붙음'],orbit:[25,'뼈다귀 방패','맞을 때 가끔 뼈다귀가 막아 줌'],bark:[29,'왈왈왈','두 번 연달아 짖음'],fana:[36,'핏발 선 눈','단계마다 할퀴기 피해도 5% 늘어남'],cure:[46,'깨끗한 털','상태이상을 25% 확률로 아예 안 걸림'],ward:[45,'숨 돌리기','보호막이 막아 주면 체력 3% 회복']};
export const SKILLED=46, twinAt=lv=>Object.keys(TWIN).find(k=>TWIN[k][0]===lv);
// 캐릭터 레벨 2~46: 골드로 배우면 스킬·업그레이드·둘째 기능이 하나씩 늘어남
export const opens=lv=>lv>1?Object.keys(CARDS).filter(k=>CARDS[k].at===lv&&!CARDS[k].mix):[];
// 연달아 할퀼 때 한 번의 피해 비율 (0=한 번만 할큄)
// 날 세우기 3단계의 날아가는 칼날: 할퀴기와 같은 모양·크기, 피해는 3분의 1, 235만큼만 날아감
export const BLADE={dmg:1/3,far:235};
export const STRIKE=[1,.74,.64,.58,.54,.51];
// 뼈다귀와 짖기의 피해 = 지금 낀 무기 피해의 몇 배인지
const SK={bark:2.6,orbit:.45};
export const skillDice=(k,w,plus)=>[w.small,w.large].map(v=>Math.max(1,Math.round((v/(w.k||1)+plus)*SK[k])));
// 오라와 스킬의 밑천: 느리고 센 무기든 빠르고 약한 무기든 같은 등급이면 똑같게
export const auraW=(w,plus)=>(w.small+w.large)/2/(w.k||1)+plus;
// 강아지가 좋아하는 것 [이름, 값, 그림]. 상점에 팔아서 강화 주문서을 삼
export const JUNK=[['구멍 난 양말',8,'i_sock'],['삑삑이 공',18,'i_ball'],['황금 뼈다귀',45,'i_gbone']], SHOP={dai:700,zel:540,acc:480};
export const junkOf=id=>JUNK[+String(id).split('-').at(-1)];
// 몹 크기별 기본: hp, 공격[최소,최대], 속도, 몸 반지름, 경험치
const BODY={small:{hp:9,atk:[2,3],v:92,r:26,xp:1},medium:{hp:21,atk:[3,4],v:74,r:34,xp:2},large:{hp:50,atk:[5,7],v:56,r:48,xp:5}};
// 난이도마다 마법사로 나오는 비율. 멀리서 속성 탄을 쏨 (화염=계속 탐, 번개=피해가 들쭉날쭉, 냉기=느려짐)
const MAGE=[.04,.10,.16];
const SHOOT={soldier:{gap:4.0,v:210,far:330},drone:{gap:4.8,v:180,far:290},ufo:{gap:3.6,v:180,far:330},bowbone:{gap:3.3,v:330,far:350},spider:{gap:4.4,v:230,far:270,web:1,near:1},eye:{gap:4.2,v:190,far:300,el:'volt'}};
// 뛰어드는 놈들: a~b 거리에서, cd초마다, wait만큼 웅크렸다가 t초 동안 최고 속도 v로. h=피해 배율
const LEAP={wasp:{a:110,b:430,cd:[2.6,2],t:.45,v:760,h:.9,air:1},crow:{a:140,b:480,cd:[3.6,2.5],wait:.35,t:.5,v:900,h:1.2,air:1},dogbot:{a:70,b:300,cd:[2.6,2],wait:.28,t:.30,v:850,h:1.1},xhound:{a:110,b:420,cd:[3,2],wait:.36,t:.40,v:1000,h:1.2},punk:{a:90,b:280,cd:[4,2.5],wait:.34,t:.34,v:760,h:1.25}};
// 느리고 센 놈들: d 안에 들어오면 바닥에 빨간 원을 알리고 내려찍음
const POUND={scorp:{d:215,r:64,wait:.80,k:1.35,cd:3.4},worker:{d:150,r:118,wait:.78,k:1.2,cd:4,self:1},golem:{d:190,r:160,wait:1.0,k:1.3,cd:4.6,self:1}}, WEAVE={zrat:1.25,rat:1.2,bat:1.15};
export const seeded=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; };
// 뒤로 갈수록 세지는 배율. 스킬은 판마다 새로 찍으므로 고르게 오르고, 악몽·지옥에서 한 번씩 껑충 뜀 (장비를 키워야 넘어감)
const STEP={hp:[[1,1],[2.6,4.3],[3.15,5.5]],atk:[[1,1],[2.45,3.4],[2.35,3.45]]};
// 몬스터는 약하게, 수는 많게: 체력·공격은 줄이고 나오는 수를 늘림. 경험치·골드·물건은 늘어난 수만큼 나눠 전체 양을 맞춤
export const SWARM={hp:[.92,1.57,1.91],atk:[1.08,1.6,1.76],many:1.45};
// 악몽·지옥에서는 내 속성 저항이 이만큼 깎임. 저항 장비와 보석을 생각하게 함
export const CURSE=[0,15,30];
// 판마다 몹 공격력 보정: 자동 강아지가 여러 번 해 보고 악몽은 1~2번, 지옥은 3~5번 만에 깨지게 맞춘 값 (test/tune.mjs) [악몽 50판, 지옥 50판]
// 보통 난이도 50판의 압박: 피가 살짝씩 깎이되 웬만하면 안 죽게 맞춘 값 (test/soft.mjs). 공격·체력·걸음이 함께 조금씩 오름. BRAVE=체력이 넉넉할 때 자동 강아지가 몹에게 붙는 정도 (1=멀찍이 피함)
export const SOFT=[0.75,1.78,2.48,2.17,3.02,2.76,2.78,3.72,2.19,2.39,4.02,3.96,3.95,3.17,3.78,3.44,3.97,3.62,3.54,3.79,5.6,3.99,4.01,4.02,3.47,2.97,2.65,3.99,4.01,3.99,5.63,5.63,5.63,4.02,5.63,5.63,3.84,5.63,4.02,4.01,5.63,6.83,1.62,5.63,2.23,2.23,4.02,1.34,5.53,4.0]; const BRAVE=.35;
// 보통 난이도에 섞여 나오는 '성난 놈'(붉은빛)의 정도, 판마다 0~1. 움찔하지 않고 정해진 대수를 버티며 끝까지 달려와 한 대 때림. 한 대는 최대 체력의 4~6%라 살짝씩 깎임 (test/dare.mjs로 맞춤)
export const DARE=[0,0,0,0,0,0,0,0,0,0,0.35,0.36,0.63,0.55,0.78,0.53,0.52,0.9,0.31,0.21,0.71,0.46,0.75,0.64,0.6,0.89,0.07,0.77,0.6,0.77,1,1,1,1,1,1,0.93,1,0.77,0.88,1,1,0.74,1,0.03,0.12,0.85,1,1,0.92]; const DASH=[1.7,2.1,1.8,1.8,1.8], angry=x=>x>0?{odds:.03+.19*x,grit:Math.round(6+26*x),bite:.04+.02*x}:{odds:0,grit:6,bite:.04};
export const EASE=[[2.67,2.88,2.92,1.95,1.92,2.04,2.86,2.01,1.86,2.24,3.21,4.03,3.5,3.93,1.72,3.09,3,2.97,2.41,2.27,3.99,2.14,2.46,2.07,1.21,1.11,1.29,4.3,1.56,2.36,2.83,2.42,4.3,1.87,3.91,2.51,2.3,1.76,1.67,1.54,1.39,1.2,1.12,1.65,1,1,2.15,1.03,2.83,1.67],[2.8,3.83,4.1,2.84,2.73,3.24,3.34,5.38,2.73,2.57,4.49,4.31,4.75,3.23,2.67,3.93,4.62,2.77,2.94,2.27,3.96,3.63,3.51,3.48,1.84,1.48,2.23,3.82,2.59,2.92,3.96,4.55,6.38,2.16,4.12,4.2,3.04,3.16,2.11,2.35,2.75,1.96,1.62,1.18,1.26,1.16,3.79,1.55,3.35,1.47]];
// 탑은 지옥 마지막 판에서 시작해 한 층마다 체력 9%, 공격 4.5%씩 세짐
export const power=n=>{ const f=floorOf(n); if(f){ const p=power(LEVELS-1); return {hp:p.hp*1.09**(f-1),atk:p.atk*1.045**(f-1),many:p.many}; } const L=WORLDS.length*STAGES, d=Math.floor(n/L), q=(n%L)/(L-1), e=deep(n), up=k=>STEP[k][d][0]+(STEP[k][d][1]-STEP[k][d][0])*q; return {hp:(1+e*.14)*.92*SWARM.hp[d]*up('hp')*(d?EASE[d-1][n%L]**.7:SOFT[n%L]**.45),atk:(1+e*.075)*.64*SWARM.atk[d]*up('atk')*(d?EASE[d-1][n%L]:SOFT[n%L]),v:d?1:Math.min(1.4,1+.10*(SOFT[n%L]-1))*[1,1.35,1.1,1,1.12][Math.floor(n%L/STAGES)],many:(n?1:.76)+Math.min(.45,e*.008)}; };
// 판 안의 레벨: 처음에는 금방 오르고 갈수록 천천히. 4분이면 25쯤이고 거기서 멈춤
export const LV_MAX=25, need=lv=>Math.round(5+lv*1.9+lv*lv*.2);
// 판 성격: 판마다 좋은 스킬이 다르도록 몹의 수·체력·공격과 속성 저항을 바꿈
export const MOOD={mix:{name:'골고루',tip:'무엇이든 괜찮아요',many:1,hp:1,atk:1,xp:1,big:0,phys:0,el:0},horde:{name:'떼거리',tip:'약한 놈들이 잔뜩. 오라와 공격 범위가 좋아요',many:1.65,hp:.60,atk:.72,xp:.66,big:-.5,phys:0,el:0},tough:{name:'단단한 놈들',tip:'수는 적고 체력이 많아요. 센 발톱과 급소가 좋아요',many:.66,hp:1.55,atk:.97,xp:1.6,big:1,phys:-20,el:30},fierce:{name:'사나운 놈들',tip:'아프게 때려요. 단단한 털과 체력 회복이 좋아요',many:.92,hp:.85,atk:1.42,xp:1.1,big:.3,phys:0,el:0},king:{name:'대장판',tip:'대장이 아주 세요. 피해와 방어를 같이 챙기세요',many:.95,hp:1,atk:1.05,xp:1.05,big:0,phys:0,el:0}};
export const moodOf=n=>castOf(n).mood;
const TAU=Math.PI*2, wrap=a=>{ a=(a+Math.PI)%TAU; return (a<0?a+TAU:a)-Math.PI; };
export class Run{
// gear={weapon,plus,armor,armorPlus}. 스킬은 판마다 처음부터 (carry=시험할 때만 쓰는 시작 스킬)
constructor(n,gear={},seed=Date.now()){
Object.assign(this,{n,pas:gear.pas||1,tree:treeOf(gear.tree,gear.pas||1),...where(n),r:seeded(seed),t:0,x:0,y:0,vx:0,vy:0,face:1,back:false,lv:1,xp:0,kills:0,events:[],mobs:[],ticks:[],toss:[],dogs:[],gems:[],shots:[],zones:[],pick:{},cd:{},byHand:false,px:0,py:0,mud:0,id:1,swing:0,queue:[],pend:0,over:null,loot:[],slow:0,hurtAt:-9,spawn:0,elite:0,boss:null,cool:{},tick5:0,moving:false,auto:{a:0,t:0},orb:0,total:0});
if(gear.carry){ this.pick={...gear.carry.pick}; this.lv=gear.carry.lv; } this.w=WEAPONS[gear.weapon]||WEAPONS.paw; this.weapon=WEAPONS[gear.weapon]?gear.weapon:'paw'; this.plus=gear.plus||0; const a=ARMORS[gear.armor]||ARMORS.none, h=HELMS[gear.helm]||HELMS.bald, nk=NECKS[gear.neck]||NECKS.bare, b=BOOTS[gear.boots]||BOOTS.barefoot, rg=RINGS[gear.ring]||RINGS.bareleg, on=(q,base)=>q===base?0:1; this.fx=new Set([this.w,a,h,nk,b,rg].flatMap(q=>[q.fx,q.fx2]).filter(Boolean)); const S=this.S={might:0,phys:0,crit:0,haste:0,area:0,boss:0,res:0,hp:0,ac:0,far:0,leech:0,regen:0,move:0,wise:0,find:0,p_phys:0,p_fire:0,p_volt:0,p_cold:0,...sumGems(gear.gems)}; S.might+=.06*Math.min(12,gear.cheer||0); const add={hp:S.hp,ac:S.ac,move:S.move,crit:S.crit,el:0}; { const N={}; for(const q of[this.w,a,h,nk,b,rg]) if(q.set) N[q.set]=(N[q.set]||0)+1; for(const k in N){ if(N[k]>1) for(const s in SETS[k].two) add[s]+=SETS[k].two[s]; if(N[k]>2) this.fx.add(SETS[k].fx); } } const rp=on(rg,RINGS.bareleg)*(gear.ringPlus||0); this.ac=a.ac+h.ac+b.ac+(rg.ac||0)+add.ac+((gear.armorPlus||0)+(gear.helmPlus||0))*.2; this.boot=b.move+(a.move||0)+add.move+on(b,BOOTS.barefoot)*(gear.bootsPlus||0)*.01; this.el=nk.el+(rg.el||0)+rp+add.el+on(nk,NECKS.bare)*(gear.neckPlus||0)*2; this.res=S.res+(a.res||0)+(h.res||0)+(b.res||0)+(rg.res||0)+nk.res+on(nk,NECKS.bare)*(gear.neckPlus||0); this.luck=(nk.crit||0)+(rg.crit||0)+add.crit+(this.fx.has('keen')?.08:0); this.climb=gear.climb||0; Object.assign(this,{souls:[],trail:[],ghost:null,shield:false,fury:0,wrath:0,burnMe:0,P:passive(gear.pas||0)}); this.P.leech+=S.leech; this.P.far=1-(1-this.P.far)*(1-S.far); this.max=this.hp=Math.round((this.fx.has('bulk')?1.12:1)*(85+a.hp+h.hp+b.hp+(rg.hp||0)+rp+add.hp+(gear.armorPlus||0)*3+(gear.helmPlus||0)*2+(gear.bootsPlus||0)*2)*(1+.10*Math.min(12,gear.cheer||0))*(1+.015*this.climb))+this.P.hp; if(!Object.keys(this.pick).length){ this.tips=advise(n); this.pend=1; this.cards=this.deal(); } this.tips??=advise(n); this.mood=MOOD[moodOf(n)]; this.up=power(n); this.up.hp*=this.mood.hp; this.up.atk*=this.mood.atk; this.up.many*=this.mood.many; if(n<2){ this.up.atk*=n?.88:.72; this.up.hp*=n?.8:.55; } this.world_=WORLDS[this.world]; this.cast=castOf(n); lay(this.world,this.stage); if(this.world===3){ this.up.atk*=.60; this.up.hp*=this.diff?.75:.90; } if(this.world===4){ this.up.atk*=.62; this.up.hp*=.88; }
}
has(k){ return this.pick[k]||0; }
// tier=그림이 화려해지는 단계, wake=업그레이드를 배웠는지
tier(k){ return Math.floor(this.has(k)/TIER); }
twin(k){ return this.pas>=TWIN[k][0]&&this.has(k)>0; }
// 지금 올릴 수 있는 끝 단계: 마지막 특수능력 1, 보통 9, 모두 트리 6
cap(k){ const c=CARDS[k]; return c.max===1?1:this.even?ALL_MAX:FULL; }
perk(k,t=1){ return this.has(k)>=TIER*t; }
wake(k,t=1){ return !!this.pick[k+t]; }
st(k){ return str(this.has(k)); }
say(t,o={}){ this.events.push({t,...o}); }
roll(a,b){ return a+Math.floor(this.r()*(b-a+1)); }
// 날아가는 칼날 한 대: 할퀴기 한 줄과 같은 식에 q배
rake(m,q){ const w=this.w, k=w.k||1, f=this.plus*k, [v]=this.dice(w[m.size]), u=(1+this.S.phys+(this.twin("fana")?.05*this.has("fana"):0))*this.might; return Math.max(1,Math.round((Math.max(v*.25,v*u-m.ac*Math.sqrt(k)*(this.twin('fang')?.5:1))+f*this.might)*q)); }
// 지금 몸에 난 상처 수, 상처 더 내기
cuts(m){ return m.cutEnd>this.t?m.cutSum:0; }
wound(m,n=1){ if(!this.has('rend')) return; m.cutSum=Math.min(CUTS,this.cuts(m)+n); m.cutEnd=this.t+4; }
// 피 흘리는 놈을 때리면 핥아서 체력 회복 (1초에 여섯 번까지)
lick(){ if((this.lickT||0)>this.t) return; this.lickT=this.t+.16; this.heal(Math.max(1,Math.round(this.max*.004)),true); }
// 같은 놈을 이어서 할퀼 때마다 4%씩, 다섯 번까지. 2초 동안 안 할퀴면 처음부터
grip(m){ if(!this.wake('fang')) return 1; const n=(m.gripT||0)>this.t?m.grip||0:0; m.grip=Math.min(5,n+1); m.gripT=this.t+2; return 1+.04*n; }
// 광분 오라: 단계마다 오라 안에 있는 몹의 공격이 느려짐 (9단계 15%). 1이면 그대로
dull(m){ const n=this.has('fana'); return n&&Math.hypot(m.x-this.x,m.y-this.y)<this.auraR('fana')+m.r*.6?1-dullOf(n):1; }
// 할퀴기 한 번에 들어가는 횟수와 줄어드는 힘을 합친 배율
get claws(){ return this.combo*STRIKE[this.combo-1]; }
// 직접 쓰는 스킬 쓰기 (버튼·자판)
use(k){ return handUse(this,k); }
get combo(){ return 1+this.P.hits+(this.wake('fana')?1:0); }
// 모두 트리 보너스는 다른 트리를 고를 수 있게 된 뒤부터 (그 전에는 나오는 스킬이 똑같음)
get even(){ return this.tree==='all'&&this.pas>=TREE.aura.at?1:0; }
get might(){ return (1+this.S.might+this.P.might)*(1+.015*this.climb)*(this.wrath>0?1.4:1)*(this.cheer>0?1.15:1); }
get elem(){ return (1+(this.el+this.P.el)/100)*this.might; }
get W(){ return auraW(this.w,this.plus); }
get gap(){ return this.w.gap*(this.hex>0?1.25:1)/(1+(this.has('fana')?quickOf(this.has('fana')):0)+(this.frenzy>this.t?.03*this.rage:0)+(this.fx.has('haste')?.10:0)+this.S.haste+(this.fx.has('berserk')?.45*(1-this.hp/this.max):0)); }
get span(){ return this.reach+24; }
get reach(){ return Math.min(470,this.w.reach*(1+this.S.area)*(this.fx.has('giant')?1.15:1)*(1+farOf(this.has('fana')))*(1+this.P.size)); }
get clean(){ return 1+this.P.clean; }
get sick(){ return this.pois>0||this.curse>0||this.hex>0||this.burnMe>0; }
// 상태이상 걸기. 이미 걸려 있으면 시간만 다시 채움
afflict(k,n=0){ if(this.over||this.clear>this.t||this.twin('cure')&&this.r()<.25) return; const f={poison:'pois',curse:'curse',hex:'hex'}[k], old=this[f]||0; if(!(old>0)) this.say('ail',{k}); this[f]=Math.max(old,AIL[k].s); if(k==='poison') this.psN=Math.max(1,Math.round(n*.12),old>0?this.psN||1:1); }
// 시간이 지나면 풀림. 털기를 배웠으면 더 빨리
shake(dt){ const q=dt*this.clean; for(const f of['pois','curse','hex']) this[f]=Math.max(0,(this[f]||0)-q); if(this.pois>0&&(this.psT=(this.psT||0)-dt)<=0){ this.psT=.8; this.bite(this.psN,{dot:true,ail:'poison'}); } }
get speed(){ return (this.hex>0?.75:1)*188*(1+this.boot+this.P.move+(this.perk('fana')?.08:0))*(this.mud>0?.6:1)*(this.curlT>0?.5:1)*(this.spinT>0?1+SPIN_V*this.has('spin'):1)*(this.rush>0?1.25:1)*(this.fx.has('flee')&&this.hp<this.max*.4?1.35:1); }
get area(){ return 1+this.S.area; }
// 발톱회전이 닿는 거리: 스킬 단계 x 범위 x 무기 등급
get sweep(){ return HAND.spin.r(this.has('spin')||1)*this.area*GROW[gradeOf(this.w)]; }
// 한 걸음. move={x,y}=손으로 움직이는 방향(없으면 자동)
step(dt,move=null){
if(this.over||this.pend) return; this.t+=dt; const auto=move||this.think(dt), l=Math.hypot(auto.x,auto.y), v=this.speed*(this.lock>0?.80:1); this.moving=l>.08; const q=1-Math.exp(-dt*(l>.08?7:10)); this.vx+=((l>1?auto.x/l:auto.x)*v-this.vx)*q; this.vy+=((l>1?auto.y/l:auto.y)*v-this.vy)*q; this.mud=Math.max(0,this.mud-dt*this.clean); if(this.burnMe>0){ this.burnMe-=dt*this.clean; this.bmT=(this.bmT||0)-dt; if(this.bmT<=0){ this.bmT=.8; this.bite(this.bmN,{el:'fire',far:true,dot:true}); } } this.shake(dt); { const k=Math.exp(-dt*6); this.x+=(this.vx+this.px)*dt; this.y+=(this.vy+this.py)*dt; this.px*=k; this.py*=k; } const wall=block(this.world,this.x,this.y,20); if(wall){ this.x+=wall.x; this.y+=wall.y; const k=this.speed*.55*dt; this.x+=wall.sx*k*(Math.abs(auto.y)>Math.abs(auto.x)?1:0); } if(Math.abs(this.vx)>12&&!this.lock) this.face=this.vx>0?1:-1; if(this.moving&&!this.lock) this.back=this.vy<-Math.abs(this.vx)*.55-20;
this.lock=Math.max(0,(this.lock||0)-dt); this.spawning(dt); this.herd(dt); this.claw(dt); this.skills(dt); relic.step(this,dt); tick.step(this,dt); this.fly(dt); this.collect(dt); this.tick5+=dt; if(this.tick5>=5){ this.tick5-=5; const g=Math.round(this.S.regen+this.P.regen); if(g) this.heal(g); }
}
// 자동으로 움직이기: 열여섯 방향 가운데 제일 좋은 쪽. 기본은 먹이를 주우러 다니면서 싸우기, 체력이 낮거나 빙 둘러싸이면 물러나기
think(dt){
const A=this.auto; A.t-=dt; if(A.t>0) return {x:Math.cos(A.a)*A.v,y:Math.sin(A.a)*A.v}; A.t=.12; const near=this.mobs.filter(m=>Math.hypot(m.x-this.x,m.y-this.y)<430), low=this.hp/this.max, tight=near.filter(m=>Math.hypot(m.x-this.x,m.y-this.y)<120+m.r*.5).length, flee=low<.30||tight>=(low>.65?8:6), bold=!this.diff&&!flee&&low>.55, fear=flee?1.5:(low>.7?.42:low>.5?.62:.85)*(bold?BRAVE:1), want=this.reach*(flee?1.6:bold?.42:.72);
// 먹이: 가까운 것일수록, 뭉쳐 있을수록, 큰 것일수록 끌림
let F=null, best0=0; for(const g of this.gems){ const d=Math.hypot(g.x-this.x,g.y-this.y); if(d>760) continue; let v=g.k==='bone'?(low<.75?30:3):g.k==='box'?24:g.k==='item'?7:g.n; for(const o of this.gems) if(o!==g&&Math.abs(o.x-g.x)<110&&Math.abs(o.y-g.y)<110) v+=(o.n||2)*.5; v/=(60+d)**1.15; if(g===A.food) v*=1.35; if(v>best0){ best0=v; F=g; } } A.food=F;
let T=null, td=1e9; for(const m of this.mobs){ const d=Math.hypot(m.x-this.x,m.y-this.y)-(m.boss?80:0); if(d<td){ td=d; T=m; } } let best=-1e9, a=A.a, vv=1; const pull=F?(flee?.006:.030):0;
for(let i=0;i<=16;i++){ const stop=i===16, q=i/16*TAU, X=this.x+(stop?0:Math.cos(q)*58), Y=this.y+(stop?0:Math.sin(q)*58); let s=stop?-.35:Math.cos(wrap(q-A.a))*.42; for(const m of near){ if(m.stun>0) continue; if(m.leap>0||m.crouch>0){ const e=m.leap>0?m.dir:[(this.x-m.x)/(Math.hypot(this.x-m.x,this.y-m.y)||1),(this.y-m.y)/(Math.hypot(this.x-m.x,this.y-m.y)||1)], px=X-m.x, py=Y-m.y, al=px*e[0]+py*e[1]; if(al>0&&al<420&&Math.abs(px*e[1]-py*e[0])<m.r+26) s-=3; } const d=Math.hypot(m.x-X,m.y-Y)-m.r*.8, k=m.boss?2.6:m.size==='large'?1.5:1; s-=k*(d<34?6:d<70?2.2:d<130?.5:0)*fear; } for(const b of this.shots) if(b.foe){ const px=X-b.x, py=Y-b.y, l=Math.hypot(b.vx,b.vy)||1, along=(px*b.vx+py*b.vy)/l, side=Math.abs(px*b.vy-py*b.vx)/l; if(along>0&&along<230&&side<44) s-=3.2; } for(const z of this.zones) if(z.foe&&Math.hypot(z.x-X,z.y-Y)<z.r+34) s-=10;
if(T){ const d=Math.hypot(T.x-X,T.y-Y)-T.r*.5; s-=Math.abs(d-want)*(flee?.012:F?.0035:.013); } if(F) s-=Math.hypot(F.x-X,F.y-Y)*pull; s-=Math.hypot(X,Y)*.0001; if(!stop&&block(this.world,X,Y,26)) s-=2.2; if(s>best){ best=s; a=q; vv=stop?0:1; } }
A.a=a; A.v=vv; return {x:Math.cos(a)*vv,y:Math.sin(a)*vv};
}
// 오라가 없는 앞쪽 레벨에는 몹이 약하게 시작해서 2분쯤, 그리고 15레벨쯤 제 힘이 됨 (늦게 크면 몹도 천천히 세짐)
warm(k){ return k+(1-k)*Math.min(1,this.t/(TIME*.45),(this.lv-1)/14); }
add(size,o={}){
const b=BODY[size], a=this.r()*TAU, d=o.d||720+this.r()*120, W=this.world_, sp=o.sp||this.who(size), Q=ZOO[sp]||ZOO.golem, hp=Math.round(b.hp*Q.hp*W.hp*this.up.hp*this.warm(.45)*(1+this.t/TIME*.45)*(o.hp||1)*(.9+this.r()*.2)); const imm=immOf(ZOO[sp]?sp:'golem',this.diff), res={phys:Q.phys||0,fire:0,volt:0,cold:0}; if(this.diff) for(const e of['fire','volt','cold']) res[e]+=this.diff*10; for(const e in res) res[e]+=e==='phys'?this.mood.phys:this.mood.el; res[Q.weak]=-50; if(imm) res[imm]=o.set?.boss||o.set?.elite?60:imm==='phys'?60:100; const m={id:this.id++,sp,res,ac:armorOf(sp,this.diff)+(this.mood===MOOD.tough?1:0),imm:o.set?.boss||o.set?.elite?null:imm,trick:2+this.r()*3,size:size==='large'?'large':'small',body:size,x:o.x??this.x+Math.cos(a)*d,y:o.y??this.y+Math.sin(a)*d*1.25,hp,max:hp,r:b.r*(o.scale||1),scale:o.scale||1,atk:b.atk.map(v=>Math.max(1,Math.round(v*Q.atk*W.atk*this.up.atk*this.warm(.65-.1*this.diff)*(o.atk||1)))),v:b.v*Q.v*W.speed*(this.up.v||1)*(.9+this.r()*.2)*(o.v||1),xp:b.xp*1.25*this.mood.xp/SWARM.many,cool:.4,stun:0,cold:0,burn:0,kx:0,ky:0,hurt:0,shoot:SHOOT[sp]?2+this.r()*2:0,blink:3+this.r()*4,...o.set}; if(!m.boss&&!m.elite&&!m.mini&&!m.risen&&size!=='large'&&!SHOOT[sp]&&!LEAP[sp]&&!m.gang&&!m.mini&&!/ghost|minebot|sniper|worm|bat|rat/.test(sp)&&this.r()<MAGE[this.diff]*(this.world?1:.5)){ m.mage=['fire','volt','cold'][Math.floor(this.r()*3)]; m.cast2=1.5+this.r()*2; m.hp=m.max=Math.ceil(m.max*.85); } if(m.elite||m.magic){ const L=Object.keys(AFFIX), k=m.affix??=L[Math.floor(this.r()*L.length)]; if(k==='swift') m.v*=m.gang?1.22:1.5; if(k==='stone'){ m.res.phys+=35; m.hp=m.max=Math.ceil(m.max*1.1); } if(k==='frost') m.res.cold=Math.max(m.res.cold,60); const name=Q.name; m.title=m.elite?`${RARE[Math.floor(this.r()*RARE.length)]} ${name}`:`${AFFIX[k][0]} ${name}`; } this.mobs.push(m); return m;
}
// 파란 무리: 같은 놈들이 한데 뭉쳐 같은 성질로 빠르고 세게 몰려옴. 다 잡으면 스킬 하나를 고름
horde(){
const u=this.r(), size=u<.55?'small':'medium', n=size==='small'?6+this.diff:5, a=this.r()*TAU, X=this.x+Math.cos(a)*620, Y=this.y+Math.sin(a)*760, L=Object.keys(AFFIX), affix=L[Math.floor(this.r()*L.length)], id=this.packN=(this.packN||0)+1; (this.gangs??={})[id]={left:n}; let v=0, first=null; const sp=this.who(size); for(let i=0;i<n;i++){ const b=i/n*TAU, q=i?70+this.r()*30:0, m=this.add(size,{sp,x:X+Math.cos(b)*q,y:Y+Math.sin(b)*q,hp:GANG.hp[this.diff],atk:GANG.atk,v:GANG.v,scale:1.14,set:{magic:true,gang:id,affix,lead:!i}}); m.xp*=2.2; v||=m.v; m.v=v; first??=m; } this.say('warn',{text:`파란 무리! ${first.title} 떼`});
}
// 그 몸집의 몬스터를 비율대로 하나 고름. 이 판에 그 몸집이 없으면 있는 놈으로
who(size){ const C=this.cast, L=C[size].length?C[size]:C.medium.length&&size==='large'?C.medium:C.list; let q=this.r()*L.reduce((a,k)=>a+C.rate[k],0); for(const k of L) if((q-=C.rate[k])<=0) return k; return L[0]; }
// 지금(q=판이 얼마나 지났나) 몸집별로 나올 평소 비율
share(q){ const B=this.mood.big*.16, s=.62-.18*q-B, m=.93-.12*q-B*.8; return {small:s,medium:m-s,large:1-m}; }
odds(q){ const C=this.cast, S=this.share(q), L=C.list.map(k=>C.rate[k]*S[ZOO[k].size]**.6), T=L.reduce((a,b)=>a+b,0); return L.map(v=>v/T); }
draw(q){ const L=this.odds(q); let u=this.r(); for(let i=0;i<L.length;i++) if((u-=L[i])<=0) return this.cast.list[i]; return this.cast.list[0]; }
// 한 마리의 평균 값어치가 평소의 몇 배인지. 덩치 많은 판은 뜸하게, 작은 놈 판은 자주 나와서 경험치 전체 양이 맞음
pay(q){ const S=this.share(q), L=this.odds(q), C=this.cast; return Math.max(.62,Math.min(1.7,L.reduce((a,v,i)=>a+v*C.cost(C.list[i]),0)/(S.small+S.medium*2.2+S.large*5))); }
// 보스가 나올 때인지: 시간이 다 됐거나 판 레벨이 끝까지 올랐거나, 먼저 온 쪽
get late(){ return this.t>=TIME||this.lv>=LV_MAX; }
spawning(dt){
const q=this.t/TIME; if(!this.late){ this.spawn-=dt; if(this.spawn<=0){ const n=1+Math.floor(q*2.2+this.r()*1.2), alive=this.mobs.length, many=this.up.many*SWARM.many, pay=this.pay(q), cap=Math.min(CAP,(14+44*q)*many/pay); this.spawn=(1.15-.55*q)/many*pay; for(let i=0;i<n&&alive+i<cap;i++){ const k=this.draw(q); this.add(ZOO[k].size,!this.diff&&this.r()<angry(DARE[this.n]).odds?{sp:k,hp:2.6,v:DASH[this.world],set:{dare:true}}:{sp:k}); } if(this.r()<.05+.05*q&&alive<cap-8){ const a=this.r()*TAU; for(let i=0;i<7;i++) this.add('small',{x:this.x+Math.cos(a)*600+(this.r()-.5)*180,y:this.y+Math.sin(a)*700+(this.r()-.5)*180,v:1.15}); } } }
if(!this.late&&this.elite<TIMES.length&&this.t>TIMES[this.elite]){ const i=this.elite++, size=i%2?'medium':'large', E=this.add(size,{hp:size==='large'?3.2:5.4,scale:1.35,atk:1.9,v:1.05,set:{elite:true,xp:12}}); for(let k=0;k<4+this.diff;k++) this.add(size==='large'?'medium':'small',{x:E.x+(this.r()-.5)*190,y:E.y+(this.r()-.5)*190,hp:GUARD.hp,atk:GUARD.atk,v:GUARD.v,scale:1.08,set:{pack:true}}); this.say('warn',{text:`정예! ${E.title}`}); }
if(!this.late&&(this.horn||0)<PACKS.length&&this.t>PACKS[this.horn||0]){ this.horn=(this.horn||0)+1; this.horde(); }
if(this.late&&!this.boss){ this.mobs=this.mobs.filter(m=>{ const k=Math.hypot(m.x-this.x,m.y-this.y)<420; if(!k) this.say('gone',{id:m.id}); return k; }); const K=this.cast.king, Q=ZOO[K.sp]||ZOO.golem, hp=KING.hp[this.diff]*(15+this.diff*2)*[.8,1.35,1.8][K.rank]/this.mood.hp/Q.hp; this.boss=this.add('large',{sp:K.sp,hp,d:520,scale:[1.9,2.4,2.7][K.rank],atk:[1.35,1.5,1.7][K.rank]*KING.atk[this.diff]/Q.atk,v:.95/Q.v**.6,set:{boss:true,art:K.art,rank:K.rank,xp:0,skill:1.8,cast:0,pct:KING.pct[this.diff][K.rank]*(this.n<4?.35+.16*this.n:1)}}); this.say('boss',{name:K.name,rank:K.rank}); }
if(this.boss){ this.spawn-=dt; if(this.spawn<=0&&this.mobs.length<16){ this.spawn=1.4; this.add(this.r()<.7?'small':'medium'); } }
}
// 몹 움직임: 쫓아오고, 서로 밀어내고, 닿으면 때림. 보스는 슈퍼아머라 밀림·기절·움찔·겁이 안 먹음 (느려짐과 피해는 먹음)
herd(dt){
const M=this.mobs; for(const m of [...M]){ if(m.hp<=0) continue; if(m.boss) m.kx=m.ky=m.stun=m.reel=m.fear=0; const dull=this.dull(m); m.haste=Math.max(0,(m.haste||0)-dt); m.singe=Math.max(0,(m.singe||0)-dt); m.hurt=Math.max(0,m.hurt-dt); m.slow=Math.max(0,(m.slow||0)-dt); m.cool-=dt*dull; m.kx*=Math.exp(-dt*7); m.ky*=Math.exp(-dt*7); m.x+=m.kx*dt; m.y+=m.ky*dt; if(m.burn>0){ m.burn-=dt; m.bt=(m.bt||0)+dt; if(m.bt>.7){ m.bt=0; this.harm(m,m.bd||this.roll(1,2),{k:'burn',el:'fire'}); if(m.hp<=0) continue; } } if(m.bleed>0){ m.bleed-=dt; m.blT=(m.blT||0)+dt; if(m.blT>.5){ m.blT=0; this.harm(m,m.bl,{k:'bleed'}); if(m.hp<=0) continue; } } if(m.stun>0){ m.stun-=dt; continue; } const dx=this.x-m.x, dy=this.y-m.y, d=Math.hypot(dx,dy)||1; if(m.fear>0){ m.fear-=dt; m.x-=dx/d*m.v*1.1*dt; m.y-=dy/d*m.v*1.1*dt; m.face=dx>0?-1:1; continue; }
if(m.reel>0){ m.reel-=dt; continue; }
if(d>1240&&!m.boss&&m.gang){ const a=this.r()*TAU, X=this.x+Math.cos(a)*660, Y=this.y+Math.sin(a)*800; for(const o of M) if(o.gang===m.gang){ o.x=X+(this.r()-.5)*170; o.y=Y+(this.r()-.5)*170; } continue; } if(d>1240&&!m.boss){ const a=this.r()*TAU; m.x=this.x+Math.cos(a)*740; m.y=this.y+Math.sin(a)*920; continue; }
if(m.mage&&d<430){ m.cast2-=dt*dull; if(m.cast2<=0&&d<380){ m.cast2=3.4+this.r()*1.6-this.diff*.3; this.shots.push({foe:true,el:m.mage,x:m.x,y:m.y,vx:dx/d*230,vy:dy/d*230,life:3,ail:'hex',dmg:m.atk.map(v=>Math.max(1,Math.round(v*1.05))),r:18}); this.say('shoot',{x:m.x,y:m.y,el:m.mage}); this.say('strike',{id:m.id}); } if(d<235){ const k=(m.slow>0?m.sk||.6:1)*(d<180?-.7:0)*m.v*dt; m.x+=dx/d*k; m.y+=dy/d*k; continue; } } if(m.boss) this.rule(m,dt,d); if(m.cast>0) continue; if(!m.boss&&this.habit(m,dt,dx,dy,d)) continue; const s=SHOOT[m.sp], keep=s&&!s.near&&!m.dare&&d<s.far*.8&&!m.boss?-.35:1, touch=m.r*.62+24; if((d>touch||keep<0)&&!(m.wind>0)){ const w=WEAVE[m.sp]&&!m.boss?Math.sin(this.t*5+m.id*2)*1.1:Math.sin(this.t*1.3+m.id)*.25, V=m.v*keep*(m.slow>0?m.sk||.55:1)*(m.haste>0?1.6:1)*(m.rage?1.7:1)*(WEAVE[m.sp]||1)*(m.sprint>0?2.2:1)*(m.phase>0?2.4:1)*dt; m.x+=(dx/d-dy/d*w)*V; m.y+=(dy/d+dx/d*w)*V; } m.face=dx>0?1:-1;
if(s){ m.shoot-=dt*dull; if(m.shoot<=0&&d<s.far*1.3){ m.shoot=s.gap*(.8+this.r()*.4)*(m.boss?.8:1); this.shots.push({foe:true,x:m.x,y:m.y,vx:dx/d*s.v,vy:dy/d*s.v,life:3.2,rocket:m.sp==='soldier',web:s.web,el:s.el,dmg:m.atk.map(v=>Math.max(1,Math.round(v*.6))),r:16}); this.say('shoot',{x:m.x,y:m.y}); this.say('strike',{id:m.id}); } }
if(m.sp==='alien'&&!m.boss){ m.blink-=dt; if(m.blink<=0){ m.blink=6+this.r()*5; if(d>200&&this.r()<.6){ const a=this.r()*TAU; this.say('blink',{x:m.x,y:m.y}); m.x=this.x+Math.cos(a)*175; m.y=this.y+Math.sin(a)*175; m.cool=.9; this.say('blink',{x:m.x,y:m.y}); } } }
// 때리기 전에 몸을 움츠렸다가 덤빔. 그 사이에 멀어지면 빗나감
if(m.wind>0){ m.wind-=dt*dull; if(m.wind<=0&&d<touch+30){ this.bite(Math.round(this.roll(...m.atk)*(m.rage?1.25:1)),m); if(m.sp==='broom') this.shove(dx/d,dy/d,430); if(m.sp==='zombie') this.mud=Math.max(this.mud,.9); if(m.sp==='bat') m.hp=Math.min(m.max,m.hp+Math.ceil(m.max*.3)); } } else if(d<touch+10&&m.cool<=0){ m.cool=m.boss?1.0:1.15; m.wind=.30; this.say('strike',{id:m.id}); }
if(d<touch-6&&!m.boss){ const p=(touch-6-d)*.35; m.x-=dx/d*p; m.y-=dy/d*p; } }
for(let i=0;i<M.length;i++) for(let j=i+1;j<M.length;j++){ const a=M[i], b=M[j], dx=b.x-a.x, dy=b.y-a.y, R=(a.r+b.r)*.80, d2=dx*dx+dy*dy; if(d2>=R*R||!d2) continue; const d=Math.sqrt(d2), p=(R-d)*.5/d, wa=a.boss?0:b.boss?2:1, wb=b.boss?0:a.boss?2:1; a.x-=dx*p*wa*.4; a.y-=dy*p*wa*.4; b.x+=dx*p*wb*.4; b.y+=dy*p*wb*.4; }
for(const m of M){ if(m.boss||ZOO[m.sp]?.fly) continue; const w=block(this.world,m.x,m.y,m.r*.55); if(w){ m.x+=w.x; m.y+=w.y; m.x+=w.sx*m.v*.9*dt; m.y+=w.sy*m.v*.9*dt; } }
}
// 뒤로 밀려남
shove(x,y,k){ this.px+=x*k; this.py+=y*k; }
// 몹마다 다른 버릇. 참을 돌려주면 이번에는 평소처럼 걷지 않음
habit(m,dt,dx,dy,d){
const go=(s,v)=>{ m.x+=s[0]*v*dt; m.y+=s[1]*v*dt; }, u=[dx/d,dy/d], k=m.slow>0?m.sk||.6:1; m.trick-=dt*k*this.dull(m); if(m.leap>0){ m.leap-=dt; go(m.dir,m.fast*k); if(d<m.r*.6+30&&!m.done){ m.done=true; this.bite(Math.round(this.roll(...m.atk)*m.hard),m); if(m.sp==='beetle') this.shove(...m.dir,520); } if(m.sp==='beetle'&&block(this.world,m.x,m.y,m.r*.5)){ m.leap=0; m.stun=Math.max(m.stun,1.3); this.say('crash',{x:m.x,y:m.y}); } if(m.leap<=0) m.air=false; return true; }
if(m.crouch>0){ m.crouch-=dt; if(m.crouch<=0){ m.dir=u; m.done=false; if(m.sp==='mantis'){ m.leap=.30; m.fast=Math.min(760,(d+40)/.30); m.hard=1.25; } else if(LEAP[m.sp]){ const J=LEAP[m.sp]; m.leap=J.t; m.fast=Math.min(J.v,(d+45)/J.t); m.hard=J.h; m.air=!!J.air; } else{ m.leap=1.05; m.fast=400; m.hard=1.4; } this.say('leap',{id:m.id,x:m.x,y:m.y}); } return true; }
const J=LEAP[m.sp]; if(J){ if(m.trick<=0&&d>J.a&&d<J.b){ m.trick=J.cd[0]+this.r()*J.cd[1]; if(J.wait){ m.crouch=J.wait; this.say('crouch',{id:m.id}); } else{ m.dir=u; m.leap=J.t; m.fast=Math.min(J.v,(d+30)/J.t); m.hard=J.h; m.done=false; m.air=!!J.air; this.say('hop',{id:m.id,x:m.x,y:m.y}); } return true; } return false; }
const P=POUND[m.sp]; if(P){ if(m.hold>0){ m.hold-=dt; if(m.hold<.3&&!m.fell){ m.fell=true; this.say('strike',{id:m.id}); } return true; } if(m.trick<=0&&d<P.d){ m.trick=P.cd+this.r()*2; m.hold=P.wait; m.fell=false; this.zones.push({foe:true,x:P.self?m.x+u[0]*P.r*.35:this.x,y:P.self?m.y+u[1]*P.r*.35:this.y,r:P.r,wait:P.wait,full:P.wait,ail:ZOO[m.sp].ail,dmg:Math.round(m.atk[1]*P.k)}); return true; } return false; }
switch(m.sp){
case 'centi': m.sprint=Math.max(0,(m.sprint||0)-dt); if(m.trick<=0&&d<460){ m.trick=5+this.r()*3; m.sprint=1.5; this.say('hop',{id:m.id,x:m.x,y:m.y}); } break;
case 'ghost': m.phase=Math.max(0,(m.phase||0)-dt); if(m.trick<=0&&d>150&&d<560){ m.trick=4+this.r()*3; m.phase=.9; } break;
case 'worm': if(m.dig>0){ m.dig-=dt; if(m.dig<=0){ m.x=m.to[0]; m.y=m.to[1]; m.cool=.5; this.say('strike',{id:m.id}); } return true; } if(m.trick<=0&&d<560){ m.trick=6+this.r()*3; m.dig=1.05; m.to=[this.x+this.vx*.3,this.y+this.vy*.3]; this.say('dash',{x:m.x,y:m.y}); this.zones.push({foe:true,x:m.to[0],y:m.to[1],r:74,wait:1.05,full:1.05,ail:'poison',dmg:Math.round(m.atk[1]*1.15)}); return true; } break;
case 'minebot': if(m.fuse>0){ m.fuse-=dt; if(m.fuse<=0){ m.hp=0; m.risen=true; this.kill(m); } return true; } if(d<96){ m.fuse=.80; this.say('crouch',{id:m.id,big:true,x:m.x,y:m.y}); this.zones.push({foe:true,x:m.x,y:m.y,r:98,wait:.80,full:.80,dmg:Math.round(m.atk[1]*1.9),shell:true,el:'fire'}); return true; } break;
case 'sniper': if(m.aim>0){ m.aim-=dt; if(m.aim>.32) m.ray=u; if(m.aim<=0){ this.shots.push({foe:true,x:m.x,y:m.y,vx:m.ray[0]*640,vy:m.ray[1]*640,life:1.3,dmg:m.atk.map(v=>Math.max(1,Math.round(v*1.5))),r:14}); this.say('shoot',{x:m.x,y:m.y}); this.say('strike',{id:m.id}); } return true; } if(m.trick<=0&&d<540){ m.trick=4.6+this.r()*2.4; m.aim=1.25; m.ray=u; return true; } if(d<330){ go([-u[0],-u[1]],m.v*.5*k); return true; } return d<460;
case 'ladybug': if(m.trick<=0&&d>110&&d<400){ m.trick=4+this.r()*4; m.dir=u; m.leap=.75; m.fast=Math.min(420,(d+20)/.75); m.hard=1; m.done=false; m.air=true; this.say('hop',{id:m.id,x:m.x,y:m.y}); return true; } break;
case 'mantis': if(m.trick<=0&&d>90&&d<270){ m.trick=3.5+this.r()*3; m.crouch=.42; this.say('crouch',{id:m.id}); return true; } break;
case 'beetle': if(m.trick<=0&&d>150&&d<520){ m.trick=5+this.r()*3; m.crouch=.75; this.say('crouch',{id:m.id,big:true,x:m.x,y:m.y}); return true; } break;
case 'zbear': if(!m.rage&&m.hp<m.max*.5){ m.rage=true; this.say('rage',{id:m.id,x:m.x,y:m.y}); } break;
case 'thief':{ if((m.bag||0)>=6||m.run>0){ m.run=(m.run??4)-dt; go([-u[0],-u[1]],m.v*1.5*k); if(m.run<=0){ m.run=undefined; m.full=true; } return m.run>0; } if(m.full) break; let G=null, D=420; for(const g of this.gems){ if(g.k||g.pull) continue; const q=Math.hypot(g.x-m.x,g.y-m.y); if(q<D){ D=q; G=g; } } if(G&&d>90){ go([(G.x-m.x)/(D||1),(G.y-m.y)/(D||1)],m.v*1.35*k); if(D<20){ m.bag=(m.bag||0)+G.n; G.got=true; this.say('steal',{x:G.x,y:G.y}); this.gems=this.gems.filter(g=>g!==G); } return true; } break; }
case 'guard': if(m.trick<=0&&d<620){ m.trick=7+this.r()*3; for(const o of this.mobs) if(o!==m&&Math.hypot(o.x-m.x,o.y-m.y)<340) o.haste=3.2; this.say('whistle',{id:m.id,x:m.x,y:m.y}); } break;
case 'eye': case 'drone': if(d<330){ const s=m.id%2?1:-1, w=(d-235)/120; go([u[0]*w-u[1]*s,u[1]*w+u[0]*s],m.v*1.15*k); m.shoot-=dt*this.dull(m); if(m.shoot<=0){ const S=SHOOT[m.sp]; m.shoot=S.gap*(.8+this.r()*.4); this.fire(m,u,S.v,S.el?{el:S.el}:{}); } return true; } break;
case 'tank': if(m.trick<=0&&d<560){ m.trick=6.4+this.r()*3; this.zones.push({foe:true,x:this.x+this.vx*.4,y:this.y+this.vy*.4,r:76,wait:1.25,full:1.25,dmg:Math.round(m.atk[1]*1.2),shell:true}); this.say('shoot',{x:m.x,y:m.y-20,big:true}); this.say('strike',{id:m.id}); } break;
case 'ufo': if(m.beam>0){ m.beam-=dt; if(d<430){ this.px-=u[0]*330*dt; this.py-=u[1]*330*dt; } return d<200; } if(m.trick<=0&&d<380){ m.trick=6+this.r()*3; m.beam=1.7; this.say('beam',{id:m.id}); } break; }
return false;
}
fire(m,u,v,o={}){ this.shots.push({foe:true,...o,pct:m.pct?m.pct*.45:0,x:m.x,y:m.y,vx:u[0]*v,vy:u[1]*v,life:3.2,dmg:m.atk.map(q=>Math.max(1,Math.round(q*.6))),r:16}); this.say('shoot',{x:m.x,y:m.y}); this.say('strike',{id:m.id}); }
// 대장 기술. 바닥 기술은 늘 빨간 원으로 먼저 알려 줌. 체력이 반 아래면 더 자주, 더 많이
rule(m,dt,d){
if(m.beam>0){ m.beam-=dt; if(d<560){ const u=[(this.x-m.x)/d,(this.y-m.y)/d]; this.px-=u[0]*300*dt; this.py-=u[1]*300*dt; } } if(m.rounds>0){ m.rt=(m.rt||0)-dt; if(m.rt<=0){ m.rt=.13; m.rounds--; const a=Math.atan2(this.y-m.y,this.x-m.x)+(this.r()-.5)*.34; this.fire(m,[Math.cos(a),Math.sin(a)],300); } }
if(m.cast>0){ m.cast-=dt; if(m.jump){ const J=m.jump, q=Math.min(1,1-m.cast/J.T); m.x=J.x0+(J.x1-J.x0)*q; m.y=J.y0+(J.y1-J.y0)*q; if(m.cast<=0) m.jump=null; } if(m.dash){ m.x+=m.dash[0]*dt; m.y+=m.dash[1]*dt; if(!m.struck&&d<m.r*.62+30){ m.struck=true; const p=m.pct; m.pct=p*.6; this.bite(Math.round(this.roll(...m.atk)*KING.dash[this.diff]),m); m.pct=p; this.shove((this.x-m.x)/d,(this.y-m.y)/d,520); } } if(m.cast<=0&&m.dash){ m.dash=null; if(m.chain>0){ m.chain--; this.charge(m); } } return; }
if(!m.mad&&m.hp<m.max*.5&&!(m.cast>0)){ this.madden(m); return; } m.skill-=dt*this.dull(m); if(m.skill>0) return; const weak=m.hp<m.max/2; m.skill=KING.gap[this.diff]*(weak?.78:1); const L=KINGS[m.art]||PLAIN; let k=L[Math.floor(this.r()*L.length)]; if(d>330&&this.r()<.5) k='charge'; else if(k==='charge'&&d>520) k='slam'; this.trickOf(m,k,weak,d); this.chase(m,weak);
}
// 체력이 반으로 줄면 포효하며 성냄: 더 빨라지고, 둘레에서 바깥으로 퍼지는 땅울림. 틈은 있어서 걸어 나올 수 있음
madden(m){ m.mad=true; m.v*=1.25; m.cast=.9; m.skill=1.4; m.stun=0; m.slow=0; const s=this.r()*TAU, n=this.diff>1?6:8; for(let i=0;i<n;i++) this.zones.push({foe:true,x:this.x+Math.cos(s+i/(n+1.6)*TAU)*125,y:this.y+Math.sin(s+i/(n+1.6)*TAU)*125,r:74,wait:1.15,full:1.15,dmg:m.atk[1]*2+2,pct:m.pct}); this.say('roar',{id:m.id,x:m.x,y:m.y,r:m.r}); this.say('warn',{text:'보스가 화났다!'}); this.say('strike',{id:m.id}); }
// 도망가는 쪽 앞길도 노림. 성나면 두 군데
chase(m,weak){ if(!m.pct) return; const v=Math.hypot(this.vx,this.vy); if(v<40) return; for(let i=0;i<(weak?2:1);i++){ const t=1.0+i*.45; this.zones.push({foe:true,x:this.x+this.vx*t*.85,y:this.y+this.vy*t*.85,r:78,wait:t,full:t,dmg:m.atk[1]*2+2,pct:m.pct}); } }
charge(m){ const a=Math.atan2(this.y-m.y,this.x-m.x); m.cast=.85; m.struck=false; m.dash=[Math.cos(a)*470,Math.sin(a)*470]; m.cool=.25; this.say('dash',{x:m.x,y:m.y}); }
trickOf(m,k,weak,d){
const D=m.atk[1]*2+2, a=Math.atan2(this.y-m.y,this.x-m.x), zone=(x,y,r,wait,o={})=>this.zones.push({foe:true,x,y,r,wait,full:wait,dmg:D,pct:m.pct*(r>200?1:.85),...o}), mark=()=>this.say('strike',{id:m.id}), help=(sp,n,o)=>{ for(let i=0;i<n&&this.mobs.length<46;i++){ const q=this.r()*TAU; const z=this.add(ZOO[sp].size,{sp,x:m.x+Math.cos(q)*120,y:m.y+Math.sin(q)*120,...o,set:{risen:true,xp:0,stun:.5}}); this.say('rise',{id:z.id,x:z.x,y:z.y}); } }, spray=(n,wide,v,o)=>{ for(let i=0;i<n;i++){ const q=a+(n>1?(i/(n-1)-.5)*wide:0); this.fire(m,[Math.cos(q),Math.sin(q)],v,o); } };
switch(k){
case 'slam': for(let i=0,n=weak?3:2;i<n;i++) zone(this.x+(i?(this.r()-.5)*260:0),this.y+(i?(this.r()-.5)*260:0),88,1.05+i*.25); m.cast=.6; mark(); break;
case 'charge': m.chain=weak?2:m.rank===2?1:0; this.charge(m); break;
case 'quake': zone(m.x,m.y,240,1.15); m.cast=1.15; mark(); break;
case 'ring': for(let i=0,s=this.r()*TAU;i<7;i++) zone(this.x+Math.cos(s+i/9*TAU)*165,this.y+Math.sin(s+i/9*TAU)*165,60,1.1+i*.06); m.cast=.7; mark(); break;
case 'missiles': for(let i=0,n=weak?6:4;i<n;i++) zone(this.x+(i?(this.r()-.5)*400:0),this.y+(i?(this.r()-.5)*400:0),70,1+i*.18,{shell:true}); this.say('shoot',{x:m.x,y:m.y-20,big:true}); m.cast=.6; mark(); break;
case 'carpet': for(let i=0;i<7;i++) zone(m.x+Math.cos(a)*(90+i*100),m.y+Math.sin(a)*(90+i*100),62,.85+i*.13,{shell:true}); m.cast=.8; mark(); break;
case 'web': spray(weak?7:5,1.0,250,{web:true}); m.cast=.3; break;
case 'fan': spray(weak?9:7,1.1,260); m.cast=.3; break;
case 'spit': spray(weak?7:5,.8,220,{web:true}); this.zones.push({k:'gas',foe:true,x:this.x,y:this.y,r:92,wait:.9,full:.9,life:4,tick:0,dmg:Math.max(1,Math.round(m.atk[0]*.4))}); m.cast=.3; break;
case 'burst': spray(12,TAU*11/12,190); m.cast=.4; break;
case 'stream': m.rounds=weak?14:9; break;
case 'beam': m.beam=1.8; this.say('beam',{id:m.id}); break;
case 'brood': help('spider',weak?5:3,{hp:.30,scale:.62,atk:.55,v:1.35}); break;
case 'raise': help('skel',weak?5:3,{hp:.55,atk:.8}); break;
case 'call': help('guard',weak?3:2,{hp:.45,atk:.8}); for(const o of this.mobs) if(o!==m) o.haste=3.2; this.say('whistle',{id:m.id,x:m.x,y:m.y}); break;
case 'jump': m.jump={x0:m.x,y0:m.y,x1:this.x,y1:this.y,T:1.0}; m.cast=1.0; zone(this.x,this.y,130,1.0); break; }
}
bite(n,m){ if(this.over||this.safe>0) return; const el=m?.el, dot=m?.dot, src=m?.id?m:null; const ball=this.curlT>0; if(dot&&ball&&this.perk('curl')) return; if(!dot){ if(this.twin('orbit')&&!m?.boss&&this.r()<.03*(this.st('orbit')+1)){ this.say('block'); return; } if(relic.guard(this,src)) return; if(src&&guard(this,src.x,src.y,src)) return; } if(m?.far) n*=1-this.P.far; else if(src) n*=1-this.P.near; if(ball){ if(!dot) this.pent=(this.pent||0)+n*.8; n*=.2; } if(!dot&&this.fx.has('soft')&&this.t-this.hurtAt>3) n*=.5; if(!dot&&this.moving&&this.fx.has('nimble')) n*=.88; if(this.spinT>0&&this.perk('spin',3)) n*=.7; const hexed=this.curse>0?.5:1; n*=(this.curse>0?1.12:1)*(1-this.P.tough)*(src?.slow>0&&this.perk('cold',2)?.85:1)*(src?1-this.cuts(src)*LIMP*this.has('rend'):1); const R=Math.min(75+this.P.cap,this.res+this.P.res-CURSE[this.diff]); let g=el?Math.max(1,Math.round(n*(1-R/100)-(dot?0:this.ac*hexed*.4))):Math.max(1,Math.round(n-(this.ac+this.P.ac)*hexed)); if(src?.dare&&!dot) g=Math.max(g,Math.round(this.max*angry(DARE[this.n]).bite*(1-this.P.near)*(ball?.2:1))); if(m?.pct) g=Math.min(Math.max(g,Math.round(this.max*m.pct*(ball?.2:1)*(1-this.P.tough))),Math.ceil(this.max*KING.top[this.diff])); if(this.wake('curl',2)) g=Math.min(g,Math.ceil(this.max*.2)); if(src&&!dot&&ball&&this.wake('curl')){ this.harm(src,Math.max(1,Math.round(this.W)),{k:'thorn',el:'phys'}); } this.hp-=g; this.hurtAt=this.t; this.say('ouch',{n:g,big:!!m?.boss,el,dot,ail:dot?m.ail:null}); if(!dot){ const a=m?.ail||src&&ZOO[src.sp]?.ail; if(a) this.afflict(a,n); } if(el&&!dot){ if(this.clear>this.t){} else if(el==='cold') this.mud=Math.max(this.mud,.9*(1-R/100)); else if(el==='fire'){ this.burnMe=2.4; this.bmN=Math.max(1,n*.18); } } if(this.hp<=0){ if(this.fx.has('phoenix')&&!this.reborn){ this.reborn=true; this.hp=Math.ceil(this.max*.6); this.say('phoenix',{x:this.x,y:this.y,r:260}); this.hitArea(this.x,this.y,260,[this.W*3,this.W*3],{push:420,k:'fire'}); return; } this.hp=0; if(this.wake('heal')&&!this.lastLife){ this.lastLife=true; this.hp=Math.ceil(this.max*.4); this.say('phoenix',{x:this.x,y:this.y,r:200}); this.hitArea(this.x,this.y,200,[this.W,this.W],{push:420}); return; } if(!this.revived&&this.canRevive){ this.revived=true; this.hp=Math.ceil(this.max/2); this.say('revive'); return; } this.over='fail'; this.say('over',{how:'fail'}); return; } if(src?.affix==='frost'&&!dot) this.mud=Math.max(this.mud,.8); if(src?.affix==='vamp'&&!dot&&src.hp>0) src.hp=Math.min(src.max,src.hp+Math.ceil(src.max*.06)); if(!dot) relic.hurt(this,g,src); }
heal(n,quiet){ const h=Math.min(n,this.max-this.hp); if(h>0){ this.hp+=h; if(!quiet) this.say('heal',{n:h}); } }
// 피해 굴리기: 무기 최대치의 절반~최대 + 강화 + 공격력. 치명타는 최대치의 1.5배
dice(max,crit=true,sure=false){ const c=sure||crit&&this.r()<.06+this.P.crit+this.luck; return [Math.round(c?max*1.5:this.roll(Math.ceil(max/2),max)),c]; }
// 스킬 한 대의 피해 [작은 몹, 큰 몹]
sk(k){ return skillDice(k,this.w,this.plus); }
// 속성마다 깎거나 더한 뒤의 피해. 면역이면 0. raw=방어력을 빼기 전의 물리 피해(고정 피해 계산용)
after(m,el,n,raw=n,crit=false){ this.tru=0; let R=m.res?.[el]||0; const cut=this.S['p_'+el]||0; if(cut){ if(cut>=20&&R>=80) R=80; R=R>=100?R:R-cut; } const v=n*(1-R/100)*(el==='phys'?1+this.cuts(m)*WOUND*this.has('rend'):1)*(el==='phys'&&m.singe>0?1.1:1)*(m.burn>0&&this.perk('burn',2)?1.08:1)*(m.mark>this.t?1.15:1)*(this.wake('cold',2)&&(m.slow>0||m.cold)?1.25:1)*(this.fx.has('cull')&&m.hp<m.max*.5?1.15:1)*(this.fx.has('first')&&m.hp>=m.max?1.4:1); if(el==='phys'&&this.has('rend')) this.tru=Math.ceil(raw*TRUE*this.has('rend')*(this.perk('rend',2)?1+.2*Math.min(5,m.cutN||0):1)*(crit&&this.perk('rend',3)?3:1)-1e-6); return (v<=0?0:Math.max(1,Math.round(v)))+this.tru; }
harm(m,n,o={}){ if(m.hp<=0||m.dig>0) return; if(m.sp==='shield'&&o.claw&&!(m.stun>0)&&!(m.slow>0)&&!(m.reel>0&&n>m.max*.3)) n=Math.max(1,Math.round(n*.6)); if(m.boss||m.elite){ const q=(this.fx.has('slayer')?1.2:1)*(1+this.S.boss); if(q>1) n=Math.ceil(n*q); } if(o.el){ n=this.after(m,o.el,n); if(this.tru) o={...o,tr:this.tru}; if(!n){ if((m.no||0)<this.t){ m.no=this.t+1.6; this.say('immune',{id:m.id,x:m.x,y:m.y,r:m.r,el:o.el}); } return; } } if(!(n>0)) return; if(m.dare) n=Math.min(n,Math.ceil(m.max/angry(DARE[this.n]).grit*(o.k==='fang'?5:1))); m.by=o.els?.length?o.els[this.total%o.els.length]:o.el&&o.el!=='phys'?o.el:null; m.hp-=n; this.total+=n; m.hurt=.12; if(o.crit&&!m.boss&&!m.dare&&this.fx.has('daze')&&this.r()<.25) m.stun=Math.max(m.stun,.6); if(m.affix==='static'&&!((m.zapT||0)>this.t)){ m.zapT=this.t+(m.gang?6:2.2); for(let i=0;i<4;i++){ const a=i/4*TAU+this.t; this.shots.push({foe:true,el:'volt',x:m.x,y:m.y,vx:Math.cos(a)*200,vy:Math.sin(a)*200,life:1.6,dmg:m.atk.map(v=>Math.max(1,Math.round(v*.5))),r:16}); } } if(m.bleed>0&&o.k!=='bleed'&&this.wake('fang',2)) this.lick(); this.say('hit',{id:m.id,x:m.x,y:m.y,n,r:m.r,...o}); if(m.hp<=0) this.kill(m); }
kill(m){
this.mobs.splice(this.mobs.indexOf(m),1); if((m.sp==='skel'?.5:m.sp==='minebot'?0:this.world_.rise||0)>this.r()&&!m.boss&&!m.elite&&!m.risen&&!m.gang){ const z=this.add(m.body,{sp:m.sp,x:m.x,y:m.y,hp:.5,set:{risen:true,stun:.9,xp:0}}); this.say('rise',{id:z.id,x:m.x,y:m.y}); } if(this.twin('heal')&&this.r()<.04*this.st('heal')) this.heal(1); this.kills++; if(this.spinT>0&&this.spinX>0&&this.perk('spin')){ const q=Math.max(0,Math.min(.2,this.spinX,2.5-this.spinT)); this.spinT+=q; this.spinX-=q; } if(this.tree==='claw'){ if(this.cd.spin>0&&!(this.spinT>0)) this.cd.spin=Math.max(0,this.cd.spin-QUICK); if(this.cd.fang>0) this.cd.fang=Math.max(0,this.cd.fang-QUICK*.5); } if(this.cuts(m)) this.heal(Math.max(1,Math.round(this.max*EAT*this.has('rend'))),true); if(this.perk('fana',3)){ this.rage=this.frenzy>this.t?Math.min(20,(this.rage||0)+1):1; this.frenzy=this.t+4; } this.score=(this.score||0)+(m.boss?60:m.elite?5:m.magic?3:m.body==='large'?3.75:m.body==='medium'?1.9:1)*(m.mini||m.risen?0:1)/(m.boss||m.elite||m.magic?1:SWARM.many); relic.kill(this,m); this.say('kill',{id:m.id,x:m.x,y:m.y,boss:m.boss,elite:m.elite,r:m.r,el:m.by}); if(m.sp==='zrabbit'&&!m.boss){ this.zones.push({k:'gas',foe:true,x:m.x,y:m.y,r:78,wait:.35,full:.35,life:3.4,tick:0,dmg:Math.max(1,Math.round(m.atk[0]*.5))}); } if((m.sp==='jelly'||m.sp==='slime')&&!m.mini&&!m.boss&&!m.elite) for(const s of[-1,1]) this.add(m.body,{sp:m.sp,x:m.x+s*22,y:m.y,hp:.34,scale:.62,atk:.6,v:1.2,set:{mini:true,xp:0,risen:true}}); if(m.xp){ const q=m.xp*((this.fx.has('wise')?1.12:1)+this.S.wise); this.xp+=q; this.ate=(this.ate||0)+q; } if(m.elite&&this.fx.has('feast')) this.heal(Math.round(this.max*.2)); this.litter(m); if(this.r()<.012+(m.elite?.5:m.magic?.06:0)) this.gems.push({x:m.x+20,y:m.y+10,k:'bone'}); if(m.affix==='blaze') this.zones.push({foe:true,x:m.x,y:m.y,r:120,wait:.9,full:.9,dmg:Math.round(m.atk[1]*(m.gang?.8:1.4)),shell:true,el:'fire'}); if(m.elite){ const lay2=l=>this.gems.push({x:m.x+(this.r()-.5)*70,y:m.y+22,k:'item',l}); if(this.r()<.16) lay2({kind:'mat',id:this.mat}); if(this.diff&&this.r()<.045*(1+this.S.find)) lay2(this.stone()); if(this.r()<.42) this.gems.push({x:m.x-24,y:m.y,k:'box'}); this.boon=(this.boon||0)+1; this.say('boon',{x:m.x,y:m.y,r:m.r}); } else if(m.gang){ const q=this.gangs[m.gang]; if(--q.left===0){ this.pair=(this.pair||0)+1; this.say('luck',{x:m.x,y:m.y,r:m.r}); } }
if(m.boss){ this.over='clear'; this.say('over',{how:'clear'}); this.reward(); }
}
// 떨어뜨리는 것: 잡템, 드물게 강화 주문서·장비
litter(m){ if(m.risen||!m.elite&&!m.magic&&!m.boss&&this.r()<1-1/SWARM.many) return; if(this.fx.has('greed')&&this.r()<.03) this.gems.push({x:m.x,y:m.y,k:'item',l:{kind:'junk',id:'0-'+(this.r()<.7?1:2)}}); const k=(m.boss?0:m.elite?4:m.magic?4:m.body==='large'?2:1)*1.25, put=l=>this.gems.push({x:m.x+(this.r()-.5)*60,y:m.y+(this.r()-.5)*50,k:'item',l}); if(this.r()<.015*k){ const u=this.r(); put({kind:'junk',id:'0-'+(u<.62?0:u<.9?1:2)}); } if(this.r()<.0013*k) put({kind:this.scroll(),n:1}); if(this.r()<[.0040,.0013,.0010][this.diff]*k) put(this.drop()); }
// 주문서 셋: dai=무기, zel=방어구, acc=장신구
scroll(){ const u=this.r(); return u<.36?'dai':u<.72?'zel':'acc'; }
// 전리품: 대장은 장비 하나와 강화 주문서, 정예 상자는 주문서나 장비
drop(boss){ const u=this.r(), kind=u<.30?'weapon':u<.48?'armor':u<.63?'helm':u<.75?'neck':u<.87?'boots':'ring', D=this.diff, last=this.world>2, L=Object.entries(GEAR[kind]).filter(([k,v])=>k!==BARE[kind]&&!v.set&&(v.uniq||!v.tier?(v.min||0)<=D&&v.at<=this.world+D*2:v.tier<=D+1?v.tier<D+1||v.at<=this.world:v.tier===D+2&&last&&v.at===0)), wt=L.map(([,v])=>(v.uniq||!v.tier?1:v.tier===D+1?2.2:v.tier===D+2?.7:.35)*(v.uniq?(boss?.20:.11)*(boss===2?1.8:1)*(1+this.S.find):1)*(1+Math.max(0,v.at)*(boss?1.6:1.0)+Math.max(v.uniq?-.6:-9,v.min?(boss?this.diff*.8:-3.4):.4))), s=wt.reduce((a,b)=>a+b,0); let q=this.r()*s, id=L.at(-1)[0]; for(let i=0;i<L.length;i++){ q-=wt[i]; if(q<=0){ id=L[i][0]; break; } } return {kind,id,plus:this.r()<.14?1+Math.floor(this.r()*(2+this.diff)):0}; }
get mat(){ return matOf(this.world,this.stage); }
// 보석 하나: 악몽부터 조각만. 지옥에서는 아주 드물게 온전한 것
stone(){ const K=Object.keys(GEMS), k=K[Math.floor(this.r()*K.length)]; return {kind:'gem',id:k+(this.diff>1&&this.r()<.05?'.1':'.0')}; }
// 세트 한 조각: 지금까지 온 막의 세트 가운데 이 막 것이 제일 잘 나옴
piece(){ const L=[]; for(const kind in GEAR) for(const id in GEAR[kind]){ const v=GEAR[kind][id]; if(v.set&&(v.at<=this.world||this.diff)) L.push([kind,id,v.set===ACTS[this.world].set?5:1]); } let q=this.r()*L.reduce((a,b)=>a+b[2],0); for(const [kind,id,w] of L) if((q-=w)<=0) return {kind,id,plus:this.r()<.3?1+Math.floor(this.r()*(2+this.diff)):0}; return this.drop(2); }
// 전리품: 두목은 장비 하나, 중간 보스는 둘과 축복받은 주문서, 막 보스는 셋에 세트 조각까지
reward(){ const k=this.cast.king.rank, D=this.diff, put=o=>this.loot.push(o), pay=(b,n)=>put({kind:(b?'b':'')+this.scroll(),n}); if(floorOf(this.n)) pay(true,k?2:1); for(let i=0;i<[1,2,3][k]+(D?0:1);i++) put(this.drop(k===2?2:true)); if(!k&&this.r()<.25) put(this.drop(true)); if(k===2&&this.r()<.75) put(this.piece()); if(k===1&&this.r()<.15) put(this.piece()); put({kind:'mat',id:this.mat,n:k?2:1}); if(D&&(k||this.r()<.18)) put({kind:'core',id:0,n:k===2?2:1}); if(D>1&&(k||this.r()<.08)) put({kind:'core',id:1,n:1}); if(D>1&&(k||this.r()<.45)) put({kind:'core',id:2,n:1}); if(D&&this.r()<[.08,.40,.75][k]*(1+this.S.find)) put(this.stone()); for(let i=0;i<k+1;i++) if(k||this.r()<.7) pay(false,1); if(this.r()<[.04,.45,.9][k]+this.diff*.04) pay(true,1); for(let i=0;i<[3,7,12][k]+this.diff*2;i++) put({kind:'junk',id:'0-'+(this.r()<.55?1:2)}); }
// 기본 공격: 가장 가까운 놈 쪽으로 부채꼴. 공격속도 카드를 모으면 2연타, 3연타
claw(dt){
if(this.spinT>0){ this.queue.length=0; this.swing=.08; return; } this.swing-=dt; for(const c of this.queue) c.wait-=dt; while(this.queue[0]?.wait<=0) this.slash(this.queue.shift()); if(this.swing>0) return; let T=null, D=this.reach+24; for(const m of this.mobs){ const d=Math.hypot(m.x-this.x,m.y-this.y)-m.r*.6; if(d<D){ D=d; T=m; } } if(!T){ this.swing=.05; return; }
const g=this.gap, n=this.combo, gapN=n>1?Math.min(.24,g*.52/n):0, wind=Math.min(.30,g*(n>1?.24:.36)); this.swing=g; this.face=T.x>this.x?1:-1; this.back=false; this.lock=wind+gapN*(n-1)+.12; this.say('swing',{id:T.id,wind,gap:g,n,step:gapN}); for(let i=0;i<n;i++) this.queue.push({wait:wind+i*gapN,id:T.id,i});
}
slash(c){
let T=this.mobs.find(m=>m.id===c.id); if(!T||Math.hypot(T.x-this.x,T.y-this.y)-T.r>this.reach+60){ let D=this.reach+40; T=null; for(const m of this.mobs){ const d=Math.hypot(m.x-this.x,m.y-this.y)-m.r*.6; if(d<D){ D=d; T=m; } } } if(!T) return; const a=Math.atan2(T.y-this.y,T.x-this.x), R=this.span, dirs=[a]; for(const q of dirs) this.say('slash',{many:false,a:wrap(q),r:R,wide:this.w.wide,i:c.i,x:q===a?T.x:this.x+Math.cos(q)*R*.6,y:q===a?T.y:this.y+Math.sin(q)*R*.6,ox:this.x,oy:this.y});
for(const q of dirs) tick.cut(this,q,R); for(const m of [...this.mobs]){ const dx=m.x-this.x, dy=m.y-this.y; if(!dirs.some(q=>this.inCut(dx,dy,m.r*.6,q,R))) continue; if((m.cutT||0)<this.t) m.cutN=0; m.cutT=this.t+3; const [v,crit]=this.dice(this.w[m.size],true,this.P.last&&c.i===this.combo-1), k=(m.boss?.06:m.size==='large'?.45:1)*(crit?260:150), l=Math.hypot(dx,dy)||1; if(m.dare){ m.kx+=dx/l*k*.25; m.ky+=dy/l*k*.25; } else{ m.kx+=dx/l*k; m.ky+=dy/l*k; } if(!m.boss&&!m.dare){ m.reel=Math.max(m.reel||0,(m.size==='large'?.10:.22)*(crit?1.5:1)); if(m.size!=='large'||crit) m.wind=0; } const w=this.w, s=m.boss?.15:1; if(w.stun&&this.r()<w.stun*s*Math.min(1.6,w.gap/.8)){ m.stun=Math.max(m.stun,.7); } if(w.cold&&this.r()<w.cold*s*Math.min(1.6,w.gap/.8)*(m.res.cold<100?1:.5)){ m.stun=Math.max(m.stun,.9); m.cold=1; } const wk=w.k||1, firm=this.plus*wk, big=w[m.size]+firm; const Q=STRIKE[this.combo-1]; const mul=this.grip(m)*(1+this.S.phys+(this.twin('fana')?.05*this.has('fana'):0))*this.might*(this.perk('fana',2)&&this.combo>1&&c.i===this.combo-1?1.3:1); const edge=this.has('rend')?this.twin('rend')&&m.hp>m.max*.5?1.15:1:1; let sum=this.after(m,'phys',(Math.max(v*.25,v*mul-m.ac*Math.sqrt(wk)*(this.twin('fang')?.5:1))*Q+firm*Q*this.might)*edge,(v*mul*Q+firm*Q*this.might)*edge,crit), els=[], tr=this.tru, parts={phys:sum-tr}; if(tr) parts.true=tr; m.cutN=(m.cutN||0)+1; this.wound(m); const add=(el,x)=>{ const y=this.after(m,el,x*Q*this.elem); if(y){ sum+=y; parts[el]=y; els.push(el); } }; if(this.twin('burn')){ const p=power2.burn(this.has('burn'),big); add('fire',p.dmg*.6); this.ignite(m,p.dot); } if(this.twin('cold')){ const p=power2.cold(this.has('cold'),big); add('cold',p.dmg*.55); this.chill(m,p.slow,1.3); } if(this.twin('volt')) add('volt',this.roll(1,Math.ceil(power2.volt(this.has('volt'),big).max*.4))); if(w.burn){ this.ignite(m,Math.ceil(big*.12)); els.includes('fire')||els.push('fire'); } if(w.cold&&!els.includes('cold')) els.push('cold'); this.harm(m,sum,{crit,claw:true,els,parts}); const k2=sum*(this.P.leech+(this.fx.has('blood')?.015:0)); if(k2>0){ this.sip=(this.sip||0)+k2; if(this.sip>=1){ const s=Math.min(3,Math.floor(this.sip)); this.sip=Math.min(1,this.sip-s); this.heal(s,true); } } if(m.hp>0) relic.hit(this,m); }
relic.swing(this); if(this.perk('rend')) this.toss.push({x:this.x,y:this.y,a,v:760,life:BLADE.far/760,full:BLADE.far/760,r:R,q:STRIKE[this.combo-1]*BLADE.dmg,hit:new Set(),blade:true});
}
// 몸통이 할퀴는 부채꼴에 조금이라도 걸치는지. 화면에 그리는 부채꼴과 같은 모양
inCut(dx,dy,b,a,R){ const D=Math.hypot(dx,dy); return D<=b||(D-b<=R&&Math.abs(wrap(Math.atan2(dy,dx)-a))<=this.w.wide+Math.asin(Math.min(1,b/D))); }
arc(m,n=2){ const o=this.mobs.filter(q=>q!==m&&Math.hypot(q.x-m.x,q.y-m.y)<190).slice(0,n); if(!o.length) return; this.say('chain',{pts:[[m.x,m.y],...o.map(q=>[q.x,q.y])]}); for(const q of o) this.harm(q,this.roll(...[.25,.5].map(q=>Math.max(1,Math.round((this.w.small/(this.w.k||1)+this.plus)*q)))),{k:'bolt',el:'volt'}); }
hitArea(x,y,r,dice,o={}){ tick.blast(this,x,y,r); for(const m of [...this.mobs]){ const dx=m.x-x, dy=m.y-y, d=Math.hypot(dx,dy); if(d>r+m.r*.6) continue; if(o.push){ const k=o.push*(m.boss?.05:m.size==='large'?.5:1)/(d||1); m.kx+=dx*k; m.ky+=dy*k; } if(o.freeze&&(!m.boss||this.r()<.3)){ m.stun=Math.max(m.stun,m.boss?.4:o.freeze); m.cold=1; } const [v,c]=this.dice(dice[m.size==='large'?1:0],!o.dot); this.harm(m,v,{crit:c,k:o.k,el:'phys'}); } }
// 불붙이기, 얼리기. 면역이면 피해는 없어도 효과는 절반쯤 받음 (불: 물리 피해 10% 더 받음, 냉기: 느려지는 폭 절반)
ignite(m,n){ if(m.res.fire>=100){ m.singe=2.6; return; } m.burn=this.perk('burn')?4.2:2.6; m.bd=Math.max(m.burn>0?m.bd||0:0,n); }
chill(m,k,s){ if(m.res.cold>=100) k=1-(1-k)*.5; m.slow=Math.max(m.slow||0,s); m.sk=m.boss||m.elite?.8:k; }
auraR(k){ return AURA[k].r(this.has(k))*this.area; }
// 몹이 가장 몰린 자리에 운석
fall(R=430){ let T=null, best=-1; const L=this.mobs.filter(m=>Math.hypot(m.x-this.x,m.y-this.y)<R); for(const m of L.slice(0,14)){ const n=L.filter(o=>Math.hypot(o.x-m.x,o.y-m.y)<130).length+(m.boss?6:0); if(n>best){ best=n; T=m; } } if(!T) return false; this.zones.push({k:'meteor',x:T.x,y:T.y,r:140,wait:.75,full:.75}); this.say('fall',{x:T.x,y:T.y,r:140}); return true; }
// 오라와 스킬
skills(dt){
this.cheer=Math.max(0,(this.cheer||0)-dt); this.safe=Math.max(0,(this.safe||0)-dt); const C=this.cool, W=this.W, E=this.elem;
// 15단계 오라: 천둥, 운석, 눈보라
if(this.wake('volt',3)&&(C.thunder=(C.thunder??4)-dt)<=0){ const n=this.has('volt'), p=power2.volt(n,W), hit=[], L=this.mobs.filter(m=>Math.hypot(m.x-this.x,m.y-this.y)<560); if(L.length){ C.thunder=8; for(const m of L){ if(hit.length<14) hit.push([m.x,m.y,m.id]); this.harm(m,Math.ceil(p.max*1.6*E),{k:'volt',el:'volt'}); } this.say('pulse',{k:'volt',r:560,n:5,hit}); } else C.thunder=1; }
if(this.wake('burn',3)&&(C.rock=(C.rock??3)-dt)<=0) C.rock=this.fall()?5:1;
if(this.wake('cold',3)&&(C.snow=(C.snow??5)-dt)<=0){ C.snow=8; const R=this.auraR('cold')*1.15; this.say('nova',{x:this.x,y:this.y,r:R}); for(const m of [...this.mobs]) if(Math.hypot(m.x-this.x,m.y-this.y)<R+m.r*.6){ m.stun=Math.max(m.stun||0,m.boss?.3:m.res.cold<100?1.6:.8); m.cold=1; this.harm(m,Math.ceil(power2.cold(this.has('cold'),W).dmg*2*E),{k:'cold',el:'cold'}); } }
if(this.perk('cold',3)&&(C.freeze=(C.freeze??6)-dt)<=0){ const R=this.auraR('cold'), L=this.mobs.filter(m=>Math.hypot(m.x-this.x,m.y-this.y)<R+m.r*.6); C.freeze=L.length?10:1; if(L.length){ this.say('nova',{x:this.x,y:this.y,r:R}); for(const m of L){ m.stun=Math.max(m.stun||0,m.boss?.5:m.dare?.8:m.res.cold<100?2:1); m.cold=1; } } }
for(const k of['volt','burn','cold']){ const n=this.has(k); if(!n) continue; C[k]=(C[k]??.8)-dt; if(C[k]>0) continue; C[k]=AURA[k].every*(this.fx.has('cast')?.85:1); const R=this.auraR(k), p=power2[k](n,W), L=this.mobs.filter(m=>Math.hypot(m.x-this.x,m.y-this.y)<R+m.r*.6), hit=[]; for(const m of k==='volt'&&this.perk('volt',3)?[...L,...L]:L){ if(k==='volt'){ if(m.hp<=0||this.r()>p.odds+(this.perk('volt')?.15:0)) continue; hit.push([m.x,m.y,m.id]); if(!m.boss) m.reel=Math.max(m.reel||0,m.res.volt<100?.34:.17); this.harm(m,Math.ceil(this.roll(1,p.max)*E*(m.boss&&this.perk('volt',2)?1.4:1)),{k:'volt',el:'volt'}); if(this.wake('volt',2)&&m.hp>0) m.stun=Math.max(m.stun||0,m.boss?.08:m.res.volt<100?.5:.25); if(this.wake('volt')&&hit.length<=4) this.arc(m,2); } else if(k==='burn'){ this.ignite(m,Math.ceil(p.dot*E)); hit.push([m.x,m.y,m.id]); if(this.wake('burn',2)&&hit.length<=6){ const o=this.mobs.find(o=>o!==m&&!(o.burn>0)&&Math.hypot(o.x-m.x,o.y-m.y)<130); if(o) this.ignite(o,Math.ceil(p.dot*E)); } this.harm(m,Math.ceil(p.dmg*E),{k:'fire',el:'fire'}); } else{ this.chill(m,p.slow,1.7); if(this.perk('cold')&&!m.boss&&this.r()<.08){ m.stun=Math.max(m.stun||0,m.res.cold<100?1:.5); m.cold=1; } hit.push([m.x,m.y,m.id]); this.harm(m,Math.ceil(p.dmg*E),{k:'cold',el:'cold'}); } } relic.aura(this,k,L); this.say('pulse',{k,r:R,n:Math.min(8,str(n)),hit}); }
handStep(this,dt); let n;
mix.step(this,dt);
if(n=this.st('orbit')){ this.orb+=dt*(2.3+.12*n); const big=this.perk('orbit',3)?2:1, L=1+Math.round(n)+mix.extra(this), R0=104*Math.sqrt(this.area); this.ring=Array.from({length:L},(_,i)=>{ const a=this.orb+i/L*TAU; return [this.x+Math.cos(a)*R0,this.y+Math.sin(a)*R0,a]; }); if(this.wake('orbit',2)) for(let i=0;i<L;i++){ const a=-this.orb*.8+i/L*TAU, q=R0+95; this.ring.push([this.x+Math.cos(a)*q,this.y+Math.sin(a)*q,a]); } if(this.perk('orbit')) for(const s of this.shots) if(s.foe&&this.ring.some(p=>Math.hypot(p[0]-s.x,p[1]-s.y)<34*big)){ s.life=0; this.say('thud',{x:s.x,y:s.y}); } for(const m of [...this.mobs]){ if((m.orb||0)>this.t) continue; if(this.ring.some(p=>Math.hypot(p[0]-m.x,p[1]-m.y)<m.r*.8+20*big)){ m.orb=this.t+.55; if(this.wake('orbit')&&!m.boss) m.stun=Math.max(m.stun||0,.4); const [v,c]=this.dice(skillDice('orbit',this.w,this.plus)[m.size==='large'?1:0]), l=Math.hypot(m.x-this.x,m.y-this.y)||1, k=m.boss?4:90; m.kx+=(m.x-this.x)/l*k; m.ky+=(m.y-this.y)/l*k; this.harm(m,Math.round(v*big*(this.perk('orbit',2)?1.4:1)),{crit:c,k:'orbit',el:'phys'}); } } }
}
closest(R){ let T=null; for(const m of this.mobs){ const d=Math.hypot(m.x-this.x,m.y-this.y); if(d<R){ R=d; T=m; } } return T; }
// 날아가는 것과 바닥에 깔린 것
fly(dt){
for(const s of this.shots){ s.life-=dt; s.x+=s.vx*dt; s.y+=s.vy*dt; if(!s.foe){ const T=this.mobs.find(m=>Math.hypot(m.x-s.x,m.y-s.y)<m.r*.7+14); if(T){ s.life=0; this.harm(T,Math.max(1,Math.round(this.W*1.2*2)),{k:'reflect',el:'phys'}); this.say('thud',{x:s.x,y:s.y}); } if(s.life<=0||block(this.world,s.x,s.y,2)) s.life=0; continue; } const wall=block(this.world,s.x,s.y,2), near=Math.hypot(s.x-this.x,s.y-this.y)<s.r+22; if(!wall&&!near&&s.life>0) continue; s.life=0; if(s.rocket){ this.say('burst',{x:s.x,y:s.y,r:70}); if(Math.hypot(s.x-this.x,s.y-this.y)<84) this.bite(this.roll(...s.dmg),{el:'fire',far:true}); } else if(wall) this.say('thud',{x:s.x,y:s.y}); else if(near){ if(guard(this,s.x-s.vx*.1,s.y-s.vy*.1)) continue; if((this.fx.has('reflect')&&this.r()<.35)){ s.foe=false; s.vx*=-1.8; s.vy*=-1.8; s.life=1.6; this.say('reflect',{x:s.x,y:s.y}); } else{ if(s.web&&!(this.clear>this.t)) this.mud=Math.max(this.mud,1.5); this.bite(this.roll(...s.dmg)*(s.el==='volt'?.4+this.r()*1.5:1),{el:s.el,far:true,ail:s.ail,pct:s.pct}); } } } this.shots=this.shots.filter(s=>s.life>0);
for(const z of this.zones){ if(z.wait>0){ z.wait-=dt; if(z.wait>0) continue; } if(z.k==='gas'){ z.life-=dt; z.tick-=dt; if(z.tick<=0&&Math.hypot(z.x-this.x,z.y-this.y)<z.r){ z.tick=.7; this.mud=.5; this.bite(z.dmg); } if(z.life<=0) z.end=true; } else if(z.k==='meteor'){ this.say('meteor',{x:z.x,y:z.y,r:z.r}); for(const m of [...this.mobs]) if(Math.hypot(m.x-z.x,m.y-z.y)<=z.r+m.r*.6){ this.ignite(m,Math.ceil(this.W*.2)); this.harm(m,Math.round(this.W*3.2*this.might),{k:'fire',el:'fire',big:true}); } z.end=true; } else if(z.foe){ this.say('slam',{x:z.x,y:z.y,r:z.r,shell:z.shell}); if(Math.hypot(z.x-this.x,z.y-this.y)<z.r+14) this.bite(z.dmg,{boss:!z.shell,el:z.el,far:true,ail:z.ail,pct:z.pct}); z.end=true; } else{ this.say('bark',{r:z.r,n:z.n}); if(this.perk('bark',2)) this.cheer=4; if(z.clear) for(const s of this.shots) if(s.foe&&Math.hypot(s.x-this.x,s.y-this.y)<z.r+60){ s.life=0; this.say('thud',{x:s.x,y:s.y}); } this.hitArea(this.x,this.y,z.r,z.dice,{push:700,k:'bark'}); if(this.perk('bark',3)) for(const m of this.mobs) if(Math.hypot(m.x-this.x,m.y-this.y)<z.r+m.r*.6){ if(m.boss) m.stun=Math.max(m.stun,.4); else if(!m.dare) m.fear=3; } if(z.stun) for(const m of this.mobs) if(Math.hypot(m.x-this.x,m.y-this.y)<z.r+m.r*.6) m.stun=Math.max(m.stun,m.boss?.25:z.stun); z.end=true; } } this.zones=this.zones.filter(z=>!z.end);
}
// 경험치 줍기, 레벨업
collect(dt){
const R=this.fx.has('magnet')?460:165; for(const g of this.gems){ g.born??=this.t; if(this.t-g.born<1.1) continue; const d=Math.hypot(g.x-this.x,g.y-this.y); if(d<R||g.pull){ g.pull=(g.pull||60)+dt*1500; const s=Math.min(d,g.pull*dt); g.x+=(this.x-g.x)/(d||1)*s; g.y+=(this.y-g.y)/(d||1)*s; if(d-s<18){ g.got=true; if(g.k==='bone') this.heal(Math.round(this.max*.25)); else if(g.k==='item'){ this.loot.push(g.l); this.say('item',{l:g.l}); } else if(g.k==='box'){ const l=this.r()<.5?this.drop():{kind:this.scroll(),n:1}; this.loot.push(l); this.say('box',{l}); } else{ this.xp+=g.n; this.ate=(this.ate||0)+g.n; this.say('gem',{n:g.n}); } } } } this.gems=this.gems.filter(g=>!g.got); if(this.gems.length>90){ const a=this.gems.findIndex(g=>!g.k), b=this.gems.findIndex((g,i)=>i>a&&!g.k); if(a>=0&&b>=0){ this.gems[b].n+=this.gems[a].n; this.gems.splice(a,1); } }
if(this.lv>=LV_MAX) this.xp=0;
if(this.xp>=need(this.lv)&&!this.over){ this.xp-=need(this.lv); this.lv++; this.heal(Math.round(this.max*.04),true); const L=this.deal(); if(L.length){ this.pend=1; this.cards=L; this.fresh(1,1); } else{ this.heal(Math.round(this.max*.06)); this.score+=2; } this.say('level',{lv:this.lv,done:!L.length}); }
// 정예를 잡거나 파란 무리를 다 잡으면 그 자리에서 스킬 하나를 한 단계 올림. prize=왜 골랐는지(화면 제목용)
else if(this.boon>0&&!this.over){ this.boon--; const L=this.deal(); if(L.length){ this.pend=1; this.cards=L; this.fresh(1,1,'elite'); this.say('level',{lv:this.lv,boon:true}); } else this.heal(Math.round(this.max*.12)); }
else if(this.pair>0&&!this.over){ this.pair--; const L=this.deal(); if(L.length){ this.pend=1; this.cards=L; this.fresh(1,1,'pack'); this.say('level',{lv:this.lv,boon:true}); } else this.heal(Math.round(this.max*.12)); }
}
// 첫 스킬을 고르기 전에만 스킬트리를 바꿈. 첫 카드도 새로 뽑음
setTree(k){ if(Object.keys(this.pick).length||this.t>0) return; this.tree=treeOf(k,this.pas); this.cards=this.deal(); }
// 카드 석 장. 캐릭터가 배운 것 가운데 랜덤. 최근에 배운 것은 조금 더 잘 나옴
get auras(){ return Object.keys(AURA).filter(k=>this.has(k)); }
isOpen(k){ const c=CARDS[k]; if(TREE[this.tree].ban.includes(k)) return false; if(c.mix) return canMix(this,k); if(c.hand&&!this.has(k)&&Object.keys(HAND).filter(q=>this.has(q)).length>=MAX_HAND) return false; return this.pas>=c.at&&this.has(k)<this.cap(k)&&(!c.of||this.has(c.of)>=FULL&&!UPS[c.of].some(q=>this.pick[q])); }
pool(){ return Object.entries(CARDS).filter(([k])=>this.isOpen(k)).map(([k,c])=>[k,c.w*(this.has(k)?1.5:1)*(this.tips.has(k)?1.5:1)*(c.at>1&&c.at>this.pas-3?1.8:1)]); }
deal(skip=[]){ const L=this.pool().filter(([k])=>!skip.includes(k)), out=[]; while(out.length<3&&L.length){ let q=this.r()*L.reduce((a,b)=>a+b[1],0), i=0; for(;i<L.length-1;i++){ q-=L[i][1]; if(q<=0) break; } out.push(L.splice(i,1)[0][0]); } return out; }
// 한 단계 배우기
take(k){ const c=CARDS[k]; if(!c) return; this.pick[k]=this.has(k)?this.has(k)+1:c.from||1; if(k==='curl'&&this.twin('curl')){ this.hp0??=this.max; const q=Math.round(this.hp0*.035); this.max+=q; this.heal(q,true); } }
// 다시 뽑기: 카드 한 번에 한 번만. 지금 석 장 말고 다른 것을 먼저 보여 줌
// 새 카드 한 판: 한 번 고를 때 step단계, 모두 picks개
fresh(step,picks,prize=''){ this.prize=prize; this.twice=step; this.picks=Math.min(picks,this.cards.length); this.taken=[]; this.rolled=false; }
get open(){ return (this.cards||[]).filter(k=>!this.taken?.includes(k)); }
get canRoll(){ return !!this.pend&&!this.taken?.length&&!this.rolled&&this.pool().length>this.cards.length; }
reroll(){ if(!this.canRoll) return false; this.rolled=true; const old=this.cards, L=this.deal(old); for(const k of old) if(L.length<3&&!L.includes(k)) L.push(k); this.cards=L; return true; }
choose(k){ if(!this.pend||k&&this.taken?.includes(k)) return; if(k){ const t0=this.tier(k), first=!this.has(k), c=CARDS[k]; for(let i=0;i<(this.twice||1);i++) if(this.has(k)<this.cap(k)) this.take(k); else if(c.of&&this.has(c.of)<this.cap(c.of)) this.take(c.of); if(first&&this.fx.has('three')&&!this.gift&&c.aura){ this.gift=true; this.pick[k]=Math.max(3,this.pick[k]); } this.say('pick',{k,n:this.pick[k],combo:0}); if(c.of||first&&c.aura) this.say('awake',{k:c.of||k,rank:c.aura?3:1,name:c.name}); else if(this.tier(k)>t0&&PERK[k]) this.say('awake',{k,rank:this.tier(k),name:`${c.name} ${this.tier(k)*TIER}단계`}); if(k==='heal'&&t0<2&&this.perk('heal',2)){ const q=Math.round(this.max*.12); this.max+=q; this.heal(q,true); } } else this.heal(10); if(k&&--this.picks>0){ this.taken.push(k); return; } this.twice=1; this.pend=0; this.cards=null; }
}
