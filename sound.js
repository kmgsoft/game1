// 효과음: 녹음된 타격음과 악기 소리를 미리 읽어 두고 바로 재생. 소리가 안 되는 기기에서는 조용히 넘어감
import {music,mute,loud} from './music.js';
const HITS={rake:4,rip:2,slash:3,hit:4,crit:2,kill:2,clang:2,paw:4,bug:2,beast:2,bone:2,man:2,bot:2,ooze:2,gun:2,zap:2,yelp:2,ow:3,bark:2,tick:3}, FILES=[...Object.entries(HITS).flatMap(([k,n])=>Array.from({length:n},(_,i)=>k+i+'.wav')),'hurt.wav','steal.wav','holy.wav',...['level','flip','pick','rare','legend','stage','clear','fail','gold','bossin','drop'].map(k=>k+'.mp3')];
let ctx=null, bus=null, on=true, mode=0, cur=null; const bank=new Map(), last={};
// 소리 크기: m=배경음악, s=효과음 (0~1). 다음에 켜도 그대로
const SAVE='animal-snd', vol={m:1,s:1}, lim=v=>Math.round(Math.min(1,Math.max(0,+v||0))*20)/20; try{ const d=JSON.parse(localStorage.getItem(SAVE)||'null'); if(d&&typeof d==='object'){ for(const k of['m','s']) if(Number.isFinite(d[k])) vol[k]=lim(d[k]); mode=[0,1,2].includes(d.mode)?d.mode:0; } }catch{}
function fit(){ on=mode<2&&vol.s>0; loud(vol.m); mute(mode>0||!vol.m); if(bus) bus.gain.setTargetAtTime(.9*vol.s,ctx.currentTime,.02); try{ localStorage.setItem(SAVE,JSON.stringify({...vol,mode})); }catch{} if(ctx) battle(cur); } fit();
// 지금 들리는 크기와 단추 이름
export const levels=()=>({m:mode>0?0:vol.m,s:mode>1?0:vol.s}), sndName=()=>{ const l=levels(); return l.m?'소리 켬':l.s?'효과음만':'소리 끔'; };
// 막대로 크기를 바꿈. 꺼 둔 쪽을 올리면 그쪽만 다시 켜짐
export function level(k,v){ v=lim(v); if(k==='m'){ if(v&&mode>0){ if(mode>1) vol.s=0; mode=0; } } else if(v&&mode>1) mode=1; if(!(k==='m'?mode>0:mode>1)) vol[k]=v; fit(); }
// 화면을 처음 만졌을 때 소리를 켬 (브라우저 규칙)
export function unlock(){
try{ if(!ctx){ ctx=new (window.AudioContext||window.webkitAudioContext)(); bus=ctx.createGain(); bus.gain.value=.9*vol.s; bus.connect(ctx.createDynamicsCompressor()).connect(ctx.destination); for(const f of FILES) fetch('audio/'+f).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ctx.decodeAudioData(b,ok,no))).then(b=>bank.set(f.split('.')[0],b)).catch(()=>{}); }
if(ctx.state==='suspended') ctx.resume().catch(()=>{}); }catch{ ctx=null; }
}
// 소리 단추: 다 켬 → 효과음만 → 다 끔
export function toggle(){ const l=levels(); mode=l.m?1:l.s?2:0; if(mode===0) vol.m||=1; if(mode<2) vol.s||=1; fit(); return sndName(); }
// 배경음악을 지금 상황에 맞춤 (null이면 멈춤)
export function battle(s){ cur=s; try{ music(ctx,s); }catch{} }
// 앱이 뒤로 가면 소리를 멈추고 돌아오면 이어감
addEventListener('visibilitychange',()=>{ if(ctx) (document.hidden?ctx.suspend():ctx.resume()).catch(()=>{}); });
// 소리 하나 재생. gap=같은 소리의 최소 간격(초), rate=빠르기(낮으면 묵직함), wide=높낮이를 조금씩 바꾸는 폭 (매번 똑같이 들리지 않게)
function play(name,vol=1,gap=.05,wide=0,rate=1){
if(!ctx||!on||ctx.state!=='running') return; const t=ctx.currentTime; if(t-(last[name]??-9)<gap) return; const n=HITS[name], b=bank.get(n?name+Math.floor(Math.random()*n):name); if(!b) return; last[name]=t;
const s=ctx.createBufferSource(), g=ctx.createGain(); s.buffer=b; s.playbackRate.value=rate+(Math.random()*2-1)*wide; g.gain.value=vol; s.connect(g).connect(bus); s.start();
}
// 동물마다 다른 휘두르는 소리와 맞는 소리 (같은 녹음을 빠르기만 바꿔 씀)
const SWING={bodri:[.20,1.05],cat:[.32,1.35],eagle:[.5,.8],tiger:[.5,.7],lion:[0,1],giraffe:[.5,.55],penguin:[.3,.9],panda:[.45,.65],elephant:[.25,.5]}, STRIKE={eagle:['crit',.8,.8],lion:['hurt',.8,.42],tiger:['kill',.5,.8],giraffe:['kill',.55,.62],penguin:['clang',.35,1.6],panda:['kill',.8,.9],elephant:['steal',.35,1.5]};
export const sfx={swing:id=>{ const [v,r]=SWING[id]||[.38,1]; if(v) play('slash',v,.045,.1,r); },strike:id=>{ const s=STRIKE[id]; if(s) play(s[0],s[1],.09,.06,s[2]); },boom:()=>play('kill',1,.08,.06,.42),bark:()=>play('bark',1,.15,.05),holy:()=>play('holy',.9,.3),ticks:()=>play('tick',1,1,.03),suck:()=>play('steal',.6,.12,.15,1.5),squish:()=>play('bug',.6,.05,.15,1.2),step:()=>play('paw',.13,.10,.08),whoosh:()=>play('slash',.5,.05,.08,.55),punch:()=>play('kill',.95,.05,.08,.62),slash:()=>play('slash',.38,.04,.12),hit:()=>play('hit',.66,.034,.16),// 할퀴기: 발톱이 긁고 지나가는 소리. 치명타는 더 길고 깊게
rake:crit=>crit?play('rip',.95,.07,.07):play('rake',.80,.045,.12),crit:()=>play('crit',.95,.05,.08),clang:()=>play('clang',.42,.12,.08),kill:()=>play('kill',.70,.08,.12),// 내가 맞음: 찰싹 소리는 맞을 때마다, 깨갱은 아플 때 가끔. big=체력의 몇 할이 깎였나
hurt:(big=0)=>{ play('ow',Math.min(1,.72+big*2),.12,.08); play('hurt',.5,.22,.08); if(big>.06) play('yelp',.55,1.5,.07); },
// 몹이 덤빔: 갈래마다 다른 소리, 보스는 크고 낮게
foe:(k,boss)=>play(k,boss?.75:.42,boss?.12:.09,.10,boss?.62:1),shot:(k,big)=>play(k,big?.7:.36,.08,.08,big?.6:1),steal:()=>play('steal',1),uniq:()=>{ play('crit',1,.12,.05); play('steal',.7,.2,.1); },bolt:()=>play('crit',.8,.12,.2),
level:()=>play('level',.5,.1),flip:()=>play('flip',.5),pick:()=>play('pick',.7),rare:()=>play('rare',.7),legend:()=>play('legend',.9),stage:()=>play('stage',.7),clear:()=>play('clear',.9),fail:()=>play('fail',.8),gold:()=>play('gold',.6),boss:()=>play('bossin',.9),drop:()=>play('drop',.6)};
