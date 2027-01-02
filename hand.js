// 직접 쓰는 스킬 여섯 가지. 쿨타임이 차면 버튼으로 쓰고(use), 자동으로 해 두면 쓸 만한 때 알아서 씀(want). 한 판에 네 종류까지만 배움
export const MAX_HAND=4;
import {tick} from './tick.js'; import {power2,WIDE} from './vs.js'; import {mix,mixOf} from './mix.js';
const TAU=Math.PI*2, lift=n=>1+.06*WIDE*(n-1);
// cd=단계별 쿨타임(초), len=이어지는 시간(초), r=닿는 거리
export const HAND={
fang:{name:'물어뜯기',cd:n=>6-.15*(n-1)*WIDE,r:()=>250,k:n=>16*lift(n),toss:n=>7*lift(n),wide:120,rest:.5},
spin:{name:'발톱 폭풍',cd:n=>10-.2*(n-1)*WIDE,len:()=>2,r:n=>200*(1+.05*(n-1)*WIDE),k:n=>1.08*(1+.02*(n-1)*WIDE)},
curl:{name:'웅크리기',cd:n=>16-.36*(n-1)*WIDE,len:()=>2},
cure:{name:'털기',cd:n=>14-.36*(n-1)*WIDE,len:()=>2},
heal:{name:'간식',cd:n=>35-.71*(n-1)*WIDE,k:n=>.15+.005*(n-1)*WIDE},
bark:{name:'왈왈',cd:n=>15-.2*(n-1)*WIDE,r:n=>Math.round(150*(1+.05*(n-1)*WIDE))}};
const far=(g,m)=>Math.hypot(m.x-g.x,m.y-g.y)-m.r*.6, around=(g,r)=>g.mobs.filter(m=>m.hp>0&&far(g,m)<r);
// 지금 갖고 있는 스킬들과 남은 쿨타임(0~1)
export const owned=g=>Object.keys(HAND).filter(k=>g.has(k));
export const wait=(g,k)=>Math.max(0,(g.cd[k]||0)/HAND[k].cd(g.has(k)));
// 할퀴기 한 번(여러 번 할퀴면 다 합쳐서)의 피해에 k배. 치명타는 보통대로
const blow=(g,m,k)=>{ const [v,crit]=g.dice(g.w[m.size]); return [Math.max(1,Math.round((v+g.plus)*g.claws*k*g.might)),crit]; };
// 발톱 폭풍 한 대: 할퀴기에 붙는 오라 피해(불타는·얼음·번개 발톱)도 같은 비율로 붙음. 속성 폭풍을 배우면 속성은 1.4배
const whirl=(g,m,k)=>{ const [v,crit]=blow(g,m,k), ph=g.after(m,'phys',v,v,crit), parts=g.tru?{phys:ph-g.tru,true:g.tru}:{phys:ph}, els=[], big=g.w[m.size]+g.plus*(g.w.k||1), add=(el,x)=>{ const y=g.after(m,el,x*k*g.claws*g.elem*(g.twin('spin')?1.4:1)); if(y>0){ parts[el]=y; els.push(el); } };
if(g.twin('burn')){ const p=power2.burn(g.has('burn'),big); add('fire',p.dmg*.6); g.ignite(m,p.dot); } if(g.twin('cold')){ const p=power2.cold(g.has('cold'),big); add('cold',p.dmg*.55); g.chill(m,p.slow,1.3); } if(g.twin('volt')) add('volt',g.roll(1,Math.ceil(power2.volt(g.has('volt'),big).max*.4)));
if(g.w.burn&&!els.includes('fire')) els.push('fire'); if(g.w.cold&&!els.includes('cold')) els.push('cold'); g.harm(m,Object.values(parts).reduce((a,b)=>a+b,0),{crit,k:'spin',els,parts}); };
// 물어뜯을 놈: 대장, 정예, 성난 놈, 그다음은 체력이 많이 남은 놈
const prey=g=>around(g,HAND.fang.r()).sort((a,b)=>(!!b.boss-!!a.boss)||(!!b.elite-!!a.elite)||(!!b.dare-!!a.dare)||b.hp-a.hp)[0];
// 자동일 때 지금 쓸 만한지
const want=(g,k)=>{ const low=g.hp/g.max; switch(k){
case 'fang': return !!prey(g); case 'spin':{ const L=around(g,g.sweep); return L.length>2||L.some(m=>m.boss||m.elite); }
case 'curl': return around(g,140).length>(low<.6?0:4); case 'cure': return g.sick||tick.on(g)>2; case 'heal': return low<.62;
case 'bark':{ const n=around(g,HAND.bark.r(g.has('bark'))*g.area).length; return n>2||n>0&&low<.5; } } };
const DO={
// 앞으로 확 달려들어 한 놈을 크게 물고 휘두름. 둘레의 놈들도 절반 맞음
fang(g){ const m=prey(g); if(!m) return false; const bite=()=>{ if(g.over||m.hp<=0) return; const [v,crit]=blow(g,m,HAND.fang.k(g.has('fang'))*((m.boss||m.elite)&&g.perk('fang')?1.3:1)*mix.chew(g,m)), dx=m.x-g.x, dy=m.y-g.y, l=Math.hypot(dx,dy)||1; g.shove(dx/l,dy/l,Math.max(0,l-m.r-46)*6); g.say('hand',{k:'fang',x:m.x,y:m.y,r:m.r,id:m.id}); if(g.perk('fang',2)) m.stun=Math.max(m.stun||0,m.boss?.15:.6); const sore=q=>{ if(g.wake('fang',2)){ q.bleed=5; q.bl=Math.max(1,Math.round(v*.04)); } }; sore(m); g.wound(m,3); g.harm(m,v,{crit,k:'fang',el:'phys',big:true}); for(const q of g.mobs) if(q!==m&&q.hp>0&&Math.hypot(q.x-m.x,q.y-m.y)-q.r*.6<HAND.fang.wide*g.area){ const a=q.x-m.x, b=q.y-m.y, h=Math.hypot(a,b)||1; if(!q.boss&&!q.dare){ q.kx+=a/h*240; q.ky+=b/h*240; } sore(q); g.wound(q); g.harm(q,Math.max(1,Math.round(v*HAND.fang.rest)),{k:'fang',el:'phys'}); } tick.blast(g,m.x,m.y,HAND.fang.wide*g.area); mix.bite(g,m,v); if(mixOf(g,'fang')==='fana') for(const q of around(g,300).filter(q=>q!==m).sort((a,b)=>b.hp-a.hp).slice(0,2)){ g.say('hand',{k:'fang',x:q.x,y:q.y,r:q.r,id:q.id}); g.harm(q,Math.max(1,Math.round(v*.5)),{k:'fang',el:'phys',big:true}); } if(m.hp<=0&&!m.boss&&g.perk('fang',3)) g.cd.fang*=.5; if(!m.boss&&!m.dare&&m.size!=='large') hold(g,m); }; bite(); return true; },
spin(g){ g.spinT=g.spinL=HAND.spin.len()+(g.perk('spin',2)?.5:0)+(g.wake('spin',2)?1:0); g.spinK=0; g.spinX=5-g.spinT; g.say('hand',{k:'spin',r:g.sweep,s:g.spinT}); return true; },
curl(g){ g.curlT=HAND.curl.len(); g.pent=0; g.say('hand',{k:'curl',s:g.curlT}); return true; },
// 걸린 것과 붙은 진드기를 다 털어 내고 잠깐 아무것도 안 걸림. 털고 나면 몸이 가벼워짐
cure(g){ const had=[['poison',g.pois],['curse',g.curse],['hex',g.hex],['fire',g.burnMe],['mud',g.mud]].filter(q=>q[1]>0).map(q=>q[0]); g.shedN=tick.shed(g); g.pois=g.curse=g.hex=g.burnMe=g.mud=0; const s=HAND.cure.len()+(g.perk('cure',2)?1:0); g.clear=g.t+s; g.rush=Math.max(g.rush||0,s); g.say('hand',{k:'cure',r:150,s,had}); if(g.perk('cure',3)&&had.length) for(const m of around(g,260)){ if(had.includes('poison')){ m.bleed=3; m.bl=Math.max(1,Math.round(g.W*.3)); } if(had.includes('fire')) g.ignite(m,Math.ceil(g.W*.3)); if(had.includes('curse')) m.mark=g.t+5; if(had.includes('hex')||had.includes('mud')) g.chill(m,.6,3); g.harm(m,Math.max(1,Math.round(g.W*had.length*g.might)),{k:'mix',el:'phys'}); } if(g.perk('cure')) g.heal(Math.round(g.max*.03)); if(g.wake('cure')) for(const m of around(g,170)) g.chill(m,.6,2); return true; },
heal(g){ if(g.hp>=g.max) return false; const n=Math.round(g.max*HAND.heal.k(g.has('heal'))*(mixOf(g,'heal')==='orbit'?1.2:1)); g.say('hand',{k:'heal'}); g.heal(n); if(g.perk('heal',3)){ g.safe=Math.max(g.safe||0,3); g.godT=g.t+3; } if(g.perk('heal')) g.cheer=Math.max(g.cheer||0,3); return true; },
bark(g){ const n=g.has('bark'), st=g.st('bark'), D=g.sk('bark').map(v=>Math.max(1,Math.round(v*(1+.10*st)))); for(let i=0;i<(g.twin('bark')?2:1);i++) g.zones.push({k:'bark',stun:g.wake('bark')?1:0,follow:true,x:0,y:0,r:g.perk('bark',3)?620:HAND.bark.r(n)*g.area,wait:i*.35,full:1,clear:g.perk('bark'),dice:D,n:Math.min(5,Math.round(st))}); return true; }};
// 문 놈을 입에 물고 있는 동안: 앞에서 오는 공격을 그놈이 대신 맞음. 죽은 놈도 몸은 방패가 됨
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)), hold=(g,m)=>{ if(g.mouth) fling(g); g.mouth={m,t:1.3,a:Math.atan2(m.y-g.y,m.x-g.x),art:m.art||m.sp,sp:m.sp,r:m.r,x:m.x,y:m.y}; g.say('hold',{id:m.id}); };
export function guard(g,x,y,src){ const h=g.mouth; if(!h||src?.boss||src?.dare||src===h.m||Math.abs(turn(h.a,Math.atan2(y-g.y,x-g.x)))>1.4) return false; g.say('block'); if(h.m.hp>0&&g.mobs.includes(h.m)) g.harm(h.m,Math.max(1,Math.round(g.W*.5)),{k:'thorn',el:'phys'}); return true; }
// 물고 있던 놈을 겨눈 쪽으로 던짐. 날아가며 부딪힌 놈들이 맞고 밀려나고 잠깐 뻗음
function fling(g){ const h=g.mouth; g.mouth=null; g.toss.push({x:h.x,y:h.y,a:h.a,v:820,life:.6,r:40,k:HAND.fang.toss(g.has('fang')),hit:new Set([h.m]),body:h}); g.say('fling',{x:h.x,y:h.y}); }
// 매 순간: 물고 있는 놈 자리 맞추기, 가까운 놈 쪽으로 몸 돌리기, 시간이 되면 던지기
function carry(g,dt){ const h=g.mouth; if(h){ let T=null, D=420; for(const m of g.mobs) if(m!==h.m&&m.hp>0){ const d=far(g,m); if(d<D){ D=d; T=m; } } if(T){ const d=turn(h.a,Math.atan2(T.y-g.y,T.x-g.x)); h.a+=Math.sign(d)*Math.min(Math.abs(d),dt*8); } h.x=g.x+Math.cos(h.a)*(34+h.r*.6); h.y=g.y+Math.sin(h.a)*(34+h.r*.6); if((h.t-=dt)<=0) fling(g); }
for(const b of[h&&g.mouth===h?h:null,...g.toss.map(o=>o.body&&Object.assign(o.body,{x:o.x,y:o.y}))]) if(b&&b.m.hp>0){ b.m.x=b.x; b.m.y=b.y; b.m.kx=b.m.ky=0; b.m.leap=b.m.wind=0; b.m.stun=Math.max(b.m.stun||0,.25); } }
// 쓰기. 쿨타임이 안 찼거나 쓸 데가 없으면(물 놈이 없음, 체력이 가득) false
export function use(g,k){ if(g.over||g.pend||!HAND[k]||!g.has(k)||g.cd[k]>0) return false; g.cd[k]=HAND[k].cd(g.has(k))*(g.fx.has('quick')?.9:1); if(!DO[k](g)){ g.cd[k]=0; return false; } mix.use(g,k); return true; }
// 매 순간: 쿨타임 줄이기, 이어지는 스킬 처리, 자동이면 알아서 쓰기
export function step(g,dt){
for(const k in g.cd) g.cd[k]=Math.max(0,g.cd[k]-dt);
if(g.spinT>0){ g.spinT-=dt; const n=g.has('spin'), R=g.sweep, fast=g.spinV=Math.max(.7,Math.min(1.7,g.w.gap/g.gap)); if((g.spinK-=dt*fast)<=0){ g.spinK+=.25; for(const m of around(g,R)){ if(!m.boss&&!m.dare){ m.kx+=(g.x-m.x)*1.5; m.ky+=(g.y-m.y)*1.5; if(m.size!=='large') m.reel=Math.max(m.reel||0,.2); } g.wound(m); whirl(g,m,HAND.spin.k(n)); } mix.whirl(g,R); }
if(mixOf(g,'spin')!=='ward') for(const s of g.shots) if(s.foe&&Math.hypot(s.x-g.x,s.y-g.y)<R*.8){ s.life=0; g.say('thud',{x:s.x,y:s.y}); }
if(g.spinT<=0){ mix.spun(g,R); if(g.wake('spin')){ g.say('quake',{x:g.x,y:g.y,r:R}); for(const m of around(g,R)) whirl(g,m,HAND.spin.k(n)*5); } } }
carry(g,dt);
if(g.curlT>0&&(g.curlT-=dt)<=0){ mix.uncurl(g); if(g.perk('curl',2)) g.heal(Math.round(g.max*.05)); if(g.perk('curl',3)){ const n=Math.round(Math.max(g.W*2,Math.min(g.W*15,g.pent*3))*g.might); g.say('quake',{x:g.x,y:g.y,r:230}); for(const m of around(g,230)){ const l=Math.hypot(m.x-g.x,m.y-g.y)||1, k=m.boss||m.dare?20:m.size==='large'?280:560; m.kx+=(m.x-g.x)/l*k; m.ky+=(m.y-g.y)/l*k; g.harm(m,n,{k:'quake',el:'phys',big:true}); } } }
if(!g.byHand&&(g.handT=(g.handT||0)-dt)<=0){ g.handT=.2; for(const k of owned(g)) if(!(g.cd[k]>0)&&want(g,k)&&use(g,k)) break; }
}
