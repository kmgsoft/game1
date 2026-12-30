// 세상(맵) 설정표. 숫자는 여기서만 바꿈. mobs=크기별 [이름, 그림], hp·atk·speed·armor=그 세상 몬스터의 성격, reach=멀리서 쏘는 거리
// 맵마다 단계 10개. 한 단계가 한 판(파도 5번, 약 5분). 5단계마다 큰 대장. 5단계를 깨면 다음 맵이 열림
export const STAGES=10, WAVES=5, BIG=5, OPEN_AT=5, LIVES=3, ORDER=['small','medium','large'];
export const isBig=stage=>stage%BIG===0;
// 열린 맵인지 (clear=맵마다 깬 단계 수, t=맵 번호+난이도×5)
export const opened=(clear,t)=>t===0||clear[t]>0||clear[t-1]>=OPEN_AT;
// 난이도 44개 × 맵 5곳 × 10단계 = 2,200단계 (한 단계 약 4분 40초, 쉬지 않고 약 일주일). 셋째 뒤로는 여섯 번마다 이름이 바뀜
export const DIFFS=['보통','악몽','지옥',...['심연','용암','빙하','폭풍','천상','신화','영원'].flatMap(n=>[1,2,3,4,5,6].map(i=>`${n} ${i}`))].slice(0,44), TIERS=DIFFS.length*5;
export const WORLDS=[
{name:'곤충 숲',trait:'작고 빠른 벌레가 떼로 몰려와요',mobs:{small:['무당벌레','ladybug'],medium:['사마귀','mantis'],large:['장수풍뎅이','beetle']},boss:'장수풍뎅이 왕',hp:.9,atk:.9,speed:1.15,armor:.8,pack:.45},
{name:'좀비 농장',trait:'느리지만, 잡아도 가끔 다시 일어나요',mobs:{small:['좀비 쥐','zrat'],medium:['좀비 토끼','zrabbit'],large:['좀비 곰','zbear']},boss:'좀비 곰 대왕',hp:1,atk:1,speed:.8,armor:.7,pack:.3,rise:.15},
{name:'인간 도시',trait:'황금 몬스터가 두 배로 나와요',mobs:{small:['좀도둑','thief'],medium:['빗자루 아저씨','broom'],large:['덩치 경호원','guard']},boss:'경호원 대장',hp:1.05,atk:1,speed:1,armor:1,pack:.3,gold:.02},
{name:'군부대',trait:'멀리서 쏘고, 방어력이 높아요',mobs:{small:['정찰 드론','drone'],medium:['바주카 병사','soldier'],large:['꼬마 전차','tank']},boss:'전차 사령관',hp:.95,atk:.95,speed:.95,armor:1.6,pack:.3,reach:60},
{name:'외계 행성',trait:'갑자기 가까이 순간이동해요',mobs:{small:['젤리 외눈이','jelly'],medium:['초록 외계인','alien'],large:['비행접시 로봇','ufo']},boss:'비행접시 황제',hp:1.1,atk:1.05,speed:1,armor:1.2,pack:.35,blink:.25}];
// 세상이 하나 올라갈 때마다 몬스터가 세지는 배율, 단계 하나는 세상 몇 개만큼인지
export const HP_UP=1.066, ATK_UP=1.028, STAGE_UP=.1;
// 슈퍼아머(빨간 테두리, 맞아도 멈추지 않음) 몬스터가 섞일 확률. 처음 세 맵에는 없고 어려울수록 많아짐. 대장은 악몽부터 항상
// 맵 번호+난이도×5(소수는 단계)에 따른 몬스터 체력·공격력 배율. 처음 세 난이도는 곱으로 오르고, 그 뒤로는 떨어지는 장비가 좋아지는 만큼만 오름
const late=(t,k,n)=>{ const g=t=>1+.0115*n*(5+2.5*t); return t<=15?1:(1+(g(t)/g(15)-1)*k)*(1+.0014*(t-15)); };
export const growth=t=>{ const q=Math.min(t,15); return {hp:HP_UP**q*late(t,LATE_HP,2),atk:ATK_UP**q*late(t,LATE_ATK,1)}; };
export const LATE_HP=1.14, LATE_ATK=1.1;
// 단계마다 붙는 특별한 날. 악몽부터 셋 중 두 단계에 나옴 (many=나오는 수, 나머지는 배율. trait=이 특수 몬스터가 많이 섞임)
export const DAYS={
swarm:{name:'떼거리의 날',desc:'많이 몰려오지만 약해요',many:1.4,hp:.72,atk:.8},giant:{name:'거인의 날',desc:'적게 나오지만 크고 단단해요',many:.6,hp:1.32,atk:1.2,size:1.25},gold:{name:'황금의 날',desc:'황금 몬스터가 쏟아져요',gold:.09},rush:{name:'질주의 날',desc:'빠르게 달려와요',speed:1.28,hp:.85},iron:{name:'철갑의 날',desc:'방패를 든 놈이 많아요',trait:'shield',odd:.28,hp:.9},boom:{name:'폭탄의 날',desc:'먼저 터뜨리면 한꺼번에 쓸려요',trait:'bomb',odd:.26},split:{name:'분열의 날',desc:'잡으면 갈라지는 놈이 많아요',trait:'split',odd:.2,hp:.85},treasure:{name:'보물의 날',desc:'장비가 두 배로 떨어져요',drop:2},study:{name:'깨달음의 날',desc:'경험치를 30% 더 받아요',exp:1.3,atk:1.08}};
export function dayOf(tier,stage){ if(tier<5||(tier+stage)%3===0) return null; const k=Object.keys(DAYS); return k[(tier*7+stage*5+Math.floor(tier/9))%k.length]; }
export const superRate=tier=>tier<3?0:Math.min(.42,.04+tier*.027);
