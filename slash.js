// 할퀴기 자국. 실제로 맞는 부채꼴(반지름 1, 반각 wide)을 그대로 채우는 그림 여덟 장을 무기마다 한 번 만듦. 바닥에 눕혀 쓰므로 그림이 닿은 곳이 곧 맞는 곳
export const SR=180, SN=8;
// 발톱 넷: 가운데 거리, 가장 굵은 곳의 반 굵기, 시작이 늦는 정도. 거의 곧은 줄이 비스듬히 나란하고 양 끝은 뾰족함
const TALON=[[.86,.036,.10],[.66,.050,.0],[.455,.047,.05],[.26,.034,.16]], SLANT=.30, BOW=.16;
// 1차원 부드러운 잡음 (찢긴 가장자리)
const grain=(n,seed)=>{ let q=seed; const a=Float32Array.from({length:n+2},()=>(q=(q*16807)%2147483647)/2147483647); return x=>{ x=Math.max(0,Math.min(n,x*n)); const i=x|0, f=x-i; return a[i]+(a[i+1]-a[i])*f*f*(3-2*f); }; };
// 한 장의 [밝기, 속살]: X=때리는 방향 거리, Y=긁는 방향 자리(-1~1), u=쓸고 간 정도(0~1), k=몇 번째 장. 앞 세 장에서 쭉 긁고 나머지에서 가늘어지며 사라짐
export const lit=(X,Y,u,k,G,wide)=>{
const head=Math.min(1.02,.40+k*.32), old=k<3?0:(k-2)/(SN-2); let v=(1-old)*.05*Math.max(0,1-(head-u)*1.2)*(u<head?1:0), core=0;
TALON.forEach(([c,w,late],i)=>{ const L=Math.min(Math.sqrt(1-c*c)*.96,c*Math.tan(Math.min(1.3,wide))*1.05,.66), q=(Y+L)/(2*L), h=head*1.05-late; if(q<=0||q>=1||q>h) return; const end=Math.min(1,(h-q)/.18), t=w*Math.min(1,q*2.6)**.9*(1-q**2.2)**.8*end**.7*(1-old*.72)*(.82+.36*G.a(q+i*.17)), m=c-Y*SLANT*(.45+.55*c)-Y*Y*BOW, d=Math.abs(X-m)*.96; if(t<=.0008) return; const s=Math.max(0,1-d/t), edge=Math.min(1,s*3.2), halo=Math.exp(-((d/(t+.022))**2)*1.6)*.42; v=Math.max(v,edge,halo); core=Math.max(core,Math.min(1,s*1.9)); });
return [v*(1-old*.85),core*(1-old*.6)]; };
export const sheet=(wide,color)=>{ const W=SR+6, H=SR*2+12, c=document.createElement('canvas'); c.width=W*4; c.height=H*2; const x=c.getContext('2d'), G={a:grain(110,7),b:grain(34,99),c:grain(26,41)}, C=[color>>16&255,color>>8&255,color&255]; for(let k=0;k<SN;k++){ const I=x.createImageData(W,H), D=I.data; for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const X=i+.5, Y=j+.5-H/2, r=Math.hypot(X,Y); if(r>SR+1) continue; const a=Math.atan2(Y,X), side=(wide-Math.abs(a))*r; if(side<-1) continue; const [v0,h]=lit(X/SR,Y/SR,Math.max(0,Math.min(1,(a+wide)/(2*wide))),k,G,wide), v=v0*Math.min(1,SR+1-r)*Math.min(1,(side+1)/2)*Math.min(1,r/34); if(v<=.004) continue; const o=(j*W+i)*4; for(let q=0;q<3;q++) D[o+q]=C[q]+(255-C[q])*h; D[o+3]=Math.min(255,v*255); } x.putImageData(I,k%4*W,(k>>2)*H); } return {canvas:c,W,H}; };
// 몹 몸에 새겨지는 발톱 자국: 나란한 세 줄 (96x96)
export const rip=()=>{ const c=document.createElement('canvas'); c.width=c.height=96; const x=c.getContext('2d'); for(const [wide,col] of[[1.9,'rgba(255,90,50,.55)'],[1,'#fff4e0']]) for(const [o,l] of[[-21,.80],[0,1],[21,.84]]){ const L=44*l, w=5.2*wide*(.8+l*.2); x.fillStyle=col; x.beginPath(); x.moveTo(48-L,48+o-6); x.quadraticCurveTo(48,48+o-w+3,48+L,48+o+5); x.quadraticCurveTo(48,48+o+w+3,48-L,48+o-6); x.fill(); } return c; };
