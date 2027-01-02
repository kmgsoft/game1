import {DOG,DRIFT,JUMP,TURN,BARK,MAN,HOLD,STUFF,NITRO,KIND,TOOT,HEIST} from './config.js';
import {HARD} from './gen.js';
const clamp=(v,a,b)=>v<a?a:v>b?b:v, wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)), TALL=2.2, CELL=2, NAV=.3;
// 충돌 상자 묶음. 상자=[x,z,너비,깊이,윗면,이름,밑으로 지날 수 있는 높이]
export class World{
constructor(map){
this.map=map; this.cap=map.cap||4; this.levels=map.levels||[0]; const [x0,x1,z0,z1]=map.area; Object.assign(this,{x0,x1,z0,z1,boxes:map.boxes,nx:Math.ceil((x1-x0)/CELL),nz:Math.ceil((z1-z0)/CELL)}); this.grid=Array.from({length:this.nx*this.nz},()=>[]);
this.boxes.forEach((b,i)=>{ const a=this.cell(b[0]-b[2]/2-.6,b[1]-b[3]/2-.6), c=this.cell(b[0]+b[2]/2+.6,b[1]+b[3]/2+.6); for(let j=a[1];j<=c[1];j++) for(let k=a[0];k<=c[0];k++) this.grid[j*this.nx+k].push(b); }); this.gone=[]; this.nav();
}
cell(x,z){ return [clamp(Math.floor((x-this.x0)/CELL),0,this.nx-1),clamp(Math.floor((z-this.z0)/CELL),0,this.nz-1)]; }
near(x,z){ const [i,j]=this.cell(x,z); return this.grid[j*this.nx+i]; }
hit(b,x,z,r){ return Math.abs(x-b[0])<b[2]/2+r&&Math.abs(z-b[1])<b[3]/2+r; }
// 올라설 수 있는 상자인지 (2층집의 벽은 못 올라감)
stand(b){ return b[4]<this.cap&&!(this.levels.length>1&&b[5]==='벽'); }
// 머리 위 천장 높이 (1층에서는 2층 바닥 밑면)
roof(x,z,y){ let h=this.map.top; for(const b of this.near(x,z)) if(b[5]==='바닥'&&b[6]>y+.3&&this.hit(b,x,z,0)) h=Math.min(h,b[6]); return h; }
// 계단 위 높이 (계단이 아니면 -1). 계단=[x0,x1,아래 끝 z,위 끝 z,아래 높이,위 높이]
ramp(x,z){ for(const s of this.map.stairs||[]) if(x>s[0]&&x<s[1]&&z>Math.min(s[2],s[3])&&z<Math.max(s[2],s[3])) return Math.min(s[5],s[4]+(s[5]-s[4])*(z-s[2])/(s[3]-s[2])+.09); return -1; }
// 발밑 높이 (올라설 수 있는 가장 높은 윗면)
floor(x,z,y,up=.08){ let h=0; for(const b of this.near(x,z)) if(b[4]<=y+up&&this.stand(b)&&this.hit(b,x,z,.04)) h=Math.max(h,b[4]); return h; }
// 부스터로 부술 수 있는지
soft(b){ return !b.hard&&(!HARD.has(b[5])||b[5]==='건물'&&this.map.name==='city'); }
// 가구 하나를 부숨: 같은 덩어리의 상자를 모두 빼고 그 자리의 길 지도를 고침. 부순 상자들을 돌려줌
smash(b){
const near=(p,q)=>Math.abs(p[0]-q[0])<(p[2]+q[2])/2+.04&&Math.abs(p[1]-q[1])<(p[3]+q[3])/2+.04, L=this.boxes.filter(q=>q===b||(b.g?q.g===b.g:this.soft(q)&&Math.abs(q[0]-b[0])<(b[2]+q[2])/2-.02&&Math.abs(q[1]-b[1])<(b[3]+q[3])/2-.02&&(q[6]||0)>=(b[6]||0)-.02&&(q[6]||0)<b[4]+.12||!b.g&&q[5]===b[5]&&near(q,b)&&q[2]*q[3]<b[2]*b[3]*1.6&&(q[6]||0)===(b[6]||0)));
const S=new Set(L); this.boxes=this.boxes.filter(q=>!S.has(q)); for(let i=0;i<this.grid.length;i++) if(this.grid[i].some(q=>S.has(q))) this.grid[i]=this.grid[i].filter(q=>!S.has(q)); this.gone.push(...L); for(const q of L) this.patch(q); return L;
}
// 부순 것을 모두 되돌림 (판을 다시 시작할 때)
restore(){ if(!this.gone.length) return; for(const b of this.gone){ this.boxes.push(b); const a=this.cell(b[0]-b[2]/2-.6,b[1]-b[3]/2-.6), c=this.cell(b[0]+b[2]/2+.6,b[1]+b[3]/2+.6); for(let j=a[1];j<=c[1];j++) for(let k=a[0];k<=c[0];k++) this.grid[j*this.nx+k].push(b); } const L=this.gone; this.gone=[]; for(const b of L) this.patch(b); }
patch(b){ const i=v=>clamp(Math.floor(v/NAV),0,1e9), e=.7; this.scan(i(b[0]-b[2]/2-e-this.x0),Math.min(this.W-1,i(b[0]+b[2]/2+e-this.x0)),i(b[1]-b[3]/2-e-this.z0),Math.min(this.H-1,i(b[1]+b[3]/2+e-this.z0))); }
// 두 점 사이가 보이는지 (y0→y1 높이로 이은 선이 상자에 막히는지)
clear(ax,ay,az,bx,by,bz){
const d=Math.hypot(bx-ax,bz-az), n=Math.max(2,Math.ceil(d/.35),Math.ceil(Math.abs(by-ay)/.12)); for(let i=1;i<n;i++){ const q=i/n, x=ax+(bx-ax)*q, y=ay+(by-ay)*q, z=az+(bz-az)*q; for(const b of this.near(x,z)) if(y<b[4]&&!(b[6]>y)&&b[5]!=='집난간'&&this.hit(b,x,z,0)) return false; } return true;
}
// 사람이 다닐 수 있는 칸 지도. 층마다 한 장씩이고, 계단 칸은 1층 지도에 높이와 함께 들어 있음 (칸 번호=층×N+칸)
nav(){
const W=this.W=Math.ceil((this.x1-this.x0)/NAV), H=this.H=Math.ceil((this.z1-this.z0)/NAV), N=this.N=W*H, L=this.levels.length; this.walk=new Uint8Array(N*L); this.hgt=new Float32Array(N*L); this.sup=new Uint8Array(N); this.scan(0,W-1,0,H-1);
this.g=new Float32Array(N*L); this.from=new Int32Array(N*L); this.seen=new Int32Array(N*L); this.turn=0;
}
// 길 지도에서 네모 한 구역(칸 번호)을 다시 계산
scan(i0,i1,j0,j1){
const W=this.W, N=this.N, G=this.walk, T=this.hgt, U=this.sup, p=this.map.pond;
for(let l=0;l<this.levels.length;l++) for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const x=this.x0+(i+.5)*NAV, z=this.z0+(j+.5)*NAV, Y=this.levels[l], r=l?-1:this.ramp(x,z), h=r>=0?r:Y; let ok=1; if(l){ U[j*W+i]=this.floor(x,z,Y+.02)>=Y-.02?1:0; ok=U[j*W+i]; } for(const b of this.near(x,z)) if(b[4]>h+.32&&!b.jump&&!(b[6]>=h+1.75)&&!(r>=0&&b[5]==='계단')&&this.hit(b,x,z,MAN.size)){ ok=0; break; } if(p&&((x-p[0])/(p[2]+.4))**2+((z-p[1])/(p[3]+.4))**2<1) ok=0; if(x<this.x0+.4||x>this.x1-.4||z<this.z0+.4||z>this.z1-.4) ok=0; G[l*N+j*W+i]=ok; T[l*N+j*W+i]=h; }
}
// 자리(x,z)와 높이 y가 속한 칸. 2층 바닥이 받치고 있을 때만 2층 칸
idx(x,z,y=0){ const c=clamp(Math.floor((z-this.z0)/NAV),0,this.H-1)*this.W+clamp(Math.floor((x-this.x0)/NAV),0,this.W-1); return this.levels.length>1&&y>this.levels[1]-.7&&this.sup[c]?this.N+c:c; }
at(i){ i%=this.N; return [this.x0+(i%this.W+.5)*NAV,this.z0+(Math.floor(i/this.W)+.5)*NAV]; }
// 그 자리에서 사람이 설 높이 (가구 위가 아니라 바닥이나 계단)
base(x,z,y=0){ const c=this.idx(x,z,y); return c<this.N?Math.max(0,this.ramp(x,z)):this.hgt[c]; }
// 칸 c에서 옆 칸 n(층 없는 번호)으로 걸어서 넘어갈 수 있는지. 높이가 이어지는 층의 칸 번호, 없으면 -1
link(c,n){ const N=this.N, l=Math.floor(c/N); for(let k=0;k<this.levels.length;k++){ const q=(k?(l?0:1):l)*N+n; if(this.walk[q]&&Math.abs(this.hgt[q]-this.hgt[c])<.5) return q; } return -1; }
move(c,x,z){ const n=this.idx(x,z); return c%this.N===n?(this.walk[c]?c:-1):this.link(c,n); }
// 가장 가까운 걸을 수 있는 칸 (같은 층에서)
snap(x,z,y=0){ const s=this.idx(x,z,y); if(this.walk[s]) return s; const o=s-s%this.N, k=s%this.N, ci=k%this.W, cj=Math.floor(k/this.W); for(let r=1;r<14;r++){ let best=-1, bd=1e9; for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++){ if(Math.max(Math.abs(i),Math.abs(j))!==r) continue; const a=ci+i, b=cj+j; if(a<0||b<0||a>=this.W||b>=this.H||!this.walk[o+b*this.W+a]) continue; const d=i*i+j*j; if(d<bd){ bd=d; best=o+b*this.W+a; } } if(best>=0) return best; } return -1; }
// 곧장 걸어갈 수 있는지 (ay, by=두 자리의 높이)
straight(ax,az,bx,bz,ay=0,by=0){ const n=Math.ceil(Math.hypot(bx-ax,bz-az)/(NAV*.2)); let c=this.idx(ax,az,ay); for(let i=1;i<=n;i++){ c=this.move(c,ax+(bx-ax)*i/n,az+(bz-az)*i/n); if(c<0) return false; } return this.levels.length<2||Math.abs(this.hgt[c]-this.hgt[this.idx(bx,bz,by)])<.6; }
// 길 찾기(A*). 꺾이는 곳만 남긴 좌표 목록 [x,z,높이]를 돌려줌
path(ax,az,bx,bz,ay=0,by=0){
const s=this.snap(ax,az,ay), e=this.snap(bx,bz,by), W=this.W, N=this.N, T=++this.turn, g=this.g, from=this.from, seen=this.seen; if(s<0||e<0) return null; const ex=e%N%W, ez=Math.floor(e%N/W), h=i=>{ i%=N; const a=Math.abs(i%W-ex), b=Math.abs(Math.floor(i/W)-ez); return Math.max(a,b)+.414*Math.min(a,b); }, Q=[], K=[];
const push=(i,k)=>{ let n=Q.length; Q.push(i); K.push(k); while(n){ const p=(n-1)>>1; if(K[p]<=k) break; Q[n]=Q[p]; K[n]=K[p]; n=p; } Q[n]=i; K[n]=k; }, pop=()=>{ const r=Q[0], i=Q.pop(), k=K.pop(), m=Q.length; if(m){ let n=0; for(;;){ let c=2*n+1; if(c>=m) break; if(c+1<m&&K[c+1]<K[c]) c++; if(K[c]>=k) break; Q[n]=Q[c]; K[n]=K[c]; n=c; } Q[n]=i; K[n]=k; } return r; };
seen[s]=T; g[s]=0; from[s]=-1; push(s,h(s)); let done=false, left=200000; while(Q.length&&left--){ const c=pop(); if(c===e){ done=true; break; } const ci=c%N%W, cj=Math.floor(c%N/W); for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++){ if(!i&&!j) continue; const a=ci+i, b=cj+j; if(a<0||b<0||a>=W||b>=this.H) continue; const n=this.link(c,b*W+a); if(n<0||(i&&j&&(this.link(c,cj*W+a)<0||this.link(c,b*W+ci)<0))) continue; const v=g[c]+(i&&j?1.414:1); if(seen[n]!==T||v<g[n]-1e-4){ seen[n]=T; g[n]=v; from[n]=c; push(n,v+h(n)); } } }
if(!done) return null; const R=[]; for(let c=e;c>=0;c=from[c]) R.push([...this.at(c),this.hgt[c]]); R.reverse(); const P=[R[0]]; let i=0; while(i<R.length-1){ let j=Math.min(R.length-1,i+40); while(j>i+1&&!this.straight(R[i][0],R[i][1],R[j][0],R[j][1],R[i][2],R[j][2])) j--; P.push(R[j]); i=j; } P.shift(); return P.length?P:[R[R.length-1]];
}
}
// 한 판: 강아지, 물건, 사람, 목표. 화면은 events와 상태만 보고 그림
export class Game{
constructor(world,stage,rng=Math.random){
const [x,z,a]=world.map.start; Object.assign(this,{W:world,S:stage,rng,x,z,a,y:0,vx:0,vz:0,vy:0,cam:a,ground:true,hang:null,air:0,buffer:0,held:false,cutted:true,drift:0,charge:0,boost:0,boostMul:1,skid:0,slick:0,wet:0,time:0,end:'',events:[],mess:0,got:[],score:0,caught:0,hold:null,barkCd:0,close:0,lastSafe:[x,z],alarm:0,style:0,steps:0,mod:stage.mod||{},gauge:0,tanks:0,nitro:0,nitroHeld:false,ko:0,broke:0,toots:0,tootT:0,driftT:0,G:world.map.grav||1,hot:false,drops:0,shock:0}); this.movers=(world.map.movers||[]).map(o=>({...o,off:false,cx:o.x,cz:o.z,v:0,cool:0})); world.restore();
this.items=(stage.items||world.map.steal).map(([kind,name,x,z,y],i)=>({i,kind,name,x,z,y,got:false})); this.stuff=world.map.loose.map(([kind,x,z,y,a,s])=>({kind,x,z,y,a,s,D:STUFF[kind]||{m:.5,r:.2,b:.2,snd:'box',pt:5},vx:0,vz:0,vy:0,rx:0,rz:0,wx:0,wz:0,wa:0,still:true,off:false,hot:0})); this.base=world.base(x,z); this.men=(stage.who||world.map.who).map(([who,x,z,y],i)=>new Man(this,who,x,z,i,y||0)); this.shots=[];
}
get speed(){ return Math.hypot(this.vx,this.vz); }
get quota(){ return this.got.length>=this.S.need; }
say(t,o={}){ this.events.push({t,x:this.x,y:this.y,z:this.z,...o}); }
// i={x,y: 조이스틱(-1~1, y는 앞이 +), drift, jump, bark, nitro}
update(dt,i){
if(this.end) return; this.time+=dt; if(this.nitro>0) this.sure=this.time+.35; this.tootT-=dt; this.barkCd-=dt; this.close=Math.max(0,this.close-dt); const press=i.jump&&!this.held; this.held=!!i.jump; if(press) this.buffer=JUMP.early; else this.buffer-=dt;
if(this.hold) this.struggle(dt,press); else if(this.hang) this.climb(dt); else{ this.fire(i); this.run(dt,i); this.leap(dt,i); this.walls(dt); this.kick(); } this.glide(dt); if(i.bark&&this.barkCd<=0&&!this.hold) this.bark();
this.roll(dt); this.rollers(dt); this.shock=Math.max(0,this.shock-dt); this.base=this.W.base(this.x,this.z,this.y); for(const m of this.men) m.update(dt); this.fly(dt); this.ram(dt); this.goal(dt); if(this.S.limit&&this.time>=this.S.limit&&!this.end) this.finish('late');
}
// 눈에 보이는 높이(sy): 계단에서는 층층이 튀지 않고 비탈처럼 미끄러지고, 낮은 턱도 부드럽게 넘음. 부딪힘 계산(y)은 그대로
glide(dt){ const r=this.ground&&!this.hold?this.W.ramp(this.x,this.z):-1, t=r>=0&&Math.abs(r-this.y)<.35?r-.03:this.y; if(this.sy===undefined||Math.abs(t-this.sy)>.8||this.hold||this.hang) this.sy=t; else{ const on=r>=0&&t!==this.y&&this.slope!==undefined; if(on) this.sy+=t-this.slope; this.sy+=(t-this.sy)*(1-Math.exp(-dt*(this.ground?13:70))); } this.slope=r>=0&&t!==this.y?t:undefined; }
// 부스터 쓰기: 게이지로 모은 통 하나를 태움
fire(i){ const press=i.nitro&&!this.nitroHeld; this.nitroHeld=!!i.nitro; if(!press) return; if(this.tanks<1){ this.say('empty'); return; } this.tanks--; this.nitro=NITRO.time; this.boost=NITRO.time; this.boostMul=NITRO.over; this.say('nitro'); }
// 드리프트로 게이지 채우기
fuel(v){ if(this.tanks>=NITRO.max) return; this.gauge+=v*(this.mod.fuel||1); if(this.gauge>=1){ this.gauge=this.tanks+1>=NITRO.max?0:this.gauge-1; this.tanks++; this.say('tank',{n:this.tanks}); } }
// 부스터 상태로 사람을 들이받으면 날려 버림
ram(dt){ if(this.nitro<=0) return; this.nitro-=dt; for(const m of this.men){ if(m.state==='blown'||Math.abs(m.y-this.y)>1.3) continue; const dx=m.x-this.x, dz=m.z-this.z, d=Math.hypot(dx,dz); if(d>NITRO.hit) continue; const s=this.speed||1, l=d||1; m.blow(this.vx/s*.75+dx/l*.4,this.vz/s*.75+dz/l*.4); this.ko++; this.score+=50; this.style+=2; this.say('ko',{x:m.x,y:m.y+1.2,z:m.z,i:m.i}); } }
// 달리기: 조이스틱 방향으로 몸을 돌리며 달림. 뒤로 확 꺾으면 급정거하며 돌아섬. 드리프트 중에는 옆으로 미끄러짐
run(dt,i){
const W=this.W, m=Math.min(1,Math.hypot(i.x,i.y)), s=this.speed, on=this.ground, want=m>.08?wrap(this.cam-Math.atan2(i.x,i.y)):this.a; let diff=wrap(want-this.a), top=DOG.top*(W.map.pace||1)*(m>.08?.28+.72*m**1.3:0)*(1-.012*this.got.length), grip=DOG.grip*(on?this.mod.grip||1:1);
const sand=on&&this.y<.1&&(W.map.soft||[]).some(q=>this.x>q[0]&&this.x<q[1]&&this.z>q[2]&&this.z<q[3]), P=W.map.pond, pond=P&&this.y<.12&&((this.x-P[0])/P[2])**2+((this.z-P[1])/P[3])**2<1; if(sand){ top*=.86; grip*=.75; } if(pond){ top*=.55; if(!this.wet) this.say('splash'); this.wet=.35; } else this.wet=Math.max(0,this.wet-dt); const oil=on&&this.y<.05&&(W.map.slick||[]).some(q=>((this.x-q[0])/q[2])**2+((this.z-q[1])/q[3])**2<1); if(oil){ grip=.9; if(!this.slick) this.say('slip'); this.slick=.3; } else this.slick=Math.max(0,this.slick-dt);
if(i.drift&&on&&!this.drift&&s>DRIFT.min&&(Math.abs(diff)>.12&&Math.abs(diff)<2.3||Math.abs(i.x)>.3&&i.y>-.75)){ this.drift=Math.abs(diff)>.12?Math.sign(diff):-Math.sign(i.x); this.charge=0; this.driftT=0; this.say('drift'); }
if(this.drift){
if(!i.drift||s<1||!on&&this.air>.4){ const l=DRIFT.level.filter(v=>this.charge>=v).length; if(l&&i.drift!==true){ this.boost=DRIFT.time[l-1]; this.boostMul=DRIFT.over[l-1]; this.score+=l*10; this.style+=l; this.say('boost',{l}); } else if(!l&&!i.drift&&s>1&&on&&this.driftT>=TOOT.min){ this.toots=this.tootT>0?Math.min(TOOT.time.length,this.toots+1):1; const q=this.toots-1; this.boost=Math.max(this.boost,TOOT.time[q]); this.boostMul=TOOT.over[q]; this.tootT=TOOT.chain; const f=Math.min(DOG.top*TOOT.over[q],s+TOOT.kick[q]); this.vx=Math.sin(this.a)*f; this.vz=Math.cos(this.a)*f; this.fuel(TOOT.fuel); this.score+=2*this.toots; this.say('toot',{n:this.toots}); } this.drift=0; this.charge=0; }
else{ const lean=clamp(diff*this.drift/1.1,-.6,1); this.a=wrap(this.a+this.drift*(DRIFT.turn+DRIFT.lean*lean)*dt); this.driftT+=dt; const p=this.charge; this.charge+=dt*(.75+.55*Math.max(0,lean)); if(s>1.4) this.fuel(NITRO.fill*dt*(.8+.4*Math.max(0,lean))); if(on) for(const v of DRIFT.level) if(p<v&&this.charge>=v) this.say('spark',{l:DRIFT.level.indexOf(v)+1}); grip=Math.min(grip,DRIFT.grip); top=DOG.top*.97; diff=0; }
}
if(on&&Math.abs(diff)>2.15&&s>2&&this.skid<=0&&!this.drift){ this.skid=.24; this.say('skid'); } this.skid-=dt;
if(!this.drift){ const q=clamp(s/DOG.top,0,1), rate=(this.skid>0?13:DOG.turnSlow+(DOG.turnFast-DOG.turnSlow)*q**.7)*(on?1:.55); this.a=wrap(this.a+clamp(diff,-rate*dt,rate*dt)*(Math.abs(diff)<.05?.5:1)); }
if(this.boost>0){ this.boost-=dt; top=DOG.top*(W.map.pace||1)*this.boostMul; } const fx=Math.sin(this.a), fz=Math.cos(this.a); let f=this.vx*fx+this.vz*fz, l=this.vx*fz-this.vz*fx; const acc=(this.boost>0?34:DOG.accel)*(on?1:.45)*(oil?.35:1);
if(this.skid>0) f-=Math.sign(f)*Math.min(Math.abs(f),DOG.brake*1.5*dt); else if(m>.08||this.boost>0||this.drift) f=f<top?Math.min(top,f+acc*dt):Math.max(top,f-(on?DOG.coast:1.5)*dt); else if(on&&!oil) f-=Math.sign(f)*Math.min(Math.abs(f),DOG.coast*1.6*dt);
if(this.drift){ const was=Math.hypot(f,l); l*=Math.exp(-grip*dt); const now=Math.hypot(f,l); if(now>.1&&was>now) f*=1+(was/now-1)*.72; } else l*=Math.exp(-(on?grip:.6)*dt); this.vx=f*fx+l*fz; this.vz=f*fz-l*fx; this.side=l;
if(on) for(const b of W.map.belts||[]) if(Math.abs(this.y-b[4])<.05&&Math.abs(this.x-b[0])<b[2]/2&&Math.abs(this.z-b[1])<b[3]/2+.1) this.x+=b[5]*dt;
// 카메라 방향: 몸을 따라 돌되, 카메라 쪽으로 달려올 때는 홱 돌지 않음
// 드리프트 중에는 몸이 아니라 실제로 미끄러지는 쪽을 봄. 조금 꺾는 정도로는 화면이 안 돌고, 도는 빠르기에 한계를 둬서 어지럽지 않게 함
if(i.look){ this.cam=wrap(this.cam+i.look*dt); this.camRest=TURN.rest; } this.camRest=Math.max(0,(this.camRest||0)-dt);
const aim=this.drift&&s>1?Math.atan2(this.vx,this.vz):this.a, d=wrap(aim-this.cam), o=Math.max(0,Math.abs(d)-TURN.dead), k=this.camRate||1, lim=(this.drift?TURN.drift:TURN.max)*k, turn=this.camRest>0?0:Math.sign(d)*Math.min(lim,o*TURN.gain*k)*Math.min(1,s/1.6)*(Math.abs(d)>2.4?.45:1); this.camV=(this.camV||0)+(turn-(this.camV||0))*(1-Math.exp(-TURN.soft*dt)); this.cam=wrap(this.cam+this.camV*dt); this.steps+=s*dt;
}
// 점프와 떨어지기
leap(dt,i){
this.air=this.ground?0:this.air+dt; if(this.buffer>0&&(this.ground||this.air<JUMP.late&&this.vy<=0)){ this.vy=JUMP.speed*(this.wet>0?.85:1); this.ground=false; this.air=1; this.buffer=0; this.cutted=false; this.say('jump'); }
if(!i.jump&&!this.cutted&&this.vy>0){ this.vy*=JUMP.cut; this.cutted=true; } this.x+=this.vx*dt; this.z+=this.vz*dt; const h=this.W.floor(this.x,this.z,this.y); if(this.ground){ if(this.y>h+.03) { if(this.y-h<DOG.step) this.y=h; else{ this.ground=false; this.air=0; this.vy=0; } } else this.y=h; if(this.ground) return; }
const g=(this.vy>0?JUMP.up:JUMP.down)*(this.mod.grav||1)*this.G; this.vy-=g*(Math.abs(this.vy)<.9&&i.jump?JUMP.hold:1)*dt; this.y+=this.vy*dt; for(const b of this.W.near(this.x,this.z)) if(this.below(b)&&this.W.hit(b,this.x,this.z,.05)&&this.y+DOG.tall>b[6]){ this.y=b[6]-DOG.tall; this.vy=Math.min(0,this.vy); }
if(this.y<=h&&this.vy<=0){ const v=-this.vy; this.y=h; this.vy=0; this.ground=true; this.cutted=true; this.say('land',{v}); }
}
// 밑으로 지나갈 수 있는 가구의 아래쪽에 있는지
below(b){ return b[6]>0&&this.y<b[6]-.12; }
// 벽과 가구. 낮은 턱은 그냥 오르고, 뛰어서 닿는 턱에는 매달림
walls(dt){
const W=this.W; for(const b of W.near(this.x,this.z)){
if(W.gone.includes(b)) continue; if(this.y>=b[4]-.05||!this.W.hit(b,this.x,this.z,DOG.size)) continue; if(this.nitro>0&&this.below(b)&&b[6]<1.1&&this.speed>2&&W.soft(b)&&W.hit(b,this.x,this.z,0)){ this.crash(b); continue; } if(this.below(b)&&(this.ground||this.y+DOG.tall<=b[6]+.03||this.W.hit(b,this.x,this.z,-.05))) continue; const up=b[4]-this.y; if(up<=DOG.step&&this.W.stand(b)){ if(this.ground||this.vy<=0){ this.y=b[4]; this.vy=0; this.ground=true; } continue; }
const px=b[2]/2+DOG.size-Math.abs(this.x-b[0]), pz=b[3]/2+DOG.size-Math.abs(this.z-b[1]), side=px<pz, sx=Math.sign(this.x-b[0])||1, sz=Math.sign(this.z-b[1])||1, into=side?-this.vx*sx:-this.vz*sz;
if(this.nitro>0&&into>1&&W.soft(b)){ this.crash(b); continue; }
if(!this.ground&&this.W.stand(b)&&up<=JUMP.reach&&into>.3&&this.W.floor(side?b[0]+sx*(b[2]/2-Math.min(DOG.size,b[2]/2)):this.x,side?this.z:b[1]+sz*(b[3]/2-Math.min(DOG.size,b[3]/2)),b[4]+.02)>=b[4]-.02){ this.hang={b,t:0,x:side?b[0]+sx*(b[2]/2-Math.min(DOG.size,b[2]/2)):this.x,z:side?this.z:b[1]+sz*(b[3]/2-Math.min(DOG.size,b[3]/2)),fx:this.x+(side?sx*px:0),fz:this.z+(side?0:sz*pz),fy:Math.max(this.y,b[4]-.36),v:this.speed}; if(this.drift){ this.drift=0; this.charge=0; } this.a=side?(sx>0?-Math.PI/2:Math.PI/2):(sz>0?Math.PI:0); this.say('hang'); return; }
if(side){ this.x+=sx*px; if(into>0) this.vx+=sx*into*1.12; } else{ this.z+=sz*pz; if(into>0) this.vz+=sz*into*1.12; } if(into>(up>1.3?HEIST.wall:HEIST.bump)) this.drop(side?sx:0,side?0:sz); if(into>2.5){ this.say('bump',{v:into}); this.noise(4+into); if(this.drift){ this.drift=0; this.charge=0; } }
}
const q=DOG.size+.02; this.x=clamp(this.x,W.x0+q,W.x1-q); this.z=clamp(this.z,W.z0+q,W.z1-q);
}
// 물고 가던 것을 떨어뜨림 (부스터 중과 끝난 직후에는 안 떨어뜨림): 부딪힌 반대쪽 가까운 바닥에 떨어져 다시 주워야 함. (nx,nz)=튕겨 나가는 쪽
drop(nx,nz){
const o=this.got[0]; if(!o||this.hold||this.end||this.nitro>0||this.time<(this.sure||0)) return; const a0=Math.atan2(nx,nz), y=this.W.base(this.x,this.z,this.y); let to=null; for(let i=0;i<14&&!to;i++){ const a=a0+(this.rng()-.5)*(1.4+i*.35), r=1.7-i*.06, x=this.x+Math.sin(a)*r, z=this.z+Math.cos(a)*r, c=this.W.idx(x,z,y); if(this.W.walk[c]&&this.W.straight(this.x,this.z,x,z,y,y)&&!this.W.near(x,z).some(b=>b[4]>y+.3&&!(b[6]>y+1)&&this.W.hit(b,x,z,.35))) to=[x,z]; }
to??=[this.x,this.z]; Object.assign(o,{got:false,from:[this.x,this.y+.3,this.z],ft:0,x:to[0],z:to[1],y:y+.05,cool:HEIST.again}); this.got.length=0; this.drops++; this.shock=.4; this.say('drop',{name:o.name}); this.noise(9);
}
// 굴러다니는 것들: 부딪히면 튕기고 떨어뜨림. 뛰어넘거나 때를 맞춰 피함. 부스터로는 부숨
rollers(dt){
for(const o of this.movers){ if(o.off) continue; const w=o.sp/Math.max(.4,o.amp), s=o.amp*Math.sin(o.ph+this.time*w), px=o.x, pz=o.z; o.x=o.cx+(o.ax?0:s); o.z=o.cz+(o.ax?s:0); o.v=o.sp*Math.cos(o.ph+this.time*w); o.cool-=dt; if(this.hold||this.hang||o.cool>0) continue; const dx=this.x-o.x, dz=this.z-o.z, d=Math.hypot(dx,dz); if(d>o.r+DOG.size||this.y>o.r*1.55) continue; if(this.nitro>0){ o.off=true; this.broke++; this.score+=NITRO.crash; this.say('crash',{x:o.x,y:o.r,z:o.z,w:.6,d:.6,low:0,h:.6,name:o.name||'공',boxes:[],pt:NITRO.crash}); this.noise(12); continue; } const l=d||1; o.cool=.7; this.vx=dx/l*2.6; this.vz=dz/l*2.6; this.vy=Math.max(this.vy,1.6); this.ground=false; this.air=1; this.cutted=true; this.drift=0; this.charge=0; this.boost=0; this.say('bump',{v:4}); this.noise(8); this.drop(dx/l,dz/l); }
}
// 부스터로 가구를 들이받아 박살냄: 위에 있던 물건은 바닥으로 떨어지고, 가까이 있던 이는 놀라 넘어짐
crash(b){
const L=this.W.smash(b), x0=Math.min(...L.map(q=>q[0]-q[2]/2)), x1=Math.max(...L.map(q=>q[0]+q[2]/2)), z0=Math.min(...L.map(q=>q[1]-q[3]/2)), z1=Math.max(...L.map(q=>q[1]+q[3]/2)), h=Math.max(...L.map(q=>q[4])), low=Math.min(...L.map(q=>q[6]||0)), y=this.W.base(this.x,this.z,this.y), on=o=>o.x>x0-.1&&o.x<x1+.1&&o.z>z0-.1&&o.z<z1+.1&&o.y>y-.1&&o.y<h+.4; this.broke++; this.score+=NITRO.crash; this.mess+=NITRO.crash; this.style++; this.vx*=.93; this.vz*=.93;
for(const o of this.stuff) if(!o.off&&on(o)){ o.still=false; o.vx=this.vx*.5+(this.rng()-.5)*2; o.vz=this.vz*.5+(this.rng()-.5)*2; o.vy=2+this.rng()*1.5; o.hot=1.6; } for(const o of this.items) if(!o.got&&on(o)) o.y=this.W.floor(o.x,o.z,y+.1);
for(const m of this.men) if(m.state!=='blown'&&m.state!=='stun'&&Math.abs(m.y-y)<1&&m.x>x0-.7&&m.x<x1+.7&&m.z>z0-.7&&m.z<z1+.7) m.fall(); this.noise(14); this.say('crash',{x:(x0+x1)/2,y:(low+h)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,low:Math.max(low,y),h,name:b[5],boxes:L,pt:NITRO.crash});
}
// 매달렸다가 올라감. 올라간 뒤 속도를 조금 돌려줌
climb(dt){ const h=this.hang; h.t+=dt; const q=clamp((h.t-JUMP.hang*.4)/(JUMP.hang*.6),0,1), e=q*q*(3-2*q); this.y=h.fy+(h.b[4]-h.fy)*Math.min(1,e*1.35); this.x=h.fx+(h.x-h.fx)*e; this.z=h.fz+(h.z-h.fz)*e; if(q>=1){ this.y=h.b[4]; this.vy=0; const v=Math.min(1.8,h.v*.6); this.vx=Math.sin(this.a)*v; this.vz=Math.cos(this.a)*v; this.ground=true; this.hang=null; if(this.buffer>0){ this.vy=JUMP.speed; this.ground=false; this.air=1; this.buffer=0; this.cutted=false; this.say('jump'); } } }
// 소리가 나면 들리는 사람이 살피러 옴
noise(r){ for(const m of this.men) m.hear(this.x,this.z,r*(this.mod.hear||1),this.base); }
bark(){ this.barkCd=BARK.cool; this.say('bark'); for(const m of this.men){ const d=Math.hypot(m.x-this.x,m.z-this.z); if(d<BARK.range&&Math.abs(m.y-this.base)<1.5&&m.state!=="stun"&&m.state!=="blown"){ const t=BARK.charm[Math.min(BARK.charm.length-1,m.charm||0)]; m.charm=(m.charm||0)+1; m.set('stun'); m.t=t; m.scared=true; m.va=t<1?1.2:2.7; m.air=.01; m.flop=t>=1.5; m.bx=(m.x-this.x)/(d||1); m.bz=(m.z-this.z)/(d||1); this.score+=15; this.say('scare',{x:m.x,y:m.y+1.9,z:m.z,i:m.i,cold:t<1}); } } this.noise(BARK.noise); }
// 물건을 들이받으면 날아감
kick(){
const s=this.speed; for(const o of this.stuff){ if(o.off) continue; const dx=o.x-this.x, dz=o.z-this.z, r=o.D.r+DOG.size, d=Math.hypot(dx,dz); if(d>r||o.y>this.y+.55||this.y>o.y+.5||s<.8&&o.still) continue; const nx=d>.01?dx/d:Math.sin(this.a), nz=d>.01?dz/d:Math.cos(this.a), v=Math.max(0,(this.vx-o.vx)*nx+(this.vz-o.vz)*nz); o.x=this.x+nx*r; o.z=this.z+nz*r; if(v<.4) continue; const p=v*2.5/(1+o.D.m); o.vx+=nx*p+this.vx*.18; o.vz+=nz*p+this.vz*.18; o.vy=Math.min(3.2,.5+p*.32); this.vx-=nx*v*o.D.m*.28; this.vz-=nz*v*o.D.m*.28; this.wreck(o,p); }
}
// 물건이 처음 어질러질 때 점수. 깨지는 물건은 세게 맞으면 깨짐
wreck(o,p){
o.wx=(this.rng()-.5)*p*3; o.wz=(this.rng()-.5)*p*3; o.wa=(this.rng()-.5)*p*2; o.still=false; o.hot=1.6; if(!o.paid&&p>1.2){ o.paid=true; this.mess+=o.D.pt; this.score+=o.D.pt; this.say('mess',{x:o.x,y:o.y,z:o.z,pt:o.D.pt}); } if(p>1){ this.say('hit',{x:o.x,y:o.y,z:o.z,snd:o.D.snd,v:p}); this.noise(3+p*.7*o.D.m+(o.D.smash?5:0)); }
}
smash(o){ o.off=true; this.say('smash',{x:o.x,y:o.y,z:o.z,kind:o.kind}); this.noise(11); if(!o.paid){ o.paid=true; this.mess+=o.D.pt; this.score+=o.D.pt; this.say('mess',{x:o.x,y:o.y,z:o.z,pt:o.D.pt}); } }
// 굴러다니는 물건의 움직임
roll(dt){
for(const o of this.stuff){ if(o.off||o.still) continue; o.hot=Math.max(0,o.hot-dt); const D=o.D, h=this.W.floor(o.x,o.z,o.y,.03); o.vy-=14*this.G*dt; o.x+=o.vx*dt; o.z+=o.vz*dt; o.y+=o.vy*dt; o.rx+=o.wx*dt; o.rz+=o.wz*dt; o.a+=o.wa*dt;
if(o.y<=h){ const v=-o.vy; o.y=h; if(D.smash&&v>2.6){ this.smash(o); continue; } if(v>1.1){ o.vy=v*D.b; if(v>1.8) this.say('hit',{x:o.x,y:o.y,z:o.z,snd:D.snd,v:v*.5}); } else o.vy=0; const k=Math.exp(-(D.roll?.55:4.5)*dt); o.vx*=k; o.vz*=k; if(D.roll){ o.wx=o.vz/D.r; o.wz=-o.vx/D.r; } else{ o.wx*=k; o.wz*=k; o.wa*=k; const f=Math.exp(-9*dt); o.rx*=f; o.rz*=f; } }
for(const b of this.W.near(o.x,o.z)){ if(o.y>=b[4]-.04||b[6]>o.y+D.r*1.4||!this.W.hit(b,o.x,o.z,D.r)) continue; const px=b[2]/2+D.r-Math.abs(o.x-b[0]), pz=b[3]/2+D.r-Math.abs(o.z-b[1]), v=Math.hypot(o.vx,o.vz); if(px<pz){ const s=Math.sign(o.x-b[0])||1; o.x+=s*px; if(o.vx*s<0) o.vx*=-D.b; } else{ const s=Math.sign(o.z-b[1])||1; o.z+=s*pz; if(o.vz*s<0) o.vz*=-D.b; } if(D.smash&&v>2.4){ this.smash(o); break; } }
o.x=clamp(o.x,this.W.x0+D.r,this.W.x1-D.r); o.z=clamp(o.z,this.W.z0+D.r,this.W.z1-D.r); if(Math.hypot(o.vx,o.vz)<.06&&o.vy===0&&o.y<=h+.01){ o.still=true; o.vx=o.vz=0; } }
}
// 주인이 던진 슬리퍼
fly(dt){ this.shots=this.shots.filter(s=>{ s.t+=dt; s.vy-=9*dt; s.x+=s.vx*dt; s.y+=s.vy*dt; s.z+=s.vz*dt; if(Math.hypot(s.x-this.x,s.z-this.z)<.42&&Math.abs(s.y-this.y-.25)<.45&&!this.hold){ this.say('bonk'); const l=Math.hypot(s.vx,s.vz)||1; this.vx=s.vx/l*2.6; this.vz=s.vz/l*2.6; this.vy=2.6; this.ground=false; this.air=1; this.cutted=true; this.drift=0; this.hang=null; this.drop(s.vx/l,s.vz/l); return false; } return s.t<2.5&&s.y>-.1; }); }
// 훔치기, 도망치기
goal(dt){
for(const o of this.items){ if(o.cool>0){ o.cool-=dt; o.ft+=dt; continue; } if(!o.got&&!this.hold&&Math.hypot(this.x-o.x,this.z-o.z)<.70&&Math.abs(this.y+.1-o.y)<.75){ const again=this.hot; o.got=true; this.got.push(o); this.say(again?'regrab':'steal',{name:o.name,n:1}); if(!again){ this.hot=true; this.score+=300; this.alarm=this.time; for(const m of this.men) m.robbed(); } } }
const e=this.W.map.exit; if(this.quota&&!this.hold&&Math.hypot(this.x-e[0],this.z-e[1])<e[2]&&this.y<.4) this.finish('escape');
}
grabbed(m){ if(this.hold||this.end||this.nitro>0) return; this.caught++; this.hold={m,t:HOLD.time,need:Math.ceil(HOLD.time*HOLD.rate[Math.min(HOLD.rate.length,this.caught)-1]),n:0}; this.vx=this.vz=this.vy=0; this.drift=0; this.hang=null; this.boost=0; this.say('caught',{need:this.hold.need,n:this.caught}); }
// 잡혔을 때: 점프를 연타하면 빠져나옴. 못 빠져나오면 끝
struggle(dt,press){
const h=this.hold, m=h.m; h.t-=dt; if(press){ h.n++; this.say('wiggle'); } this.x=m.x+Math.sin(m.a)*.42; this.z=m.z+Math.cos(m.a)*.42; this.y=m.y+m.K.carry; this.a=m.a+Math.PI;
if(h.n>=h.need){ this.hold=null; const a=m.a+(this.rng()<.5?1:-1)*1.9; this.a=this.cam=a; this.vx=Math.sin(a)*3.2; this.vz=Math.cos(a)*3.2; this.vy=2.4; this.ground=false; this.air=1; this.cutted=true; this.boost=.9; this.boostMul=1.25; m.set('stun'); m.t=2.2; for(const o of this.men) if(o!==m&&Math.hypot(o.x-this.x,o.z-this.z)<3){ o.set('stun'); o.t=1.3; } this.score+=30; this.say('free'); return; }
if(h.t<=0) this.finish('caught');
}
// 잡혀서 끝난 판을 그 자리에서 이어 감: 둘레 사람들을 얼어붙게 하고 살짝 튕겨 나옴. 훔친 것은 그대로
spare(){ const m=this.hold?.m; this.end=''; this.hold=null; this.caught=Math.min(this.caught,1); const a=(m?m.a:this.a)+1.9; this.a=this.cam=a; this.vx=Math.sin(a)*3.2; this.vz=Math.cos(a)*3.2; this.vy=2.4; this.ground=false; this.air=1; this.cutted=true; this.boost=1.4; this.boostMul=1.25; for(const o of this.men) if(o===m||Math.hypot(o.x-this.x,o.z-this.z)<7){ o.set('stun'); o.t=3; } this.say('free'); }
finish(how){ this.end=how; if(how==='escape'){ this.stars=1+(this.drops?0:1)+(this.time<=this.S.par?1:0); this.score+=Math.max(0,Math.round((this.S.par*1.5-this.time)*3))+(this.drops?0:300); } else this.stars=0; this.say('end',{how}); }
}
// 사람: 순찰 → 의심(?) → 추격(!) → 놓치면 수색
export class Man{
constructor(g,who,x,z,i,y=0){ Object.assign(this,{K:KIND[who]||KIND.owner,air:0,spin:0,va:0,bx:0,bz:0,g,who,x,z,y,i,a:0,v:0,state:'patrol',t:0,goal:null,path:null,plan:0,alert:0,seen:null,lost:0,hunt:0,rest:0,stop:0,scared:false,n:i*2,angry:false,anim:'walk',look:0,trip:0,throwT:0}); this.next(); }
// 부스터에 받혀 날아감: 떠서 빙글 돌다 떨어진 뒤 한동안 못 일어남
blow(x,z){ this.set('blown'); this.va=NITRO.up; this.air=.05; this.bx=x*NITRO.push; this.bz=z*NITRO.push; this.angry=true; this.v=0; }
blown(dt){ this.anim='trip'; this.va-=11*Math.max(.35,Math.min(1.8,this.g.G))*dt; this.air+=this.va*dt; this.spin-=9*dt; const l=Math.hypot(this.bx,this.bz)*dt; this.step(this.bx,this.bz,l); if(this.air<=0){ this.air=0; this.g.say('thud',{x:this.x,y:this.y+.2,z:this.z}); this.set('stun'); this.down=NITRO.down; this.t=NITRO.down; } }
set(s){ if(this.state===s) return; this.state=s; this.t=0; this.air=0; this.path=null; this.free=null; this.plan=0; this.scared=false; }
next(){ const p=this.g.W.map.patrol, g=this.g; this.n++; let q=p[Math.floor(g.rng()*p.length)]; if(g.rng()<.45){ const L=p.filter(v=>{ const d=Math.hypot(v[0]-g.x,v[1]-g.z); return d>4&&d<20; }); if(L.length) q=L[Math.floor(g.rng()*L.length)]; } this.goal=q; this.path=null; }
// 물건이 없어진 걸 알게 됨. 눈앞에서 훔치면 바로 추격
robbed(){ this.angry=true; this.tipT=1.2+this.g.rng()*2.5; if(this.sees()) this.spot(); }
// 훔친 뒤: 가끔 강아지가 있는 쪽을 알아채고 그리로 뛰어옴
hunch(dt){ if(!this.angry||this.state!=='patrol'&&this.state!=='search'&&this.state!=='check') return; if((this.tipT-=dt)>0) return; const g=this.g, [a,b]=HEIST.tip, k=a+(b-a)*(g.S.q||0); this.tipT=k*(.8+g.rng()*.5); const e=2.5; this.seen=[g.x+(g.rng()-.5)*e,g.z+(g.rng()-.5)*e,g.vx,g.vz,g.base]; if(!this.told){ this.told=1; g.say('missing',{x:this.x,y:this.y+2,z:this.z}); } this.goal2=null; this.path=null; this.set('search'); }
spot(){ if(this.state==='chase'||this.state==='stun'||this.state==='blown') return; this.set('chase'); this.hunt=0; this.g.say('spot',{x:this.x,y:this.y+2,z:this.z,i:this.i}); }
hear(x,z,r,y=0){ const d=Math.hypot(x-this.x,z-this.z)+Math.abs(y-this.y)*2; if(d>r||this.state==='chase'||this.state==='stun'||this.state==='blown'||this.state==='lunge') return; if(this.state!=='check') this.g.say('huh',{x:this.x,y:this.y+2,z:this.z}); this.set('check'); this.goal=[x,z,y]; this.stop=.45; }
// 강아지가 보이는지 (거리, 각도, 가구에 가려짐). 식탁 밑이나 상자 뒤는 안 보임
sees(){ const g=this.g, dx=g.x-this.x, dz=g.z-this.z, d=Math.hypot(dx,dz), far=(g.W.map.indoor?MAN.see:MAN.seeOut)*(g.mod.see||1)*(1+.30*(g.S.q||0)); if(d<1.1&&Math.abs(g.y-this.y)<2) return true; if(d>far*(this.state==='chase'?1.6:1)) return false; if(this.state!=='chase'&&Math.abs(wrap(Math.atan2(dx,dz)-this.a))>MAN.angle) return false; return g.W.clear(this.x,this.y+this.K.eye,this.z,g.x,g.y+.25,g.z); }
// 길을 따라 걷기. 도착하면 true
go(x,z,speed,dt,near=.35,y=0){
const W=this.g.W, f=this.free; if(f){ const q=Math.hypot(f[0]-this.x,f[1]-this.z), k=Math.min(1,Math.max(.6,this.v)*dt/(q||1)); this.x+=(f[0]-this.x)*k; this.z+=(f[1]-this.z)*k; if(k>=1){ this.free=null; this.path=null; } return false; } this.plan-=dt; if(!this.path||this.plan<=0){ this.plan=this.state==='chase'?.28:1.6; this.path=W.straight(this.x,this.z,x,z,this.y,y)?[[x,z,y]]:W.path(this.x,this.z,x,z,this.y,y); if(!this.path) return true; }
let p=this.path[0], d=Math.hypot(p[0]-this.x,p[1]-this.z); while(this.path.length>1&&d<.3){ this.path.shift(); p=this.path[0]; d=Math.hypot(p[0]-this.x,p[1]-this.z); } if(this.path.length===1&&d<near){ this.v*=Math.exp(-8*dt); return true; }
const w=Math.atan2(p[0]-this.x,p[1]-this.z), diff=wrap(w-this.a), rate=this.state==='chase'?6.2:4.5; this.a=wrap(this.a+clamp(diff,-rate*dt,rate*dt)); const want=speed*Math.max(.18,Math.cos(Math.min(1.45,Math.abs(diff)))); this.v+=clamp(want-this.v,-6*dt,4*dt); const ox=this.x, oz=this.z, l=this.v*dt; this.step(Math.sin(w)*.65+Math.sin(this.a)*.35,Math.cos(w)*.65+Math.cos(this.a)*.35,l);
// 모서리에 걸려 제자리걸음이면 다음 길목으로 곧장 옮겨 빠져나옴
if(this.v>.2&&Math.hypot(this.x-ox,this.z-oz)<l*.3) this.jam=(this.jam||0)+dt; else this.jam=Math.max(0,(this.jam||0)-dt); if(this.jam>.4){ this.jam=0; this.free=p; } return false;
}
// 한 걸음 (벽에 막히면 미끄러짐)
step(dx,dz,l){ const W=this.g.W, k=l/(Math.hypot(dx,dz)||1), nx=this.x+dx*k, nz=this.z+dz*k, c=W.idx(this.x,this.z,this.y); if(W.move(c,nx,nz)>=0){ this.x=nx; this.z=nz; } else if(W.move(c,nx,this.z)>=0) this.x=nx; else if(W.move(c,this.x,nz)>=0) this.z=nz; else if(!W.walk[c]){ const s=W.snap(this.x,this.z,this.y); if(s>=0){ const [a,b]=W.at(s), d=Math.hypot(a-this.x,b-this.z)||1; this.x+=(a-this.x)/d*Math.min(d,l+.02); this.z+=(b-this.z)/d*Math.min(d,l+.02); } } }
update(dt){
const g=this.g, H=g.S.hard*this.K.speed*(g.W.map.pace||1)*(g.hot?HEIST.hot*(g.W.map.indoor?1:HEIST.open):HEIST.calm), up=Math.abs(g.base-this.y), d=Math.hypot(g.x-this.x,g.z-this.z)+(up>1?up*1.5:0); this.y+=(g.W.base(this.x,this.z,this.y)-this.y)*Math.min(1,dt*12); this.t+=this.state==='stun'?0:dt; if(g.hold){ if(g.hold.m===this){ this.v=0; this.anim='hold'; } else{ this.v*=Math.exp(-5*dt); this.anim='angry'; } return; }
for(const o of this.g.men) if(o!==this){ const x=this.x-o.x, z=this.z-o.z, q=Math.hypot(x,z); if(q<.7&&q>.01&&Math.abs(this.y-o.y)<1) this.step(x,z,(.7-q)*4*dt); }
if(this.state==='blown'){ this.blown(dt); return; } this.down=Math.max(0,(this.down||0)-dt); this.spin=this.down>.5?-Math.PI/2*Math.min(1,(this.down-.5)*3):0; const eye=this.state!=='stun'&&this.sees(); if(eye) this.seen=[g.x,g.z,g.vx,g.vz,g.base];
// 날아온 물건이나 미끄러운 바닥에 넘어질 뻔함
this.trip-=dt; if(this.trip<=0&&this.state!=='stun'){ const o=g.stuff.find(o=>!o.off&&Math.abs(o.y-this.y)<.9&&Math.hypot(o.x-this.x,o.z-this.z)<o.D.r+.26&&(o.hot>0&&Math.hypot(o.vx,o.vz)>1.6||this.v>1.6&&o.D.r<.36)); if(o){ const p=Math.max(1.5,this.v*.8); o.vx+=Math.sin(this.a)*p; o.vz+=Math.cos(this.a)*p; o.vy=1.4; g.wreck(o,p); this.fall(); } else if(this.v>1.4&&(g.W.map.slick||[]).some(q=>((this.x-q[0])/q[2])**2+((this.z-q[1])/q[3])**2<.7)) this.fall(); }
if(this.knowT>0&&(this.knowT-=dt)<=0&&this.state==='patrol'){ g.say('missing',{x:this.x,y:this.y+2,z:this.z}); this.set('search'); this.seen=null; }
if(this.state!=='chase'&&this.state!=='stun'&&this.state!=='lunge'){ this.alert=clamp(this.alert+(eye?dt*(this.angry?2.6:HEIST.watch)*(1.6-d/(g.W.map.indoor?MAN.see:MAN.seeOut)):-dt*.35),0,1); if(this.alert>=1||eye&&this.angry&&d<2) this.spot(); }
this.hunch(dt); this[this.state](dt,d,eye,H);
}
fall(){ this.set('stun'); this.t=MAN.stun; this.trip=5; this.v*=.4; this.g.score+=25; this.g.say('trip',{x:this.x,y:this.y+1.2,z:this.z}); }
patrol(dt,d,eye){ if(this.stop>0){ this.stop-=dt; this.v*=Math.exp(-7*dt); this.anim='look'; if(eye) this.face(dt,2.5); if(this.stop<=0) this.next(); return; } this.anim='walk'; if(this.go(this.goal[0],this.goal[1],MAN.walk*1.35,dt,.35,this.goal[2])) this.stop=1.2+this.g.rng()*1.8; }
check(dt,d,eye){ if(this.stop>0){ this.stop-=dt; this.v*=Math.exp(-7*dt); this.anim='look'; const w=Math.atan2(this.goal[0]-this.x,this.goal[1]-this.z); this.a=wrap(this.a+clamp(wrap(w-this.a),-5*dt,5*dt)); return; } this.anim='walk'; if(this.go(this.goal[0],this.goal[1],MAN.walk*1.7,dt,.9,this.goal[2])||this.t>9){ this.set('patrol'); this.stop=2.4; } }
chase(dt,d,eye,H){
const g=this.g; this.hunt+=dt; this.anim='jog'; if(eye) this.lost=0; else if((this.lost+=dt)>MAN.lose){ this.set('search'); g.say('lost',{x:this.x,y:this.y+2,z:this.z}); return; }
if(this.rest>0){ this.rest-=dt; this.anim='look'; this.v*=Math.exp(-6*dt); this.face(dt,5); if(this.rest<=0) this.hunt=0; return; } if(this.hunt>MAN.tire*(1+.45*(g.S.q||0))*(g.mod.tire||1)&&d>2.5){ this.rest=MAN.rest*(1-.40*(g.S.q||0)); g.say('tired',{x:this.x,y:this.y+2,z:this.z}); return; }
if(g.y-g.base>this.K.high&&d<4.2){ this.anim='angry'; this.v*=Math.exp(-6*dt); this.face(dt,6); this.throwT+=dt; if(this.throwT>1.9&&this.K.throws){ this.throwT=.2; const T=Math.max(.32,d/9), dy=g.y+.25-1.5-this.y; g.shots.push({x:this.x,y:this.y+1.5,z:this.z,vx:(g.x+g.vx*T*.5-this.x)/T,vz:(g.z+g.vz*T*.5-this.z)/T,vy:dy/T+4.5*T,t:0,kind:this.K.throws}); g.say('throw',{x:this.x,y:this.y+1.6,z:this.z}); } if(d>1.6) this.go(g.x,g.z,1.3,dt,1.4,g.base); return; } this.throwT=0;
const lead=clamp(d/6,0,.55), s=(d>8?MAN.far:d<2.4?MAN.near:MAN.run)*H; this.go(g.x+g.vx*lead,g.z+g.vz*lead,s,dt,.2,g.base); if(d<MAN.lunge&&eye&&Math.abs(wrap(Math.atan2(g.x-this.x,g.z-this.z)-this.a))<.7&&Math.abs(g.y-this.y)<this.K.high){ this.set('lunge'); this.dash=[Math.sin(this.a),Math.cos(this.a)]; g.say('lunge',{x:this.x,y:this.y+1.5,z:this.z}); }
}
// 덮치기: 잠깐 앞으로 몸을 던짐. 피하면 휘청해서 도망칠 틈이 생김
lunge(dt,d){ const g=this.g; this.anim='grab'; const q=this.t/MAN.lungeTime; if(q<.3){ this.face(dt,5); this.dash=[Math.sin(this.a),Math.cos(this.a)]; } this.v=q<.3?1.8:q<.8?3.6:1; this.step(this.dash[0],this.dash[1],this.v*dt); if(q>.18&&q<.95&&d<MAN.grab&&Math.abs(g.y-this.y)<this.K.high&&!g.hold){ this.set('chase'); g.grabbed(this); return; } if(q>=1){ if(d<1.7&&g.close<=0){ g.close=1.5; g.score+=20; g.style++; g.say('dodge'); } this.set('stun'); this.t=.72; } }
face(dt,r){ const g=this.g, w=Math.atan2(g.x-this.x,g.z-this.z); this.a=wrap(this.a+clamp(wrap(w-this.a),-r*dt,r*dt)); }
// 짖는 소리에 놀라 뒤로 펄쩍 뛰었다가, 크게 놀랐으면 엉덩방아
startle(dt){ if(this.air<=0) return; this.va-=11*Math.max(.35,Math.min(1.8,this.g.G))*dt; this.air+=this.va*dt; this.step(this.bx,this.bz,1.3*dt); if(this.air<=0){ this.air=0; if(this.flop){ this.flop=false; this.down=Math.min(1.25,this.t-.3); this.g.say('thud',{x:this.x,y:this.y+.2,z:this.z}); } } }
stun(dt){ if(this.scared) this.startle(dt); this.t-=dt; this.v*=Math.exp(-5*dt); this.anim='trip'; if(this.t<=0) this.set(this.angry?'chase':'patrol'),this.lost=0,this.hunt=0; }
// 수색: 마지막으로 본 곳과 그 앞을 살핀 뒤, 가까운 순찰 자리 두 곳을 뒤짐
search(dt){
if(!this.goal2){ const s=this.seen, L=this.g.W.map.patrol, Y=s?s[4]:this.y, far=p=>Math.hypot(p[0]-(s?s[0]:this.x),p[1]-(s?s[1]:this.z))+(Math.abs((p[2]||0)-Y)>1?9:0), by=[...L].sort((a,b)=>far(a)-far(b)); this.goal2=[...(s?[[s[0]+s[2]*.6,s[1]+s[3]*.6,s[4]]]:[]),...by.slice(0,3)]; this.stop=0; }
if(this.stop>0){ this.stop-=dt; this.v*=Math.exp(-7*dt); this.anim='look'; this.a=wrap(this.a+Math.sin(this.t*1.7)*1.5*dt); return; } if(!this.goal2.length){ this.goal2=null; this.set('patrol'); this.next(); return; } this.anim='jog'; const p=this.goal2[0]; if(this.go(p[0],p[1],this.g.hot?2.35:1.7,dt,.6,p[2])){ this.goal2.shift(); this.stop=1.5; this.path=null; }
if(this.state!=='search') this.goal2=null;
}
}
