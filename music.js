// 배경음악: 지금 세상의 곡과 대장 곡만 불러와 이음매 없이 반복 (곡은 audio/score.py로 만듦). 메모리를 아끼려고 24kHz로 풂
const LEN={world0:68.571,world1:72.727,world2:62.609,world3:64.615,world4:63.158,boss:55.652}, LEAD=.2, tracks=new Map();
let want=null, now=null, ctx=null, muted=false, lv=1;
// 곡을 읽어 둠 (다른 세상의 곡은 메모리에서 내림). 실패하면 음악 없이 계속하고 다음에 다시 시도
function load(name){ if(!tracks.has(name)) tracks.set(name,fetch(`audio/${name}.mp3`).then(r=>{ if(!r.ok) throw new Error(name); return r.arrayBuffer(); }).then(b=>new Promise((ok,no)=>{ const O=window.OfflineAudioContext||window.webkitOfflineAudioContext; let d=ctx; try{ d=new O(2,1,24000); }catch{} d.decodeAudioData(b,ok,no); })).catch(()=>{ setTimeout(()=>tracks.delete(name),5000); return null; })); return tracks.get(name); }
function stop(){ if(!now) return; const n=now; now=null; n.g.gain.cancelScheduledValues(ctx.currentTime); n.g.gain.setTargetAtTime(0,ctx.currentTime,.10); try{ n.s.stop(ctx.currentTime+.6); }catch{} }
// s={world,boss,quiet}면 그에 맞는 곡, null이면 멈춤. 메뉴에서는 작게
export function music(c,s){
ctx=c; if(!c||c.state!=='running') return; if(muted) s=null; const name=s&&(s.boss?'boss':'world'+s.world), vol=(s?.quiet?.16:.50)*lv; want=name;
if(!name){ stop(); return; } if(now&&now.name===name){ if(now.vol!==vol){ now.vol=vol; now.g.gain.setTargetAtTime(vol,c.currentTime,.2); } return; }
if(!s.boss) for(const k of tracks.keys()) if(k!==name&&k!=='boss') tracks.delete(k); if(now&&now.wait===name) return; if(now) now.wait=name;
if(music.busy===name) return; music.busy=name; load(name).then(b=>{ music.busy=null; if(!b||want!==name||muted||now?.name===name) return; stop(); const g=c.createGain(), q=c.createBufferSource(), L=LEN[name]; g.gain.value=0; g.gain.setTargetAtTime((s?.quiet?.16:.50)*lv,c.currentTime,s.boss?.15:.9); q.buffer=b; q.loop=true; q.loopStart=LEAD; q.loopEnd=LEAD+L; q.connect(g).connect(c.destination); q.start(0,LEAD); now={name,g,s:q,vol}; });
if(!s.boss) load('boss');
}
export function mute(v){ muted=v; if(v&&now) stop(); }
// 배경음악 크기 (0~1). 나오던 곡도 바로 바뀜
export function loud(v){ const a=lv; lv=v; if(now&&a>0&&v>0){ now.vol*=v/a; now.g.gain.cancelScheduledValues(ctx.currentTime); now.g.gain.setTargetAtTime(now.vol,ctx.currentTime,.05); } }
