// 게임2 설정표: 손맛과 난이도 숫자는 전부 여기서만 바꿈 (단위: 미터, 초)
export const DOG={size:.22,tall:.52,top:3.05,accel:6.6,brake:12,coast:5,turnSlow:8,turnFast:3.1,grip:10,step:.26};
// 드리프트: 누르고 꺾으면 미끄러지며 급하게 돎. 오래 끌수록 불꽃이 파랑→주황→보라, 놓으면 그만큼 부스트
export const DRIFT={min:1.7,grip:2.3,turn:2.0,lean:1.6,level:[.55,1.25,2.1],time:[.55,.95,1.45],over:[1.25,1.35,1.45]};
// 순간 드리프트: 짧게(min초 이상) 꺾었다 놓으면 방귀가 뽕 나가며 튀어 나감. chain초 안에 또 하면 뽕뽕뽕 이어지며 점점 세짐(steps)
export const TOOT={min:.09,chain:1.5,time:[.34,.38,.42,.48,.55],over:[1.22,1.27,1.32,1.38,1.45],kick:[.55,.7,.85,1.0,1.2],fuel:.07};
// 점프: 짧게 누르면 낮게. 발이 떨어진 직후(late)와 땅에 닿기 직전(early)에 눌러도 뛰어 줌. 턱이 reach 안이면 매달려 올라감
export const JUMP={speed:4.75,cut:.48,up:12,down:17.5,hold:.62,late:.11,early:.14,reach:.68,hang:.26};
// 왈왈: 가까이(range)에서 짖으면 깜짝 놀라 펄쩍 뛰고 주저앉음. 같은 이에게 거듭하면 charm 순서로 점점 안 통함. 멀리서 짖으면 소리로 유인
// 화면이 강아지를 따라 도는 방식: dead=이만큼 꺾일 때까지는 안 돌고, gain=따라 도는 세기, max=1초에 도는 최대 각도, drift=드리프트 중 최대, soft=돌기 시작·멈출 때 부드러움, rest=손으로 돌린 뒤 쉬는 시간
export const TURN={dead:.16,gain:1.35,max:1.15,drift:.8,soft:5,rest:1.2,modes:[.65,1,1.6]};
export const BARK={range:4.2,noise:15,cool:3.2,charm:[2.4,1.5,.8,.35]};
// 사람: 보는 거리·각도, 걷기·뛰기 속도, 덮치기 거리, 이 높이보다 위에 있으면 못 잡음
export const MAN={see:10,seeOut:15,angle:1.15,walk:.81,run:2.04,far:2.5,near:1.95,lunge:1.3,lungeTime:.5,grab:.66,high:1.25,tire:13,rest:1.6,lose:1.5,look:4.2,stun:1.5,size:.27};
// 잡혔을 때 버둥거리기: time초 안에 1초당 rate번씩 눌러야 풀림. 한 판에서 잡힐 때마다 다음 값. 사람 손은 보통 6~7번, 아주 빨라야 10번이라 5번째부터는 사실상 못 풂
export const HOLD={time:2.6,rate:[2.6,4.2,6,8.4,12.5,16]};
// 굴러다니는 물건: 무게, 반지름, 튀는 정도, 구르는지, 깨지는지, 소리, 난장판 점수
export const STUFF={ceramic_vase_01:{m:.35,r:.12,b:.1,smash:1,snd:'glass',pt:30},rubber_duck_toy:{m:.15,r:.13,b:.55,snd:'squeak',pt:5},dirty_football:{m:.2,r:.11,b:.6,roll:1,snd:'ball',pt:3},football:{m:.2,r:.13,b:.5,roll:1,snd:'ball',pt:3},cardboard_box_01:{m:.4,r:.22,b:.15,snd:'box',pt:10},throw_pillows_01:{m:.3,r:.3,b:.1,snd:'soft',pt:8},trashbag:{m:.6,r:.24,b:.05,snd:'soft',pt:15,spill:1},plastic_crate_02:{m:.5,r:.24,b:.25,snd:'box',pt:10},wicker_basket_02:{m:.25,r:.16,b:.25,snd:'box',pt:10},can_rusted:{m:.08,r:.07,b:.45,roll:1,snd:'can',pt:12},baseball_01:{m:.1,r:.05,b:.6,roll:1,snd:'ball',pt:3},WetFloorSign_01:{m:.25,r:.18,b:.3,snd:'can',pt:15},metal_jerrycan_green:{m:.8,r:.18,b:.2,snd:'can',pt:15},old_tyre:{m:1,r:.28,b:.5,roll:1,snd:'soft',pt:15},barrel_03:{m:2.2,r:.32,b:.25,roll:1,snd:'drum',pt:25},propane_tank:{m:1.4,r:.18,b:.2,roll:1,snd:'drum',pt:20},plastic_container:{m:.5,r:.34,b:.25,snd:'box',pt:10},car:{m:.3,r:.2,b:.35,snd:'can',pt:10},bus:{m:.7,r:.26,b:.25,snd:'drum',pt:20},minitree:{m:.15,r:.13,b:.15,snd:'soft',pt:8},hut:{m:.8,r:.27,b:.1,smash:1,snd:'box',pt:35},lamp:{m:.1,r:.07,b:.3,snd:'can',pt:5},marble:{m:.3,r:.16,b:.6,roll:1,snd:'can',pt:5},cube:{m:.35,r:.2,b:.3,snd:'box',pt:8}};
// 부스터: 드리프트하면 게이지가 차고(fill=1초에 차는 양), 다 차면 하나 생김. 최대 max개. 쓰는 동안 사람을 들이받아 날림
export const NITRO={fill:.42,max:2,time:2.3,over:1.62,hit:.95,up:5.2,push:6.5,down:2.6,crash:20};
// 쫓는 이마다 다른 점: eye=눈높이, high=이보다 위에 있으면 못 잡음, throws=던지는지, carry=잡았을 때 강아지 높이, speed=속도 배율, voice=말소리
// 훔친 뒤와 앞의 쫓는 이: calm=훔치기 전 빠르기 배율, hot=훔친 뒤 배율(open=바깥 맵이면 여기에 더 곱함), tip=훔친 뒤 이 간격(초)마다 강아지 있는 쪽을 알아챔, watch=훔치기 전 알아채는 빠르기. bump=물고 가다 이보다 세게 부딪히면 떨어뜨림(wall=벽처럼 높은 것), again=떨어뜨린 뒤 다시 주울 수 있을 때까지
export const HEIST={calm:.80,hot:1.10,open:1.12,tip:[8,4.5],watch:1.15,bump:2.0,wall:2.9,again:.55};
export const KIND={owner:{eye:1.6,high:1.25,throws:'slipper',carry:.95,speed:1,voice:'owner'},gardener:{eye:1.6,high:1.25,throws:'slipper',carry:.95,speed:.98,voice:'owner'},worker:{eye:1.6,high:1.25,throws:'slipper',carry:.95,speed:.98,voice:'guard'},vacuum:{eye:.55,high:.6,throws:'',carry:.42,speed:1.04,voice:'vacuum'},bug:{eye:.5,high:.75,throws:'',carry:.55,speed:1.1,voice:''},mech:{eye:1.8,high:1.5,throws:'rocket',carry:1.1,speed:.97,voice:'robot'}};
// 훔칠 것: 맵마다(MAPS의 loot), 쫓는 이마다 하나씩 다름
export const LOOT={owner:[['panty','주인 하트 팬티'],['trunks','아저씨 사각 팬티'],['sock','구멍 난 양말'],['teeth','할아버지 틀니']],gardener:[['trunks','꽃무늬 사각 팬티'],['cap','아끼는 모자'],['glove','목장갑 한 짝']],worker:[['cap','경비 아저씨 모자'],['trunks','줄무늬 사각 팬티'],['teeth','경비 아저씨 틀니']],vacuum:[['battery','청소기 건전지'],['sock','빨려 갈 뻔한 양말']],bug:[['bear','꼬마 곰인형'],['crown','여왕벌레 왕관']],mech:[['robot','로봇의 꼬마 로봇'],['battery','로봇 심장 건전지'],['panty','로봇 전용 팬티']]};
// 맵: extra=아무 데나 놓일 수 있는 물건, who=더 나올 수 있는 이들, need=처음 판에서 훔칠 수, hard=속도 배율
export const MAPS=[
{id:'house',baked:1,name:'우리 집',line:'주인 몰래 양말을 훔쳐라',need:6,hard:.96,floors:2,who:['owner','gardener'],extra:[['sock','양말'],['slipper','슬리퍼'],['cap','모자'],['bone','뼈다귀'],['glove','장갑']]},
{id:'park',baked:1,name:'동네 공원',line:'소풍 도시락을 노려라',need:5,hard:1,who:['gardener','owner'],extra:[['frisbee','원반'],['cap','모자'],['bone','뼈다귀'],['sock','양말']]},
{id:'factory',baked:1,name:'과자 공장',line:'경비를 따돌리고 과자를 물어라',need:5,hard:.97,who:['worker','worker'],extra:[['helmet','안전모'],['glove','장갑'],['battery','건전지'],['bone','뼈다귀']]},
{id:'tiny',baked:1,name:'작아진 강아지',line:'몸이 콩알만 해졌다! 로봇 청소기를 피해라',need:5,hard:1,who:['bug','vacuum'],extra:[['battery','건전지'],['bone','뼈다귀'],['sock','인형 양말'],['cap','인형 모자']]},
{id:'city',baked:1,name:'거대 강아지',line:'건물만 해졌다! 로봇 군단을 따돌려라',need:5,hard:1,who:['mech','mech'],extra:[['bone','거대 뼈다귀'],['battery','로봇 건전지'],['frisbee','비행접시']]},
// 여기부터는 코드로 짓는 맵: 판마다 모양이 전부 다름 (theme=gen.js의 설계도 이름)
{id:'g_house',loot:[['panty','빨랫줄 팬티'],['bear','아기 곰인형'],['sock','짝짝이 양말']],theme:'저택',name:'이웃집 저택',line:'남의 집 양말이 더 맛있지',hard:.97,who:['owner','gardener'],extra:[['sock','양말'],['slipper','슬리퍼'],['cap','모자'],['croissant','크루아상'],['gamepad','게임패드'],['bone','뼈다귀']]},
{id:'g_mart',loot:[['dino','마지막 남은 공룡 장난감'],['panty','세일 팬티'],['robot','한정판 로봇']],theme:'마트',name:'대형 마트',line:'계산은 안 하고 나갈 거야',hard:.98,who:['worker','owner'],extra:[['hamburger_buns','햄버거'],['croissant','크루아상'],['food_apple_01','사과'],['sweet_potato','고구마'],['battery','건전지'],['sock','양말']]},
{id:'g_moon',loot:[['tteok','달토끼 떡'],['panty','우주인 팬티'],['robot','달 탐사 로봇']],theme:'달',name:'달나라',line:'몸이 붕붕 뜬다! 달토끼 떡을 훔쳐라',hard:.95,who:['mech','bug'],extra:[['helmet','우주 헬멧'],['battery','산소 건전지'],['glove','우주 장갑'],['bone','달 뼈다귀'],['sock','우주 양말']]},
{id:'g_mars',loot:[['robot','화성 로봇 장난감'],['trunks','우주인 사각 팬티'],['dino','화성 공룡 화석']],theme:'화성',name:'화성 기지',line:'화성 감자는 처음이지?',hard:.97,who:['mech','worker'],extra:[['sweet_potato','화성 감자'],['helmet','우주 헬멧'],['battery','건전지'],['glove','작업 장갑'],['food_apple_01','온실 사과']]},
{id:'g_heavy',loot:[['trunks','관장님 사각 팬티'],['teeth','천하장사 틀니'],['crown','천하장사 왕관']],theme:'무거운별',name:'천하장사 별',line:'중력이 엄청나다! 점프가 안 돼',hard:.97,who:['gardener','worker'],extra:[['bone','무쇠 뼈다귀'],['glove','역기 장갑'],['sock','모래 양말'],['cap','관장님 모자'],['sweet_potato','단백질 고구마']]},
{id:'g_street',loot:[['panty','시장표 빨간 팬티'],['tteok','떡집 떡'],['bear','인형 뽑기 곰인형']],theme:'상점가',name:'시장 골목',line:'가게마다 다 들어가 보자',hard:1,who:['owner','worker'],extra:[['sock','양말 가게 양말'],['croissant','갓 구운 빵'],['food_apple_01','사과'],['hamburger_buns','햄버거'],['slipper','슬리퍼'],['cap','모자']]},
{id:'g_town',loot:[['panty','빨랫줄 팬티'],['trunks','옆집 아저씨 팬티'],['dino','골목대장 공룡']],theme:'골목',name:'동네 골목',line:'골목대장이 나가신다',hard:1,who:['owner','gardener'],extra:[['slipper','슬리퍼'],['sock','빨래 양말'],['cap','모자'],['frisbee','원반'],['bone','뼈다귀']]},
{id:'g_school',loot:[['trunks','체육 선생님 팬티'],['bear','짝꿍 곰인형'],['dino','압수당한 공룡']],theme:'학교',name:'학교',line:'급식을 노려라',hard:.98,who:['owner','worker'],extra:[['cap','모자'],['sock','체육복 양말'],['hamburger_buns','급식 햄버거'],['frisbee','원반'],['slipper','실내화']]},
{id:'g_farm',loot:[['trunks','할아버지 사각 팬티'],['teeth','할머니 틀니'],['sock','허수아비 양말']],theme:'농장',name:'시골 농장',line:'고구마 서리하러 왔다',hard:1,who:['gardener','owner'],extra:[['sweet_potato','고구마'],['food_apple_01','사과'],['glove','목장갑'],['cap','밀짚모자'],['bone','뼈다귀']]},
{id:'g_office',loot:[['panty','부장님 비밀 팬티'],['slipper','부장님 슬리퍼'],['teeth','회장님 틀니']],theme:'회사',name:'회사',line:'부장님 슬리퍼를 가져가자',hard:.98,who:['worker','owner'],extra:[['slipper','부장님 슬리퍼'],['sock','양말'],['battery','건전지'],['croissant','간식 빵'],['cap','모자']]},
{id:'g_maze',loot:[['crown','정원 여왕의 왕관'],['bear','길 잃은 곰인형'],['panty','공주님 팬티']],theme:'미로',name:'미로 정원',line:'길 잃지 말고 다 훔쳐',hard:.95,who:['gardener','owner'],extra:[['glove','장갑'],['cap','모자'],['bone','뼈다귀'],['frisbee','원반'],['food_apple_01','사과']]},
{id:'g_ship',loot:[['robot','선장의 로봇 장난감'],['panty','외계인 팬티'],['dino','외계 공룡']],theme:'우주선',name:'우주선',line:'외계 뼈다귀를 찾아라',hard:.97,who:['mech','vacuum'],extra:[['battery','우주 건전지'],['helmet','우주 헬멧'],['glove','우주 장갑'],['bone','외계 뼈다귀'],['gamepad','조종기']]},
{id:'g_museum',loot:[['crown','임금님 왕관'],['teeth','공룡 시대 틀니'],['dino','박물관 공룡']],theme:'박물관',name:'박물관',line:'도자기 조심… 안 해도 돼',hard:.98,who:['worker','worker'],extra:[['cap','왕의 모자'],['bone','공룡 뼈'],['glove','장군 장갑'],['slipper','임금님 신발'],['helmet','옛날 투구']]},
{id:'g_city',loot:[['trunks','거인 사각 팬티'],['robot','로봇 대장 장난감'],['bear','거인 곰인형']],theme:'도시',name:'거대 강아지 대소동',line:'부스터로 빌딩도 부순다',hard:1,who:['mech','mech'],extra:[['bone','거대 뼈다귀'],['battery','로봇 건전지'],['frisbee','비행접시']]},
{id:'g_store',loot:[['bear','배송 중인 곰인형'],['robot','포장된 로봇'],['panty','반품된 팬티']],theme:'창고',name:'물류 창고',line:'택배 왔습니다, 가져갑니다',hard:.98,who:['worker','worker'],extra:[['helmet','안전모'],['glove','장갑'],['battery','건전지'],['slipper','슬리퍼'],['hamburger_buns','햄버거']]},
{id:'g_castle',loot:[['crown','왕의 왕관'],['panty','왕의 황금 팬티'],['trunks','기사 사각 팬티']],theme:'성',name:'왕의 성',line:'왕 양말은 금으로 됐대',hard:.96,who:['owner','worker'],extra:[['sock','왕의 양말'],['helmet','투구'],['glove','기사 장갑'],['croissant','궁중 빵'],['bone','뼈다귀']]},
{id:'g_toy',loot:[['bear','대장 곰인형'],['robot','태엽 로봇'],['dino','초록 공룡']],theme:'장난감방',name:'장난감 나라',line:'작아졌으니까 다 크다',hard:1,who:['bug','vacuum'],extra:[['battery','건전지'],['sock','인형 양말'],['cap','인형 모자'],['bone','뼈다귀'],['gamepad','장난감 조종기']]},
{id:'g_park',loot:[['bear','벤치 위 곰인형'],['trunks','조깅 아저씨 팬티'],['dino','아이 공룡 장난감']],theme:'숲공원',name:'숲 공원',line:'소풍 도시락 다 내 거',hard:1,who:['gardener','owner'],extra:[['hamburger_buns','햄버거'],['food_apple_01','사과'],['frisbee','원반'],['cap','모자'],['croissant','크루아상']]}];
// 특별 규칙: 판마다 하나둘씩 붙음. not=이 맵에서는 안 나옴
export const RULES={
night:{name:'한밤중',desc:'어둡지만 쫓는 이도 잘 못 봐요',mod:{dark:.62,see:.65}},
slip:{name:'미끌미끌',desc:'바닥이 빙판이에요',mod:{grip:.34},not:['g_house','g_school','g_office','g_museum','g_ship','g_castle']},
moon:{name:'깃털 몸무게',desc:'붕 떠서 높이 뛰어요',mod:{grav:.55},not:['g_moon','g_mars','g_heavy']},
crowd:{name:'총출동',desc:'쫓는 이가 하나 더 있어요',mod:{crowd:1,speed:.95}},
rush:{name:'서둘러',desc:'시간 안에 도망쳐야 해요',mod:{limit:2.3}},
nitro:{name:'부스터 잔치',desc:'게이지가 세 배로 차요',mod:{fuel:3}},
hyper:{name:'열받은 추격자',desc:'빠른 대신 금방 지쳐요',mod:{speed:1.1,tire:.45}},
ninja:{name:'귀가 밝아요',desc:'소리를 멀리서도 들어요',mod:{hear:1.7}}};
