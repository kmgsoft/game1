// 개판 5분 전: 규칙만. 화면 없이도 돌아감 (시험용 로봇이 수백 판 돌림)
// 스타 랜덤 타워 디펜스와 같은 규칙: 같은 타워 둘 → 다음 등급 아무거나, 세 편 업그레이드(한 단계 +10%, 100까지), 가스 뽑기 20~120, 개인 미션, 보스, 퀘스트, 50라운드
export const GR=['일반','희귀','영웅','전설','신'],GC=['#eef3fa','#2fb6ff','#a855ff','#ff8a1f','#3fe060'],TOP=4;
export const TEAM=[['앙앙단','고양이 · 쿠미 · 보드리'],['으르렁단','호랑이 · 사자 · 독수리'],['묵직단','판다 · 펭귄 · 코끼리 · 기린']];
const NAME={cat:["고양이", "센 고양이", "건물주 고양이", "빌딩 부자 고양이", "로봇청소기 대왕 고양이"],
kumi:["쿠미", "센 쿠미", "배달 쿠미", "총알배달 쿠미", "지옥에서 온 쿠미"],
bodri:["보드리", "센 보드리", "경비원 보드리", "경비대장 보드리", "로켓 보드리"],
tiger:["호랑이", "센 호랑이", "호랑이 선생님", "호랑이 교장 선생님", "곶감 무서운 호랑이"],
lion:["사자", "센 사자", "파마한 사자", "미용실 VIP 사자", "사자! 증권왕"],
eagle:["독수리", "센 독수리", "가발 독수리", "맞춤 가발 독수리", "독수리 타법"],
panda:["판다", "센 판다", "헬스장 판다", "관장님 판다", "뭐든 다 판다"],
penguin:["펭귄", "센 펭귄", "회사원 펭귄", "부장님 펭귄", "걸어다니는 냉장고"],
elephant:["코끼리", "센 코끼리", "소방관 코끼리", "소방서장 코끼리", "변기 코끼리"],
giraffe:["기린", "센 기린", "목 디스크 기린", "목 보호대 기린", "크레인 기린"]};
// 피해 종류 × 몸집: 일반은 그대로, 폭발은 작은 놈에게 절반, 진동은 큰 놈에게 4분의 1
export const TYPE=[['일반',[1,1,1]],['폭발',[.5,.75,1]],['진동',[1,.5,.25]]],SIZE=['소형','중형','대형'];
// 타워 41종. [동물, 피해 종류, 공격력, 공속(초), 사거리, 공격 방식, 값, 설명]. 사거리 2 = 한 칸
// 방식: one=한 놈, multi=값 마리 동시에, splash=값 거리까지 번짐(100·50·25%), bounce=값 번 튕김(3분의 1씩), line=일직선(값=굵기), wild=값 발을 아무 데나
const T=[[
['kumi',0,36,.6,5,'one',0,'총알처럼 바로 맞음. 안 새는 피해'],['bodri',2,60,1.4,6,'one',0,'느리게 날아가 헛방이 많음'],['cat',1,56,1.3,6,'one',0,'날아가는 공격. 약한 편'],['eagle',0,42,.85,6,'bounce',3,'세 번 튕김. 줄줄이 올 때 좋음'],['tiger',1,54,1.25,5,'one',0,'약한 편'],['panda',0,70,.9,3,'one',0,'일반 중 제일 셈. 대신 코앞만 때림'],['penguin',1,58,1.3,7,'one',0,'약한 편'],['giraffe',1,52,1.2,8,'one',0,'멀리 닿지만 약함']],[
['kumi',2,150,1,4,'line',.7,'불길이 한 줄로 뻗음'],['cat',1,190,1.8,13,'splash',1.6,'제일 멀리 닿지만 약함'],['bodri',1,210,1.3,10,'one',0,'멀리서 한 방'],['lion',0,120,1,7,'splash',2,'둘레로 번짐'],['tiger',0,62,.6,5,'one',0,'희귀 중 꼴찌'],['giraffe',0,100,.5,7,'one',0,'희귀 중 제일 셈'],['panda',0,250,1.3,4,'splash',1.5,'여럿 벨 때 좋고 보스에 약함'],['elephant',0,150,.95,5,'splash',2,'넓게 튐']],[
['bodri',0,330,.5,5,'splash',1,'영웅 중 최고. 가운데 두면 네 방향을 다 때림'],['kumi',1,520,1.2,10,'one',0,'멀리 닿지만 헛방이 있음'],['cat',0,430,1,7,'splash',1.4,'폭탄 두 발'],['lion',1,350,1.1,7,'one',0,'영웅 중 꼴찌',{slow:.15}],['tiger',0,380,.9,6,'line',.8,'한 줄로 쓸어버림'],['penguin',1,400,.95,8,'one',0,'맞으면 느려짐',{slow:.3}],['giraffe',2,170,.3,6,'splash',1.6,'빠르게 번지는 공격'],['panda',1,640,1.3,8,'one',0,'묵직한 한 방']],[
['cat',2,960,.5,7.2,'one',0,'기본 피해가 높아 초반에 좋음'],['bodri',0,460,.35,7.2,'wild',2,'넓게 쏟아부음. 줄 정리 최강'],['eagle',0,666,1,10.8,'multi',3,'한 번에 세 놈'],['tiger',0,207,.1,6,'one',0,'전설 중 피해가 제일 큼'],['lion',1,500,.35,7.2,'one',0,'빨라서 새는 게 적음'],['penguin',0,840,.5,9.6,'splash',1.5,'줄도 보스도 되는 유일한 전설'],['panda',1,1670,1,7.2,'one',0,'보스에 셈'],['elephant',0,1015,.8,7.2,'one',0,'전설 중 꼴찌. 세우면 광물 100',{cash:100}]],[
['cat',0,2700,.8,7.2,'splash',3,'세 칸 넓이로 번짐'],['bodri',1,2500,.5,7.2,'one',0,'보스 잡이. 맞으면 느려짐',{slow:.4}],['kumi',0,600,.1,10.8,'multi',1,'쉬지 않고 쏨. 1초 6000'],['lion',0,1406,.5,10.8,'line',1.1,'가시가 한 줄로 솟음'],['eagle',0,1700,.3,7.2,'one',0,'한 놈 녹이기 최강'],['tiger',0,1750,.35,5.4,'splash',1.4,'가운데 자리면 줄을 압도'],['penguin',0,650,.1667,7.2,'splash',1.5,'세 발씩 번지는 공격'],['panda',0,2800,.7,8.4,'one',0,'2% 확률로 분신. 분신마다 피해 두 배',{clone:.02}],['elephant',0,225,.2,13.2,'wild',4,'제일 멀리. 여기저기 흩어져서 약함']]];
export const CELL=2,UNITS={},BY=[]; T.forEach((L,g)=>BY.push(L.map(([a,ty,dmg,cd,rg,mode,v,d,o={}])=>{ const k=a+'.'+g,t='cat kumi bodri'.includes(a)?0:'tiger lion eagle'.includes(a)?1:2; UNITS[k]={k,a,g,t,ty,dmg,cd,rg,r:rg/CELL,mode,v,rad:mode==='splash'?v/CELL:.5,n:NAME[a][g],d,fg:[0,1,2,3,4][g],...o}; return k; })));
export const KIND=Object.keys(NAME);
export const MOBS={cuke:{n:'오이',sp:1,hp:1},soap:{n:'미끌 비누',sp:1.45,hp:.7},clip:{n:'발톱깎이',sp:1.05,hp:1.15,df:8},cone:{n:'넥카라',sp:.85,hp:1.6,df:14},alarm:{n:'알람시계',sp:1.25,hp:.95},dryer:{n:'드라이기',sp:1.1,hp:1.25},scale:{n:'체중계',sp:.7,hp:2.3,df:26},pill:{n:'가루약',sp:1.3,hp:.9},brush:{n:'칫솔',sp:1.15,hp:1.1},leash:{n:'산책 끝',sp:1,hp:1.3},b_vac:{n:'대왕 청소기',boss:1},b_bath:{n:'목욕 시간',boss:1},b_syr:{n:'왕주사기',boss:1},b_vet:{n:'동물병원 가는 가방',boss:1}};
// 난이도 = 적 체력 배수
export const DIFF=[{k:0,n:'300%',d:'처음엔 이거',hp:3,life:30,w:50},{k:1,n:'400%',d:'보통',hp:4,life:30,w:50},{k:2,n:'500%',d:'고수',hp:5,life:30,w:50},{k:3,n:'지옥',d:'500% 목숨 5',hp:5,life:5,w:50}];
export const ROUND=45,MANY=30,COST=100,PAY=300;
// 지도: 가운데 2×2를 중심으로 터 아홉. 길은 왼쪽 위로 들어와 가운데를 네 번 지나 왼쪽 위로 나감. [왼, 위, 가로, 세로] 칸
export const PLOT=[[-1,-1,2,2],[-1,-6,2,4],[-1,2,2,4],[-6,-1,4,2],[2,-1,4,2],[-5,-6,3,4],[2,-5,3,3],[2,2,3,3],[-5,2,3,3]],MW=12.2,MH=12.2;
export const TURN=[[-5.5,-7],[-5.5,-1.5],[5.5,-1.5],[5.5,-5.5],[1.5,-5.5],[1.5,5.5],[5.5,5.5],[5.5,1.5],[-5.5,1.5],[-5.5,5.5],[-1.5,5.5],[-1.5,-7]];
const ST=.1,WAY=(()=>{ const P=[],r=.4; for(let i=0;i<TURN.length-1;i++){ const [ax,ay]=TURN[i],[bx,by]=TURN[i+1],l=Math.hypot(bx-ax,by-ay),dx=(bx-ax)/l,dy=(by-ay)/l,s=i?r:0,e=i<TURN.length-2?l-r:l; for(let q=s;q<e;q+=.05) P.push([ax+dx*q,ay+dy*q]); if(i<TURN.length-2){ const [cx,cy]=TURN[i+2],m=Math.hypot(cx-bx,cy-by),ex=(cx-bx)/m,ey=(cy-by)/m; for(let k=0;k<1;k+=.07){ const a=(1-k)*(1-k),c=k*k,b=1-a-c; P.push([(bx-dx*r)*a+bx*b+(bx+ex*r)*c,(by-dy*r)*a+by*b+(by+ey*r)*c]); } } }
  const O=[P[0]]; let need=ST; for(let i=1;i<P.length;i++){ let [ax,ay]=P[i-1]; const [bx,by]=P[i]; let l=Math.hypot(bx-ax,by-ay); while(l>=need){ ax+=(bx-ax)*need/l; ay+=(by-ay)*need/l; O.push([ax,ay]); l=Math.hypot(bx-ax,by-ay); need=ST; } need-=l; } return O; })();
