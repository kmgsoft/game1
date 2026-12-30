// 똥겜 100 공용 도구: 세로 360x600 화면, 손가락 하나(P), 이모지·글자·상자 그리기, 점수, 소리
export const W=360,H=600; export const P={x:180,y:300,d:0,dx:0,dy:0}; export let g=null; export const setG=c=>g=c;
export const R=(a,b)=>a+Math.random()*(b-a),RI=n=>Math.random()*n|0,pick=L=>L[RI(L.length)],cl=(x,a,b)=>Math.max(a,Math.min(b,x)),D=(a,b,c,d)=>Math.hypot(a-c,b-d),mix=L=>{ L=[...L]; for(let i=L.length;i-->1;){ const j=RI(i+1); [L[i],L[j]]=[L[j],L[i]]; } return L; };
export const E=(e,x,y,s=40,r=0,a=1,sx=1)=>{ g.save(); g.globalAlpha=a; g.translate(x,y); if(r) g.rotate(r); if(sx!==1) g.scale(sx,1); g.font=s+'px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#000'; g.fillText(e,0,s*.06); g.restore(); };
export const T=(t,x,y,s=22,c='#2a1f3d',al='center')=>{ g.font=s+'px "Do Hyeon",sans-serif'; g.textAlign=al; g.textBaseline='middle'; g.fillStyle=c; g.fillText(t,x,y); };
export const B=(x,y,w,h,c,r=0)=>{ g.fillStyle=c; g.beginPath(); r?g.roundRect(x,y,w,h,Math.min(r,Math.abs(w)/2,Math.abs(h)/2)):g.rect(x,y,w,h); g.fill(); };
export const C=(x,y,r,c)=>{ g.fillStyle=c; g.beginPath(); g.arc(x,y,Math.max(0,r),0,7); g.fill(); };
export const L=(x,y,a,b,c,w=4)=>{ g.strokeStyle=c; g.lineWidth=w; g.lineCap='round'; g.beginPath(); g.moveTo(x,y); g.lineTo(a,b); g.stroke(); };
export const bar=(x,y,w,h,k,c,b='#0002')=>{ B(x,y,w,h,b,h/2); if(k>0) B(x,y,Math.max(h,w*cl(k,0,1)),h,c,h/2); };
export const inb=(x,y,w,h)=>P.x>=x&&P.x<=x+w&&P.y>=y&&P.y<=y+h;
let ac=null,on=true; export const mute=v=>on=!v; export const wake=()=>{ try{ ac??=new (window.AudioContext||window.webkitAudioContext)(); ac.resume(); }catch{} };
// 짧은 소리: 높이 f → f2, 길이 d
export const snd=(f=440,d=.08,ty='square',v=.06,f2=f)=>{ if(!ac||!on||ac.state!=='running') return; const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime; o.type=ty; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d); q.gain.setValueAtTime(v,t); q.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(q).connect(ac.destination); o.start(); o.stop(t+d); };
export const FX={n:[],b:[],sh:0};
export const S={}; export const reset=()=>{ for(const k in S) delete S[k]; Object.assign(S,{t:0,sc:0,over:null,k:1}); FX.n=[]; FX.b=[]; FX.sh=0; };
export const pt=(n=1,x=W/2,y=H/2)=>{ if(S.over) return; S.sc=Math.max(0,S.sc+n); FX.n.push({s:(n>0?'+':'')+n,x,y,t:0,c:n>0?'#ff8a00':'#e0243c'}); n>0?snd(620+Math.min(12,S.sc%13)*45,.09,'triangle',.09):snd(170,.15); };
export const say=(s,x=W/2,y=H/2,c='#2a1f3d')=>FX.n.push({s,x,y,t:0,c});
export const boom=(x,y,e='💥',n=8)=>{ for(let i=0;i<n;i++) FX.b.push({e,x,y,vx:R(-160,160),vy:R(-260,40),t:0,s:R(14,26)}); FX.sh=.25; };
export const end=m=>{ if(S.over) return; S.over=m||'끝!'; snd(300,.5,'sawtooth',.07,60); FX.sh=.4; };
