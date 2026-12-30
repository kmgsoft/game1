// 그림 묶음과 그 자리에서 그리는 작은 소품들
export const DPR=Math.min(devicePixelRatio||1,2.5);
export const mk=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); return c; };
const load=u=>new Promise((r,j)=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>j(new Error(u)); i.src=u; });
export let S={},IMG={},FOE={},LAND={},FX={};
// 'cat.2'(종.단계) → 그림 'cat2'
export const art=k=>{ const i=k.indexOf('.'); return i<0?k:k.slice(0,i)+[1,1,2,2,3][+k[i+1]]; };
// 다 불러오기
export async function all(on){ S=await fetch('img/sheets.json').then(r=>r.json()); const L=[...Object.keys(S.u).map(k=>['u',k,'img/'+k+'.webp']),...Object.keys(S.f).map(k=>['f',k,'img/f_'+k+'.webp']),...['room','yard','bath'].map(k=>['l',k,'img/l_'+k+'.webp'])]; let n=0; await Promise.all(L.map(async([t,k,u])=>{ const i=await load(u).catch(()=>load(u)); if(t==='u') IMG[k]=i; else if(t==='f') FOE[k]=[i,mk(i.width,i.height,g=>{ g.drawImage(i,0,0); g.globalCompositeOperation='source-atop'; g.fillStyle='rgba(255,255,255,.75)'; g.fillRect(0,0,i.width,i.height); })]; else LAND[k]=i; on&&on(++n/L.length); })); }
// 동물 한 장 그리기. f=장 번호, h=서 있는 키(점), 발이 (x,y)
export function unit(g,k,f,x,y,h,flip=1,sx=1,sy=1){ k=art(k); const s=S.u[k],i=IMG[k]; if(!i) return; const z=h/s.tall; g.save(); g.translate(x,y); g.scale(flip*sx*z,sy*z); g.drawImage(i,f*s.w,0,s.w,s.h,-s.ox*s.w,-s.oy*s.h,s.w,s.h); g.restore(); }
// 네모 안에 얼굴 크게 (단추·도감용)
export function face(c,k,w){ w??=c.width; k=art(k); const g=c.getContext('2d'),s=S.u[k]; g.clearRect(0,0,c.width,c.height); const m=Math.max(s.bw,s.bh),z=w*.96/m; g.drawImage(IMG[k],s.bx,s.by,s.bw,s.bh,(w-s.bw*z)/2,w-s.bh*z-w*.01,s.bw*z,s.bh*z); }
const R=(a,b)=>a+Math.random()*(b-a),INK='#2a1a3a',o=(g,f,w=3)=>{ g.lineWidth=w; g.lineJoin=g.lineCap='round'; g.strokeStyle=INK; g.fillStyle=f; g.fill(); g.stroke(); },P=(g,L)=>{ g.beginPath(); L.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y)); g.closePath(); };
// 날아가는 소품 (64x64)
export function props(){
  const A=(n,f)=>FX[n]=mk(64,64,g=>{ g.translate(32,32); f(g); });
  A('paper',g=>{ g.rotate(.2); P(g,[[-15,-20],[15,-20],[15,20],[-15,20]]); o(g,'#fff'); g.lineWidth=2; g.strokeStyle='#8aa'; for(let i=0;i<5;i++){ g.beginPath(); g.moveTo(-10,-12+i*6); g.lineTo(i===4?2:10,-12+i*6); g.stroke(); } g.fillStyle='#ff4d4d'; g.beginPath(); g.arc(7,12,5,0,7); g.fill(); });
  A('bell',g=>{ g.beginPath(); g.rect(-14,-4,28,8); o(g,'#cdd3dc'); for(const s of[-1,1]){ g.beginPath(); g.rect(s*18-6,-15,12,30); o(g,'#3a3f4d'); g.beginPath(); g.rect(s*26-3,-9,6,18); o(g,'#5a6172'); } });
  A('box',g=>{ P(g,[[-18,-12],[18,-12],[18,18],[-18,18]]); o(g,'#d9a05a'); P(g,[[-18,-12],[-10,-20],[24,-20],[18,-12]]); o(g,'#f0c07f'); g.fillStyle='#19c2b4'; g.fillRect(-4,-12,8,30); });
  A('coin',g=>{ g.beginPath(); g.arc(0,0,20,0,7); o(g,'#ffc72e'); g.beginPath(); g.arc(0,0,13,0,7); g.strokeStyle='#d18a00'; g.lineWidth=3; g.stroke(); g.fillStyle='#d18a00'; g.font='20px "Do Hyeon"'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('냥',0,1); });
  A('bone',g=>{ g.rotate(-.6); g.beginPath(); for(const [x,y] of[[-17,-6],[-17,6],[17,-6],[17,6]]){ g.moveTo(x+8,y); g.arc(x,y,8,0,7); } o(g,'#fff8e6'); g.beginPath(); g.rect(-15,-5.5,30,11); g.fillStyle='#fff8e6'; g.fill(); g.lineWidth=3; g.beginPath(); g.moveTo(-10,-6); g.lineTo(10,-6); g.moveTo(-10,6); g.lineTo(10,6); g.stroke(); });
  A('gam',g=>{ g.beginPath(); g.ellipse(0,4,20,17,0,0,7); o(g,'#ff7a1f'); P(g,[[0,-10],[12,-14],[6,-6],[10,0],[0,-5],[-10,0],[-6,-6],[-12,-14]]); o(g,'#5e8f2e',2); g.fillStyle='rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-8,0,4,6,.5,0,7); g.fill(); });
  A('hair',g=>{ for(let i=0;i<14;i++){ g.beginPath(); g.arc(R(-12,12),R(-12,12),R(6,10),0,7); g.fillStyle=['#4a2412','#5c3018','#3a1b0c'][i%3]; g.fill(); } });
  A('feather',g=>{ g.rotate(.7); g.beginPath(); g.moveTo(-24,0); g.quadraticCurveTo(-4,-13,24,0); g.quadraticCurveTo(-4,13,-24,0); o(g,'#7a4e2c'); g.beginPath(); g.moveTo(-26,0); g.lineTo(18,0); g.stroke(); });
  A('drop',g=>{ g.beginPath(); g.moveTo(0,-20); g.bezierCurveTo(20,4,14,20,0,20); g.bezierCurveTo(-14,20,-20,4,0,-20); g.fillStyle='#4fc3ff'; g.fill(); g.fillStyle='rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-5,8,3,6,.3,0,7); g.fill(); });
  A('ice',g=>{ P(g,[[0,-24],[10,-8],[7,20],[-7,20],[-10,-8]]); o(g,'#b8f1ff',2); g.fillStyle='rgba(255,255,255,.7)'; P(g,[[0,-20],[3,-6],[0,16],[-4,-6]]); g.fill(); });
  A('fire',g=>{ for(const [c,k] of[['#ff4a1c',1],['#ff9a1f',.7],['#ffe05a',.4]]){ g.fillStyle=c; g.beginPath(); g.moveTo(0,-26*k); g.bezierCurveTo(22*k,-2*k,18*k,22*k,0,22*k); g.bezierCurveTo(-18*k,22*k,-22*k,2*k,-6*k,-8*k); g.bezierCurveTo(-4*k,-14*k,-4*k,-20*k,0,-26*k); g.fill(); } });
  A('brick',g=>{ g.beginPath(); g.rect(-16,-10,32,20); o(g,'#ffd23f'); });
  A('claw',g=>{ g.lineCap='round'; for(const [w,c] of[[9,'rgba(255,255,255,.95)'],[4,'#ff9d3c']]) for(let i=-1;i<2;i++){ g.strokeStyle=c; g.lineWidth=w*(i?.8:1); g.beginPath(); g.moveTo(14+i*11,-22); g.quadraticCurveTo(-2+i*11,-4,-12+i*11,22); g.stroke(); } });
  A('star',g=>{ g.beginPath(); for(let i=0;i<16;i++){ const a=i*Math.PI/8,r=i%2?12:28; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.closePath(); g.fillStyle='#fff'; g.fill(); g.scale(.62,.62); g.beginPath(); for(let i=0;i<16;i++){ const a=i*Math.PI/8,r=i%2?12:28; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.closePath(); g.fillStyle='#ffd23f'; g.fill(); });
  A('puff',g=>{ const q=g.createRadialGradient(0,0,2,0,0,28); q.addColorStop(0,'rgba(255,255,255,.95)'); q.addColorStop(.6,'rgba(255,255,255,.6)'); q.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=q; g.fillRect(-32,-32,64,64); });
  A('glow',g=>{ const q=g.createRadialGradient(0,0,0,0,0,32); q.addColorStop(0,'rgba(255,240,170,1)'); q.addColorStop(1,'rgba(255,200,60,0)'); g.fillStyle=q; g.fillRect(-32,-32,64,64); });
  A('ring',g=>{ g.strokeStyle='#fff'; g.lineWidth=5; g.beginPath(); g.arc(0,0,27,0,7); g.stroke(); });
  A('ember',g=>{ g.fillStyle='#ff8a2a'; g.beginPath(); g.arc(0,0,14,0,7); g.fill(); g.fillStyle='#ffe37a'; g.beginPath(); g.arc(0,0,7,0,7); g.fill(); });
  for(const [i,t] of['ㅋㅋㅋ','노잼','실화냐','ㅎㅎ','반박시','킹받네','ㅇㅈ?','에휴'].entries()) FX['k'+i]=mk(96,44,g=>{ g.beginPath(); g.roundRect(3,3,90,36,8); o(g,['#fff','#ffe14a','#8fe3ff','#ffb3d6'][i%4]); g.fillStyle=INK; g.font='22px "Do Hyeon"'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,48,22); });
}
// 기린 목 무늬 (길게 늘여 씀)
export const NECK=()=>mk(64,24,g=>{ g.fillStyle='#f6c965'; g.fillRect(0,0,64,24); g.fillStyle='#a3611f'; for(const [x,y,a,b] of[[8,6,8,5],[26,17,9,5],[44,6,9,5],[60,18,7,5],[-2,19,6,4]]){ g.beginPath(); g.ellipse(x,y,a,b,.2,0,7); g.fill(); } g.fillStyle='rgba(255,255,255,.25)'; g.fillRect(0,2,64,4); g.fillStyle='rgba(80,40,0,.22)'; g.fillRect(0,18,64,6); });
