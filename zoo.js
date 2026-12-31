// 몬스터 도감과 맵·단계 편성. 숫자와 이름은 여기서만 바꿈 (움직임은 vs.js, 그림은 art3d/mobs2.py·mobs3.py)
// size=몸집, hp·atk·v=같은 몸집끼리의 배율, hard=방어력, weak=약한 속성, imm=[악몽, 지옥]에서 안 통하는 속성, fly=장애물을 넘어 다님, blood=튀는 색(없으면 기계·사람)
const Z=(name,size,hp,atk,v,hard,weak,imm,say,o={})=>({name,size,hp,atk,v,hard,weak,imm,say,...o});
export const ZOO={
// 1막 곤충 숲
ladybug:Z('무당벌레','small',1,1,1,0,'fire',[null,'cold'],'날아올라 덮침',{blood:0x8a7a1c,crawl:1}),
wasp:Z('말벌','small',.75,1.1,1.45,0,'cold',[null,'volt'],'아주 빠르게 날아와 쏘고 빠짐',{blood:0x9a7a14,fly:1}),
mantis:Z('사마귀','medium',1,1,1,1,'cold',['volt','volt'],'웅크렸다 튀어나와 벰',{blood:0x7c9a2e,crawl:1}),
spider:Z('독거미','medium',1.05,.95,1.1,1,'fire',[null,'cold'],'거미줄을 뱉어 발을 묶음',{blood:0x5a6a24,crawl:1,far:1}),
centi:Z('왕지네','medium',1.1,1.1,1.15,2,'volt',[null,'fire'],'갑자기 두 배로 빨라짐. 물리면 독이 퍼짐',{blood:0x8a6a1c,crawl:1,ail:'poison'}),
beetle:Z('장수풍뎅이','large',1,1,1,4,'volt',[null,'phys'],'뿔로 돌진, 벽에 박으면 기절',{blood:0x6a5a24,crawl:1,phys:20}),
scorp:Z('검은 전갈','large',1.15,1.45,.72,4,'cold',[null,'fire'],'느리지만 꼬리 한 방이 셈. 맞으면 저주로 방어력이 깎임',{blood:0x5a5a1c,crawl:1,ail:'curse'}),
// 2막 썩은 농장
zrat:Z('썩은 닭','small',1,1,1,0,'fire',['cold','cold'],'지그재그로 빠르게 뜀',{blood:0x4a1814}),
bat:Z('흡혈박쥐','small',.7,.9,1.5,0,'volt',[null,'fire'],'어지럽게 날며 물고, 물면 피가 참',{blood:0x5a1010,fly:1}),
ghost:Z('떠도는 유령','small',.9,1.15,1,0,'fire',['phys','phys'],'벽을 지나 다가옴. 할퀴기가 잘 안 통하고 닿으면 저주',{fly:1,ghost:1,ail:'curse'}),
zrabbit:Z('썩은 돼지','medium',1,1,1,1,'fire',[null,'volt'],'죽으면 독가스를 뿜음',{blood:0x46221a}),
skel:Z('해골 병사','medium',.95,1.1,1.05,1,'fire',[null,'cold'],'쓰러져도 한 번 다시 일어남',{bone:1}),
bowbone:Z('해골 궁수','medium',.75,1,1,0,'fire',[null,'volt'],'멀리서 빠른 화살을 쏨',{bone:1,far:1}),
zombie:Z('좀비','large',1.35,1.15,.62,1,'fire',[null,'cold'],'아주 느리지만 질기고, 잡히면 발이 묶임',{blood:0x3a3a18}),
zbear:Z('썩은 황소','large',1,1,1,2,'cold',[null,'phys'],'피가 반 남으면 미쳐 날뜀',{blood:0x4a1814}),
// 3막 인간 도시
thief:Z('좀도둑','small',1,1,1,1,'cold',[null,'volt'],'사료를 훔쳐 먹고 달아남',{man:1}),
rat:Z('시궁쥐','small',.65,.85,1.35,0,'fire',[null,'cold'],'떼로 몰려와 정신없이 뜀',{blood:0x4a1814}),
crow:Z('까마귀','small',.7,1.05,1.4,0,'volt',[null,'cold'],'하늘에서 내리꽂음',{blood:0x5a1010,fly:1}),
broom:Z('빗자루 아저씨','medium',1,1,1,1,'volt',[null,'fire'],'맞으면 뒤로 쓸려 나감',{man:1}),
punk:Z('쇠파이프 깡패','medium',1.05,1.2,1.1,1,'cold',[null,'fire'],'가까워지면 갑자기 뛰어들어 후려침',{man:1}),
slime:Z('하수구 슬라임','medium',1.3,.95,.75,0,'cold',[null,'phys'],'죽으면 둘로 갈라짐. 닿으면 독이 퍼짐',{blood:0x4a6a1c,ail:'poison'}),
guard:Z('경비원','large',1,1,1,3,'volt',['cold','cold'],'호루라기로 동료를 빠르게 함',{man:1}),
worker:Z('망치 인부','large',1.3,1.35,.66,3,'fire',[null,'volt'],'망치로 땅을 내려찍음. 맞으면 저주로 방어력이 깎임',{man:1,ail:'curse'}),
// 4막 군부대
drone:Z('정찰 드론','small',1,1,1,3,'volt',[null,'phys'],'둘레를 돌며 쏨',{fly:1,far:1}),
dogbot:Z('로봇 사냥개','small',.95,1.15,1.6,2,'volt',[null,'cold'],'제일 빠름. 달려와서 물고 늘어짐',{}),
minebot:Z('자폭 로봇','small',.8,1,1.3,2,'cold',[null,'fire'],'붙어서 터짐. 삑삑거리면 도망칠 것',{}),
soldier:Z('바주카 병사','medium',1,1,1,1,'fire',[null,'cold'],'터지는 로켓을 쏨',{man:1,far:1}),
sniper:Z('저격병','medium',.75,1.2,.9,1,'cold',[null,'volt'],'빨간 선으로 겨눈 뒤 아주 센 한 발',{man:1,far:1}),
tank:Z('전차','large',1,1,1,5,'volt',['fire','fire'],'포탄을 떨어뜨림',{phys:20,far:1}),
shield:Z('방패병','large',1.05,.95,.8,4,'cold',[null,'fire'],'방패로 할퀴기를 막음 (얼리거나 기절시키면 뚫림). 부딪히면 저주',{man:1,ail:'curse'}),
// 5막 외계 행성
jelly:Z('심해 해파리','small',1,1,1,0,'fire',['volt','volt'],'죽으면 둘로 갈라짐',{blood:0x6a4a8a,fly:1}),
eye:Z('떠다니는 눈알','small',.85,1,1.05,0,'fire',[null,'cold'],'둘레를 돌며 번개를 쏨',{blood:0x7a2a3a,fly:1,far:1}),
alien:Z('회색 외계인','medium',1,1,1,2,'cold',[null,'fire'],'순간이동해서 덤빔',{blood:0x5a8a5a}),
worm:Z('땅굴벌레','medium',1.2,1.25,.8,2,'cold',[null,'volt'],'땅속에 숨었다가 발밑에서 솟음. 물리면 독',{blood:0x6a3a5a,ail:'poison'}),
xhound:Z('수정 사냥개','medium',.95,1.15,1.45,1,'fire',[null,'cold'],'무섭게 빠르고 멀리서도 뛰어듦',{blood:0x2a8a7a}),
ufo:Z('비행접시','large',1,1,1,4,'volt',[null,'phys'],'빛으로 끌어당김',{fly:1,far:1}),
golem:Z('수정 골렘','large',1.45,1.5,.58,5,'fire',[null,'phys'],'제일 느리고 제일 셈. 땅을 부수고 저주를 검',{phys:15}),ail:'curse'};
// 막마다 열 단계: [장소 이름, 나오는 놈:비율, 판 성격(vs.js의 MOOD), 한 줄 소개]. 1~4단계는 한 단계에 새 몬스터를 하나둘씩만 보여 줘 익히게 하고, 5단계부터 배운 놈들이 비율을 달리해 섞여 나옴. 5단계=중간 보스, 10단계=막 보스. 나머지 단계 끝에는 두목
export const ACTS=[
{act:'1막',mid:['spider_boss','여왕거미'],end:['beetle_boss','장수풍뎅이 왕'],set:'bug',stage:[
['이슬 숲길','ladybug:3 mantis:1','mix','무당벌레가 대부분이고 사마귀가 가끔 튀어나와요'],
['벌집 언덕','wasp:3 beetle:1','horde','말벌 떼가 빠르게 쏘고 빠져요. 장수풍뎅이는 옆으로 피하세요'],
['거미줄 골짜기','spider:3 centi:2 ladybug:1','mix','독거미가 멀리서 발을 묶고 왕지네가 파고들어요'],
['썩은 나무 밑','scorp:2 beetle:1 wasp:2','tough','덩치들이 느릿느릿 와요. 검은 전갈 꼬리 한 방을 조심하세요'],
['여왕거미 굴','spider:4 ladybug:2 scorp:1','king','온통 거미줄이에요. 끝에 여왕거미가 있어요'],
['지네 바위','centi:4 wasp:1 mantis:1 scorp:1','fierce','왕지네 소굴. 갑자기 두 배로 빨라져요'],
['버섯 늪','beetle:3 ladybug:3 spider:1','tough','장수풍뎅이 돌진 밭. 벽에 박으면 기절해요'],
['말라붙은 개울','ladybug:4 wasp:3 centi:1 scorp:1','horde','벌레 떼가 사방에서 쏟아져요'],
['사마귀 풀밭','mantis:4 wasp:2 spider:1 beetle:1','fierce','사마귀가 여기저기서 튀어나와 베어요'],
['왕의 참나무','beetle:2 mantis:2 wasp:2 centi:1 scorp:1','king','곤충이 다 모였어요. 끝에 장수풍뎅이 왕']]},
{act:'2막',mid:['skel_boss','해골 왕'],end:['zbear_boss','핏빛 황소 대왕'],set:'bone',stage:[
['버려진 닭장','zrat:3 zrabbit:1','horde','썩은 닭 떼. 썩은 돼지는 죽으면 독가스를 뿜어요'],
['박쥐 헛간','bat:3 zombie:1','mix','박쥐가 물면 피를 빨아요. 좀비에게 잡히면 발이 묶여요'],
['무너진 묘지','skel:3 bowbone:1 zrat:1','mix','해골은 한 번 다시 일어나요. 뒤에서 궁수가 쏴요'],
['잊힌 납골당','ghost:3 zbear:1 skel:1','fierce','유령은 할퀴기가 잘 안 통해요. 오라가 필요해요'],
['해골 왕의 무덤','skel:4 bowbone:2 bat:1 zombie:1','king','해골 군대예요. 끝에 해골 왕이 있어요'],
['유령 옥수수밭','ghost:4 zrabbit:2 zbear:1','mix','유령투성이. 화염 오라가 특히 좋아요'],
['비석 언덕','bowbone:3 zrat:3 zombie:1','horde','화살이 빗발쳐요. 궁수부터 잡으세요'],
['장의사 마당','zombie:3 skel:2 ghost:1 bowbone:1','tough','질긴 좀비 벽. 붙잡히지 마세요'],
['도살장','zrabbit:3 bat:2 zbear:2','fierce','독가스와 미친 황소. 한자리에 서 있지 마세요'],
['피의 외양간','zbear:3 zrat:2 skel:1 bat:2 zrabbit:1','king','황소들이 피가 반 남으면 날뛰어요. 끝에 황소 대왕']]},
{act:'3막',mid:['slime_boss','하수구 왕슬라임'],end:['guard_boss','경비대장'],set:'street',stage:[
['시장 뒷골목','thief:3 broom:1','mix','좀도둑이 사료를 훔쳐요. 빗자루에 맞으면 밀려나요'],
['쓰레기 처리장','rat:4 worker:1','horde','시궁쥐 떼 사이로 망치 인부가 땅을 내려찍어요'],
['하수구 입구','slime:3 punk:1 rat:1','tough','슬라임은 죽으면 둘로 갈라져요. 깡패는 갑자기 뛰어들어요'],
['까마귀 지붕','crow:3 guard:1 thief:1','fierce','까마귀가 내리꽂아요. 경비원 호루라기는 동료를 빠르게 해요'],
['왕슬라임 저수조','slime:4 rat:3 worker:1','king','끈적한 저수조. 끝에 왕슬라임이 있어요'],
['불 꺼진 공원','punk:4 crow:2 guard:1','fierce','깡패 소굴. 가까워지면 파이프가 날아와요'],
['재개발 공사장','worker:3 thief:2 punk:1','tough','망치 인부 천지. 바닥의 빨간 원을 피하세요'],
['지하 주차장','rat:5 broom:1 guard:1','horde','어두운 주차장에 쥐 떼가 바글바글해요'],
['폐차장','crow:3 slime:2 broom:1 worker:1','mix','위에서는 까마귀, 아래에서는 슬라임'],
['경비 본부','guard:3 punk:2 thief:2 broom:1 crow:1','king','경비원이 많아 모두 빨라져요. 끝에 경비대장']]},
{act:'4막',mid:['mech_boss','두 발 전투 로봇'],end:['tank_boss','전차 사령관'],set:'army',stage:[
['철조망 앞','drone:3 soldier:1','mix','드론이 돌며 쏘고 병사가 로켓을 날려요'],
['사냥개 훈련장','dogbot:3 shield:1','fierce','제일 빠른 로봇 사냥개. 방패병은 얼리거나 기절시키세요'],
['지뢰밭','minebot:3 soldier:1','horde','삑삑거리면 도망! 자폭 로봇이 몰려와요'],
['저격수 능선','sniper:2 tank:1 drone:1','tough','빨간 선이 보이면 피하세요. 전차는 포탄을 떨어뜨려요'],
['로봇 격납고','dogbot:3 minebot:2 shield:1 soldier:1','king','로봇만 가득. 끝에 두 발 전투 로봇'],
['관제탑','drone:5 sniper:1 shield:1','horde','하늘이 드론으로 까매요'],
['포병 진지','tank:3 soldier:2 dogbot:2','tough','포탄과 로켓이 쏟아져요. 계속 움직이세요'],
['무기고','shield:3 minebot:2 sniper:1','tough','방패 벽 뒤에서 자폭 로봇이 나와요'],
['참호','soldier:3 sniper:2 dogbot:2 drone:1','fierce','멀리서 쏘는 놈투성이. 원거리 방패가 좋아요'],
['사령부','tank:2 dogbot:2 sniper:1 minebot:2 shield:1 soldier:1','king','군대 총출동. 끝에 전차 사령관']]},
{act:'5막',mid:['golem_boss','불타는 수정 거인'],end:['ufo_boss','황금 비행접시'],set:'star',stage:[
['추락 지점','jelly:3 alien:1','horde','해파리는 죽으면 둘로 갈라져요. 외계인은 순간이동해요'],
['눈알 둥지','eye:3 ufo:1','mix','눈알이 돌며 번개를 쏘고 비행접시가 끌어당겨요'],
['수정 들판','golem:2 worm:1 jelly:1','tough','제일 센 골렘. 땅굴벌레는 발밑에서 솟아요'],
['사냥개 협곡','xhound:3 eye:1 ufo:1','fierce','수정 사냥개가 멀리서도 뛰어들어요'],
['수정 거인의 심장','golem:3 jelly:3 worm:1','king','골렘이 땅을 부숴요. 끝에 수정 거인'],
['땅굴 미로','worm:4 eye:2 alien:1 golem:1','fierce','발밑이 들썩이면 바로 비키세요'],
['보랏빛 바다','jelly:5 ufo:1 alien:1','horde','해파리 바다. 잡을수록 늘어나요'],
['무너진 신전','golem:2 xhound:2 eye:1','tough','느린 골렘과 빠른 사냥개가 같이 와요'],
['정거장','alien:4 ufo:2 eye:1','mix','여기저기서 순간이동해 나타나요'],
['황금 비행접시','ufo:2 xhound:2 eye:2 worm:1 alien:1 jelly:1','king','우주 군단이 다 모였어요. 끝에 황금 비행접시']]}];
// 대장마다 쓰는 기술 셋 (vs.js의 MOVES)
export const KINGS={spider_boss:['web','brood','slam'],beetle_boss:['charge','slam','ring'],skel_boss:['raise','fan','slam'],zbear_boss:['charge','quake','slam'],slime_boss:['jump','spit','slam'],guard_boss:['call','charge','slam'],mech_boss:['stream','missiles','quake'],tank_boss:['carpet','missiles','fan'],golem_boss:['quake','burst','ring'],ufo_boss:['burst','beam','missiles']}, PLAIN=['slam','charge'];
export const sizeOf=id=>ZOO[id.replace('_boss','')]?.size||'large';
