// 동물 아홉 마리와 몬스터 설정표. 숫자는 전부 여기서만 바꿈
// 역할: single=한 마리만 세게, multi=여러 마리, cc=멈추거나 밀쳐서 길을 막음
export const ROLES={single:{name:'한 놈만',desc:'한 마리를 세게 때려요'},multi:{name:'여러 놈',desc:'여럿을 한꺼번에 때려요'},cc:{name:'길막이',desc:'얼리고 기절시키고 밀쳐요'}};
// how=때리는 모양: zeal 붙어서 한 놈만, dive 멀리 날아가 한 놈, sweep 앞을 좌우로 넓게, ring 자기 둘레 전부, line 앞으로 쭉, cone 부채꼴로 뿜기, slam 앞을 내려찍기
// reach=몸에서 닿는 거리, wide=함께 맞는 넓이, run=달려가는 빠르기, leash=앞으로 나갈 수 있는 곳, guard=맞을 때 받는 피해, hits=한 동작에 때리는 수, wind=때리기까지 드는 시간
// hide=몬스터 눈에 덜 띄는 정도
// good·bad=잘 잡는 크기와 약한 크기 (피해와 맞는 아픔이 함께 바뀜: EDGE), forms=주특기를 1·3·5번 올릴 때 바뀌는 모습의 이름
export const EDGE={good:[1.3,.8],bad:[.8,1.25]};
export const ANIMALS={
bodri:{name:'강아지',role:'single',how:'zeal',atk:39,rate:1.15,reach:62,wide:0,hits:2,run:430,leash:190,guard:.72,good:'medium',bad:'large',wind:.12,color:0xff8a2a,style:'물고 할퀴기',desc:'앞장서서 달려가 한 놈을 물고 늘어져요. 때릴수록 더 아파요',spec:['연타 +1','한 번에 한 대 더'],forms:['연속 할퀴기','송곳니 마무리','황금 분신']},
cat:{name:'고양이',role:'single',how:'zeal',atk:39,rate:1.75,reach:58,wide:0,hits:1,run:900,leash:230,hide:170,guard:1.15,good:'small',bad:'large',crit:.20,critDmg:.6,pick:'weak',wind:.10,color:0xff5fa8,style:'암살',desc:'다 죽어 가는 놈에게 순식간에 뛰어들어 치명타로 끝내요. 숨어 있어서 덜 맞아요',spec:['급소 노리기','치명타 확률 +10%'],forms:['엇갈려 베기','그림자 발톱','처형']},
eagle:{name:'독수리',role:'single',how:'dive',atk:158,rate:.52,reach:660,wide:0,hits:1,run:200,leash:-60,hide:300,guard:1.2,pick:'strong',good:'large',bad:'small',wind:.24,color:0xffd23a,style:'내리꽂기',desc:'하늘에서 제일 센 놈을 골라 한 방에 꽂아요. 멀리 있어 덜 맞아요',spec:['대장 사냥','대장·정예 피해 +30%'],forms:['바람 창','두 번 꽂기','번개 창']},
tiger:{name:'호랑이',role:'multi',how:'sweep',atk:37,rate:.72,reach:180,wide:150,hits:1,run:330,leash:165,guard:.95,good:'large',bad:'small',wind:.16,color:0xff9420,style:'좌우 가르기',desc:'긴 앞발로 앞을 왼쪽부터 오른쪽까지 한 번에 갈라요',spec:['큰 앞발','여럿 맞을수록 피해 +8%씩'],forms:['넓은 발톱','폭풍 가르기','용암 발톱']},
lion:{name:'사자',role:'multi',how:'ring',atk:25,rate:.60,reach:165,wide:0,hits:1,run:300,leash:175,guard:.8,good:'small',bad:'medium',wind:.22,color:0xffb52a,style:'포효',desc:'한가운데로 들어가 둘레를 전부 때려요. 많이 몰릴수록 좋아요',spec:['왕의 위엄','포효에 맞으면 방어력이 깎이고 더 아파요'],forms:['두 겹 포효','땅울림','태양의 왕']},
giraffe:{name:'기린',role:'multi',how:'line',atk:38,rate:.58,reach:300,wide:46,hits:1,run:260,leash:100,guard:1.05,good:'medium',bad:'small',wind:.20,color:0xf0c05a,style:'목 내려찍기',desc:'긴 목으로 앞을 쭉 내려찍어요. 멀리 있는 놈일수록 더 아파요',spec:['긴 목','때리는 폭 +25%'],forms:['굵은 내려찍기','땅 가르기','하늘 기둥']},
penguin:{name:'펭귄',role:'cc',how:'cone',atk:10,rate:.34,reach:215,wide:58,hits:5,run:280,leash:115,guard:.95,good:'small',bad:'large',cc:'freeze',time:1.1,wind:.26,color:0x7fd8ff,style:'얼음 숨결',desc:'입에서 찬 숨을 길게 뿜어 앞에 있는 놈들을 꽁꽁 얼려요',spec:['꽁꽁','어는 시간 +0.25초'],forms:['센 찬바람','고드름 숨결','빙하 숨결']},
panda:{name:'판다',role:'cc',how:'slam',atk:70,rate:.36,reach:115,wide:92,hits:1,run:260,leash:185,guard:.7,good:'large',bad:'medium',cc:'stun',time:1.4,wind:.24,color:0x8fdc5a,style:'대나무 찍기',desc:'제일 단단해요. 앞에서 버티다가 크게 내려찍어 기절시켜요',spec:['굵은 대나무','기절 시간 +0.3초'],forms:['땅 울리기','대나무 솟기','대나무 폭발']},
elephant:{name:'코끼리',role:'cc',how:'line',atk:11,rate:.36,reach:330,wide:62,hits:4,run:220,leash:120,guard:.72,good:'medium',bad:'small',cc:'push',time:190,wind:.24,color:0x5ab0ff,style:'물대포',desc:'코로 물을 길게 뿜어 한 줄을 통째로 밀어내요',spec:['센 물살','밀치는 거리 +30%'],forms:['굵은 물줄기','세 갈래 물','해일']}};
export const ROSTER=Object.keys(ANIMALS), PARTY=3, STARTERS=['bodri','tiger','penguin'];
// 파티가 정상인지 (서로 다른 셋). 아니면 기본 셋
export const party=p=>Array.isArray(p)&&p.length===PARTY&&new Set(p).size===PARTY&&p.every(k=>ANIMALS[k])?[...p]:[...STARTERS];
// 같은 장비라도 동물마다 효과가 다름 (1=그대로). 표에 없는 것은 1
export const FIT={bodri:{leech:1.5,extra:1,chain:1,reach:.6,crit:1,freeze:.7,burn:.8,poison:1.2},cat:{leech:1.3,extra:.7,chain:1.3,reach:.8,crit:1.5,freeze:.5,burn:.6,poison:1},eagle:{leech:0.5,extra:1.3,chain:1.2,reach:1.5,crit:1.3,freeze:1.4,burn:1.4,poison:1.3},tiger:{leech:1.1,extra:.5,chain:.6,reach:1,crit:1,freeze:.8,burn:1.3,poison:.9},lion:{leech:1.2,extra:.4,chain:.4,reach:.7,crit:.6,freeze:.7,burn:1.5,poison:.8},giraffe:{leech:0.7,extra:.5,chain:.6,reach:1.5,crit:.8,freeze:.8,burn:1,poison:.9},penguin:{leech:0.5,extra:.8,chain:1,reach:1,crit:.6,freeze:2,burn:.3,poison:.8},panda:{leech:1.4,extra:1.2,chain:.9,reach:.8,crit:1,freeze:1.2,burn:1,poison:1.5},elephant:{leech:0.8,extra:.7,chain:.8,reach:1.3,crit:.7,freeze:1.4,burn:.4,poison:.8}};
export const fit=(id,k)=>FIT[id]?.[k]??1;
export const MOBS={bug:{name:'벌레',size:'small',hp:26,armor:0,speed:90},rat:{name:'들쥐·너구리',size:'medium',hp:60,armor:2,speed:65},boar:{name:'멧돼지·곰',size:'large',hp:170,armor:5,speed:42}};
// 한 대 피해 = 공격력 − 방어력 (아무리 단단해도 공격력의 15%는 들어감)
export const hitDamage=(atk,armor)=>Math.max(1,atk*.15,atk-armor);
