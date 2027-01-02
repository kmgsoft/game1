// 합체 스킬 24가지: 직접 쓰는 스킬(기준)이 3단계, 짝 스킬이 1단계만 되면 카드로 나옴. 기준 스킬 하나에 합체는 하나만. 규칙만 있고 그림은 arena.js
import {power2} from './vs.js'; import {tick} from './tick.js'; import {HAND} from './hand.js';
const TAU=Math.PI*2;
export const MIX_AT=3;
// 이름: [기준, 짝, 합체 이름, 설명]
export const MIX={
spin_orbit:['spin','orbit','뼈다귀 폭풍','돌 때 뼈다귀 고리 추가'],spin_cold:['spin','cold','눈보라 팽이','돌며 느리게, 끝나면 얼림'],spin_burn:['spin','burn','불 회오리','지나간 길에 불'],spin_ward:['spin','ward','철벽 팽이','날아오는 것 되돌려 보냄'],spin_bark:['spin','bark','확성기 팽이','돌며 계속 밀쳐냄'],spin_fang:['spin','fang','믹서기','한 놈을 물고 휘두르다 던짐'],
fang_cold:['fang','cold','얼음 깨물기','물면 파편, 언 놈 피해 +40%'],fang_volt:['fang','volt','전기 이빨','물면 6마리에게 벼락'],fang_orbit:['fang','orbit','뼈 뽑기','물면 8초간 뼈다귀 +1 (최대 3)'],fang_fana:['fang','fana','미친 개','세 놈 연속 묾, 둘째부터 절반'],
bark_volt:['bark','volt','천둥 왈왈','짖은 곳에 벼락'],bark_cold:['bark','cold','겨울 입김','앞쪽을 길게 얼림'],bark_orbit:['bark','orbit','뼈 대포','큰 뼈다귀가 갔다 돌아옴'],bark_fana:['bark','fana','동네 개 떼창','유령 개 셋이 같이 짖음'],
curl_orbit:['curl','orbit','고슴도치','몸을 펴며 뼈다귀 발사'],curl_cold:['curl','cold','눈덩이','굴러다니며 들이받고 느리게'],curl_ward:['curl','ward','거북이','웅크린 뒤 보호막 충전'],curl_bark:['curl','bark','깜짝이야','몸을 펴면 2.5초간 몹 도망'],
cure_cold:['cure','cold','젖은 개','빙판에 몹이 넘어짐'],cure_volt:['cure','volt','정전기','5초간 가까운 놈 감전'],cure_fang:['cure','fang','진드기 대포','진드기와 털 뭉치 발사'],
heal_burn:['heal','burn','매운 간식','먹고 3초간 불 뿜기'],heal_orbit:['heal','orbit','뼈 간식','회복 1.2배, 10초간 뼈다귀 +2'],heal_ward:['heal','ward','비상식량','먹으면 보호막 +1']};
export const mixOf=(g,k)=>{ for(const q in MIX) if(MIX[q][0]===k&&g.pick[q]) return MIX[q][1]; return null; };
// 이 합체를 지금 고를 수 있는지
export const canMix=(g,q)=>{ const [a,b]=MIX[q]; return !g.pick[q]&&!mixOf(g,a)&&g.has(a)>=MIX_AT&&g.has(b)>0; };
const d2=(m,x,y)=>Math.hypot(m.x-x,m.y-y), near=(g,r,x=g.x,y=g.y)=>g.mobs.filter(m=>m.hp>0&&d2(m,x,y)-m.r*.6<r), hit=(g,m,k,el,o={})=>{ if(m.hp>0) g.harm(m,Math.max(1,Math.round(g.W*k*(el==='phys'?g.might:g.elem)*(.8+g.r()*.4))),{k:{fire:'fire',volt:'bolt',cold:'cold'}[el]||'mix',el,...o}); };
const push=(m,x,y,k)=>{ if(m.boss||m.dare) return; const l=d2(m,x,y)||1, q=k*(m.size==='large'?.5:1); m.kx+=(m.x-x)/l*q; m.ky+=(m.y-y)/l*q; }, stun=(m,s)=>{ if(!m.dare) m.stun=Math.max(m.stun||0,m.boss?Math.min(.15,s*.2):s); }, freeze=(m,s)=>{ stun(m,m.res.cold>=100?s*.5:s); m.cold=1; };
// 날아가는 뼈다귀. back=갔다가 돌아옴
const toss=(g,a,o)=>g.toss.push({x:g.x,y:g.y,a,v:430,life:.75,r:26,hit:new Set(),...o});
const bones=(g,n,s,top)=>{ g.boneX=Math.min(top,(g.boneT>0?g.boneX:0)+n); g.boneT=s; };
export const mix={
// 뼈다귀가 몇 개 더 도는지
extra:g=>g.boneT>0?g.boneX:0,
// 스킬을 쓴 순간
use(g,k){ const q=mixOf(g,k); if(!q) return; const say=(o={})=>g.say('mix',{k:k+'_'+q,x:g.x,y:g.y,...o});
if(k==='spin'){ g.mixT=0; g.blend=null; if(q==='fang'){ const m=near(g,230).filter(m=>!m.boss&&!m.dare&&m.size!=='large').sort((a,b)=>b.hp-a.hp)[0]; if(m) g.blend=m; } if(q!=='fang'||g.blend) say(); }
else if(k==='bark'){ const R=HAND.bark.r(g.has('bark'))*g.area; if(q==='volt'){ const L=near(g,R).sort(()=>g.r()-.5).slice(0,12); g.say('pulse',{k:'volt',r:R,n:5,hit:L.map(m=>[m.x,m.y,m.id])}); for(const m of L) hit(g,m,.9,'volt'); say(); }
else if(q==='cold'){ const T=g.closest(420), a=T?Math.atan2(T.y-g.y,T.x-g.x):g.face>0?0:Math.PI, len=R*1.9; say({a,r:len}); for(const m of near(g,len)){ const b=Math.atan2(m.y-g.y,m.x-g.x), w=Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a))); if(w<.55||d2(m,g.x,g.y)<60){ hit(g,m,.55,'cold'); g.chill(m,.5,2.5); freeze(m,.8); } } }
else if(q==='orbit'){ const T=g.closest(480), a=T?Math.atan2(T.y-g.y,T.x-g.x):g.face>0?0:Math.PI; toss(g,a,{v:620,life:1.3,back:.65,r:44,k:1.3,big:true}); say({a}); }
else{ const p=g.sk('bark').map(v=>Math.max(1,Math.round(v*.4*(1+.10*g.st('bark'))))); for(let i=0;i<3;i++){ const a=i/3*TAU+g.r(); g.dogs.push({x:g.x+Math.cos(a)*130,y:g.y+Math.sin(a)*130,t:.35+i*.3,r:R*.75,p}); } say({dogs:g.dogs.slice(-3).map(d=>[d.x,d.y])}); } }
else if(k==='curl'){ g.mixT=0; if(q==='cold') say(); }
else if(k==='cure'){ if(q==='cold'){ g.ice={x:g.x,y:g.y,r:170*g.area,life:4,t:0}; say({r:g.ice.r}); } else if(q==='volt'){ g.static=5; g.mixS=0; say(); } else{ const L=near(g,420).sort((a,b)=>d2(a,g.x,g.y)-d2(b,g.x,g.y)).slice(0,4+(g.shedN||0)); g.shedN=0; for(const m of L) toss(g,Math.atan2(m.y-g.y,m.x-g.x),{v:560,life:.8,r:20,k:.8,tick:true}); if(L.length) say(); } }
else if(k==='heal'){ if(q==='burn'){ g.spicy=3; g.mixH=0; say(); } else if(q==='orbit'){ bones(g,2,10,3); say(); } else{ g.ward=Math.min(g.perk('ward',3)?3:2,(g.ward||0)+1); g.say('shield'); say(); } } },
// 물었을 때
bite(g,m,v){ const q=mixOf(g,'fang'); if(!q) return; const o={k:'fang_'+q,x:m.x,y:m.y,r:150}; if(q==='cold'){ g.say('shatter',{x:m.x,y:m.y,r:150}); for(const t of near(g,150,m.x,m.y)) if(t!==m){ hit(g,t,.8,'cold'); g.chill(t,.55,2); } g.chill(m,.5,2.5); } else if(q==='volt'){ const L=near(g,240,m.x,m.y).filter(t=>t!==m).slice(0,6); if(L.length) g.say('chain',{pts:[[m.x,m.y],...L.map(t=>[t.x,t.y])]}); for(const t of L) hit(g,t,.8,'volt'); } else if(q==='orbit') bones(g,1,8,3); g.say('mix',o); },
// 얼음 깨물기: 느려지거나 언 놈은 더 아픔
chew:(g,m)=>mixOf(g,'fang')==='cold'&&(m.slow>0||m.stun>0)?1.4:1,
// 폭풍이 도는 동안 한 대(0.25초쯤)마다
whirl(g,R){ const q=mixOf(g,'spin'); if(!q) return; g.mixT=(g.mixT||0)+1;
if(q==='orbit'){ for(const m of g.mobs){ const d=d2(m,g.x,g.y); if(d>R-20&&d-m.r*.6<R+80&&(m.orb2||0)<g.t){ m.orb2=g.t+.5; hit(g,m,.5,'phys'); stun(m,.3); } } }
else if(q==='cold'){ for(const m of near(g,R)) g.chill(m,Math.max(.35,.85-.07*g.mixT),1.2); }
else if(q==='burn'){ const o=g.trail.at(-1); if(!o||d2(o,g.x,g.y)>40||o.life<2) g.trail.push({k:'fire',x:g.x+(g.r()-.5)*60,y:g.y+(g.r()-.5)*60,r:56,life:2.6,tick:0}); }
else if(q==='bark'){ if(g.mixT%2){ g.say('mix',{k:'spin_wave',x:g.x,y:g.y,r:R*1.25}); for(const m of near(g,R*1.25)){ push(m,g.x,g.y,260); hit(g,m,.22,'phys'); } } }
else if(q==='fang'&&g.blend){ const m=g.blend; for(const t of near(g,70,m.x,m.y)) if(t!==m){ hit(g,t,.45,'phys'); push(t,g.x,g.y,300); } hit(g,m,.35,'phys'); } },
// 폭풍이 끝남
spun(g,R){ const q=mixOf(g,'spin'); if(q==='cold'){ g.say('nova',{x:g.x,y:g.y,r:R}); for(const m of near(g,R)){ freeze(m,1.3); hit(g,m,.7,'cold'); } } else if(q==='fang'&&g.blend){ const m=g.blend, a=g.spinA||0; g.blend=null; if(m.hp>0){ m.kx=Math.cos(a)*900; m.ky=Math.sin(a)*900; stun(m,.8); const x=m.x+Math.cos(a)*110, y=m.y+Math.sin(a)*110; g.say('quake',{x,y,r:130}); for(const t of near(g,130,x,y)) hit(g,t,1.3,'phys'); } } },
// 웅크리기가 끝남
uncurl(g){ const q=mixOf(g,'curl'); if(!q||q==='cold') return; g.say('mix',{k:'curl_'+q,x:g.x,y:g.y,r:230}); if(q==='orbit') for(let i=0;i<10;i++) toss(g,i/10*TAU,{k:.9}); else if(q==='ward'){ g.ward=Math.min(g.perk('ward',3)?3:2,(g.ward||0)+1); g.say('shield'); } else for(const m of near(g,230)){ push(m,g.x,g.y,300); if(!m.boss&&!m.dare) m.fear=2.5; } },
// 매 순간
step(g,dt){ if(g.boneT>0) g.boneT-=dt;
if(g.spinT>0){ g.spinA=((g.spinA||0)+dt*13)%TAU; const q=mixOf(g,'spin'); if(q==='ward'){ const R=170*g.area; for(const s of g.shots) if(s.foe&&d2(s,g.x,g.y)<R){ s.foe=false; s.vx*=-1.7; s.vy*=-1.7; s.life=1.4; g.say('reflect',{x:s.x,y:s.y}); } } const m=g.blend; if(m){ if(m.hp<=0) g.blend=null; else{ m.x=g.x+Math.cos(g.spinA)*105; m.y=g.y+Math.sin(g.spinA)*105; m.kx=m.ky=0; m.stun=Math.max(m.stun||0,.15); } } }
if(g.curlT>0&&mixOf(g,'curl')==='cold'){ g.mixT=(g.mixT||0)+dt; const R=58+g.mixT*34; for(const m of near(g,R)) if((m.roll||0)<g.t){ m.roll=g.t+.45; hit(g,m,.55+.2*g.mixT,'cold'); push(m,g.x,g.y,420); g.chill(m,.55,2); } }
if(g.static>0){ g.static-=dt; if((g.mixS=(g.mixS||0)-dt)<=0){ const L=near(g,105*g.area).slice(0,5); if(L.length){ g.mixS=.5; g.say('chain',{pts:[[g.x,g.y],...L.map(m=>[m.x,m.y])]}); for(const m of L){ hit(g,m,.45,'volt'); if(!m.boss) m.reel=Math.max(m.reel||0,.2); } } } }
if(g.spicy>0){ g.spicy-=dt; if((g.mixH=(g.mixH||0)-dt)<=0){ g.mixH=.25; const T=g.closest(260), a=T?Math.atan2(T.y-g.y,T.x-g.x):g.face>0?0:Math.PI; g.say('mix',{k:'heal_breath',x:g.x,y:g.y,a,r:210}); for(const m of near(g,210)){ const b=Math.atan2(m.y-g.y,m.x-g.x); if(Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)))<.5){ hit(g,m,.28,'fire'); g.ignite(m,Math.ceil(power2.burn(g.has('burn')||1,g.W).dot*g.elem)); } } } }
const I=g.ice; if(I){ I.life-=dt; if((I.t-=dt)<=0){ I.t=.5; for(const m of near(g,I.r,I.x,I.y)){ g.chill(m,.55,.9); if(!m.boss&&g.r()<.22) freeze(m,.6); } } if(I.life<=0) g.ice=null; }
for(const d of g.dogs){ d.t-=dt; if(d.t<=0&&!d.done){ d.done=true; g.say('mix',{k:'dog',x:d.x,y:d.y,r:d.r}); g.hitArea(d.x,d.y,d.r,d.p,{push:360,k:'bark'}); } } if(g.dogs.length) g.dogs=g.dogs.filter(d=>d.t>-.5);
for(const o of g.toss){ o.life-=dt; if(o.back&&o.life<o.back&&!o.ret){ o.ret=true; o.hit.clear(); } if(o.ret) o.a=Math.atan2(g.y-o.y,g.x-o.x); o.x+=Math.cos(o.a)*o.v*dt; o.y+=Math.sin(o.a)*o.v*dt; tick.blast(g,o.x,o.y,o.r); for(const m of g.mobs) if(m.hp>0&&!o.hit.has(m)&&(o.blade?g.inCut(m.x-o.x,m.y-o.y,m.r*.6,o.a,o.r):d2(m,o.x,o.y)<m.r*.7+o.r)){ o.hit.add(m); if(o.blade){ g.harm(m,g.rake(m,o.q),{k:'mix',el:'phys'}); g.say('graze',{x:m.x,y:m.y,a:o.a,r:m.r}); } else hit(g,m,o.k,'phys'); if(o.big) push(m,g.x,g.y,200); if(o.body){ push(m,g.x,g.y,420); stun(m,.5); g.wound(m); } if(o.tick){ o.life=0; break; } } } if(g.toss.length) g.toss=g.toss.filter(o=>o.life>0);
}};
