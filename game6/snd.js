// 소리와 음악: 파일 없이 전부 계산해서 만든다
let ac,out,rv,buf={},voice={},hum=null; const SR=32000,TAU=Math.PI*2,R=()=>Math.random()*2-1,ex=(t,d)=>Math.exp(-t/d),cl=x=>Math.tanh(x);
// 위상 누적 떨림판: f(t)=그 순간 높이
const osc=(f,sh=Math.sin)=>{ let p=Math.random(); return t=>{ p+=f(t)/SR; return sh(p*TAU); }; },saw=x=>{ const p=(x/TAU)%1; return p*2-1; },sq=x=>Math.sin(x)>0?1:-1;
const lp=k=>{ let y=0; return (x,c=k)=>y+=(x-y)*Math.min(1,c); },hp=k=>{ const l=lp(k); return x=>x-l(x); };
const vow=(f0,F)=>{ let p=0,y=[0,0,0],z=[0,0,0]; return t=>{ p+=f0(t)/SR; const x=((p%1)*2-1)*.6+Math.sin(p*TAU)*.4,fr=F(t); let o=0; for(let i=0;i<fr.length;i++){ const w=TAU*fr[i]/SR,r=.985; const v=x*(1-r)*2+2*r*Math.cos(w)*y[i]-r*r*z[i]; z[i]=y[i]; y[i]=v; o+=v*(i?.6:1); } return o; }; },mx=(a,b,k)=>a+(b-a)*k,up=(t,a)=>Math.min(1,t/a),nt=n=>440*2**((n-69)/12);
const MAKE={
  meow:[.42,()=>{ const v=vow(t=>560+190*Math.sin(Math.min(1,t/.42)*Math.PI)-60*t,t=>[mx(900,650,t/.42),mx(2300,1300,t/.42),3200]); return t=>v(t)*up(t,.03)*ex(Math.max(0,t-.24),.07); }],
  bark:[.2,()=>{ const v=vow(t=>330+260*ex(t,.03)-500*t,t=>[950,1700,2900]),l=lp(.4); return t=>cl(v(t)*4*up(t,.006)*ex(t,.05)+l(R())*ex(t,.02)*.5); }],
  roar:[.8,()=>{ const v=vow(t=>95+40*Math.sin(t*9)+R()*14,t=>[620,1150,2400]),l=lp(.12); return t=>cl((v(t)*4+l(R())*1.2)*up(t,.07)*ex(Math.max(0,t-.3),.16)*1.3); }],
  trum:[.6,()=>{ const a=osc(t=>520+380*Math.sin(Math.min(1,t/.6)*2.4)+25*Math.sin(t*190),saw),l=lp(.3); return t=>cl(l(a(t))*1.5*up(t,.04)*ex(Math.max(0,t-.4),.07)); }],
  squeak:[.16,()=>{ const a=osc(t=>900+1400*Math.sin(t/.16*Math.PI)); return t=>a(t)*up(t,.01)*ex(t,.07)*.7; }],
  screech:[.35,()=>{ const a=osc(t=>2500-1500*t+90*Math.sin(t*260),saw),l=lp(.4); return t=>l(a(t))*up(t,.01)*ex(t,.13)*.6; }],
  pop:[.16,()=>{ const a=osc(t=>260+900*Math.min(1,t/.05)); return t=>a(t)*ex(t,.035); }],
  merge:[.5,()=>{ const F=[60,64,67,72].map(n=>osc(()=>nt(n+12))); return t=>F.reduce((s,o,i)=>s+(t>i*.05?o(t)*ex(t-i*.05,.12)*.35:0),0); }],
  wow:[1,()=>{ const F=[67,71,74,79,83].map(n=>osc(()=>nt(n),saw)),l=lp(.3); return t=>l(F.reduce((s,o,i)=>s+(t>i*.07?o(t)*ex(t-i*.07,.28)*.22:0),0)); }],
  myth:[2,()=>{ const C=[[55,62,67,71],[60,64,67,72],[62,69,74,78],[67,74,79,83]].map(c=>c.map(n=>osc(()=>nt(n),saw))),l=lp(.32),k=osc(t=>45+60*ex(t%.4,.05)); return t=>{ const i=Math.min(3,t/.28|0),u=t-i*.28; return cl(l(C[i].reduce((s,o)=>s+o(t),0)*.24)*(i<3?ex(u,.22):ex(u,.6))*1.4+(t<1?k(t)*ex(t%.28,.07)*.6:0)); }; }],
  fail:[.9,()=>{ const N=[62,61,60,58]; const o=N.map(n=>osc(t=>nt(n-5)+(n===58?6*Math.sin(t*34):0),saw)),l=lp(.16); return t=>{ const i=Math.min(3,t/.17|0),u=t-i*.17; return l(o[i](t))*up(u,.015)*(i<3?ex(Math.max(0,u-.11),.02):ex(Math.max(0,u-.2),.1))*1.3; }; }],
  reel:[.09,()=>{ const a=osc(()=>1500,sq); return t=>a(t)*ex(t,.012)*.35+R()*ex(t,.004)*.4; }],
  coin:[.3,()=>{ const a=osc(t=>t<.06?1568:2093); return t=>a(t)*ex(t<.06?t:t-.06,.08)*.5; }],
  hit:[.09,()=>{ const b=osc(t=>140+260*ex(t,.012)),l=lp(.35); return t=>cl(b(t)*ex(t,.025)+l(R())*ex(t,.014)*.9); }],
  slap:[.12,()=>{ const h=hp(.3),b=osc(t=>190*ex(t,.05)+70); return t=>cl(h(R())*ex(t,.012)*1.2+b(t)*ex(t,.035)*.8); }],
  crit:[.2,()=>{ const a=osc(()=>1900),b=osc(t=>180*ex(t,.05)+60); return t=>cl(a(t)*ex(t,.03)*.35+b(t)*ex(t,.06)+R()*ex(t,.01)); }],
  die:[.16,()=>{ const a=osc(t=>700-3200*t,sq),l=lp(.25); return t=>l(a(t))*ex(t,.05)*.8+R()*ex(t,.02)*.3; }],
  splash:[.4,()=>{ const l=lp(.3),D=[0,.05,.1].map(o=>[o,osc(t=>500+900*Math.max(0,t-o)*3)]); return t=>cl(l(R(),.45*ex(t,.08)+.05)*ex(t,.08)*2+D.reduce((s,[o,f])=>s+(t>o?f(t)*ex(t-o,.03)*.2:0),0)); }],
  flush:[1.9,()=>{ const l=lp(.2),g=osc(t=>90+60*Math.sin(t*22)+70*t); return t=>cl((l(R(),.10+.3*Math.sin(Math.min(1,t/1.2)*Math.PI))*2.4*up(t,.12)+(t>.9?g(t)*(.6+.4*sq(t*60))*.7:0))*ex(Math.max(0,t-1.3),.2)); }],
  freeze:[.9,()=>{ const F=[1318,1976,2637,3951].map(f=>osc(()=>f)),h=hp(.5); return t=>cl(h(R())*ex(t,.2)*.5+F.reduce((s,o,i)=>s+(t>i*.05?o(t)*ex(t-i*.05,.25)*.24:0),0)); }],
  boom:[1.2,()=>{ const l=lp(.2),b=osc(t=>32+90*ex(t,.12)); return t=>cl((l(R(),.5*ex(t,.12)+.015)*ex(t,.3)*3+b(t)*ex(t,.3)*1.8)*1.3); }],
  type:[.5,()=>{ const h=hp(.2); return t=>{ const u=t%.045; return h(R())*ex(u,.004)*(.6+.4*Math.sin(t*700))*1.3; }; }],
  rocket:[.8,()=>{ const l=lp(.2); return t=>cl(l(R(),.08+.4*t)*up(t,.05)*ex(Math.max(0,t-.5),.08)*2.6); }],
  vac:[1.1,()=>{ const a=osc(t=>110+150*up(t,.4),saw),l=lp(.25),n=lp(.4); return t=>cl((l(a(t))*.8+n(R())*.7)*up(t,.1)*ex(Math.max(0,t-.8),.07)); }],
  alarm:[.8,()=>{ const a=osc(t=>t%.4<.2?660:494,sq),l=lp(.25); return t=>l(a(t))*.55; }],
  click:[.05,()=>{ const a=osc(()=>1100); return t=>(a(t)*.6+R()*.4)*ex(t,.006); }],
  no:[.22,()=>{ const a=osc(t=>t<.1?220:165,sq),l=lp(.2); return t=>l(a(t))*.8; }],
  win:[2.4,()=>{ const N=[67,67,67,72,76,79],T=[0,.14,.28,.42,.7,.98],o=N.map(n=>[osc(()=>nt(n),saw),osc(()=>nt(n-12),saw)]),l=lp(.3); return t=>{ let s=0; for(let i=0;i<6;i++) if(t>T[i]) s+=(o[i][0](t)+o[i][1](t))*ex(t-T[i],i>4?.6:.16)*.3; return cl(l(s)*1.5); }; }],
  lose:[1.8,()=>{ const N=[67,63,60,55],o=N.map(n=>osc(()=>nt(n-12),saw)),l=lp(.2); return t=>{ const i=Math.min(3,t/.32|0),u=t-i*.32; return l(o[i](t))*(i<3?ex(u,.2):ex(u,.4))*1.3; }; }],
  m_tuba:[.34,()=>{ const a=osc(()=>nt(36),saw),l=lp(.12); return t=>cl(l(a(t),.10+.14*ex(t,.05))*up(t,.012)*ex(Math.max(0,t-.14),.06)*2.2); }],
  m_plk:[.5,()=>{ const a=osc(()=>nt(72)),b=osc(()=>nt(84)); return t=>(a(t)*ex(t,.11)+b(t)*ex(t,.045)*.4)*.8; }],
  m_whis:[.4,()=>{ const a=osc(t=>nt(84)*(1+.006*Math.sin(t*36))),h=lp(.3); return t=>(a(t)*.7+h(R())*.05)*up(t,.03)*ex(Math.max(0,t-.2),.07); }],
  m_kik:[.2,()=>{ const a=osc(t=>50+110*ex(t,.03)); return t=>a(t)*ex(t,.07); }],
  m_hat:[.06,()=>{ const h=hp(.6); return t=>h(R())*ex(t,.012); }],
  m_wood:[.09,()=>{ const a=osc(()=>1050),b=osc(()=>1570); return t=>(a(t)+b(t)*.4)*ex(t,.014); }]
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

// 배경음악: 뒤뚱뒤뚱 튜바와 휘파람. boss=빠르고 심각한 척
const C1=[[36,72,76,79],[36,72,76,79],[41,72,77,81],[41,72,77,81],[43,74,79,83],[43,74,79,83],[36,72,76,79],[43,71,74,79]],ME=[[79,0,76,0,72,0,76,79],[0,0,81,79,76,0,0,0],[77,0,81,0,84,0,81,77],[0,0,79,77,76,0,0,0],[74,0,79,0,83,0,86,83],[0,79,0,81,83,0,0,0],[84,0,79,0,76,0,79,0],[83,81,79,77,74,0,0,0]]; let mus=null,mv=.5,step=0,at=0,mode=0;
function tick(){ if(!ac||ac.state!=='running'||document.hidden) return; if(at<ac.currentTime) at=ac.currentTime+.05; while(at<ac.currentTime+.25){ const bar=(step>>3)%8,b=step&7,c=C1[bar],B=mode===2,sh=B?-3:0,P=(n,m,base,v)=>{ if(!buf[n]) return; const s=ac.createBufferSource(),g=ac.createGain(); s.buffer=buf[n]; s.playbackRate.value=2**((m-base)/12); g.gain.value=v*mv; s.connect(g); g.connect(out); s.start(at); }; if(b%4===0) P('m_tuba',c[0]+(b===4?-5:0)+sh,36,.62); if(b%4===2) for(const n of c.slice(1)) P('m_plk',n+sh,72,.13); if(b%4===0) P('m_kik',0,0,.4); if(b%2) P('m_hat',0,0,.10); if(b===6&&bar%2) P('m_wood',bar&2?3:0,0,.22); const n=ME[bar][b]; if(n&&(step>>6)%3!==2) P((step>>6)%2?'m_plk':'m_whis',n+sh,(step>>6)%2?72:84,(step>>6)%2?.34:.15); step++; at+=(B?.135:mode===1?.165:.19)*(step%2?1.12:.88); } }
export function music(m){ mode=m; if(m<0){ clearInterval(mus); mus=null; return; } if(!mus) mus=setInterval(tick,60); } export const vol=v=>{ mv=v; }; export const mute=on=>{ if(ac) on?ac.suspend():ac.resume(); };
