// 몬스터 도감과 맵·단계 편성. 숫자와 이름은 여기서만 바꿈 (움직임은 vs.js, 그림은 art3d/mobs2.py·mobs3.py)
// size=몸집, hp·atk·v=같은 몸집끼리의 배율, hard=방어력, weak=약한 속성, imm=[악몽, 지옥]에서 안 통하는 속성, fly=장애물을 넘어 다님, blood=튀는 색(없으면 기계·사람)
const Z=(name,size,hp,atk,v,hard,weak,imm,say,o={})=>({name,size,hp,atk,v,hard,weak,imm,say,...o});
export const ZOO={
// 1막 곤충 숲
ladybug:Z('무당벌레','small',1,1,1,0,'fire',[null,'cold'],'날아올라 덮침',{blood:0x8a7a1c,crawl:1}),
wasp:Z('말벌','small',.75,1.1,1.45,0,'cold',[null,'volt'],'아주 빠르게 날아와 쏘고 빠짐',{blood:0x9a7a14,fly:1}),
mantis:Z('사마귀','medium',1,1,1,1,'cold',['volt','volt'],'웅크렸다 튀어나와 벰',{blood:0x7c9a2e,crawl:1}),
spider:Z('독거미','medium',1.05,.95,1.1,1,'fire',[null,'cold'],'거미줄을 뱉어 발을 묶음',{blood:0x5a6a24,crawl:1,far:1}),
centi:Z('왕지네','medium',1.1,1.1,1.15,2,'volt',[null,'fire'],'기다가 갑자기 두 배로 빨라짐',{blood:0x8a6a1c,crawl:1}),
beetle:Z('장수풍뎅이','large',1,1,1,4,'volt',[null,'phys'],'뿔로 돌진, 벽에 박으면 기절',{blood:0x6a5a24,crawl:1,phys:20}),
scorp:Z('검은 전갈','large',1.15,1.45,.72,4,'cold',[null,'fire'],'느리지만 꼬리 한 방이 아주 셈',{blood:0x5a5a1c,crawl:1}),
// 2막 썩은 농장
zrat:Z('썩은 닭','small',1,1,1,0,'fire',['cold','cold'],'지그재그로 빠르게 뜀',{blood:0x4a1814}),
bat:Z('흡혈박쥐','small',.7,.9,1.5,0,'volt',[null,'fire'],'어지럽게 날며 물고, 물면 피가 참',{blood:0x5a1010,fly:1}),
ghost:Z('떠도는 유령','small',.9,1.15,1,0,'fire',['phys','phys'],'벽을 지나 스르륵 다가옴. 할퀴기가 잘 안 통함',{fly:1,ghost:1}),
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
slime:Z('하수구 슬라임','medium',1.3,.95,.75,0,'cold',[null,'phys'],'죽으면 둘로 갈라짐',{blood:0x4a6a1c}),
guard:Z('경비원','large',1,1,1,3,'volt',['cold','cold'],'호루라기로 동료를 빠르게 함',{man:1}),
worker:Z('망치 인부','large',1.3,1.35,.66,3,'fire',[null,'volt'],'느리지만 망치로 땅을 내려찍음',{man:1}),
// 4막 군부대
drone:Z('정찰 드론','small',1,1,1,3,'volt',[null,'phys'],'둘레를 돌며 쏨',{fly:1,far:1}),
dogbot:Z('로봇 사냥개','small',.95,1.15,1.6,2,'volt',[null,'cold'],'제일 빠름. 달려와서 물고 늘어짐',{}),
minebot:Z('자폭 로봇','small',.8,1,1.3,2,'cold',[null,'fire'],'붙어서 터짐. 삑삑거리면 도망칠 것',{}),
soldier:Z('바주카 병사','medium',1,1,1,1,'fire',[null,'cold'],'터지는 로켓을 쏨',{man:1,far:1}),
sniper:Z('저격병','medium',.75,1.2,.9,1,'cold',[null,'volt'],'빨간 선으로 겨눈 뒤 아주 센 한 발',{man:1,far:1}),
tank:Z('전차','large',1,1,1,5,'volt',['fire','fire'],'포탄을 떨어뜨림',{phys:20,far:1}),
shield:Z('방패병','large',1.05,.95,.8,4,'cold',[null,'fire'],'방패로 할퀴기를 막음. 얼리거나 기절시키면 뚫림',{man:1}),
// 5막 외계 행성
jelly:Z('심해 해파리','small',1,1,1,0,'fire',['volt','volt'],'죽으면 둘로 갈라짐',{blood:0x6a4a8a,fly:1}),
eye:Z('떠다니는 눈알','small',.85,1,1.05,0,'fire',[null,'cold'],'둘레를 돌며 번개를 쏨',{blood:0x7a2a3a,fly:1,far:1}),
alien:Z('회색 외계인','medium',1,1,1,2,'cold',[null,'fire'],'순간이동해서 덤빔',{blood:0x5a8a5a}),
worm:Z('땅굴벌레','medium',1.2,1.25,.8,2,'cold',[null,'volt'],'땅속으로 들어갔다가 발밑에서 솟음',{blood:0x6a3a5a}),
xhound:Z('수정 사냥개','medium',.95,1.15,1.45,1,'fire',[null,'cold'],'무섭게 빠르고 멀리서도 뛰어듦',{blood:0x2a8a7a}),
ufo:Z('비행접시','large',1,1,1,4,'volt',[null,'phys'],'빛으로 끌어당김',{fly:1,far:1}),
golem:Z('수정 골렘','large',1.45,1.5,.58,5,'fire',[null,'phys'],'제일 느리고 제일 셈. 땅을 부숨',{phys:15})};
// 막마다 열 단계: [장소 이름, 나오는 놈들]. 5단계=중간 보스, 10단계=막 보스. 나머지 단계 끝에는 두목(그 단계의 덩치 큰 놈)이 나옴
export const ACTS=[
{act:'1막',mid:['spider_boss','여왕거미'],end:['beetle_boss','장수풍뎅이 왕'],set:'bug',stage:[['이슬 숲길','ladybug mantis beetle'],['벌집 언덕','wasp mantis beetle'],['거미줄 골짜기','ladybug spider beetle'],['썩은 나무 밑','wasp spider beetle ladybug'],['여왕거미 굴','ladybug spider scorp'],['지네 바위','wasp centi scorp'],['버섯 늪','ladybug centi beetle wasp'],['말라붙은 개울','wasp spider scorp centi'],['사마귀 풀밭','ladybug mantis scorp wasp'],['왕의 참나무','wasp centi beetle mantis']]},
{act:'2막',mid:['skel_boss','해골 왕'],end:['zbear_boss','핏빛 황소 대왕'],set:'bone',stage:[['버려진 닭장','zrat zrabbit zombie'],['박쥐 헛간','bat zrabbit zombie'],['무너진 묘지','zrat skel zbear'],['잊힌 납골당','bat skel zombie bowbone'],['해골 왕의 무덤','bat skel zombie'],['유령 옥수수밭','ghost zrabbit zbear'],['비석 언덕','zrat bowbone zbear ghost'],['장의사 마당','ghost skel zombie bowbone'],['도살장','bat zrabbit zbear ghost'],['피의 외양간','zrat skel zbear bat']]},
{act:'3막',mid:['slime_boss','하수구 왕슬라임'],end:['guard_boss','경비대장'],set:'street',stage:[['시장 뒷골목','thief broom guard'],['쓰레기 처리장','rat broom worker'],['하수구 입구','rat slime worker'],['까마귀 지붕','crow slime guard thief'],['왕슬라임 저수조','rat slime worker'],['불 꺼진 공원','crow punk guard'],['재개발 공사장','thief punk worker crow'],['지하 주차장','rat broom guard punk'],['폐차장','crow slime worker punk'],['경비 본부','thief punk guard broom']]},
{act:'4막',mid:['mech_boss','두 발 전투 로봇'],end:['tank_boss','전차 사령관'],set:'army',stage:[['철조망 앞','drone soldier shield'],['사냥개 훈련장','dogbot soldier tank'],['지뢰밭','minebot soldier shield'],['저격수 능선','dogbot sniper tank drone'],['로봇 격납고','minebot soldier shield'],['관제탑','drone sniper shield'],['포병 진지','dogbot soldier tank minebot'],['무기고','minebot sniper shield dogbot'],['참호','drone soldier tank sniper'],['사령부','dogbot sniper tank minebot']]},
{act:'5막',mid:['golem_boss','불타는 수정 거인'],end:['ufo_boss','황금 비행접시'],set:'star',stage:[['추락 지점','jelly alien golem'],['눈알 둥지','eye alien ufo'],['수정 들판','jelly xhound golem'],['사냥개 협곡','eye xhound ufo worm'],['수정 거인의 심장','jelly worm golem'],['땅굴 미로','eye alien golem worm'],['보랏빛 바다','jelly xhound ufo alien'],['무너진 신전','eye worm golem xhound'],['정거장','jelly alien ufo eye'],['황금 비행접시','eye xhound ufo worm']]}];
// 대장마다 쓰는 기술 셋 (vs.js의 MOVES)
export const KINGS={spider_boss:['web','brood','slam'],beetle_boss:['charge','slam','ring'],skel_boss:['raise','fan','slam'],zbear_boss:['charge','quake','slam'],slime_boss:['jump','spit','slam'],guard_boss:['call','charge','slam'],mech_boss:['stream','missiles','quake'],tank_boss:['carpet','missiles','fan'],golem_boss:['quake','burst','ring'],ufo_boss:['burst','beam','missiles']}, PLAIN=['slam','charge'];
export const sizeOf=id=>ZOO[id.replace('_boss','')]?.size||'large';