export const LEN=(WAY.length-1)*ST;
export function at(s){ const q=Math.max(0,Math.min(WAY.length-1.001,s/ST)),i=q|0,k=q-i,a=WAY[i],b=WAY[i+1]; return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]; }
export const CELLS=PLOT.flatMap(([x,y,w,h])=>Array.from({length:w*h},(_,i)=>[x+.5+i%w,y+.5+(i/w|0)])),N=CELLS.length,cell=i=>CELLS[i];
// 자리 값: 사거리 안에 드는 길이. 짧은 사거리 기준
export const VAL=CELLS.map(([x,y])=>WAY.reduce((n,p)=>n+(Math.hypot(p[0]-x,p[1]-y)<2.9?ST:0)+(Math.hypot(p[0]-x,p[1]-y)<3.7?ST*.4:0),0));
const ORDER=[...VAL.keys()].sort((a,b)=>VAL[b]-VAL[a]);
export const rng=seed=>{ let a=seed>>>0; return()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; }; };
export const UPMAX=100,UPW=.10,upCost=l=>10+2*l;
// 개인 미션: [이름, 모습, 체력, 광물]. 5분마다. 놓치면 목숨 1
export const MISSION=[['길 잃은 청소기','b_vac',3000,100],['화난 목욕탕','b_bath',30000,200],['왕주사기 두목','b_syr',175000,500]],MCD=300;
// 퀘스트: [이름, 설명, 광물, 가스, 뼈다귀, 다 됐는지(판, 등급별 수, 등급별 종류 수)]
const Q=(n,d,m,g,b,f)=>({n,d,m,g,b,f});
export const QUEST=[Q('편식 금지','일반 8종 모두',300,0,0,(s,c,k)=>k[0]>=8),Q('파란 도감','희귀 8종 모두',500,0,0,(s,c,k)=>k[1]>=8),Q('언럭키 세븐','영웅 7마리',300,0,0,(s,c)=>c[2]>=7),Q('보라 도감','영웅 8종 모두',0,0,2,(s,c,k)=>k[2]>=8),Q('불운도 운','전설 6마리',300,0,0,(s,c)=>c[3]>=6),Q('신들의 모임','신 5마리',500,0,0,(s,c)=>c[4]>=5),Q('삼파전','세 편의 신 하나씩',0,0,1,s=>new Set(s.cells.filter(c=>c&&UNITS[c.k].g===4).map(c=>UNITS[c.k].t)).size>2),Q('지옥문 앞','목숨 5 이하',200,100,0,s=>s.D.life>5&&s.life<=5),Q('7분 버티기','',200,0,0,s=>s.t>=420),Q('12분 버티기','',300,0,0,s=>s.t>=720),Q('18분 버티기','',0,0,2,s=>s.t>=1080),Q('750킬','',0,0,2,s=>s.kills>=750)];
export class Side{
  constructor(seed,diff){ this.R=rng(seed); this.D=diff; this.cells=Array(N).fill(null); this.mobs=[]; this.gold=400; this.gas=0; this.bone=0; this.life=diff.life; this.n=0; this.mc=0; this.up=[0,0,0]; this.ev=[]; this.t=0; this.id=1; this.kills=0; this.made={}; this.leak=0; this.done=QUEST.map(()=>0); this.qt=0; }
  say(k,o={}){ this.ev.push({k,...o}); if(this.ev.length>500) this.ev.shift(); }
  any(g){ const L=BY[g]; return L[this.R()*L.length|0]; }
  // 좋은 빈 자리. 사거리가 짧을수록 가운데로
  spot(){ const i=ORDER.find(i=>!this.cells[i]); return i==null?-1:i; }
  give(k,i,dm=0){ if(i==null||i<0||this.cells[i]) i=this.spot(); if(i<0) return -1; this.cells[i]={k,cd:0,dm,cl:0,ct:0}; this.say('in',{i,u:k}); if(UNITS[k].cash) this.gold+=UNITS[k].cash; return i; }
  // 광물 100 → 일반 타워 아무거나
  summon(i){ if(this.gold<COST) return 'gold'; if(this.spot()<0) return 'full'; this.gold-=COST; this.n++; const k=this.any(0); this.give(k,i); return k; }
  mate(i){ const c=this.cells[i]; if(!c||UNITS[c.k].g>=TOP) return -1; return this.cells.findIndex((q,j)=>q&&j!==i&&q.k===c.k); }
  // 똑같은 둘 → i 자리에 다음 등급 아무거나
  merge(i,j){ const a=this.cells[i],b=this.cells[j]; if(!a||!b||i===j||a.k!==b.k) return false; const g=UNITS[a.k].g; if(g>=TOP) return false; const k=this.any(g+1); this.cells[i]=this.cells[j]=null; this.give(k,i); this.say('merge',{i,j,u:k}); if(g+1===TOP){ this.made[k]=(this.made[k]||0)+1; this.say('myth',{i,u:k}); } else if(g+1>=3) this.say('wow',{u:k}); return k; }
  one(top=TOP){ for(let g=0;g<top;g++) for(const i of ORDER) if(this.cells[i]&&UNITS[this.cells[i].k].g===g){ const j=this.mate(i); if(j>=0) return this.merge(i,j); } return false; }
  get twins(){ const h={}; let n=0; for(const c of this.cells) if(c) h[c.k]=(h[c.k]||0)+1; for(const k in h) if(UNITS[k].g<TOP) n+=h[k]>>1; return n; }
  // 팔기: 들어간 광물의 절반. 신은 못 팖
  price(i){ return [50,100,200,400,0][UNITS[this.cells[i].k].g]; }
  sell(i){ const c=this.cells[i]; if(!c||UNITS[c.k].g===TOP) return false; const a=this.price(i); this.gold+=a; this.cells[i]=null; this.say('sell',{i,a}); return true; }
  swap(a,b){ if(a===b) return; [this.cells[a],this.cells[b]]=[this.cells[b],this.cells[a]]; }
  // 광물 100 → 가스 20~120 (열 단위). n=한꺼번에 몇 번
  pump(n=1){ if(this.gold<100*n) return false; this.gold-=100*n; let g=0; for(let i=0;i<n;i++) g+=(2+(this.R()*11|0))*10; this.gas+=g; this.say('gas',{g}); return g; }
  // 뼈다귀 하나: 0=가스 300, 1=광물 400, 2=광물 100 더 내고 원하는 영웅
  trade(t,k){ if(this.bone<1) return false; if(t===2){ if(this.gold<100||this.spot()<0||UNITS[k]?.g!==2) return false; this.gold-=100; this.give(k); this.say('wow',{u:k}); } else if(t) this.gold+=400; else this.gas+=300; this.bone--; return true; }
  upg(t){ const c=upCost(this.up[t]); if(this.gas<c||this.up[t]>=UPMAX) return false; this.gas-=c; this.up[t]++; this.say('up',{t}); return true; }
  mission(t){ if(this.mc>0) return false; this.mc=MCD; this.spawn(MISSION[t][1],MISSION[t][2],t*2,1,2); this.mobs.at(-1).ms=t+1; this.say('ms',{t,s:0}); return true; }
  spawn(k,hp,df,boss,sz=0,sp=1.45){ this.mobs.push({id:this.id++,k,hp,max:hp,df,sz,sp:sp*(boss?.72:1),s:0,o:(this.R()-.5)*.34,slow:0,st:0,boss,x:TURN[0][0],y:TURN[0][1],f:0,fl:1}); }
  // 스타 피해 공식: (공격력 − 방어력) × 종류별 배수, 아무리 적어도 0.5
  hurt(e,d,u,src){ if(e.hp<=0) return; d=Math.max(.5,(d-e.df)*TYPE[u.ty][1][e.sz]); if(src) src.dm+=Math.min(d,e.hp); e.hp-=d; e.f=.1; if(u.slow){ e.slow=Math.max(e.st>0?e.slow:0,u.slow*(e.boss?.5:1)); e.st=2; } this.say('hit',{x:e.x,y:e.y,d,u:u.k}); if(e.hp>0) return; this.kills++; if(e.ms){ this.gold+=MISSION[e.ms-1][3]; this.say('ms',{t:e.ms-1,s:1,x:e.x,y:e.y}); } else if(e.boss){ this.bone++; this.say('bosskill',{x:e.x,y:e.y}); } this.say('die',{x:e.x,y:e.y,m:e.k,boss:e.boss}); }
  power(u){ return u.dmg*(1+UPW*this.up[u.t]); }
  step(dt){
    this.t+=dt; this.mc=Math.max(0,this.mc-dt); if((this.qt-=dt)<=0){ this.qt=.5; this.quests(); }
    for(const e of this.mobs){ e.f=Math.max(0,e.f-dt); if(e.st>0) e.st-=dt; e.s+=e.sp*(e.st>0?1-e.slow:1)*dt; const p=at(e.s),q=at(e.s+.05),dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1; e.x=p[0]-dy/l*e.o; e.y=p[1]+dx/l*e.o; if(Math.abs(dx)>.01) e.fl=dx<0?-1:1; if(e.s>=LEN-.05&&e.hp>0){ const n=e.boss&&!e.ms?10:1; e.hp=0; this.life=Math.max(0,this.life-n); this.leak++; this.say('leak',{n,ms:e.ms}); if(e.ms) this.say('ms',{t:e.ms-1,s:2}); } }
    this.cells.forEach((c,i)=>{ if(!c) return; if(c.ct>0&&(c.ct-=dt)<=0) c.cl=0; if((c.cd-=dt)>0) return; const u=UNITS[c.k],[x,y]=CELLS[i]; let t=null; for(const e of this.mobs) if(e.hp>0&&e.s>.8&&(!t||e.s>t.s)&&Math.hypot(e.x-x,e.y-y)<=u.r) t=e; if(!t){ c.cd=0; return; } c.cd+=u.cd; if(c.cd<0) c.cd=0; this.attack(u,i,c,x,y,t); });
    if(this.mobs.some(e=>e.hp<=0)) this.mobs=this.mobs.filter(e=>e.hp>0);
  }
  attack(u,i,c,x,y,t){ const d=this.power(u)*(1+c.cl),L=()=>this.mobs.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<=u.r); this.say('atk',{i,u:u.k,x:t.x,y:t.y}); if(u.clone&&this.R()<u.clone&&c.cl<3){ c.cl++; c.ct=12; this.say('clone',{i}); }
    if(u.mode==='splash'){ const v=u.v/CELL; for(const e of this.mobs) if(e.hp>0){ const q=e===t?0:Math.hypot(e.x-t.x,e.y-t.y); if(q<=v) this.hurt(e,d*(q<=v/3?1:q<=v*2/3?.5:.25),u,c); } }
    else if(u.mode==='line'){ const a=t.x-x,b=t.y-y,l=Math.hypot(a,b)||1; for(const e of L()){ const p=((e.x-x)*a+(e.y-y)*b)/l,q=Math.abs((e.x-x)*b-(e.y-y)*a)/l; if(p>-.1&&q<u.v/2) this.hurt(e,d,u,c); } }
    else if(u.mode==='multi') L().sort((a,b)=>b.s-a.s).slice(0,u.v).forEach(e=>this.hurt(e,d,u,c));
    else if(u.mode==='wild'){ const A=L(); for(let n=0;n<u.v;n++) this.hurt(A[this.R()*A.length|0]||t,d,u,c); }
    else if(u.mode==='bounce'){ const P=[],S=new Set(); let f=t,k=1; for(let n=0;n<u.v&&f;n++){ P.push([f.x,f.y]); S.add(f); this.hurt(f,d*k,u,c); k/=3; let b=null,bd=1.6; for(const e of this.mobs) if(e.hp>0&&!S.has(e)){ const q=Math.hypot(e.x-f.x,e.y-f.y); if(q<bd){ bd=q; b=e; } } f=b; } this.say('chain',{i,u:u.k,p:P}); }
    else this.hurt(t,d,u,c); }
  // 퀘스트 다 됐는지 보기
  quests(){ const c=[0,0,0,0,0],S=c.map(()=>new Set()); for(const q of this.cells) if(q){ const g=UNITS[q.k].g; c[g]++; S[g].add(q.k); } this.cnt=c; this.kin=S.map(x=>x.size); QUEST.forEach((q,i)=>{ if(this.done[i]||!q.f(this,c,this.kin)) return; this.done[i]=1; const m=i===0&&this.w>10?500:q.m; this.gold+=m; this.gas+=q.g; this.bone+=q.b; this.say('quest',{i,m,g:q.g,b:q.b}); }); }
}
const POOL=['cuke','soap','clip','alarm','pill','brush','dryer','cone','leash','scale'],SZ=[0,0,1,0,0,1,1,2,1,2],SP=[1,1.15,1,1.1,1.2,1,1,.9,1,.8],BO=['b_vac','b_bath','b_syr','b_vet','b_vac'];
// 전체 진행: 45초마다 서른 마리, 열 판마다 보스. 목숨이 다하면 끝
export class Match{
  constructor(diff,side,seed=1){ this.D=diff; this.s=side; this.w=0; this.t=20; this.q=[]; this.over=null; this.ev=[]; }
  hp(w){ return HP(w)*this.D.hp; }
  boss(w){ return w%10===0; }
  arm(w){ return w*.5+Math.max(0,w-25)*1.5; }
  start(w){ this.w=this.s.w=w; const b=this.boss(w),k=(w-1)%10; this.t=ROUND; if(b) this.q.push([.5,BO[(w/10-1)%5],this.hp(w)*BOSSX,this.arm(w),1,2,1.45]); else for(let i=0;i<MANY;i++) this.q.push([.3+i*.8,POOL[k],this.hp(w),this.arm(w),0,SZ[k],1.45*SP[k]]); if(w>1) this.s.gold+=PAY; this.ev.push({k:'wave',w,b,m:b?BO[(w/10-1)%5]:POOL[k],sz:b?2:SZ[k]}); }
  get can(){ return !this.over&&!this.q.length&&this.w<this.D.w&&this.t>1&&!this.s.mobs.some(e=>e.boss&&!e.ms); }
  rush(){ if(!this.can) return false; this.t=0; return true; }
  step(dt){
    if(this.over||this.pause) return; this.t-=dt; for(const q of this.q) q[0]-=dt; this.q=this.q.filter(([a,...p])=>{ if(a>0) return true; this.s.spawn(...p); return false; }); this.s.step(dt); if(this.s.life<=0){ this.over='life'; return; }
    if(this.w>=this.D.w){ if(!this.q.length&&!this.s.mobs.some(e=>!e.ms)) this.over='win'; return; } if(this.t<=0) this.start(this.w+1); }
}
export const BOSSX=26,HP=w=>31*Math.pow(1.145,w-1)*(1+.03*w);
// 대신 두는 로봇. skill 0~1: 낮으면 굼뜨게 둠
export class Brain{
  constructor(side,skill=1,seed=7){ this.s=side; this.k=skill; this.R=rng(seed); this.t=0; }
  step(dt,w){ this.t-=dt; if(this.t>0) return; const s=this.s,k=this.k; this.t=.3+(1-k)*2.5*this.R(); const C=s.cells.map((c,i)=>c&&[i,UNITS[c.k]]).filter(Boolean),n=C.length;
    // 처음엔 일반을 모으고(편식 금지), 그 뒤로는 둘씩 합침
    if((n>9||s.done[0]||w>4)&&s.one()) return; const P=[0,0,0]; let D=0; for(const [,u] of C){ const v=u.dmg/u.cd*(1+UPW*s.up[u.t]); P[u.t]+=v; D+=v; } const m=P.indexOf(Math.max(...P));
    if(s.mc<=0&&w>0) for(let t=2;t>=0;t--) if(D*14>MISSION[t][2]){ s.mission(t); return; } if(s.bone&&this.R()<.5){ s.trade(s.cnt?.[4]>1?0:1); return; }
    const g=s.cnt?.[4]||0,want=g*14+(s.cnt?.[3]||0)*3+(w>8?w*.4:0); if(s.up[m]<want&&s.upg(m)) return; if(s.gold<100) return; if(s.up[m]<want&&this.R()<.25+.12*g) s.pump(); else if(n<N-2) s.summon(); else { const v=C.sort((a,b)=>a[1].g-b[1].g)[0]; if(v[1].g<3) s.sell(v[0]); else s.pump(); } }
}
