// 단계 재료와 소켓 (작업번호 84). 재료는 단계마다 하나씩 모두 50가지. 숫자·이름은 여기서만 바꿈
export const MATS=[
['이슬 젖은 날개','꿀 묻은 벌집','질긴 거미줄','삭은 나무껍질','여왕거미 송곳니','지네 다리','독버섯 갓','전갈 독침','사마귀 낫다리','참나무 옹이'],
['닭 볏 조각','박쥐 날개막','녹슨 묘지 못','납골당 촛농','해골 왕의 금니','유령 옥수수알','깨진 비석 조각','장의사 단추','도살장 쇠사슬','황소 코뚜레'],
['시장통 자물쇠','찌그러진 깡통','하수구 배수구망','까만 깃털','굳은 점액 덩어리','꺼진 가로등 전구','휜 철근','주차권 뭉치','폐차 배기관','경비대장 배지'],
['철조망 가시','사냥개 인식표','불발탄 신관','저격 탄피','로봇 톱니','관제탑 회로판','포탄 파편','무기고 열쇠','참호 모래주머니','사령관 견장'],
['운석 부스러기','눈알 점액','수정 가루','사냥개 등뼈 수정','거인의 불씨','땅굴벌레 이빨','보랏빛 소금','신전 돌기와','정거장 나사','황금 외판 조각']];
export const matName=id=>{ const [a,s]=id.split('.'); return MATS[a][s]; }, matOf=(w,stage)=>`${w}.${stage-1}`, MAT_IDS=MATS.flatMap((L,a)=>L.map((_,s)=>`${a}.${s}`));
// 특별 재료: 난이도가 오를 때마다 새로 하나씩 열림
export const CORES=[
{name:'악몽의 쇳조각',color:'#a8b8d0',min:1,use:'일반·레어 장비에 구멍 뚫기',where:'악몽부터 5·10단계 보스 (두목도 가끔)'},
{name:'지옥불 심지',color:'#ff7a3a',min:2,use:'유니크·세트에 구멍 뚫기, 박힌 보석 빼기',where:'지옥 5·10단계 보스 (두목도 드물게)'},
{name:'녹은 별가루',color:'#ffe070',min:2,use:'보석 합치기',where:'지옥 모든 단계의 대장'}];
// 구멍 도구: 부위마다 다른 막의 열 단계를 돌아야 함 (반지는 다섯 막의 1·6단계). 집게는 다섯 막의 3·8단계
const act=a=>MATS[a].map((_,s)=>`${a}.${s}`), each=L=>MATS.flatMap((_,a)=>L.map(s=>`${a}.${s-1}`));
export const DRILL={weapon:{name:'벌레 이빨 송곳',need:act(0)},helm:{name:'무덤지기 정',need:act(1)},boots:{name:'뒷골목 드릴',need:act(2)},armor:{name:'군용 천공기',need:act(3)},neck:{name:'외계 광선침',need:act(4)},ring:{name:'세공사의 바늘',need:each([1,6])}};
// 만드는 법 한 장: {이름, 재료 {번호:개수}, 특별 재료 [악몽,지옥,별가루], 잡동사니 값어치}
export const recipe=(kind,o={})=>{ const need={}, add=(L,n=1)=>L.forEach(i=>{ need[i]=(need[i]||0)+n; }); if(kind==='drill'){ add(DRILL[o.slot].need); return {name:DRILL[o.slot].name,need,core:o.high?[3,3,0]:[3,0,0],toys:0}; } if(kind==='pull'){ add(each([3,8])); return {name:'보석 집게',need,core:[0,1,0],toys:0}; } if(kind==='fuse'){ const q=gemOf(o.id); add([q.from],2+q.g*2); return {name:`${GRADE[q.g+1]} ${q.name}`,need,core:[0,0,1+q.g*2],toys:[80,240][q.g],gem:[o.id,3]}; } return {name:'보석 바꾸기',need,core:[0,0,0],toys:60}; };
// 장비 등급: 세트 > 유니크 > 레어 > 일반. 유니크와 세트는 지옥 재료까지 있어야 뚫림
export const TIERS={set:['세트','#7dff7a'],uniq:['유니크','#ff9a30'],rare:['레어','#ffe060'],plain:['일반','#d8d0c0']}, tierOf=v=>v.set?'set':v.uniq?'uniq':v.fx||v.at>=2||v.min?'rare':'plain', high=v=>!!(v.set||v.uniq);
// 소켓 보석: 등급 셋(조각 → 온전한 → 빛나는). 같은 것 셋에 잡동사니와 재료를 넣어 합치면 한 등급 오름.
// 속성 뚫는 돌은 조각이면 저항만 5% 깎고, 온전해지면 20% 깎으면서 그 속성 면역까지 부숨
export const GRADE=['조각난','온전한','빛나는'];
const G=(name,color,stat,v,say,from,o={})=>({name,color,stat,v,say,from,...o}), pc=n=>Math.round(n*100), pierce=(el,name,color,from)=>G(name,color,'p_'+el[0],[5,20,30],v=>`적의 ${el[1]} 저항 -${v}%${v>=20?`, ${el[1]} 면역 파괴`:''}`,from,{pierce:el[0]});
// from=합칠 때 들어가는 재료가 나오는 단계 (막.단계-1)
export const GEMS={
p_phys:pierce(['phys','물리'],'갑옷 부수는 돌','#c0c0c8','1.6'),p_fire:pierce(['fire','화염'],'녹이는 불돌','#ff8a30','4.4'),p_volt:pierce(['volt','번개'],'뚫는 번개돌','#8fa8ff','3.5'),p_cold:pierce(['cold','냉기'],'스미는 얼음돌','#8fe4ff','0.0'),
might:G('사자 루비','#ff4a3a','might',[.04,.12,.18],v=>`모든 피해 +${pc(v)}%`,'0.8'),phys:G('송곳니 돌','#e8d8b8','phys',[.05,.17,.26],v=>`할퀴기 피해 +${pc(v)}%`,'1.8'),crit:G('매눈 토파즈','#ffc83a','crit',[.02,.05,.08],v=>`치명타 +${pc(v)}%`,'2.3'),haste:G('번개새 깃돌','#ffe98a','haste',[.02,.07,.10],v=>`공격속도 +${pc(v)}%`,'0.1'),area:G('메아리 수정','#ffb0ff','area',[.03,.09,.13],v=>`할퀴기와 오라 범위 +${pc(v)}%`,'4.6'),boss:G('사냥꾼의 흑요석','#8a7aa8','boss',[.05,.15,.22],v=>`정예와 대장에게 피해 +${pc(v)}%`,'2.9'),
res:G('무지개 수정','#b8ffd0','res',[5,15,22],v=>`모든 속성 저항 +${v}%`,'4.2'),hp:G('곰심장 석류석','#d02a50','hp',[8,24,36],v=>`체력 +${v}`,'1.9'),ac:G('거북 등돌','#7ab87a','ac',[.6,1.8,2.8],v=>`방어력 +${v}`,'0.9'),far:G('방탄 유리알','#7ac8e8','far',[.05,.14,.20],v=>`날아오는 공격 피해 -${pc(v)}%`,'3.6'),leech:G('거머리 핏돌','#c01828','leech',[.002,.007,.011],v=>`피흡 +${(v*100).toFixed(1)}%`,'1.1'),regen:G('샘물 옥','#60e0a0','regen',[1,3,4],v=>`5초마다 체력 ${v} 회복`,'0.7'),
move:G('토끼발 오팔','#ffd0f0','move',[.03,.08,.12],v=>`이동속도 +${pc(v)}%`,'2.0'),wise:G('부엉이 청옥','#5a80ff','wise',[.03,.10,.15],v=>`경험치 +${pc(v)}%`,'3.7'),find:G('까치 황옥','#ffd84a','find',[.06,.20,.30],v=>`유니크·보석이 나올 확률 +${pc(v)}%`,'2.7')};
export const gemOf=id=>{ const [k,g]=String(id||'').split('.'); return GEMS[k]&&+g>=0&&+g<3?{k,g:+g,...GEMS[k],full:`${GRADE[g]} ${GEMS[k].name}`,text:GEMS[k].say(GEMS[k].v[g])}:null; };
export const sumGems=L=>{ const S={}; for(const id of L||[]){ const q=gemOf(id); if(q) S[q.stat]=(S[q.stat]||0)+q.v[q.g]; } return S; };
// 땅에 떨어진 것과 결과 화면에 쓸 이름과 색
export const lootInfo=l=>l.kind==='gem'?{name:gemOf(l.id).full,color:gemOf(l.id).color,art:'i_gem'}:l.kind==='core'?{name:CORES[l.id].name,color:CORES[l.id].color,art:'i_core'}:l.kind==='mat'?{name:matName(l.id),color:'#c8e0a0',art:'i_pouch'}:null;
