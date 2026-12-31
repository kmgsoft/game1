// 개판 5분 전: 규칙만. 화면 없이도 돌아감 (시험용 로봇이 수백 판 돌림)
// 랜덤 타워디펜스, 가로 화면, 혼자 하기: 광물로 아무 동물이나 뽑고, 똑같은 동물 둘을 합치면 같은 종의 다음 단계로 진화함
export const GR=['일반','매직','레어','유니크','신화'],GC=['#eef3fa','#2fb6ff','#a855ff','#ff8a1f','#3fe060'],TOP=4;
// 세 편(강화는 편마다 따로)
export const TEAM=[['앙앙단','고양이 · 쿠미 · 보드리'],['으르렁단','호랑이 · 사자 · 독수리'],['묵직단','판다 · 펭귄 · 코끼리 · 기린']];
// kind: one=한 마리, area=둘레, line=일직선, chain=옮겨 붙음, slow·stun·soft(물렁)·burn=상태, buff·gold=도와주기. 거리 단위=칸. g=단계 0~4
const MUL=[1,2.5,6.4,16.5,46];
const ZOO={
cat:{t:0,b:0,dmg:8,cd:.55,r:1.9,n:['고양이','센 고양이','건물주 고양이','빌딩 부자 고양이','로봇청소기 대왕 고양이'],d:['냥냥펀치. 빠르게 때려요','월세를 받아 돈을 벌어요','청소기를 타고 한 바퀴 돌아요'],f:g=>({kind:'one',...(g>1?{gold:[5,[0,0,2,5,10][g]]}:{})}),skill:['sweep',9,'한 바퀴 청소']},
kumi:{t:0,b:0,dmg:12,cd:.9,r:2.2,n:['쿠미','센 쿠미','배달 쿠미','총알배달 쿠미','지옥에서 온 쿠미'],d:['왈왈! 짖어서 적을 물렁하게','배달이요! 여러 집을 돌아요','귀여운 척하는 마왕. 불바다'],f:g=>g<2?{kind:'one',soft:[6+g*4,3]}:{kind:'chain',hop:g+2,dm:.62,soft:[10,3],...(g>3?{burn:[.4,3]}:{})},skill:['hell',10,'지옥 불바다']},
bodri:{t:0,b:0,dmg:14,cd:.95,r:1.9,n:['보드리','센 보드리','경비원 보드리','경비대장 보드리','로켓 보드리'],d:['앙! 물고 가끔 기절시켜요','거기 서! 꼼짝 못 하게','날아가서 터지고 돌아와요'],f:g=>g>3?{kind:'area',rad:1.3,rr:2}:{kind:'one',stun:[.08+.06*g,.6+.15*g],...(g>1?{soft:[14,4]}:{})},skill:['rocket',8,'로켓 박치기']},
tiger:{t:1,b:1,dmg:10.5,cd:.8,r:1.9,n:['호랑이','센 호랑이','호랑이 선생님','호랑이 교장 선생님','곶감 무서운 호랑이'],d:['크게 할퀴어 치명타','숙제 안 했지? 회초리 치명타','무서워서 마구 때려요'],f:g=>({kind:'one',crit:[.2+.04*g,2.5],...(g>3?{exec:.08}:{})}),skill:['fear',9,'으악 곶감이다!']},
lion:{t:1,b:1,dmg:11,cd:1.4,r:2.0,n:['사자','센 사자','파마한 사자','미용실 VIP 사자','사자! 증권왕'],d:['어흥! 여럿을 때리고 가끔 기절','파마가 멋져서 옆 동물이 신나요','사자! 사자! 옆 동물이 모두 세져요'],f:g=>({kind:'area',rad:1.0+.08*g,stun:[.10,.7],...(g>1?{buff:[[0,0,.12,.2,.35][g],g>3?9:1.7]}:{})}),skill:['bull',14,'떡상!']},
eagle:{t:1,b:1,dmg:14,cd:1.05,r:3.1,n:['독수리','센 독수리','가발 독수리','맞춤 가발 독수리','독수리 타법'],d:['멀리서 내리꽂아요','대머리 아니라고! 머리털 폭탄','두 손가락으로 악플 폭격'],f:g=>g<2?{kind:'one'}:g<4?{kind:'area',rad:.7,dm:.7,crit:[.2,2.2]}:{kind:'one',cd:.24,dm:.24,crit:[.25,2.2]},skill:['type',9,'분당 900타']},
panda:{t:2,b:0,dmg:23,cd:1.35,r:1.9,n:['판다','센 판다','헬스장 판다','관장님 판다','뭐든 다 판다'],d:['대나무로 한 대. 묵직해요','아령 투척. 3대만 더!','적을 팔아서 돈을 벌어요'],f:g=>g>3?{kind:'area',rad:1,cd:.9,dm:.6,gold:[5,12]}:{kind:'one',...(g>1?{stun:[.18,.8]}:{})},skill:['sell',10,'다 팔아 버림']},
penguin:{t:2,b:0,dmg:9,cd:1.1,r:2.0,n:['펭귄','센 펭귄','회사원 펭귄','부장님 펭귄','걸어다니는 냉장고'],d:['배치기로 느리게 만들어요','서류를 뿌려요. 야근할수록 세져요','문 열면 다 얼어요'],f:g=>({kind:'area',rad:.65+.12*g,slow:[.18+.05*g,1.6+.3*g],...(g===2||g===3?{ramp:[.01,.5]}:{})}),skill:['freeze',11,'냉장고 문 열기']},
elephant:{t:2,b:1,dmg:9,cd:1.2,r:2.3,n:['코끼리','센 코끼리','소방관 코끼리','소방서장 코끼리','변기 코끼리'],d:['코로 물을 뿜어 여럿을 느리게','불 끄러 왔어요. 모두 흠뻑','물 내려갑니다~'],f:g=>({kind:'area',rad:.9+.14*g,slow:[.2+.06*g,2+.2*g]}),skill:['flush',12,'변기 물 내리기']},
giraffe:{t:2,b:1,dmg:11,cd:1.25,r:2.5,n:['기린','센 기린','목 디스크 기린','목 보호대 기린','크레인 기린'],d:['목을 휘둘러 줄줄이','아이고 목이야. 끝에서 끝까지 쓸어요','목이 끝까지 늘어나요. 진짜로'],f:g=>({kind:'line',w:.55+.1*g,rp:[0,.1,.5,.8,3][g]}),skill:['crane',10,'보스 들었다 놓기']}};
export const KIND=Object.keys(ZOO);
// k='cat.2'처럼 종.단계. art=그림 이름, v=그림이 몇 번째 모습인지, fg=공격 모습 고르는 값
export const UNITS={}; for(const a of KIND) for(let g=0;g<5;g++){ const z=ZOO[a],o=z.f(g),v=[0,0,1,1,2][g]; UNITS[a+'.'+g]={k:a+'.'+g,a,g,v,t:z.t,n:z.n[g],d:z.d[v],cd:o.cd||z.cd,r:z.r+.1*g+(o.rp||0),art:a+(v+1),fg:v>1?4:v*2+z.b,...o,dmg:z.dmg*MUL[g]*(o.dm||1),cd:o.cd||z.cd,...(g===4?{skill:z.skill}:{})}; }
export const BY=GR.map((_,g)=>KIND.map(a=>a+'.'+g));
// 옆에 붙이면 생기는 일
export const PAIR=[{k:'trade',a:['lion'],b:['panda'],n:'사자! 판다!',d:'붙여 두면 8초마다 돈을 벌어요'},{k:'foe',a:['cat'],b:['kumi','bodri'],n:'개와 고양이',d:'앙숙이라 둘 다 15% 빨리 때려요'},{k:'ice',a:['penguin'],b:['elephant'],n:'팥빙수',d:'느려지는 효과가 더 세져요'},{k:'high',a:['giraffe'],b:['eagle'],n:'높으신 분들',d:'둘 다 거리 +0.6칸'},{k:'pup',a:['tiger'],b:['kumi','bodri'],n:'하룻강아지',d:'범 무서운 줄 몰라 강아지가 40% 세져요'}];
// 동물이 싫어하는 물건들. sp=빠르기, hp=튼튼함, df=단단함
export const MOBS={cuke:{n:'오이',sp:1,hp:1},soap:{n:'미끌 비누',sp:1.45,hp:.7},clip:{n:'발톱깎이',sp:1.05,hp:1.15,df:8},cone:{n:'넥카라',sp:.85,hp:1.6,df:14},alarm:{n:'알람시계',sp:1.25,hp:.95},dryer:{n:'드라이기',sp:1.1,hp:1.25},scale:{n:'체중계',sp:.7,hp:2.3,df:26},pill:{n:'가루약',sp:1.3,hp:.9},brush:{n:'칫솔',sp:1.15,hp:1.1},leash:{n:'산책 끝',sp:1,hp:1.3},b_vac:{n:'대왕 청소기',boss:1},b_bath:{n:'목욕 시간',boss:1},b_syr:{n:'왕주사기',boss:1},b_vet:{n:'동물병원 가는 가방',boss:1}};
export const DIFF=[{k:0,n:'쉬움',d:'처음엔 이거',hp:1,g:1.17,w:30,df:.55,fee:1,life:30},{k:1,n:'보통',d:'할 만해요',hp:1,g:1.195,w:30,df:.9,fee:1.4,life:20},{k:2,n:'악몽',d:'신화 열 마리쯤',hp:1,g:1.18,w:40,df:1.05,fee:2,life:20},{k:3,n:'지옥',d:'진짜 개판',hp:1,g:1.175,w:50,df:1.25,fee:3,life:15}];
export const ROUND=20,BOSS=40,RR=1.18,PW=3,PH=2,N=36;
// 지도: 터 여섯 개(3×2칸)와 그 사이를 구불구불 도는 길. 단위=칸, 가운데가 0
export const RX=[-6.3,-2.1,2.1,6.3],RY=[-3.2,0,3.2],PLOT=[-1.6,1.6].flatMap(y=>[-4.2,0,4.2].map(x=>[x,y])),MW=13.9,MH=7.7;
export const TURN=[[RX[0],RY[0]-1.4],[RX[0],RY[2]],[RX[1],RY[2]],[RX[1],RY[0]],[RX[2],RY[0]],[RX[2],RY[2]],[RX[3],RY[2]],[RX[3],RY[1]],[RX[0]-1.6,RY[1]]];
// 길을 잘게 나눈 점들. 모퉁이는 둥글게
const ST=.1,WAY=(()=>{ const P=[],add=(x,y)=>P.push([x,y]),r=.5; for(let i=0;i<TURN.length-1;i++){ const [ax,ay]=TURN[i],[bx,by]=TURN[i+1],l=Math.hypot(bx-ax,by-ay),dx=(bx-ax)/l,dy=(by-ay)/l,s=i?r:0,e=i<TURN.length-2?l-r:l; for(let q=s;q<e;q+=.05) add(ax+dx*q,ay+dy*q); if(i<TURN.length-2){ const [cx,cy]=TURN[i+2],m=Math.hypot(cx-bx,cy-by),ex=(cx-bx)/m,ey=(cy-by)/m; for(let k=0;k<1;k+=.07){ const a=(1-k)*(1-k),c=k*k,b=1-a-c; add((bx-dx*r)*a+bx*b+(bx+ex*r)*c,(by-dy*r)*a+by*b+(by+ey*r)*c); } } }
  const O=[P[0]]; let need=ST; for(let i=1;i<P.length;i++){ let [ax,ay]=P[i-1]; const [bx,by]=P[i]; let l=Math.hypot(bx-ax,by-ay); while(l>=need){ ax+=(bx-ax)*need/l; ay+=(by-ay)*need/l; O.push([ax,ay]); l=Math.hypot(bx-ax,by-ay); need=ST; } need-=l; } return O; })();
