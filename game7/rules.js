// 게임 규칙만 있는 파일 (화면 없음). 시험도 이 파일로 돌린다
export const ANI={cat:'고양이',kumi:'쿠미',bodri:'보드리',penguin:'펭귄',panda:'판다',tiger:'호랑이',lion:'사자',eagle:'독수리',giraffe:'기린',elephant:'코끼리'};
// 손님 30명: 이름, 버릇(flea 벼룩, gum 껌, tick 간지럼, paint 페인트, slip 기름), 들어올 때 하는 말
export const GUEST={
cat1:['동네 고양이','','혀로 핥으면 되는 줄 알았다냥'],kumi1:['산책 다녀온 쿠미','','진흙탕이 거기 있어서 그만…'],penguin1:['남극에서 온 펭귄','','얼음물 말고 온수로 부탁해요'],bodri1:['이불 밖 보드리','flea','뭔가 자꾸 뛰어다녀요'],panda1:['원래 흰색인 판다','','제가 원래 흰곰이었대요'],
tiger1:['산에서 온 호랑이','tick','거, 거긴 안 돼! 푸하하!'],lion1:['드라이 3시간 사자','gum','갈기에 껌이 붙었어…'],eagle1:['매연 먹은 독수리','','고속도로 위로 날았더니 이 꼴'],giraffe1:['목만 2미터 기린','','목은 추가 요금인가요?'],elephant1:['혼자 못 씻는 코끼리','slip','등에 손이 안 닿아요'],
cat2:['건물주 고양이','','월세 받으러 다니느라 못 씻었다냥'],kumi2:['배달 쿠미','flea','벼룩까지 무료 배달 됩니다'],penguin2:['회사원 펭귄','gum','회의실 의자에 껌이 있었어요'],bodri2:['경비원 보드리','tick','만지기 전에 신분증 보여 주세요'],panda2:['헬스장 판다','slip','대나무 기름 바르고 운동했어요'],
tiger2:['호랑이 선생님','','분필 가루가 굳어 버렸다'],lion2:['파마한 사자','paint','염색하다가 온몸을…'],eagle2:['가발 독수리','','가발은 살살. 비싼 거야'],giraffe2:['목 보호대 기린','gum','목이 기니까 껌이 많이 붙어요'],elephant2:['소방관 코끼리','','불은 껐는데 내가 숯이 됐네'],
cat3:['로봇청소기 대왕 고양이','flea','청소기는 깨끗한데 내가 더럽다냥'],kumi3:['지옥에서 온 쿠미','','지옥에는 목욕탕이 없더라고'],penguin3:['걸어다니는 냉장고','slip','안에서 반찬 국물이 샜어요'],bodri3:['로켓 보드리','tick','발사 5초 전… 아하하 간지러!'],panda3:['뭐든 다 판다','','때도 팝니다. 얼마예요?'],
tiger3:['곶감 무서운 호랑이','gum','곶감인 줄 알고 껌을 밟았어'],lion3:['사자! 증권왕','gum','사자고 했더니 껌만 샀어'],eagle3:['독수리 타법','paint','먹물 쏟았는데 두 손가락뿐이라'],giraffe3:['크레인 기린','paint','공사장 페인트 통을 엎었어요'],elephant3:['변기 코끼리','','나 하나 씻으면 물값이…']};
export const BATH=[
{n:'동네 목욕탕',boss:'때 대왕',g:['cat1','kumi1','penguin1','bodri1','cat2','panda1','tiger1','lion1','eagle1','kumi2']},
{n:'불가마 찜질방',boss:'구운 때 대왕',g:['giraffe1','penguin2','elephant1','cat1','bodri2','panda2','tiger1','kumi1','lion1','tiger2']},
{n:'별밤 노천탕',boss:'원시 때 대왕',g:['panda1','elephant2','eagle2','bodri1','lion2','giraffe1','cat2','giraffe2','penguin1','cat3']},
{n:'구름 온천',boss:'천상계 때 대왕',g:['kumi3','tiger2','penguin3','elephant1','bodri3','eagle1','panda2','giraffe3','kumi2','panda3']},
{n:'우주 목욕탕',boss:'은하 때 대왕',g:['tiger3','elephant2','eagle3','lion2','bodri2','giraffe2','lion3','penguin2','eagle2','elephant3']}];
// 때 미는 도구: 레벨마다 이름이 바뀐다
export const MITT=[[1,'초록 때수건','#3f9e55'],[10,'이태리 때수건','#e5432f'],[25,'까칠한 때수건','#f08a1d'],[45,'철수세미 장갑','#8b98ab'],[70,'번개 때수건','#ffd028'],[100,'용 비늘 때수건','#8a4be0'],[140,'황금 때수건','#ffb400'],[190,'우주 때수건','#28d7f0']];
export const mittOf=l=>MITT.filter(m=>l>=m[0]).pop();
const K={pg:1.19,fg:1.2,ff:1.07,df:1.13,td:1.2,tl:1.155,bh:33};
export const UP={pow:{n:'때수건',c:50,g:K.pg,t:'미는 힘'},size:{n:'손바닥',c:220,g:1.62,max:20,t:'미는 넓이'},fee:{n:'입장료',c:80,g:K.fg,t:'손님이 내는 돈'},aqua:{n:'샤워·비누',c:180,g:1.55,max:20,t:'씻고 거품 내는 속도'}};
// 알바: 가만히 있어도 돈을 번다
export const JOB=[['cat','카운터 고양이','졸면서 돈 받기',150,4],['penguin','얼음물 펭귄','냉탕 온도 지키기',1500,26],['bodri','수건 개는 보드리','개다가 물고 도망',1.6e4,170],['panda','계란 굽는 판다','반은 자기가 먹음',1.7e5,1100],['tiger','세신사 호랑이','발톱은 깎고 옴',1.9e6,7400],['eagle','높은 데 청소 독수리','천장 물때 담당',2.2e7,5e4],['lion','미용실 사자','모두 갈기 머리로',2.6e8,3.5e5],['giraffe','굴뚝 기린','목으로 연기 빼기',3.2e9,2.5e6],['elephant','보일러 코끼리','코로 온수 공급',4e10,1.8e7],['kumi','사장님 쿠미','하는 일 없음',5e11,1.3e8]].map(([a,n,d,c,v])=>({a,n,d,c,v}));
// 황금때로 사는 영구 능력
export const GOLD={pow:{n:'황금 손목',d:'미는 힘 +50%',c:1},fee:{n:'단골 소문',d:'손님 돈 +50%',c:1},job:{n:'알바 교육',d:'알바 수입 +100%',c:1},crit:{n:'때 냄새 감별',d:'왕때가 한 개 더, 값 +25%',c:2,max:4},fever:{n:'시원한 손맛',d:'시원 게이지 +25%, 1초 더',c:2,max:6},night:{n:'야간 영업',d:'자는 동안 4시간 더 벎',c:2,max:4}};
export const fresh=()=>({v:1,coin:0,up:{pow:1,size:1,fee:1,aqua:1},job:JOB.map(()=>0),bath:0,i:0,loop:0,open:0,gold:0,perk:{pow:0,fee:0,job:0,crit:0,fever:0,night:0},book:{},tung:0,ball:0,served:0,bosses:0,quest:0,qv:0,seen:{},snd:1,mus:1,t:Date.now(),mile:0,total:0});
export const stage=s=>s.loop*5+s.bath; export const depth=s=>stage(s)*10+Math.min(9,s.i);
const mile=l=>2**[25,50,100,150,200,250,300,400,500].filter(x=>l>=x).length;
export const power=s=>1.11**(s.up.pow-1)*(1+.5*s.perk.pow); export const radius=s=>44+2.4*(s.up.size-1);
export const aqua=s=>1+.12*(s.up.aqua-1); export const bookLv=n=>n>=10?3:n>=3?2:n>=1?1:0; export const bookMul=s=>1+.05*Object.values(s.book).reduce((a,n)=>a+bookLv(n),0);
export const fee=(s,d=depth(s))=>100*K.df**d*K.ff**(s.up.fee-1)*(1+.5*s.perk.fee)*bookMul(s);
export const tough=d=>K.td**Math.min(d,50)*K.tl**Math.max(0,d-50); export const cost=(k,l)=>Math.round(UP[k].c*UP[k].g**(l-1)); export const jobCost=(i,l)=>Math.round(JOB[i].c*1.15**l);
export const jobGain=(s,i,l=s.job[i])=>JOB[i].v*l*mile(l)*(1+s.perk.job)*bookMul(s); export const idle=s=>JOB.reduce((a,_,i)=>a+jobGain(s,i),0); export const hours=s=>4+4*s.perk.night;
// 한 번 지나갈 때 때가 벗겨지는 양(1=전부). 너무 세거나 약해도 손맛이 남게 묶어 둠
export const bite=s=>Math.max(.045,Math.min(.62,.30*(power(s)/tough(depth(s)))**.8)); export const lumps=s=>Math.min(9,3+(s.bath>0)+(s.i%5===4?2:0)+s.perk.crit); export const lumpPay=s=>fee(s)*.06*(1+.25*s.perk.crit);
export const bossHP=s=>tough(stage(s)*10+9)*K.bh; export const bossHit=s=>power(s); export const bossPay=s=>fee(s,stage(s)*10+9)*8; export const goldGain=s=>1+s.bath+s.loop*2;
export const guestOf=s=>s.i<10?BATH[s.bath].g[s.i]:BATH[s.bath].g[(s.served*7+3)%10];
// 사기: 되면 true
export function buy(s,k){ const l=s.up[k],c=cost(k,l); if((UP[k].max&&l>=UP[k].max)||s.coin<c) return false; s.coin-=c; s.up[k]++; note(s,'up'); return true; }
export function hire(s,i){ const c=jobCost(i,s.job[i]); if(s.coin<c) return false; s.coin-=c; s.job[i]++; note(s,'job'); return true; }
export function perk(s,k){ const p=GOLD[k],c=p.c+s.perk[k]*p.c; if((p.max&&s.perk[k]>=p.max)||s.gold<c) return false; s.gold-=c; s.perk[k]++; return true; } export const perkCost=(s,k)=>GOLD[k].c*(1+s.perk[k]);
export function earn(s,v){ s.coin+=v; s.total+=v; }
// 손님 끝: star 1~3, 도감 단계가 오르면 알려 줌
export function done(s,star){ const g=guestOf(s),pay=Math.round(fee(s)*(1+.25*(star-1))),b=bookLv(s.book[g]||0); s.book[g]=(s.book[g]||0)+1; earn(s,pay); s.served++; note(s,'wash'); star===3&&note(s,'star'); s.i++; return {pay,g,up:bookLv(s.book[g])>b?bookLv(s.book[g]):0,first:s.book[g]===1,boss:s.i>=10}; }
export function beat(s){ const pay=Math.round(bossPay(s)),g=goldGain(s); earn(s,pay); s.gold+=g; s.bosses++; note(s,'boss'); const last=s.bath===4; if(!last){ s.bath++; s.i=0; } else s.i=10; return {pay,gold:g,last}; }
// 새 지점: 돈·장비·알바는 처음부터, 황금때 능력·도감은 그대로
export function branch(s){ const f=fresh(); s.loop++; s.bath=0; s.i=0; s.gold+=10+s.loop*5; s.up=f.up; s.job=f.job; s.coin=Math.round(fee(s)*25); }
// 할 일: 하나씩 차례로
const Q=[['wash',1,'손님 1명 씻기기'],['up',1,'아래에서 때수건 강화하기'],['wash',3,'손님 3명 씻기기'],['job',1,'알바 1명 뽑기'],['up',6,'장비 6번 강화하기'],['star',2,'별 3개 받기 2번'],['wash',5,'손님 5명 씻기기'],['boss',1,'때 대왕 물리치기'],['job',10,'알바 10번 키우기'],['pop',15,'왕때 15개 터뜨리기'],['up',15,'장비 15번 강화하기'],['fever',3,'시원~ 타임 3번 하기']];
const loopQ=[['wash',10,'손님 10명 씻기기'],['up',25,'장비 25번 강화하기'],['pop',40,'왕때 40개 터뜨리기'],['job',25,'알바 25번 키우기'],['star',7,'별 3개 받기 7번'],['fever',6,'시원~ 타임 6번 하기'],['boss',1,'때 대왕 물리치기']];
export const quest=s=>{ const q=s.quest<Q.length?Q[s.quest]:loopQ[(s.quest-Q.length)%loopQ.length]; return {k:q[0],n:q[1],t:q[2],v:Math.min(s.qv,q[1]),ok:s.qv>=q[1],pay:Math.round(Math.max(120,fee(s)*(s.quest<4?1:2)))}; };
export function note(s,k,n=1){ if(quest(s).k===k) s.qv+=n; } export function claim(s){ const q=quest(s); if(!q.ok) return 0; earn(s,q.pay); s.quest++; s.qv=0; return q.pay; }
export function away(s,now=Date.now()){ const sec=Math.min(hours(s)*3600,Math.max(0,(now-s.t)/1000)); s.t=now; return {sec,pay:Math.round(idle(s)*sec*.5)}; }
// 큰 수: 만 억 조 경 해 …
const U=['','만','억','조','경','해','자','양','구','간','정','재','극']; export function won(x){ x=Math.floor(x); if(x<1e4) return x.toLocaleString('ko'); let i=0; while(x>=1e4&&i<U.length-1){ x/=1e4; i++; } if(x>=9999.5&&i<U.length-1){ x/=1e4; i++; } return (x>=1000?Math.floor(x).toLocaleString('ko'):x>=100?Math.floor(x):(Math.floor(x*10)/10))+U[i]; }
// 저장 불러오기: 모르는 값이 있어도 안 깨지게
export function load(t){ const f=fresh(); try{ const o=JSON.parse(t); if(!o||typeof o!=='object') return f; const n=(v,d,a=0,b=1e300)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d; for(const k of['coin','loop','gold','tung','served','bosses','quest','qv','t','total','ball']) f[k]=n(o[k],f[k]); f.bath=Math.floor(n(o.bath,0,0,4)); f.i=Math.floor(n(o.i,0,0,10)); for(const k in f.up) f.up[k]=Math.floor(n(o.up?.[k],1,1,UP[k].max||5000)); for(const k in f.perk) f.perk[k]=Math.floor(n(o.perk?.[k],0,0,GOLD[k].max||999)); f.job=f.job.map((_,i)=>Math.floor(n(o.job?.[i],0,0,5000))); for(const k in GUEST) if(o.book?.[k]>0) f.book[k]=Math.floor(n(o.book[k],0)); if(o.seen&&typeof o.seen==='object') f.seen={...o.seen}; f.snd=o.snd===0?0:1; f.mus=o.mus===0?0:1; }catch(e){ return fresh(); } return f; }
