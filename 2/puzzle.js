// 사진 조각 모으기: 사진 한 장을 큰 조각 50개(장), 큰 조각마다 작은 조각 50개(판)로 나눔. 판을 하나 깰 때마다 작은 조각 하나가 제자리에 붙음
import {CHAPTER,CHAPTERS,TOTAL,seeded} from './levels.js';
const BC=10, BR=5, SC=5, SR=10, COLS=BC*SC, ROWS=BR*SR, FACE=[.48,.44], img=new Image(); let ready=null;
export const photo=()=>ready??=new Promise((ok,no)=>{ img.onload=()=>ok(img); img.onerror=()=>{ ready=null; no(new Error('사진')); }; img.src='img/puzzle.webp'; });
const mix=(n,seed)=>{ const r=seeded(seed), a=Array.from({length:n},(_,i)=>i); for(let i=n-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
// 큰 조각 순서: 얼굴에서 먼 곳부터. 얼굴은 맨 마지막에 완성됨
const far=b=>Math.hypot(((b%BC)+.5)/BC-FACE[0],(Math.floor(b/BC)+.5)/BR-FACE[1]), BLOCK=Array.from({length:CHAPTERS},(_,i)=>i).sort((a,b)=>far(b)-far(a)||a-b), CHIP=Array.from({length:CHAPTERS},(_,c)=>mix(CHAPTER,c+101));
// n번째 판의 조각 자리 [열, 줄]
export function chip(n){ const c=Math.floor(n/CHAPTER), b=BLOCK[c], k=CHIP[c][n%CHAPTER]; return [(b%BC)*SC+k%SC,Math.floor(b/BC)*SR+Math.floor(k/SC)]; }
export const progress=done=>({done:Math.min(done,TOTAL),total:TOTAL,chapter:Math.min(CHAPTERS,Math.floor(done/CHAPTER)+1),inChapter:done>=TOTAL?CHAPTER:done%CHAPTER});
// 화면 조각 하나 그리기 (v=보이는 범위: 열 시작, 줄 시작, 열 수, 줄 수)
function cell(x,v,W,H,c,r,w=1,h=1,dx=0,dy=0,s=1){ const cw=W/v[2], ch=H/v[3], iw=img.width/COLS, ih=img.height/ROWS, px=(c-v[0])*cw, py=(r-v[1])*ch; x.drawImage(img,c*iw,r*ih,w*iw,h*ih,px+dx-(s-1)*cw*w/2,py+dy-(s-1)*ch*h/2,cw*w*s+.6,ch*h*s+.6); }
// 모은 만큼 그리기. zoom=이 판이 든 큰 조각만 크게, fly=0~1 새 조각이 날아와 붙는 정도
export function paint(canvas,done,{zoom=-1,fly=-1}={}){
const W=canvas.width, H=canvas.height, x=canvas.getContext('2d'), b=zoom>=0?BLOCK[Math.floor(zoom/CHAPTER)]:-1, v=b>=0?[(b%BC)*SC-.35,Math.floor(b/BC)*SR-.7,SC+.7,SR+1.4]:[0,0,COLS,ROWS]; x.fillStyle='#120b08'; x.fillRect(0,0,W,H); x.save(); x.globalAlpha=.13; x.filter='grayscale(1)'; x.drawImage(img,-v[0]*W/v[2],-v[1]*H/v[3],COLS*W/v[2],ROWS*H/v[3]); x.restore();
const last=fly>=0?done-1:done, full=Math.floor(last/CHAPTER); for(let c=0;c<full;c++){ const q=BLOCK[c]; cell(x,v,W,H,(q%BC)*SC,Math.floor(q/BC)*SR,SC,SR); } for(let n=full*CHAPTER;n<last;n++){ const [c,r]=chip(n); cell(x,v,W,H,c,r); }
x.strokeStyle='#ffffff22'; x.lineWidth=1; x.beginPath(); const sx=b>=0?1:SC, sy=b>=0?1:SR; for(let c=Math.ceil(v[0]);c<=v[0]+v[2];c++) if(c%sx===0){ x.moveTo((c-v[0])*W/v[2],0); x.lineTo((c-v[0])*W/v[2],H); } for(let r=Math.ceil(v[1]);r<=v[1]+v[3];r++) if(r%sy===0){ x.moveTo(0,(r-v[1])*H/v[3]); x.lineTo(W,(r-v[1])*H/v[3]); } if(done<TOTAL) x.stroke();
if(fly>=0&&last>=0){ const [c,r]=chip(last), e=1-(1-Math.min(1,fly))**3, cw=W/v[2], ch=H/v[3], X=(c-v[0]+.5)*cw, Y=(r-v[1]+.5)*ch; cell(x,v,W,H,c,r,1,1,(W/2-X)*(1-e),(H/2-Y)*(1-e),1+(1-e)*3.2); x.strokeStyle=`rgba(255,216,74,${1.2-e*.5})`; x.lineWidth=3; const s=1+(1-e)*3.2; x.strokeRect(X+(W/2-X)*(1-e)-cw*s/2,Y+(H/2-Y)*(1-e)-ch*s/2,cw*s,ch*s); }
}
