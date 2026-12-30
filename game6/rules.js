// 개판 5분 전: 규칙만. 화면 없이도 돌아감 (시험용 로봇이 수백 판 돌림)
// 랜덤 타워디펜스 방식: 돈으로 아무 동물이나 뽑고, 똑같은 동물 둘을 합치면 같은 종의 다음 단계로 진화함
export const GR=['일반','매직','레어','유니크','신화'],GC=['#d9dee4','#4aa8ff','#ffd23f','#ff8a2b','#ff4d5e'],TOP=4;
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
export const DIFF=[{k:0,n:'쉬움',d:'처음엔 이거',hp:1.15,g:1.12,w:30,df:.55,fee:1},{k:1,n:'보통',d:'할 만해요',hp:1.15,g:1.135,w:30,df:.9,fee:1.4},{k:2,n:'악몽',d:'신화 열은 있어야',hp:1.2,g:1.118,w:40,df:1.05,fee:2},{k:3,n:'지옥',d:'진짜 개판',hp:1.2,g:1.108,w:50,df:1.25,fee:3}];
export const W=8,H=4,CAP=100,ROUND=18,BOSS=45; const TR={w:7.1,h:4.1}; export const LOOP=2*(TR.w+TR.h);
// 길: 판 둘레를 시계 방향으로. s=걸어온 거리 → 판 가운데 기준 자리(칸)
export function at(s){ s=((s%LOOP)+LOOP)%LOOP; const {w,h}=TR; if(s<w) return [-w/2+s,-h/2]; s-=w; if(s<h) return [w/2,-h/2+s]; s-=h; if(s<w) return [w/2-s,h/2]; s-=w; return [-w/2,h/2-s]; }
export const cell=i=>[(i%W-(W-1)/2)*.79,((i/W|0)-(H-1)/2)*.80];
export const rng=seed=>{ let a=seed>>>0; return()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; }; };
// 뽑기: 거의 일반, 아주 가끔 대박
export const ODDS=[90,8.4,1.4,.2],COST=30; export const upCost=l=>40+22*l,UPW=.16;
// 도박: 뼈다귀로 한 방. [단계, 뼈, 확률]
export const BET=[[1,1,.85],[2,1,.38],[3,2,.17]];
// 현상수배: 내 길에 센 놈을 하나 불러서 잡으면 상금. [이름, 모습, 체력 배수, 돈, 뼈, 다시 부를 때까지]
export const BOUNTY=[['길 잃은 청소기','b_vac',9,70,0,50],['화난 목욕탕','b_bath',26,40,1,75],['왕주사기 두목','b_syr',62,0,3,100]];
// 한 사람의 판
export class Side{
  constructor(seed,diff,lv={}){ this.R=rng(seed); this.D=diff; this.lv=lv; this.cells=Array(W*H).fill(null); this.mobs=[]; this.gold=180; this.bone=0; this.n=0; this.bc=[0,0,0]; this.up=[0,0,0]; this.ev=[]; this.t=0; this.id=1; this.kills=0; this.done=0; this.made={}; this.seen=new Set(); this.pt=0; this.bull=0; this.dealt={}; }
  say(k,o={}){ this.ev.push({k,...o}); if(this.ev.length>400) this.ev.shift(); }
  get cost(){ return COST; }
  any(g,not){ const L=BY[g].filter(k=>k!==not); return L[this.R()*L.length|0]; }
  roll(){ let r=this.R()*100; for(let g=0;g<4;g++) if((r-=ODDS[g])<0) return g; return 0; }
  // 넣을 자리: 가운데 줄부터 빈칸
  spot(){ let b=-1,v=1e9; for(let i=0;i<W*H;i++) if(!this.cells[i]){ const [x,y]=cell(i),q=Math.abs(Math.abs(x)-1.6)+Math.abs(y)*.4; if(q<v){ v=q; b=i; } } return b; }
  give(k,at){ const i=at!=null&&!this.cells[at]?at:this.spot(); if(i<0) return false; this.cells[i]={k,n:1,cd:[0],ramp:0,sk:3,gt:0}; this.seen.add(k); this.say('in',{i,u:k}); return true; }
  summon(){ if(this.gold<COST) return 'gold'; if(this.spot()<0) return 'full'; const k=this.any(this.roll()); this.gold-=COST; this.n++; this.give(k); if(UNITS[k].g>=2) this.say('wow',{u:k}); return k; }
  // 똑같은 짝 찾기. 유니크는 짝이 없으면 다른 유니크와도 섞을 수 있음
  mate(i){ const c=this.cells[i]; if(!c||UNITS[c.k].g>=TOP) return -1; return this.cells.findIndex((q,j)=>q&&j!==i&&q.k===c.k); }
  mix(i){ const c=this.cells[i]; if(!c||UNITS[c.k].g!==TOP-1||this.mate(i)>=0) return -1; return this.cells.findIndex((q,j)=>q&&j!==i&&UNITS[q.k].g===TOP-1); }
  // i 자리로 j가 합쳐짐. 같은 동물=같은 종 다음 단계, 다른 유니크 둘=아무 신화
  merge(i,j){ const a=this.cells[i],b=this.cells[j]; if(!a||!b||i===j) return false; const u=UNITS[a.k]; let k=null; if(a.k===b.k&&u.g<TOP) k=u.a+'.'+(u.g+1); else if(u.g===TOP-1&&UNITS[b.k].g===TOP-1) k=this.any(TOP); if(!k) return false; this.cells[i]=this.cells[j]=null; this.give(k,i); this.say('merge',{i,j,u:k}); const g=UNITS[k].g; if(g===TOP){ this.made[k]=(this.made[k]||0)+1; this.say('myth',{i,u:k}); } else if(g>=2) this.say('wow',{u:k}); return k; }
  // 짝이 맞는 것 하나 / 전부 합치기
  one(){ for(let g=0;g<TOP;g++) for(let i=0;i<W*H;i++) if(this.cells[i]&&UNITS[this.cells[i].k].g===g){ const j=this.mate(i); if(j>=0) return this.merge(i,j); } return false; }
  all(){ let n=0; while(this.one()) n++; return n; }
  get twins(){ const h=this.have(); let n=0; for(const k in h) if(UNITS[k].g<TOP) n+=h[k]>>1; return n; }
  // 같은 단계 다른 동물로 바꾸기
  swapFor(i){ const c=this.cells[i]; if(!c) return 0; const g=UNITS[c.k].g; return g>=TOP?3:g===TOP-1?2:1; }
  change(i){ const c=this.cells[i],p=this.swapFor(i); if(!c||this.bone<p) return false; this.bone-=p; const k=this.any(UNITS[c.k].g,c.k); this.cells[i]=null; this.give(k,i); return k; }
  sell(i){ const c=this.cells[i]; if(!c) return; const g=UNITS[c.k].g; if(g<3) this.gold+=[15,32,70][g]; else this.bone+=g===3?3:7; this.cells[i]=null; this.say('sell',{i}); return true; }
  swap(a,b){ if(a===b) return; [this.cells[a],this.cells[b]]=[this.cells[b],this.cells[a]]; this.say('move',{a,b}); }
  have(){ const o={}; for(const c of this.cells) if(c) o[c.k]=(o[c.k]||0)+c.n; return o; }
  bet(t){ const [g,c,p]=BET[t]; if(this.bone<c) return 'bone'; if(this.spot()<0) return 'full'; this.bone-=c; if(this.R()<p){ const k=this.any(g); this.give(k); this.say('bet',{ok:1,t,g,u:k}); if(t) this.say('wow',{u:k}); return k; } this.say('bet',{ok:0,t,g}); return null; }
  upg(t){ const c=upCost(this.up[t]); if(this.gold<c) return false; this.gold-=c; this.up[t]++; this.say('up',{t}); return true; }
  // 현상수배 부르기. hp=지금 판 몹 체력
  hunt(t,hp){ if(this.bc[t]>0) return false; const b=BOUNTY[t]; this.bc[t]=b[5]; this.spawn(b[1],hp*b[2],8+t*6,1); this.mobs.at(-1).prize=[b[3],b[4]]; this.say('hunt',{t}); return true; }
  // 옆에 붙은 짝 찾기
  pairs(){ const o=this.cells.map(()=>({})),L=[]; for(let i=0;i<W*H;i++) for(const j of[i%W<W-1?i+1:-1,i+W<W*H?i+W:-1]){ if(j<0||!this.cells[i]||!this.cells[j]) continue; const x=UNITS[this.cells[i].k].a,y=UNITS[this.cells[j].k].a; for(const p of PAIR) if(p.a.includes(x)&&p.b.includes(y)||p.a.includes(y)&&p.b.includes(x)){ o[i][p.k]=o[j][p.k]=1; L.push([i,j,p.k]); } } this.pr=o; this.pl=L; return L; }
  spawn(k,hp,df,boss){ const m=MOBS[k]; this.mobs.push({id:this.id++,k,hp:hp*(m.hp||1),max:hp*(m.hp||1),df:(df||0)+(m.df||0)*this.D.df,sp:.92*(m.sp||.62),s:-.6+this.R()*.3,o:(this.R()-.5)*.44,slow:0,st:0,stun:0,soft:0,sf:0,burn:0,bt:0,boss,x:0,y:0,f:0}); }
  // 피해 주기
  hurt(e,d,u,crit){ if(e.hp<=0) return; const df=Math.max(-40,e.df-(e.sf>0?e.soft:0)); d*=df>=0?100/(100+df):1+(-df)/100; if(u.exec&&!e.boss&&e.hp<e.max*u.exec) d=e.hp; e.hp-=d; e.f=.12; this.dealt[u.k]=(this.dealt[u.k]||0)+Math.min(d,d+e.hp); this.say('hit',{id:e.id,x:e.x,y:e.y,d,c:crit,u:u.k}); if(e.hp<=0){ this.kills++; const g=(e.boss?0:1); this.frac=(this.frac||0)+g*1.15+(e.prize?e.prize[0]:e.boss?90:0); const w=this.frac|0; this.frac-=w; this.gold+=w; if(e.boss){ const b=e.prize?e.prize[1]:e.boss; this.bone+=b; this.say('bosskill',{x:e.x,y:e.y,b,g:e.prize?e.prize[0]:0,h:!!e.prize}); } this.say('die',{id:e.id,x:e.x,y:e.y,m:e.k}); } }
  state(e,u,i){ const ice=this.pr[i].ice?1.35:1; if(u.slow){ const v=Math.min(.75,u.slow[0]*ice)*(e.boss?.5:1); if(v>=e.slow||e.st<=0) e.slow=v; e.st=u.slow[1]; } if(u.stun&&this.R()<u.stun[0]*(e.boss?.35:1)) e.stun=Math.max(e.stun,u.stun[1]*(e.boss?.5:1)); if(u.soft){ e.soft=Math.min(60,Math.max(e.sf>0?e.soft:0,0)+u.soft[0]*.5); e.sf=u.soft[1]; } if(u.burn){ e.burn=Math.max(e.burn,u.dmg*u.burn[0]); e.bt=u.burn[1]; } }
  power(u,i){ const p=this.pr[i]; let d=u.dmg*(1+UPW*this.up[u.t])*(1+.05*(this.lv[u.a]||0)); if(p.pup&&(u.a==='kumi'||u.a==='bodri')) d*=1.4; if(this.bull>0) d*=1.6; return d*this.buff[i]; }
  // 한 순간 진행
  step(dt){
    this.t+=dt; this.bc=this.bc.map(v=>Math.max(0,v-dt)); this.bull=Math.max(0,this.bull-dt); if(!this.pr||this.dirty!==this.sig()){ this.dirty=this.sig(); this.pairs(); }
    this.buff=this.cells.map(()=>1); this.cells.forEach((c,i)=>{ const u=c&&UNITS[c.k]; if(u&&u.buff){ const [x,y]=cell(i); this.cells.forEach((q,j)=>{ if(q&&j!==i){ const [a,b]=cell(j); if(Math.hypot(a-x,b-y)<=u.buff[1]) this.buff[j]=Math.max(this.buff[j],1+u.buff[0]); } }); } });
    this.pt-=dt; if(this.pt<=0){ this.pt=8; for(const [i,,k] of this.pl) if(k==='trade'){ this.gold+=6; this.say('trade',{i}); } }
    for(const e of this.mobs){ e.f=Math.max(0,e.f-dt); if(e.sf>0) e.sf-=dt; if(e.bt>0){ e.bt-=dt; e.tk=(e.tk||0)-dt; if(e.tk<=0){ e.tk=.5; this.hurt(e,e.burn*.5,UNITS['kumi.4']); } } if(e.st>0) e.st-=dt; if(e.stun>0) e.stun-=dt; else e.s+=e.sp*(e.st>0?1-e.slow:1)*dt; const p=at(e.s),q=at(e.s+.05),dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1; e.x=p[0]-dy/l*e.o; e.y=p[1]+dx/l*e.o; }
    this.cells.forEach((c,i)=>{ if(!c) return; const u=UNITS[c.k],[x,y]=cell(i),p=this.pr[i],R=u.r+(p.high?.6:0); if(u.gold){ c.gt+=dt; if(c.gt>=u.gold[0]){ c.gt=0; this.gold+=u.gold[1]*c.n; this.say('gold',{i,g:u.gold[1]*c.n}); } }
      const spd=(p.foe?1.15:1)*(1+c.ramp); if(u.skill){ c.sk-=dt; if(c.sk<=0&&this.mobs.some(e=>e.hp>0)){ c.sk=u.skill[1]; this.skill(u,i,x,y); } }
      for(let j=0;j<c.n;j++){ c.cd[j]-=dt*spd; if(c.cd[j]>0) continue; let t=null,best=-1e9; for(const e of this.mobs) if(e.hp>0){ const d=Math.hypot(e.x-x,e.y-y); if(d<=R){ const v=(e.boss?50:0)+e.s-(e.stun>0?.5:0); if(v>best){ best=v; t=e; } } } if(!t){ c.cd[j]=.06; continue; } c.cd[j]=u.cd*(.94+this.R()*.12); if(u.ramp) c.ramp=Math.min(u.ramp[1],c.ramp+u.ramp[0]); this.attack(u,i,j,x,y,t); } });
    if(this.mobs.some(e=>e.hp<=0)) this.mobs=this.mobs.filter(e=>e.hp>0);
  }
  sig(){ let s=''; for(const c of this.cells) s+=c?c.k+',':'-'; return s; }
  attack(u,i,j,x,y,t){ let d=this.power(u,i),cr=false; const cp=u.crit?u.crit[0]:0; if(cp&&this.R()<cp){ d*=u.crit?u.crit[1]:2; cr=true; } this.say('atk',{i,j,u:u.k,x:t.x,y:t.y,id:t.id,c:cr}); const L=[]; if(u.kind==='one') L.push([t,1]); else if(u.kind==='area'){ for(const e of this.mobs) if(e.hp>0&&Math.hypot(e.x-t.x,e.y-t.y)<=u.rad) L.push([e,e===t?1:.7]); } else if(u.kind==='line'){ const a=t.x-x,b=t.y-y,l=Math.hypot(a,b)||1,R=u.r; for(const e of this.mobs) if(e.hp>0){ const p=((e.x-x)*a+(e.y-y)*b)/l,q=Math.abs((e.x-x)*b-(e.y-y)*a)/l; if(p>-.2&&p<R+.5&&q<u.w) L.push([e,1]); } } else if(u.kind==='chain'){ let f=t,k=1; const S=new Set(); for(let n=0;n<u.hop&&f;n++){ L.push([f,k]); S.add(f); k*=.88; let b=null,bd=2; for(const e of this.mobs) if(e.hp>0&&!S.has(e)){ const q=Math.hypot(e.x-f.x,e.y-f.y); if(q<bd){ bd=q; b=e; } } f=b; } this.say('chain',{i,p:L.map(q=>[q[0].x,q[0].y])}); } for(const [e,k] of L){ this.state(e,u,i); this.hurt(e,d*k,u,cr); } }
  // 신화 필살기
  skill(u,i,x,y){ const d=this.power(u,i),A=this.mobs.filter(e=>e.hp>0),k=u.skill[0]; this.say('skill',{i,u:u.k,s:k,n:u.skill[2]}); const all=(m,f)=>A.forEach(e=>{ f&&f(e); if(m) this.hurt(e,d*m,u); }),top=A.reduce((a,b)=>!a||(b.boss?1e9:0)+b.hp>(a.boss?1e9:0)+a.hp?b:a,null);
    if(k==='sweep') all(2.2); else if(k==='freeze') all(1.2,e=>e.stun=Math.max(e.stun,e.boss?1:2.4)); else if(k==='sell'){ const L=A.filter(e=>!e.boss).sort((a,b)=>b.hp-a.hp).slice(0,3); L.forEach(e=>{ this.gold+=4; this.hurt(e,Math.max(d*6,e.hp*.6+d*2),u); }); if(!L.length&&top) this.hurt(top,d*5,u); } else if(k==='hell') all(1.6,e=>{ e.burn=Math.max(e.burn,d*.5); e.bt=4; }); else if(k==='rocket'){ if(top){ const p=[top.x,top.y]; this.say('boom',{x:p[0],y:p[1]}); A.forEach(e=>{ if(Math.hypot(e.x-p[0],e.y-p[1])<2.2) this.hurt(e,d*(e===top?5:2.6),u); }); } } else if(k==='type'){ for(let n=0;n<14;n++){ const e=A[this.R()*A.length|0]; if(e&&e.hp>0) this.hurt(e,d*1.8,u,true); } } else if(k==='crane'){ if(top){ top.stun=Math.max(top.stun,top.boss?2:3); this.hurt(top,d*7,u,true); this.say('boom',{x:top.x,y:top.y}); } } else if(k==='flush') all(1.8,e=>{ if(!e.boss) e.s-=2.2; else e.s-=.8; }); else if(k==='fear'){ for(let n=0;n<8;n++) if(top&&top.hp>0) this.hurt(top,d*1.5,u,true); } else if(k==='bull'){ this.bull=5; } }
}
const POOL=['cuke','soap','clip','alarm','pill','brush','dryer','cone','leash','scale'],BO=['b_vac','b_bath','b_syr','b_vet','b_vac'];
// 전체 진행: 판 넘기기와 지는 조건. sides=[나, 짝꿍]
export class Match{
  constructor(diff,sides,seed=1){ this.D=diff; this.S=sides; this.R=rng(seed^0x5bd1); this.w=0; this.t=3; this.q=[]; this.over=null; this.ev=[]; }
  get count(){ return this.S.reduce((a,s)=>a+(s.far??s.mobs.length),0); }
  hp(w){ return 70*this.D.hp*Math.pow(this.D.g,w-1)*(1+.055*(w-1)); }
  boss(w){ return w%10===0; }
  start(w){ this.w=w; const b=this.boss(w); this.t=b?BOSS:ROUND; const df=Math.max(0,(w-8)*1.1*this.D.df),h=this.hp(w); this.q=[]; if(b){ this.q.push([.5,BO[(w/10-1)%5],h*(8.5+w*.42),df+10,2+(w/10|0)]); } else { const k=POOL[Math.min(POOL.length-1,(w-1)%10)],n=20; for(let i=0;i<n;i++) this.q.push([.3+i*.58,k,h,df,0]); if(w>5&&w%5===0) this.q.push([6,POOL[this.R()*10|0],h*9,df+6,1]); } for(const s of this.S) if(s.far==null||s.live){ s.gold+=34+w*1.6|0; if(w%5===1&&w>1) s.bone+=1; } this.qt=0; this.ev.push({k:'wave',w,b,m:b?this.q[0][1]:this.q[0][1]}); }
  step(dt){
    if(this.over||this.pause) return; this.t-=dt; this.qt=(this.qt||0)+dt; while(this.q.length&&this.q[0][0]<=this.qt){ const [,k,h,df,b]=this.q.shift(); for(const s of this.S) if(s.far==null) s.spawn(k,h,df,b); } for(const s of this.S) if(s.far==null) s.step(dt);
    if(this.count>=CAP){ this.over='crowd'; return; } const bw=this.w&&this.boss(this.w); if(bw&&this.t<=0&&this.S.some(s=>s.far==null&&s.mobs.some(e=>e.boss>1))){ this.over='boss'; return; }
    if(this.guest) return; const clear=bw&&!this.q.length&&!this.S.some(s=>s.far!=null?s.farBoss:s.mobs.some(e=>e.boss>1)); if(this.t<=0||clear&&this.t<BOSS-3&&this.t>3&&!(this.t=Math.min(this.t,3))){ if(this.t>0) return; if(this.w>=this.D.w&&!this.endless){ this.over='win'; return; } this.start(this.w+1); }
  }
}
// 대신 두는 로봇. skill 0~1: 낮으면 멍청하게 둠
export class Brain{
  constructor(side,skill=1,seed=7){ this.s=side; this.k=skill; this.R=rng(seed); this.t=0; }
  step(dt,w,hp=0){ this.t-=dt; if(this.t>0) return; const s=this.s,k=this.k; this.t=.35+(1-k)*1.6*this.R(); const C=s.cells.map((c,i)=>c&&[i,UNITS[c.k]]).filter(Boolean),free=s.cells.length-C.length;
    if(this.R()<.4+.6*k&&s.one()) return; if(free<3){ const u=C.filter(([,u])=>u.g===TOP-1); if(u.length>1&&s.merge(u[0][0],u[1][0])) return; const v=C.filter(([,u])=>u.g<2).sort((a,b)=>a[1].g-b[1].g)[0]; if(v&&free<1){ s.sell(v[0]); return; } }
    const u4=C.filter(([,u])=>u.g===TOP-1); if(u4.length>2&&this.R()<.3*k){ s.merge(u4[0][0],u4[1][0]); return; }
    const T=[0,0,0]; let P=0; for(const [,u] of C){ const v=u.dmg/u.cd; T[u.t]+=v; P+=v; } const m=T.indexOf(Math.max(...T)); if(hp&&w>4&&this.R()<.25*k) for(let t=2;t>=0;t--) if(s.bc[t]<=0&&P*(1+UPW*s.up[m])*9>hp*BOUNTY[t][2]&&s.mobs.length<45){ s.hunt(t,hp); return; }
    if(s.bone>=2&&free>1){ s.bet(w>12?2:1); return; } if(w>4&&s.up[m]<w/2.2&&C.length>7&&s.gold>upCost(s.up[m])&&this.R()<.3+.6*k&&s.upg(m)) return; if(free&&s.gold>=COST) s.summon(); }
}
