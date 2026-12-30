// 카메라와 방향 감지, 사람 위치 기억
import * as THREE from 'three';
const V=THREE.Vector3,Q=THREE.Quaternion,Z=new V(0,0,1),Q1=new Q(-Math.SQRT1_2,0,0,Math.SQRT1_2),LONG=65*Math.PI/180;
export class Eye{
  constructor(video){ this.v=video; this.tr=[]; this.q=new Q(); this.view=new Q(); this.hist=[]; this.gyro=false; this.head=null; this.busy=false; this.id=0; this.pend=null; this.last=0; this.ms=0; this.zoom=1; this.light=[.5,.5,.5]; this.players=()=>[]; this.acc=new V(); this.flick=0; this.shakeN=0; this.side=0; this.sideT=0; this.nid=1; this.state='off'; this.lag=55; this.any=false; this.yaw=0; this.pit=0; }
  // 허락받고 켜기 (꼭 손으로 누른 순간에)
  async start(){
    try{ const P=[window.DeviceOrientationEvent,window.DeviceMotionEvent].filter(x=>x&&x.requestPermission).map(x=>x.requestPermission().catch(()=>0)); await Promise.all(P); }catch(e){}
    addEventListener('deviceorientation',e=>this.turn(e)); addEventListener('deviceorientationabsolute',e=>this.north(e)); addEventListener('devicemotion',e=>this.move(e));
    if(!navigator.mediaDevices) throw new Error('no-camera'); this.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}}); this.v.srcObject=this.stream; await this.v.play(); this.state='cam';
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&this.stream){ if(this.stream.getVideoTracks()[0].readyState==='ended') this.recam(); else this.v.play().catch(()=>{}); } });
    this.brain();
  }
  async recam(){ try{ this.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}}); this.v.srcObject=this.stream; await this.v.play(); }catch(e){} }
  brain(){ const w=this.w=new Worker(new URL('./eye.js',import.meta.url),{type:'module'}); w.onmessage=e=>{ const m=e.data; if(m.k==='ready'){ this.state='on'; this.gpu=m.d; } else if(m.k==='bad'){ this.state='bad'; this.err=m.e; } else this.see(m); }; w.onerror=e=>{ this.state='bad'; this.err=e.message; }; w.postMessage({k:'load'}); }
  // 폰 방향 → 회전값
  turn(e){ if(e.alpha==null&&e.beta==null) return; const r=Math.PI/180,a=(screen.orientation?.angle??window.orientation??0)*r,q=new Q().setFromEuler(new THREE.Euler((e.beta||0)*r,(e.alpha||0)*r,-(e.gamma||0)*r,'YXZ')).multiply(Q1).multiply(new Q().setFromAxisAngle(Z,-a)); if(!this.gyro){ this.gyro=true; this.q.copy(q); } const d=this.q.angleTo(q); this.q.slerp(q,Math.min(1,.45+d*18)); if(e.webkitCompassHeading!=null) this.head=e.webkitCompassHeading; }
  north(e){ if(e.alpha==null) return; const r=Math.PI/180,f=new V(0,0,-1).applyQuaternion(new Q().setFromEuler(new THREE.Euler((e.beta||0)*r,e.alpha*r,-(e.gamma||0)*r,'YXZ')).multiply(Q1)); this.head=(Math.atan2(f.x,-f.z)/r+360)%360; }
  // 휙 던지기, 흔들기, 옆으로 피하기
  move(e){ const a=e.acceleration; if(!a||a.x==null) return; const an=(screen.orientation?.angle??0)*Math.PI/180,x=a.x*Math.cos(an)+a.y*Math.sin(an),m=Math.hypot(a.x,a.y,a.z),t=performance.now(); if(m>13&&t-(this.ft||0)>120){ this.ft=t; this.flick=t; this.fpow=Math.min(1,(m-13)/22); } if(m>7&&Math.sign(a.x+a.y)!==this.ss){ this.ss=Math.sign(a.x+a.y); if(t-(this.st||0)>50) this.shakeN++; this.st=t; } if(Math.abs(x)>2.6&&m<14){ this.sideT=t; this.side=Math.sign(x); } }
  // 화면 크기에 맞춘 카메라 숫자
  fit(W,H){ const vw=this.v.videoWidth||1280,vh=this.v.videoHeight||720; this.f=Math.max(vw,vh)/2/Math.tan(LONG/2); this.k=Math.max(W/vw,H/vh); this.W=W; this.H=H; this.vw=vw; this.vh=vh; this.fov=2*Math.atan(H/2/(this.f*this.k*this.zoom))*180/Math.PI; }
  at(t){ const h=this.hist; for(let i=h.length-1;i>=0;i--) if(h[i].t<=t) return h[i].q; return h[0]?h[0].q:this.q; }
  // 매 화면: 영상이 센서보다 조금 늦으니 그만큼 늦은 방향으로 맞춘다
  tick(t){
    if(!this.gyro) this.q.setFromEuler(new THREE.Euler(this.pit,this.yaw,0,'YXZ')); this.hist.push({t,q:this.q.clone()}); while(this.hist.length>40) this.hist.shift(); this.view.copy(this.gyro?this.at(t-this.lag):this.q);
    for(const k of this.tr){ const a=t-k.t; k.p.copy(k.dir).addScaledVector(k.vel,Math.min(a,260)/1000).normalize(); k.fresh=a<520+this.ms*1.6; } this.tr=this.tr.filter(k=>t-k.t<900+this.ms*2.5&&k.miss<5);
    if(this.state==='on'&&!this.busy&&this.v.readyState>=2&&t-this.last>Math.max(48,this.ms*.5)){ this.busy=true; this.last=t; const id=++this.id,q=this.view.clone(); createImageBitmap(this.v).then(b=>{ this.pend={id,q,t,w:b.width,h:b.height}; this.w.postMessage({k:'f',id,bmp:b,aim:[b.width/2,b.height/2],near:this.zoom>1.4?Math.max(.22,.9/this.zoom):1},[b]); }).catch(()=>{ this.busy=false; }); }
    if(this.busy&&t-this.last>8000) this.busy=false;
  }
  ray(x,y,q){ return new V((x-this.vw/2)/this.f,-(y-this.vh/2)/this.f,-1).applyQuaternion(q); }
  // 찾은 네모들을 세상 방향으로 바꿔 기억과 잇기
  see(m){
    this.busy=false; this.ms=this.ms*.8+m.ms*.2; this.n=(this.n||0)+1; const p=this.pend; if(!p||p.id!==m.id) return; if(m.l) this.light=m.l; const used=new Set(),f=Math.max(p.w,p.h)/2/Math.tan(LONG/2),I=p.q.clone().invert();
    for(const b of m.L){ const X=(b.x+b.w/2-p.w/2)/f,Y=-(b.y+b.h/2-p.h/2)/f,d=new V(X,Y,-1).applyQuaternion(p.q),len=d.length(); d.normalize(); const w=b.w/f,h=b.h/f; let best=null,bd=1e9; for(const k of this.tr){ if(used.has(k)) continue; const a=k.p.angleTo(d); if(a<Math.max(.05,Math.max(w,k.w)*.75)&&a<bd){ bd=a; best=k; } }
      if(!best){ best={n:this.nid++,dir:d.clone(),p:d.clone(),vel:new V(),w,h,r:new V(),u:new V(),votes:{},born:p.t,t:0,miss:0,hits:0,marks:[]}; this.tr.push(best); } used.add(best); const dt=(p.t-best.t)/1000; if(best.t&&dt>.01&&dt<.7+this.ms*.003){ const v=d.clone().sub(best.dir).divideScalar(dt); if(v.length()<3) best.vel.lerp(v,.45); best.dir.lerp(d,.75).normalize(); best.w+=(w-best.w)*.5; best.h+=(h-best.h)*.5; } else { best.dir.copy(d); best.vel.set(0,0,0); best.w=w; best.h=h; }
      best.t=p.t; best.miss=0; best.hits++; best.r.set(1,0,0).applyQuaternion(p.q); best.u.set(0,1,0).applyQuaternion(p.q); best.sig=b.sig; if(b.pose){ best.pose=b.pose; best.pt=p.t; } best.box=b; const full=b.h/b.w>1.9&&b.y+b.h<p.h-6,D=full?1.62/h:.52/(w*.8); best.D=best.D?best.D+(Math.max(.9,Math.min(22,D))-best.D)*.35:Math.max(.9,Math.min(22,D)); this.vote(best); }
    for(const k of this.tr) if(!used.has(k)){ const c=k.dir.clone().applyQuaternion(I),x=-c.x/c.z*f+p.w/2,y=c.y/c.z*f+p.h/2,B=m.box; if(c.z<0&&(m.full?(x>0&&x<p.w&&y>0&&y<p.h):(B&&x>B[0]+B[2]*.15&&x<B[0]+B[2]*.85&&y>B[1]+B[2]*.15&&y<B[1]+B[2]*.85&&k.h*f<B[2]*.8))) k.miss++; }
    this.name();
  }
  static like(a,b){ let s=0; for(let i=0;i<32;i++) s+=a[i]*b[i]; return s/2; }
  vote(k){ for(const p of this.players()) if(p.sig&&k.sig){ const s=Eye.like(p.sig,k.sig); k.votes[p.id]=k.votes[p.id]==null?s:k.votes[p.id]*.75+s*.25; } }
  // 누가 누군지: 한 명뿐이면 그 사람, 여럿이면 옷 색이 제일 닮은 짝부터
  name(){ const P=this.players(),T=this.tr.filter(k=>k.hits>1); if(!P.length){ for(const k of T) k.pid=null; return; } if(P.length===1&&!P[0].sig){ const b=T.slice().sort((a,b)=>b.h-a.h); b.forEach((k,i)=>k.pid=i?null:P[0].id); return; }
    const L=[]; for(const k of T) for(const p of P) if(p.sig) L.push([k.votes[p.id]||0,k,p.id]); L.sort((a,b)=>b[0]-a[0]); const a=new Set(),b=new Set(); for(const [s,k,id] of L){ if(a.has(k)||b.has(id)||s<(P.length===1?.35:.5)) continue; k.pid=id; k.sure=s; a.add(k); b.add(id); } const rest=P.filter(p=>!p.sig&&!b.has(p.id)); for(const k of T) if(!a.has(k)) k.pid=rest.length===1?rest[0].id:null; }
  // 이 방향이 그 사람 몸 어디에 닿나: 'head' 'body' 'limb' 또는 없음. tol=봐주는 각도
  part(k,d,tol=0){
    const z=d.dot(k.p); if(z<=.2) return null; const x=d.dot(k.r)/z-k.p.dot(k.r),y=d.dot(k.u)/z-k.p.dot(k.u),bx=x/k.w+.5,by=.5-y/k.h; const tx=tol/k.w,ty=tol/k.h; if(bx<-tx-.02||bx>1+tx+.02||by<-ty-.02||by>1+ty+.02) return null; const A=k.h/k.w;
    if(k.pose&&k.t-k.pt<450+this.ms*2){ const P=k.pose,ok=i=>P[i][2]>.35,pt=i=>[P[i][0],P[i][1]*A],q=[bx,by*A],t=tx; const seg=(a,b,r)=>{ if(!ok(a)||!ok(b)) return false; const [ax,ay]=pt(a),[cx,cy]=pt(b),dx=cx-ax,dy=cy-ay,s=Math.max(0,Math.min(1,((q[0]-ax)*dx+(q[1]-ay)*dy)/(dx*dx+dy*dy+1e-9))); return Math.hypot(q[0]-ax-dx*s,q[1]-ay-dy*s)<r+t; };
      const sw=ok(11)&&ok(12)?Math.hypot(pt(11)[0]-pt(12)[0],pt(11)[1]-pt(12)[1]):.4,th=ok(23)&&ok(11)?Math.hypot(pt(23)[0]-pt(11)[0],pt(23)[1]-pt(11)[1]):A*.3,S=Math.max(sw,th*.55); if(ok(0)&&Math.hypot(q[0]-pt(0)[0],(q[1]-pt(0)[1])*.85)<S*.36+t*.6) return 'head';
      if(seg(11,23,S*.24)||seg(12,24,S*.24)||seg(11,12,S*.22)||seg(11,24,S*.24)||seg(12,23,S*.24)) return 'body'; if(seg(23,25,S*.21)||seg(25,27,S*.17)||seg(24,26,S*.21)||seg(26,28,S*.17)||seg(11,13,S*.15)||seg(13,15,S*.13)||seg(12,14,S*.15)||seg(14,16,S*.13)) return 'limb'; if(ok(0)&&ok(11)&&ok(23)) return null; }
    const hh=Math.min(.24,.30*Math.min(1,1/A*1.6)); if(by<hh+ty*.5&&Math.abs(bx-.5)<.24+tx*.5) return 'head'; if(by<.58&&Math.abs(bx-.5)<.40+tx) return 'body'; return by>=.58&&Math.abs(bx-.5)<.34+tx?'limb':null;
  }
}
