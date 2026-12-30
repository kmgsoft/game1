// 소리: 파일 없이 전부 계산해서 만든다
let ac,out,rv,buf={},voice={},hum=null; const SR=32000,TAU=Math.PI*2,R=()=>Math.random()*2-1,ex=(t,d)=>Math.exp(-t/d),cl=x=>Math.tanh(x);
// 위상 누적 떨림판: f(t)=그 순간 높이
const osc=(f,sh=Math.sin)=>{ let p=Math.random(); return t=>{ p+=f(t)/SR; return sh(p*TAU); }; },saw=x=>{ const p=(x/TAU)%1; return p*2-1; },sq=x=>Math.sin(x)>0?1:-1;
const lp=k=>{ let y=0; return (x,c=k)=>y+=(x-y)*Math.min(1,c); },hp=k=>{ const l=lp(k); return x=>x-l(x); };
const MAKE={
  pistol:[.42,()=>{ const a=osc(t=>180+2600*ex(t,.018)),b=osc(t=>95*ex(t,.2)+45),h=hp(.35),l=lp(.5); return t=>cl((a(t)*ex(t,.05)*.9+l(R(),.6*ex(t,.05)+.04)*ex(t,.06)*1.4+b(t)*ex(t,.09)*1.1+h(R())*ex(t,.006)*.9)*1.3); }],
  smg:[.24,()=>{ const a=osc(t=>140+1700*ex(t,.010),saw),b=osc(t=>120*ex(t,.1)+50),l=lp(.5); return t=>cl((l(a(t)*.5+R(),.55*ex(t,.035)+.05)*ex(t,.035)*1.8+b(t)*ex(t,.05)*.9+R()*ex(t,.003)*.7)*1.2); }],
  rifle:[.5,()=>{ const a=osc(t=>90+1500*ex(t,.035),saw),c=osc(t=>620+1900*ex(t,.05)),b=osc(t=>70+90*ex(t,.05)),l=lp(.5); return t=>cl((l(a(t),.5*ex(t,.08)+.05)*ex(t,.09)*1.1+c(t)*ex(t,.045)*.45+b(t)*ex(t,.12)*1.1+l(R())*ex(t,.03)*.6)*1.25); }],
  shotgun:[.8,()=>{ const b=osc(t=>42+150*ex(t,.05)),l=lp(.4),m=lp(.1); return t=>cl((l(R(),.8*ex(t,.05)+.03)*ex(t,.11)*2.6+m(R())*ex(t,.25)*2.2+b(t)*ex(t,.17)*1.6+R()*ex(t,.004))*1.35); }],
  rail:[1.3,()=>{ const a=osc(t=>60+4200*ex(t,.05),saw),c=osc(t=>1500+700*Math.sin(t*90)),b=osc(t=>38+110*ex(t,.08)),l=lp(.5); return t=>cl((a(t)*ex(t,.06)*.8+l(R(),.7*ex(t,.2)+.02)*ex(t,.22)*1.5+b(t)*ex(t,.35)*1.6+c(t)*ex(t,.4)*.10+R()*ex(t,.008)*1.2)*1.2); }],
  mini:[.13,()=>{ const b=osc(t=>150*ex(t,.05)+60),l=lp(.5); return t=>cl((l(R(),.6*ex(t,.03)+.08)*ex(t,.03)*1.9+b(t)*ex(t,.035)+R()*ex(t,.002)*.8)*1.2); }],
  arc:[.5,()=>{ const a=osc(()=>118,saw),b=osc(()=>239,saw); let g=0,n=0; return t=>{ if(--n<0){ n=20+Math.random()*500; g=Math.random()**2; } return cl((a(t)*.35+b(t)*.25+R()*g*1.1)*.9)*(.75+.25*Math.sin(t*TAU*4)); }; },1],
  rocket:[1.1,()=>{ const l=lp(.2),b=osc(t=>55+70*ex(t,.1)); return t=>cl((l(R(),.12+.35*Math.min(1,t*4)*ex(t,.4))*Math.min(1,t*30)*ex(t,.42)*2.4+b(t)*ex(t,.18)*1.2)*1.2); }],
  boom:[1.6,()=>{ const l=lp(.2),b=osc(t=>30+90*ex(t,.12)); let c=0; return t=>{ if(Math.random()<.0012) c=.8; c*=.996; return cl((l(R(),.5*ex(t,.12)+.015)*ex(t,.4)*3+b(t)*ex(t,.4)*1.8+R()*c*.3*ex(t,.5))*1.3); }; }],
  ice:[.4,()=>{ const F=[2093,2637,3136,4186].map(f=>osc(()=>f)),h=hp(.4); return t=>cl((h(R())*ex(t,.10)*.6+F.reduce((s,o,i)=>s+o(t)*ex(Math.max(0,t-i*.012),.09)*.22,0))*1.1); }],
  freeze:[.9,()=>{ const F=[1318,1976,2637,3951,5274].map(f=>osc(()=>f*(1+Math.random()*.002))),h=hp(.5); return t=>cl((h(R())*ex(t,.2)*.5+F.reduce((s,o,i)=>s+(t>i*.05?o(t)*ex(t-i*.05,.25)*.24:0),0))); }],
  water:[.3,()=>{ const l=lp(.35),h=hp(.05); return t=>cl(h(l(R(),.3+.1*Math.sin(t*TAU*20)))*1.5)*.6; },1],
  splash:[.45,()=>{ const l=lp(.3),D=[0,.05,.09,.16].map(o=>[o,osc(t=>500+900*Math.max(0,t-o)*3)]); return t=>cl(l(R(),.45*ex(t,.08)+.05)*ex(t,.09)*2+D.reduce((s,[o,f])=>s+(t>o?f(t)*ex(t-o,.03)*.22:0),0)); }],
  toss:[.28,()=>{ const l=lp(.1); return t=>l(R(),.05+.25*Math.sin(Math.min(1,t/.26)*Math.PI))*Math.sin(Math.min(1,t/.28)*Math.PI)*1.6; }],
  snow:[.4,()=>{ const l=lp(.25),m=lp(.12),b=osc(t=>130*ex(t,.1)+60); return t=>cl((l(R(),.30*ex(t,.05)+.05)*ex(t,.07)*2.4+m(R())*(Math.random()<.3?1:.2)*ex(t,.14)*1.6+b(t)*ex(t,.06)*.9)*1.1); }],
  rock:[.4,()=>{ const a=osc(()=>870),c=osc(()=>1430),b=osc(t=>90+120*ex(t,.02)),l=lp(.4); return t=>cl((a(t)*ex(t,.02)*.5+c(t)*ex(t,.012)*.5+b(t)*ex(t,.07)*1.3+l(R())*ex(t,.03)*1.2+(t>.12?R()*ex(t-.12,.015)*.3:0))*1.2); }],
  hole:[2.2,()=>{ const a=osc(t=>30+220*t*t/4),b=osc(t=>45+3*Math.sin(t*20)),l=lp(.1); return t=>cl((a(t)*.5+b(t)*1.1+l(R(),.02+.15*t/2.2)*1.6)*Math.min(1,t*6)*(t>2.05?(2.2-t)/.15:1)); }],
  hit:[.09,()=>{ const a=osc(()=>1850),b=osc(()=>2780); return t=>(a(t)*.6+b(t)*.35)*ex(t,.016)+R()*ex(t,.002)*.4; }],
  crit:[.22,()=>{ const a=osc(t=>t<.05?2100:3150),b=osc(t=>t<.05?4200:6300); return t=>(a(t)*.6+b(t)*.25)*ex(t%.05+(t>.05?t-.05:0)*.3,.045); }],
  kill:[.55,()=>{ const F=[784,1047,1568].map(f=>osc(()=>f)); return t=>cl(F.reduce((s,o,i)=>s+(t>i*.07?(o(t)+.3*sq(t*TAU*[784,1047,1568][i]))*ex(t-i*.07,.12)*.42:0),0)); }],
  ouch:[.35,()=>{ const b=osc(t=>75+90*ex(t,.03)),l=lp(.3); return t=>cl((b(t)*ex(t,.09)*1.5+l(R(),.4*ex(t,.03)+.03)*ex(t,.06)*1.8)*1.3); }],
  shield:[.35,()=>{ const a=osc(t=>520+260*ex(t,.05)),b=osc(()=>783),m=osc(()=>31); return t=>(a(t)*.5+b(t)*.35)*(.7+.3*m(t))*ex(t,.1); }],
  brk:[.8,()=>{ const F=[2300,3100,4350,5200].map(f=>osc(()=>f)),h=hp(.4); return t=>cl(h(R())*ex(t,.08)*1.1+F.reduce((s,o,i)=>s+(t>i*.03?o(t)*ex(t-i*.03,.1)*.25:0),0)); }],
  click:[.05,()=>{ const a=osc(()=>1300); return t=>(a(t)*.5+R())*ex(t,.005)*.8; }],
  out:[.12,()=>{ const a=osc(()=>620); return t=>(a(t)*.4+R()*.8)*(ex(t,.006)+(t>.06?ex(t-.06,.006)*.7:0)); }],
  slide:[.2,()=>{ const l=lp(.4),a=osc(()=>950); return t=>cl(l(R())*Math.sin(Math.min(1,t/.1)*Math.PI)*.5*(t<.1?1:0)+(t>.1?(a(t)*.5+R())*ex(t-.1,.010)*1.1:0)); }],
  magi:[.26,()=>{ const a=osc(()=>420),l=lp(.35); return t=>cl((a(t)*.6+l(R())*1.6)*(ex(t,.012)+(t>.13?1.3*ex(t-.13,.014):0))); }],
  perfect:[.4,()=>{ const F=[1319,1760,2637].map(f=>osc(()=>f)); return t=>F.reduce((s,o,i)=>s+(t>i*.045?o(t)*ex(t-i*.045,.09)*.35:0),0); }],
  charge:[.6,()=>{ const a=osc(t=>160+1500*(t/.6)**2,saw),l=lp(.2); return t=>l(a(t),.1+.4*t)*Math.min(1,t*8)*.6; }],
  spin:[.4,()=>{ const a=osc(()=>210,saw),b=osc(()=>423,saw),l=lp(.18); return t=>l(a(t)*.6+b(t)*.4+R()*.3)*.7; },1],
  pick:[.45,()=>{ const F=[523,659,784,1047].map(f=>osc(()=>f)); return t=>F.reduce((s,o,i)=>s+(t>i*.06?o(t)*ex(t-i*.06,.12)*.32:0),0); }],
  heal:[.6,()=>{ const a=osc(t=>440+500*t),b=osc(t=>660+750*t); return t=>(a(t)+b(t)*.6)*Math.sin(Math.min(1,t/.6)*Math.PI)*.35; }],
  orb:[.35,()=>{ const a=osc(t=>900-1700*t,sq),l=lp(.2); return t=>l(a(t))*ex(t,.12)*.8; }],
  alarm:[.5,()=>{ const a=osc(t=>t%.25<.125?880:660,sq),l=lp(.25); return t=>l(a(t))*.4; }],
  tick:[.08,()=>{ const a=osc(()=>1000); return t=>a(t)*ex(t,.02)*.7; }],
  go:[.7,()=>{ const F=[523,784,1047,1568].map(f=>osc(()=>f,saw)),l=lp(.3); return t=>l(F.reduce((s,o)=>s+o(t),0))*ex(t,.25)*.4; }],
  die:[1.1,()=>{ const a=osc(t=>330*ex(t,.6)+40,saw),l=lp(.12),b=osc(t=>50+60*ex(t,.1)); return t=>cl(l(a(t))*ex(t,.4)*1.6+b(t)*ex(t,.2)*1.2); }],
  dodge:[.3,()=>{ const l=lp(.1); return t=>l(R(),.1+.5*t)*Math.sin(Math.min(1,t/.3)*Math.PI)*1.8; }],
  bot:[.5,()=>{ const a=osc(t=>400+300*Math.sin(t*50)*ex(t,.2),sq),l=lp(.2); return t=>cl(l(a(t))*ex(t,.12)+R()*ex(t,.05)*.6); }]
};
// 소리 하나를 점들로 (시험용으로도 씀)
export function bake(n){ const [d,f]=MAKE[n],N=d*SR|0,a=new Float32Array(N),g=f(),lo=MAKE[n][2]; let m=0; for(let i=0;i<N;i++){ a[i]=g(i/SR)*(lo?1:Math.min(1,(N-i)/200)); m=Math.max(m,Math.abs(a[i])); } for(let i=0;i<N;i++) a[i]*=.9/m; if(lo){ const x=SR*.03|0; for(let i=0;i<x;i++){ const k=i/x; a[i]=a[i]*k+a[N-x+i]*(1-k); } return a.slice(0,N-x); } return a; }
export const NAMES=Object.keys(MAKE);
// 첫 손짓에서 켜기
export async function wake(){
  if(ac){ ac.resume(); return; } ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'}); out=ac.createDynamicsCompressor(); out.threshold.value=-14; out.ratio.value=5; out.attack.value=.002; out.release.value=.12; out.connect(ac.destination);
  rv=ac.createConvolver(); const X=ac.sampleRate,L=X*.7|0,ir=ac.createBuffer(2,L,X); for(let c=0;c<2;c++){ const d=ir.getChannelData(c); for(let i=0;i<L;i++) d[i]=R()*Math.exp(-i/X/.13)*(i<200?i/200:1); } rv.buffer=ir; const g=ac.createGain(); g.gain.value=.22; rv.connect(g); g.connect(out);
  for(const n of NAMES){ const a=bake(n),b=ac.createBuffer(1,a.length,SR); b.copyToChannel(a,0); buf[n]=b; if(NAMES.indexOf(n)%6===5) await new Promise(r=>setTimeout(r)); }
  fetch('v/list.json').then(r=>r.json()).then(L=>L.forEach(n=>fetch('v/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>voice[n]=b).catch(()=>{}))).catch(()=>{});
}
// 틀기. pan 왼-1~오1, rate 빠르기, wet 울림
export function play(n,{v=1,pan=0,rate=1,wet=.35,wait=0,jit=.05}={}){ if(!ac||!buf[n]||ac.state!=='running') return; const s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner(); s.buffer=buf[n]; s.playbackRate.value=rate*(1+R()*jit); g.gain.value=v; p.pan.value=Math.max(-1,Math.min(1,pan)); s.connect(g); g.connect(p); p.connect(out); if(wet){ const w=ac.createGain(); w.gain.value=wet; p.connect(w); w.connect(rv); } s.start(ac.currentTime+wait); }
// 계속 나는 소리(번개·물·총열 도는 소리)
const loops={}; export function loop(n,v,rate=1){ if(!ac||!buf[n]) return; let l=loops[n]; if(!l){ if(v<=0) return; const s=ac.createBufferSource(),g=ac.createGain(); s.buffer=buf[n]; s.loop=true; g.gain.value=0; s.connect(g); g.connect(out); s.start(); l=loops[n]={s,g}; } l.g.gain.setTargetAtTime(v,ac.currentTime,.03); l.s.playbackRate.setTargetAtTime(rate,ac.currentTime,.05); if(v<=0){ l.s.stop(ac.currentTime+.3); delete loops[n]; } }
export function hush(){ for(const n in loops) loop(n,0); }
// 목소리: 겹치면 뒤로 미룸
let vt=0; export function say(n,over){ if(!ac||!voice[n]) return; const t=ac.currentTime; if(vt>t+1.2&&!over) return; const s=ac.createBufferSource(),g=ac.createGain(); s.buffer=voice[n]; g.gain.value=1.25; s.connect(g); g.connect(out); const at=over?t:Math.max(t,vt); s.start(at); vt=at+s.buffer.duration+.1; }
