// 소리: 파일 없이 전부 계산해서 만든다. 배경음악만 audio/ 의 파일
let ac,out,rv,buf={},hum=null; const SR=32000,TAU=Math.PI*2,R=()=>Math.random()*2-1,ex=(t,d)=>Math.exp(-t/d),cl=x=>Math.tanh(x);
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
  scrub:[.7,()=>{ const h=hp(.22),l=lp(.42),l2=lp(.02); let g=0; return t=>{ if(Math.random()<.02) g=1; g*=.985; return cl((l(h(R()))*(.65+l2(R())*4)+h(R())*g*.5)*1.6); }; },1],
  shower:[1.2,()=>{ const h=hp(.12),l=lp(.5),d=osc(t=>900+500*Math.sin(t*61)); let g=0; return t=>{ if(Math.random()<.004) g=1; g*=.99; return cl(l(h(R()))*1.3+d(t)*g*.12); }; },1],
  squish:[.6,()=>{ const l=lp(.16),h=hp(.05); let g=0,f=600,p=0; return t=>{ if(Math.random()<.0025){ g=1; f=380+Math.random()*900; } g*=.9965; p+=f*(1+.6*(1-g))/SR; return cl(l(h(R()))*.9+Math.sin(p*TAU)*g*g*.4); }; },1],
  grit:[.13,()=>{ const l=lp(.22),b=osc(t=>120+90*ex(t,.02)); return t=>cl(l(R())*ex(t,.03)*2.6*(.6+.4*Math.sin(t*900))+b(t)*ex(t,.04)*.7); }],
  bigpop:[.55,()=>{ const b=osc(t=>55+330*ex(t,.035)),l=lp(.3),a=osc(t=>420+1500*Math.min(1,t/.07)); return t=>cl(b(t)*ex(t,.11)*1.5+l(R())*ex(t,.05)*2+(t>.03?a(t-.03)*ex(t-.03,.05)*.6:0)+(t>.12?R()*ex((t-.12)%.06,.006)*ex(t-.12,.12)*.4:0)); }],
  ppo:[.34,()=>{ const a=osc(t=>(t<.13?1500+2600*t/.13:1900+3400*(t-.16)/.14)*(1+.02*Math.sin(t*700))),l=lp(.6); return t=>cl(l(a(t))*(t<.13?up(t,.01)*ex(Math.max(0,t-.09),.02):t<.16?0:up(t-.16,.01)*ex(Math.max(0,t-.26),.02))*1.2); }],
  sigh:[1.15,()=>{ const v=vow(t=>128+34*Math.sin(Math.min(1,t/.35)*Math.PI*.6)-48*t+2*Math.sin(t*34),t=>[mx(420,640,Math.min(1,t/.3)),mx(800,1050,Math.min(1,t/.3)),2500]),l=lp(.2); return t=>cl((v(t)*3+l(R())*.18)*up(t,.09)*ex(Math.max(0,t-.62),.16)); }],
  giggle:[.7,()=>{ const v=vow(t=>330+110*ex(t%.125,.04)-60*t,t=>[800,1500,2800]); return t=>cl(v(t)*3*up(t%.125,.012)*ex(Math.max(0,t%.125-.045),.018)*ex(Math.max(0,t-.45),.1)); }],
  stretch:[.35,()=>{ const a=osc(t=>180+420*t/.35+30*Math.sin(t*90),saw),l=lp(.12); return t=>l(a(t))*up(t,.03)*ex(Math.max(0,t-.26),.04)*1.2; }],
  snap:[.3,()=>{ const a=osc(t=>900*ex(t,.05)+120),h=hp(.4); return t=>cl(a(t)*ex(t,.06)+h(R())*ex(t,.006)*1.4+(t>.05?Math.sin(t*TAU*(240+60*Math.sin(t*80)))*ex(t-.05,.07)*.6:0)); }],
  flea:[.12,()=>{ const h=hp(.4),b=osc(t=>260*ex(t,.03)+90); return t=>cl(h(R())*ex(t,.008)*1.5+b(t)*ex(t,.03)); }],
  quack:[.3,()=>{ const v=vow(t=>(t<.13?430:370)-300*(t%.14),t=>[900,1900,2700]); return t=>cl(v(t)*4*up(t%.15,.01)*ex(Math.max(0,t%.15-.08),.02)); }],
  growl:[1.3,()=>{ const v=vow(t=>58+16*Math.sin(t*11)+R()*12,t=>[380+120*Math.sin(t*3),820,1900]),l=lp(.08); return t=>cl((v(t)*5+l(R())*2)*up(t,.1)*ex(Math.max(0,t-.85),.18)*1.4); }],
  splat:[.35,()=>{ const l=lp(.25),b=osc(t=>90+240*ex(t,.03)); return t=>cl(l(R(),.4*ex(t,.05)+.04)*ex(t,.07)*3+b(t)*ex(t,.06)); }],
  whoosh:[.4,()=>{ const l=lp(.2); return t=>l(R(),.06+.4*Math.sin(Math.min(1,t/.4)*Math.PI))*Math.sin(Math.min(1,t/.4)*Math.PI)*1.6; }],
  buy:[.28,()=>{ const F=[76,83].map(n=>osc(()=>nt(n))),b=osc(t=>120+200*ex(t,.02)); return t=>cl(b(t)*ex(t,.03)*.9+F.reduce((s,o,i)=>s+(t>i*.06?o(t)*ex(t-i*.06,.07)*.4:0),0)); }],
  shing:[.9,()=>{ const F=[2093,2637,3136,4186].map(f=>osc(()=>f)); return t=>F.reduce((s,o,i)=>s+(t>i*.07?o(t)*ex(t-i*.07,.2)*.25:0),0); }],
  bell:[.7,()=>{ const F=[1046,2093,2794].map(f=>osc(()=>f)); return t=>F.reduce((s,o,i)=>s+o(t)*ex(t,.25/(i+1))*.35,0)*(t<.16?1:1)+(t>.16?F[1](t)*ex(t-.16,.2)*.4:0); }]
};
// 소리 하나를 점들로 (시험용으로도 씀)
export function bake(n){ const [d,f]=MAKE[n],N=d*SR|0,a=new Float32Array(N),g=f(),lo=MAKE[n][2]; let m=0; for(let i=0;i<N;i++){ a[i]=g(i/SR)*(lo?1:Math.min(1,(N-i)/200)); m=Math.max(m,Math.abs(a[i])); } for(let i=0;i<N;i++) a[i]*=.9/m; if(lo){ const x=SR*.03|0; for(let i=0;i<x;i++){ const k=i/x; a[i]=a[i]*k+a[N-x+i]*(1-k); } return a.slice(0,N-x); } return a; }
export const NAMES=Object.keys(MAKE);
// 첫 손짓에서 켜기
export async function wake(){
  if(ac){ ac.resume(); return; } ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'}); out=ac.createDynamicsCompressor(); out.threshold.value=-14; out.ratio.value=5; out.attack.value=.002; out.release.value=.12; out.connect(ac.destination);
  rv=ac.createConvolver(); const X=ac.sampleRate,L=X*.7|0,ir=ac.createBuffer(2,L,X); for(let c=0;c<2;c++){ const d=ir.getChannelData(c); for(let i=0;i<L;i++) d[i]=R()*Math.exp(-i/X/.13)*(i<200?i/200:1); } rv.buffer=ir; const g=ac.createGain(); g.gain.value=.22; rv.connect(g); g.connect(out);
  for(const n of NAMES){ const a=bake(n),b=ac.createBuffer(1,a.length,SR); b.copyToChannel(a,0); buf[n]=b; if(NAMES.indexOf(n)%6===5) await new Promise(r=>setTimeout(r)); }
  for(const n of['bath','boss']) fetch('audio/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).then(b=>{ mus[n]=b; want===n&&music(n); }).catch(()=>{});
}
// 틀기. pan 왼-1~오1, rate 빠르기, wet 울림
export function play(n,{v=1,pan=0,rate=1,wet=.35,wait=0,jit=.05}={}){ if(!on||!ac||!buf[n]||ac.state!=='running') return; const s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner(); s.buffer=buf[n]; s.playbackRate.value=rate*(1+R()*jit); g.gain.value=v; p.pan.value=Math.max(-1,Math.min(1,pan)); s.connect(g); g.connect(p); p.connect(out); if(wet){ const w=ac.createGain(); w.gain.value=wet; p.connect(w); w.connect(rv); } s.start(ac.currentTime+wait); }
// 계속 나는 소리(번개·물·총열 도는 소리)
const loops={}; export function loop(n,v,rate=1){ if(!ac||!buf[n]) return; if(!on) v=0; let l=loops[n]; if(!l){ if(v<=0) return; const s=ac.createBufferSource(),g=ac.createGain(); s.buffer=buf[n]; s.loop=true; g.gain.value=0; s.connect(g); g.connect(out); s.start(); l=loops[n]={s,g}; } l.g.gain.setTargetAtTime(v,ac.currentTime,.03); l.s.playbackRate.setTargetAtTime(rate,ac.currentTime,.05); if(v<=0){ l.s.stop(ac.currentTime+.3); delete loops[n]; } }
export function hush(){ for(const n in loops) loop(n,0); }
// 배경음악: 앞 0.2초는 이음매용이라 그 뒤부터 되풀이
const mus={}; let want='',cur=null,mv=1; const LEN={bath:58.182,boss:24.304};
export function music(n,rate=1){ want=n; if(!ac) return; if(cur&&cur.n===n){ cur.s.playbackRate.setTargetAtTime(rate,ac.currentTime,.1); return; } if(cur){ const c=cur; c.g.gain.setTargetAtTime(0,ac.currentTime,.25); c.s.stop(ac.currentTime+1.5); cur=null; } if(!mus[n]) return; const s=ac.createBufferSource(),g=ac.createGain(); s.buffer=mus[n]; s.loop=true; s.loopStart=.2; s.loopEnd=Math.min(mus[n].duration,.2+LEN[n]); g.gain.value=0; g.gain.setTargetAtTime(.34*mv,ac.currentTime,.3); s.connect(g); g.connect(out); s.start(0,.2); cur={n,s,g}; }
let on=1; export function vol(s,m){ on=s; mv=m; cur&&cur.g.gain.setTargetAtTime(.34*m,ac.currentTime,.1); s||hush(); }
export const alive=()=>ac&&ac.state==='running'; export const rest=()=>ac&&ac.suspend(); export const heard=()=>({state:ac?.state,mus:Object.keys(mus),cur:cur?.n,n:Object.keys(buf).length});