export const LEN=(WAY.length-1)*ST;
export function at(s){ const q=Math.max(0,Math.min(WAY.length-1.001,s/ST)),i=q|0,k=q-i,a=WAY[i],b=WAY[i+1]; return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]; }
export const plot=i=>i/(PW*PH)|0; export const cell=i=>{ const [x,y]=PLOT[plot(i)],j=i%(PW*PH); return [x+j%PW-1,y+(j/PW|0)-.5]; };
const near=(i,j)=>{ const a=cell(i),b=cell(j); return plot(i)===plot(j)&&Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<1.1; };
// 자리 값: 손이 닿는 길이가 길수록 좋은 자리
export const VAL=Array.from({length:N},(_,i)=>{ const [x,y]=cell(i); return WAY.reduce((n,p)=>n+(Math.hypot(p[0]-x,p[1]-y)<2.4?ST:0),0); });
const ORDER=[...VAL.keys()].sort((a,b)=>VAL[b]-VAL[a]);
export const rng=seed=>{ let a=seed>>>0; return()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; }; };
// 뽑기: 거의 일반, 아주 가끔 대박. 강화·도박·바꾸기는 가스로
export const ODDS=[90,8.4,1.4,.2],COST=30,UPW=.16,GASCOST=100; export const upCost=l=>30+14*l;
export const BET=[[1,30,.85],[2,45,.38],[3,90,.17]];
// 개인 미션: 센 놈을 하나 불러 잡으면 상금, 놓치면 목숨 1. [이름, 모습, 체력 배수, 광물, 가스, 다시 부를 때까지]
export const MISSION=[['길 잃은 청소기','b_vac',7,100,0,45],['화난 목욕탕','b_bath',22,60,60,70],['왕주사기 두목','b_syr',55,0,200,100]];
export class Side{
  constructor(seed,diff,lv={}){ this.R=rng(seed); this.D=diff; this.lv=lv; this.cells=Array(N).fill(null); this.mobs=[]; this.gold=180; this.gas=0; this.life=diff.life; this.n=0; this.bc=[0,0,0]; this.up=[0,0,0]; this.ev=[]; this.t=0; this.id=1; this.kills=0; this.made={}; this.pt=0; this.bull=0; this.leak=0; }
  say(k,o={}){ this.ev.push({k,...o}); if(this.ev.length>500) this.ev.shift(); }
  any(g,not){ const L=BY[g].filter(k=>k!==not); return L[this.R()*L.length|0]; }
  roll(){ let r=this.R()*100; for(let g=0;g<4;g++) if((r-=ODDS[g])<0) return g; return 0; }
  spot(){ const i=ORDER.find(i=>!this.cells[i]); return i==null?-1:i; }
  give(k,i,dm=0){ if(i==null||this.cells[i]) i=this.spot(); if(i<0) return false; this.cells[i]={k,cd:0,ramp:0,sk:3,gt:0,dm}; this.say('in',{i,u:k}); return true; }
  // 광물로 아무 동물이나. i=고른 칸 (없으면 좋은 자리부터)
  summon(i){ if(this.gold<COST) return 'gold'; if(this.spot()<0) return 'full'; const k=this.any(this.roll()); this.gold-=COST; this.n++; this.give(k,i); if(UNITS[k].g>=2) this.say('wow',{u:k}); return k; }
  mate(i){ const c=this.cells[i]; if(!c||UNITS[c.k].g>=TOP) return -1; return this.cells.findIndex((q,j)=>q&&j!==i&&q.k===c.k); }
  mix(i){ const c=this.cells[i]; if(!c||UNITS[c.k].g!==TOP-1||this.mate(i)>=0) return -1; return this.cells.findIndex((q,j)=>q&&j!==i&&UNITS[q.k].g===TOP-1); }
  // i 자리로 j가 합쳐짐. 똑같은 동물=같은 종 다음 단계, 다른 유니크 둘=아무 신화
  merge(i,j){ const a=this.cells[i],b=this.cells[j]; if(!a||!b||i===j) return false; const u=UNITS[a.k]; let k=null; if(a.k===b.k&&u.g<TOP) k=u.a+'.'+(u.g+1); else if(u.g===TOP-1&&UNITS[b.k].g===TOP-1) k=this.any(TOP); if(!k) return false; this.cells[i]=this.cells[j]=null; this.give(k,i,a.dm+b.dm); this.say('merge',{i,j,u:k}); const g=UNITS[k].g; if(g===TOP){ this.made[k]=(this.made[k]||0)+1; this.say('myth',{i,u:k}); } else if(g>=2) this.say('wow',{u:k}); return k; }
  one(){ for(let g=0;g<TOP;g++) for(const i of ORDER) if(this.cells[i]&&UNITS[this.cells[i].k].g===g){ const j=this.mate(i); if(j>=0) return this.merge(i,j); } return false; }
  get twins(){ const h={}; let n=0; for(const c of this.cells) if(c) h[c.k]=(h[c.k]||0)+1; for(const k in h) if(UNITS[k].g<TOP) n+=h[k]>>1; return n; }
  swapFor(i){ const c=this.cells[i]; if(!c) return 0; const g=UNITS[c.k].g; return g>=TOP?90:g===TOP-1?60:30; }
  change(i){ const c=this.cells[i],p=this.swapFor(i); if(!c||this.gas<p) return false; this.gas-=p; const k=this.any(UNITS[c.k].g,c.k); this.cells[i]=null; this.give(k,i,c.dm); return k; }
  // 팔면 받는 것 [광물, 가스]
  price(i){ return [[15,0],[32,0],[70,0],[0,90],[0,200]][UNITS[this.cells[i].k].g]; }
  sell(i){ if(!this.cells[i]) return; const [a,b]=this.price(i); this.gold+=a; this.gas+=b; this.cells[i]=null; this.say('sell',{i,a,b}); return true; }
  swap(a,b){ if(a===b) return; [this.cells[a],this.cells[b]]=[this.cells[b],this.cells[a]]; this.say('move',{a,b}); }
  bet(t){ const [g,c,p]=BET[t]; if(this.gas<c) return 'gas'; if(this.spot()<0) return 'full'; this.gas-=c; if(this.R()<p){ const k=this.any(g); this.give(k); this.say('bet',{ok:1,t,g,u:k}); return k; } this.say('bet',{ok:0,t,g}); return null; }
  // 광물 100 → 가스 40~120
  pump(){ if(this.gold<GASCOST) return false; this.gold-=GASCOST; const g=(4+(this.R()*9|0))*10; this.gas+=g; this.say('gas',{g}); return g; }
  upg(t){ const c=upCost(this.up[t]); if(this.gas<c) return false; this.gas-=c; this.up[t]++; this.say('up',{t}); return true; }
  mission(t,hp){ if(this.bc[t]>0) return false; const b=MISSION[t]; this.bc[t]=b[5]; this.spawn(b[1],hp*b[2],8+t*6,1); this.mobs.at(-1).ms=t+1; this.say('ms',{t,s:0}); return true; }
  pairs(){ const o=this.cells.map(()=>({})),L=[]; for(let i=0;i<N;i++) for(let j=i+1;j<N;j++){ if(!this.cells[i]||!this.cells[j]||!near(i,j)) continue; const x=UNITS[this.cells[i].k].a,y=UNITS[this.cells[j].k].a; for(const p of PAIR) if(p.a.includes(x)&&p.b.includes(y)||p.a.includes(y)&&p.b.includes(x)){ o[i][p.k]=o[j][p.k]=1; L.push([i,j,p.k]); } } this.pr=o; this.pl=L; return L; }
  spawn(k,hp,df,boss){ const m=MOBS[k]; this.mobs.push({id:this.id++,k,hp:hp*(m.hp||1),max:hp*(m.hp||1),df:(df||0)+(m.df||0)*this.D.df,sp:1.5*(m.sp||.68),s:this.R()*.3,o:(this.R()-.5)*.5,slow:0,st:0,stun:0,soft:0,sf:0,burn:0,bt:0,boss,x:TURN[0][0],y:TURN[0][1],f:0}); }
  // 피해 주기. src=때린 칸 (머리 위에 뜨는 누적 피해)
  hurt(e,d,u,crit,src){ if(e.hp<=0) return; const df=Math.max(-40,e.df-(e.sf>0?e.soft:0)); d*=df>=0?100/(100+df):1+(-df)/100; if(u.exec&&!e.boss&&e.hp<e.max*u.exec) d=e.hp; if(src) src.dm+=Math.min(d,e.hp); e.hp-=d; e.f=.12; this.say('hit',{id:e.id,x:e.x,y:e.y,d,c:crit,u:u.k}); if(e.hp>0) return; this.kills++; const M=e.ms&&MISSION[e.ms-1]; this.frac=(this.frac||0)+(e.boss?0:1.15)+(M?M[3]:e.boss?90:0); const w=this.frac|0; this.frac-=w; this.gold+=w; const b=M?M[4]:e.boss>1?60+e.boss*15:e.boss?30:0; this.gas+=b; if(M) this.say('ms',{t:e.ms-1,s:1,x:e.x,y:e.y}); else if(e.boss) this.say('bosskill',{x:e.x,y:e.y,b,g:90,big:e.boss>1}); this.say('die',{id:e.id,x:e.x,y:e.y,m:e.k,boss:e.boss}); }
  state(e,u,i){ const ice=this.pr[i].ice?1.35:1; if(u.slow){ const v=Math.min(.75,u.slow[0]*ice)*(e.boss?.5:1); if(v>=e.slow||e.st<=0) e.slow=v; e.st=u.slow[1]; } if(u.stun&&this.R()<u.stun[0]*(e.boss?.35:1)) e.stun=Math.max(e.stun,u.stun[1]*(e.boss?.5:1)); if(u.soft){ e.soft=Math.min(60,Math.max(e.sf>0?e.soft:0,0)+u.soft[0]*.5); e.sf=u.soft[1]; } if(u.burn){ e.burn=Math.max(e.burn,u.dmg*u.burn[0]); e.bt=u.burn[1]; e.bs=this.cells[i]; } }
  power(u,i){ const p=this.pr[i]; let d=u.dmg*(1+UPW*this.up[u.t])*(1+.05*(this.lv[u.a]||0)); if(p.pup&&(u.a==='kumi'||u.a==='bodri')) d*=1.4; if(this.bull>0) d*=1.6; return d*this.buff[i]; }
  reach(i){ return UNITS[this.cells[i].k].r*RR+(this.pr?.[i]?.high?.7:0); }
  step(dt){
    this.t+=dt; this.bc=this.bc.map(v=>Math.max(0,v-dt)); this.bull=Math.max(0,this.bull-dt); const sg=this.sig(); if(!this.pr||this.dirty!==sg){ this.dirty=sg; this.pairs(); this.buff=this.cells.map(()=>1); this.cells.forEach((c,i)=>{ const u=c&&UNITS[c.k]; if(u&&u.buff){ const [x,y]=cell(i); this.cells.forEach((q,j)=>{ if(q&&j!==i){ const [a,b]=cell(j); if(Math.hypot(a-x,b-y)<=u.buff[1]*1.25) this.buff[j]=Math.max(this.buff[j],1+u.buff[0]); } }); } }); }
    this.pt-=dt; if(this.pt<=0){ this.pt=8; for(const [i,,k] of this.pl) if(k==='trade'){ this.gold+=6; this.say('trade',{i}); } }
    for(const e of this.mobs){ e.f=Math.max(0,e.f-dt); if(e.sf>0) e.sf-=dt; if(e.bt>0){ e.bt-=dt; e.tk=(e.tk||0)-dt; if(e.tk<=0){ e.tk=.5; this.hurt(e,e.burn*.5,UNITS['kumi.4'],false,e.bs); } } if(e.st>0) e.st-=dt; if(e.stun>0) e.stun-=dt; else e.s+=e.sp*(e.st>0?1-e.slow:1)*dt; const p=at(e.s),q=at(e.s+.05),dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1; e.x=p[0]-dy/l*e.o; e.y=p[1]+dx/l*e.o; if(dx) e.fl=dx<-.01?-1:dx>.01?1:e.fl;
      if(e.s>=LEN-.05&&e.hp>0){ const n=e.boss>1?10:1; e.hp=0; e.out=1; this.life=Math.max(0,this.life-n); this.leak++; this.say('leak',{n,m:e.k,ms:e.ms}); if(e.ms) this.say('ms',{t:e.ms-1,s:2}); } }
    this.cells.forEach((c,i)=>{ if(!c) return; const u=UNITS[c.k],[x,y]=cell(i),R=this.reach(i); if(u.gold){ c.gt+=dt; if(c.gt>=u.gold[0]){ c.gt=0; this.gold+=u.gold[1]; this.say('gold',{i,g:u.gold[1]}); } }
      if(u.skill){ c.sk-=dt; if(c.sk<=0&&this.mobs.some(e=>e.hp>0)){ c.sk=u.skill[1]; this.skill(u,i,x,y); } }
      c.cd-=dt*(this.pr[i].foe?1.15:1)*(1+c.ramp); if(c.cd>0) return; let t=null,best=-1e9; for(const e of this.mobs) if(e.hp>0&&Math.hypot(e.x-x,e.y-y)<=R){ const v=(e.boss?50:0)+e.s-(e.stun>0?.5:0); if(v>best){ best=v; t=e; } } if(!t){ c.cd=.06; return; } c.cd=u.cd*(.94+this.R()*.12); if(u.ramp) c.ramp=Math.min(u.ramp[1],c.ramp+u.ramp[0]); this.attack(u,i,x,y,t,R); });
    if(this.mobs.some(e=>e.hp<=0)) this.mobs=this.mobs.filter(e=>e.hp>0);
  }
  sig(){ let s=''; for(const c of this.cells) s+=c?c.k+',':'-'; return s; }
  attack(u,i,x,y,t,R){ let d=this.power(u,i),cr=false; if(u.crit&&this.R()<u.crit[0]){ d*=u.crit[1]; cr=true; } const c=this.cells[i]; this.say('atk',{i,u:u.k,x:t.x,y:t.y,id:t.id,c:cr}); const L=[]; if(u.kind==='one') L.push([t,1]); else if(u.kind==='area'){ for(const e of this.mobs) if(e.hp>0&&Math.hypot(e.x-t.x,e.y-t.y)<=u.rad*RR) L.push([e,e===t?1:.7]); } else if(u.kind==='line'){ const a=t.x-x,b=t.y-y,l=Math.hypot(a,b)||1; for(const e of this.mobs) if(e.hp>0){ const p=((e.x-x)*a+(e.y-y)*b)/l,q=Math.abs((e.x-x)*b-(e.y-y)*a)/l; if(p>-.2&&p<R+.5&&q<u.w) L.push([e,1]); } } else if(u.kind==='chain'){ let f=t,k=1; const S=new Set(); for(let n=0;n<u.hop&&f;n++){ L.push([f,k]); S.add(f); k*=.88; let b=null,bd=2.3; for(const e of this.mobs) if(e.hp>0&&!S.has(e)){ const q=Math.hypot(e.x-f.x,e.y-f.y); if(q<bd){ bd=q; b=e; } } f=b; } this.say('chain',{i,u:u.k,p:L.map(q=>[q[0].x,q[0].y])}); } for(const [e,k] of L){ this.state(e,u,i); this.hurt(e,d*k,u,cr,c); } }
  // 신화 필살기
  skill(u,i,x,y){ const d=this.power(u,i),c=this.cells[i],A=this.mobs.filter(e=>e.hp>0),k=u.skill[0]; this.say('skill',{i,u:u.k,s:k,n:u.skill[2]}); const H=(e,v,cr)=>this.hurt(e,v,u,cr,c),all=(m,f)=>A.forEach(e=>{ f&&f(e); if(m) H(e,d*m); }),top=A.reduce((a,b)=>!a||(b.boss?1e9:0)+b.hp>(a.boss?1e9:0)+a.hp?b:a,null);
    if(k==='sweep') all(2.2); else if(k==='freeze') all(1.2,e=>e.stun=Math.max(e.stun,e.boss?1:2.4)); else if(k==='sell'){ const L=A.filter(e=>!e.boss).sort((a,b)=>b.hp-a.hp).slice(0,3); L.forEach(e=>{ this.gold+=4; H(e,Math.max(d*6,e.hp*.6+d*2)); }); if(!L.length&&top) H(top,d*5); } else if(k==='hell') all(1.6,e=>{ e.burn=Math.max(e.burn,d*.5); e.bt=4; e.bs=c; }); else if(k==='rocket'){ if(top){ const p=[top.x,top.y]; this.say('boom',{x:p[0],y:p[1]}); A.forEach(e=>{ if(Math.hypot(e.x-p[0],e.y-p[1])<2.6) H(e,d*(e===top?5:2.6)); }); } } else if(k==='type'){ for(let n=0;n<14;n++){ const e=A[this.R()*A.length|0]; if(e&&e.hp>0) H(e,d*1.8,true); } } else if(k==='crane'){ if(top){ top.stun=Math.max(top.stun,top.boss?2:3); H(top,d*7,true); this.say('boom',{x:top.x,y:top.y}); } } else if(k==='flush') all(1.8,e=>{ e.s=Math.max(0,e.s-(e.boss?1:3)); }); else if(k==='fear'){ for(let n=0;n<8;n++) if(top&&top.hp>0) H(top,d*1.5,true); } else if(k==='bull') this.bull=5; }
}
const POOL=['cuke','soap','clip','alarm','pill','brush','dryer','cone','leash','scale'],BO=['b_vac','b_bath','b_syr','b_vet','b_vac'];
// 전체 진행: 판 넘기기와 지는 조건 (목숨이 다하면 끝)
export class Match{
  constructor(diff,side,seed=1){ this.D=diff; this.s=side; this.R=rng(seed^0x5bd1); this.w=0; this.t=12; this.q=[]; this.over=null; this.ev=[]; }
  hp(w){ return 62*this.D.hp*Math.pow(this.D.g,w-1)*(1+.055*(w-1)); }
  boss(w){ return w%10===0; }
  start(w){ this.w=w; const b=this.boss(w),s=this.s; this.t=b?BOSS:ROUND; const df=Math.max(0,(w-8)*1.1*this.D.df),h=this.hp(w); if(b) this.q.push([.5,BO[(w/10-1)%5],h*(9+w*.45),df+10,2+(w/10|0)]); else { const k=POOL[(w-1)%10]; for(let i=0;i<20;i++) this.q.push([.3+i*.6,k,h,df,0]); if(w>5&&w%5===0) this.q.push([6,POOL[this.R()*10|0],h*9,df+6,1]); } if(w>1){ s.gold+=34+w*1.6|0; s.gas+=10+(w>>1); } this.ev.push({k:'wave',w,b,m:this.q.at(b?-1:0)[1]}); }
  // 기다리지 않고 다음 판 부르기: 남은 초만큼 광물
  get can(){ return !this.over&&!this.q.length&&this.w<this.D.w&&this.t>1&&!this.s.mobs.some(e=>e.boss>1); }
  rush(){ if(!this.can) return 0; const g=Math.ceil(this.t*(this.w?1:.5)); this.s.gold+=g; this.t=0; return g; }
  step(dt){
    if(this.over||this.pause) return; this.t-=dt; for(const q of this.q) q[0]-=dt; while(this.q.length&&this.q[0][0]<=0){ const [,k,h,df,b]=this.q.shift(); this.s.spawn(k,h,df,b); } if(this.q.length>1&&this.q.at(-1)[0]<this.q[0][0]) this.q.sort((a,b)=>a[0]-b[0]); this.s.step(dt);
    if(this.s.life<=0){ this.over='life'; return; } if(this.w>=this.D.w){ if(!this.q.length&&!this.s.mobs.length) this.over='win'; return; }
    if(this.w&&this.boss(this.w)&&!this.q.length&&!this.s.mobs.some(e=>e.boss>1)&&this.t>4) this.t=4; if(this.t<=0) this.start(this.w+1); }
}
// 대신 두는 로봇. skill 0~1: 낮으면 멍청하게 둠
export class Brain{
  constructor(side,skill=1,seed=7){ this.s=side; this.k=skill; this.R=rng(seed); this.t=0; }
  step(dt,w,hp=0){ this.t-=dt; if(this.t>0) return; const s=this.s,k=this.k; this.t=.35+(1-k)*1.6*this.R(); const C=s.cells.map((c,i)=>c&&[i,UNITS[c.k]]).filter(Boolean),free=N-C.length;
    if(this.R()<.4+.6*k&&s.one()) return; if(free<3){ const u=C.filter(([,u])=>u.g===TOP-1); if(u.length>1&&s.merge(u[0][0],u[1][0])) return; const v=C.filter(([,u])=>u.g<2).sort((a,b)=>a[1].g-b[1].g)[0]; if(v&&free<1){ s.sell(v[0]); return; } }
    const u4=C.filter(([,u])=>u.g===TOP-1); if(u4.length>2&&this.R()<.3*k){ s.merge(u4[0][0],u4[1][0]); return; }
    const T=[0,0,0]; let P=0; for(const [,u] of C){ const v=u.dmg/u.cd; T[u.t]+=v; P+=v; } const m=T.indexOf(Math.max(...T)); if(hp&&w>2&&this.R()<.25*k) for(let t=2;t>=0;t--) if(s.bc[t]<=0&&P*(1+UPW*s.up[m])*5>hp*MISSION[t][2]&&s.mobs.length<30){ s.mission(t,hp); return; }
    const want=w>4&&s.up[m]<w/2.2; if(want&&s.gas>=upCost(s.up[m])&&this.R()<.3+.6*k&&s.upg(m)) return; if(!want&&free>1&&s.gas>=(w>12?90:45)){ s.bet(w>12?2:1); return; } if(want&&C.length>10&&s.gold>=GASCOST+30&&this.R()<.4*k){ s.pump(); return; } if(free&&s.gold>=COST) s.summon(); }
}
