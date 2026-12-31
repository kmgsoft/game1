// 진드기 떼: 2막부터(악몽·지옥은 1막도) 한 판에 한 번, 와랄랄라 몰려와 몸에 붙어 피를 빪. 한 대면 터지고, 부르르 털기와 발톱 폭풍으로 떼어 냄. 규칙만 있고 그림은 tickart.js
const TAU=Math.PI*2;
// n=다 해서 몇 마리, len=몰려오는 시간, stick=한꺼번에 붙는 수, hang=붙어 있는 시간, suck=한 마리가 1초에 빠는 체력, floor=여기까지만 빪
export const TICKS={n:22,len:10,v:236,stick:5,hang:5,suck:.002,floor:.2};
// 이 판에 나오는 때(초). 안 나오는 판이면 null
export const tickAt=g=>g.world>0||g.diff?70+g.r()*75:null;
// 한 마리 터뜨림. 빤 피는 돌려받고, 통통할수록 돈(점수)도 더 나옴
function pop(g,o){ o.dead=true; g.popped=(g.popped||0)+1; g.score=(g.score||0)+.25+o.fat*1.2; if(o.blood>0) g.heal(Math.max(1,Math.ceil(o.blood*1.2)),true); g.say('tickpop',{x:o.x,y:o.y,fat:o.fat}); }
// 어떤 공격이든 닿은 진드기는 한 대에 터짐. hit=(dx,dy) → 맞았는지. 붙어 있는 놈은 안 맞음
const strike=(g,x,y,hit)=>{ for(const o of g.ticks) if(o.s!=='on'&&!o.dead&&hit(o.x-x,o.y-y)) pop(g,o); };
export const tick={
cut(g,a,R){ if(g.ticks.length) strike(g,g.x,g.y,(dx,dy)=>g.inCut(dx,dy,10,a,R)); },
blast(g,x,y,r){ if(g.ticks.length) strike(g,x,y,(dx,dy)=>Math.hypot(dx,dy)<r+8); },
// 붙은 놈을 모두 떼어 사방으로 날림. 땅에 떨어지며 터짐
shed(g){ let n=0; for(const o of g.ticks) if(o.s==='on'){ const a=g.r()*TAU, v=300+g.r()*170; Object.assign(o,{s:'fly',vx:Math.cos(a)*v,vy:Math.sin(a)*v,left:.42}); n++; } if(n) g.say('tickoff',{n}); return n; },
on:g=>g.ticks.reduce((n,o)=>n+(o.s==='on'?1:0),0),
step(g,dt){
if(g.tickT===undefined) g.tickT=tickAt(g); if(g.tickT!==null&&g.t>=g.tickT&&!g.boss){ g.tickT=null; g.swarm={left:TICKS.n,t:0,a:g.r()*TAU}; g.say('warn',{text:'와랄랄라! 진드기 떼다!'}); g.say('ticks'); }
const S=g.swarm; if(S){ S.t-=dt; if(S.t<=0){ S.t+=TICKS.len/TICKS.n; const a=S.a+(S.left%2?0:Math.PI)+(g.r()-.5)*.9; g.ticks.push({id:g.id++,s:'run',x:g.x+Math.cos(a)*560,y:g.y+Math.sin(a)*680,v:TICKS.v*(.88+g.r()*.24),w:g.r()*TAU,life:9,fat:0,blood:0}); if(--S.left<=0) g.swarm=null; } }
if(!g.ticks.length) return; g.grab=Math.max(0,(g.grab||0)-dt); let n=tick.on(g); if(g.spinT>0){ if(n) tick.shed(g); n=0; tick.blast(g,g.x,g.y,170*g.area); } if((g.tkA=(g.tkA||0)-dt)<=0){ g.tkA=.7; const k=['burn','cold','volt'].filter(q=>g.has(q)); if(k.length){ const R=Math.min(...k.map(q=>g.auraR(q))); strike(g,g.x,g.y,(dx,dy)=>Math.hypot(dx,dy)<R&&g.r()<.45); } } if(g.ring&&g.has('orbit')) strike(g,0,0,(x,y)=>g.ring.some(p=>Math.hypot(p[0]-x,p[1]-y)<26));
for(const o of g.ticks){ if(o.dead) continue;
if(o.s==='on'){ o.hang-=dt; o.fat=Math.min(1,o.fat+dt/TICKS.hang); if(g.over!=='fail'&&g.hp>g.max*TICKS.floor){ const q=g.max*TICKS.suck*dt; o.blood+=q; g.drain=(g.drain||0)+q; } o.x=g.x; o.y=g.y+1; if(o.hang<=0||g.over){ const a=g.r()*TAU; Object.assign(o,{s:'full',a,life:4.5,x:g.x+Math.cos(a)*34,y:g.y+Math.sin(a)*34}); } }
else if(o.s==='fly'){ o.x+=o.vx*dt; o.y+=o.vy*dt; if((o.left-=dt)<=0) pop(g,o); }
// 배부른 놈은 뒤뚱뒤뚱 달아남. 밟거나 때리면 터짐
else if(o.s==='full'){ o.x+=Math.cos(o.a)*46*dt; o.y+=Math.sin(o.a)*46*dt; if((o.life-=dt)<3.9&&Math.hypot(o.x-g.x,o.y-g.y)<26) pop(g,o); else if(o.life<=0) o.dead=true; }
else{ o.life-=dt; const dx=g.x-o.x, dy=g.y-o.y, d=Math.hypot(dx,dy)||1, full=n>=TICKS.stick, away=o.life<1.5||g.over; if(!away&&!full&&d<30&&g.grab<=0){ let k=0; while(g.ticks.some(q=>q.s==='on'&&q.slot===k)) k++; Object.assign(o,{s:'on',slot:k,hang:TICKS.hang}); g.grab=.35; n++; g.say('tickon',{n}); continue; } const w=Math.sin(g.t*9+o.w)*.55, s=away?-1:full&&d<95?-.6:1, a=Math.atan2(dy,dx)+w; o.x+=Math.cos(a)*o.v*s*dt; o.y+=Math.sin(a)*o.v*s*dt; o.dir=Math.cos(a)*s; if(o.life<=0) o.dead=true; } }
if(g.drain>=1){ const q=Math.floor(g.drain); g.drain-=q; g.hp=Math.max(1,g.hp-q); } if(g.ticks.some(o=>o.dead)) g.ticks=g.ticks.filter(o=>!o.dead);
}};
