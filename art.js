import {WORLDS} from './worlds.js';
import {ROSTER} from './units.js';
// 임시 그림 모음 (나중에 진짜 그림으로 바꿀 때 이 파일만 바꾸면 됨)
const svg=(w,h,b)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*3}" height="${h*3}" viewBox="0 0 ${w} ${h}">${b}</svg>`);
const eyes=(x1,x2,y,r)=>[x1,x2].map(x=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#2a1a22"/><circle cx="${x+r*.35}" cy="${y-r*.4}" r="${r*.38}" fill="#fff"/>`).join('');
// 황금 몬스터
const gold=svg(74,70,`<circle cx="37" cy="37" r="31" fill="#e09a0c"/><circle cx="37" cy="34" r="30" fill="#ffcf33"/><path d="M17 27q5-14 20-15" stroke="#fff6c9" stroke-width="6" fill="none" stroke-linecap="round"/>${eyes(27,47,34,5)}<path d="M28 45q9 9 18 0z" fill="#7a4300"/><path d="M22 10l4-9 11 7 11-7 4 9z" fill="#ff8a1f"/>`);
// 둥근 빛, 그림자
const dot=svg(20,20,'<circle cx="10" cy="10" r="9" fill="#fff"/>'), shadow=svg(80,30,'<ellipse cx="40" cy="15" rx="38" ry="13" fill="#000" opacity=".22"/>');
const MOB_ART=Object.fromEntries(WORLDS.flatMap(w=>[...Object.values(w.mobs).map(m=>m[1]),w.mobs.large[1]+'_boss']).map(k=>[k,`img/${k}.webp`]));
// 전장 그림: 몬스터 맞은 모습, 뼈다귀, 배경 5장
const BATTLE_ART=Object.fromEntries([...Object.keys(MOB_ART).map(k=>[k+'_hit',`img/${k}_hit.webp`]),['t_bone','img/t_bone.webp'],...WORLDS.map((_,i)=>[`land_${i}`,`img/land_${i}.webp`])]);
// 움직이는 그림 묶음: 동물마다 서 있기+공격, 실사풍 곤충 걷기
const others=ROSTER.filter(k=>k!=='bodri'), PET_ART=Object.fromEntries(others.map(k=>['a_'+k,`img/a_${k}.webp`]));
const MOVE_ART=Object.fromEntries(['hero_idle','hero_claw','s_ladybug','s_mantis','s_beetle'].map(k=>[k,`img/${k}.webp`]));
export const ART={...MOVE_ART,...PET_ART,bodri:'img/bodri.webp',...Object.fromEntries(others.map(k=>[k,`img/p_${k}.webp`])),...MOB_ART,...BATTLE_ART,gold,dot,shadow};
// 화면(HTML)에만 쓰는 그림이라 전투 시작을 막지 않음
const PAGE_ONLY=new Set(ROSTER), PETS=new Set(['hero_idle','hero_claw',...Object.keys(PET_ART)]);
// 세상 n에서만 쓰는 전투 그림 이름들
export function worldKeys(n){ const w=WORLDS[n], m=[...Object.values(w.mobs).map(v=>v[1]),w.mobs.large[1]+'_boss']; return [`land_${n}`,...m.flatMap(k=>[k,k+'_hit','s_'+k])].filter(k=>k in ART); }
// 고른 세 마리의 전투 그림 이름들
export const teamKeys=team=>team.flatMap(k=>k==='bodri'?['hero_idle','hero_claw']:['a_'+k]);
// 어느 세상에서나 쓰는 전투 그림 이름들
export function commonKeys(){ const own=new Set(WORLDS.flatMap((_,n)=>worldKeys(n))); return Object.keys(ART).filter(k=>!own.has(k)&&!PAGE_ONLY.has(k)&&!PETS.has(k)); }
// 세상마다 다른 땅 (바탕, 큰 무늬, 작은 장식)
export const LANDS=[{ground:'#7cc254',patch:'#6ab145',deco:'#fff3a8'},{ground:'#8d9a6a',patch:'#7a8759',deco:'#5d5470'},{ground:'#b9bcc6',patch:'#a9adb9',deco:'#ffe08a'},{ground:'#c4b27c',patch:'#b3a069',deco:'#6f7d4a'},{ground:'#6a5aa8',patch:'#594a95',deco:'#8ff0e0'}];
// 기술 카드 그림 (24칸 선 그림)
export const ICONS={spec:'M12 2l3 6.500 7 .8-5.200 4.800 1.500 7L12 17.600 5.700 21.100l1.500-7L2 9.300l7-.8z',atk:'M4 5h16M6 5l3 11 3-11 3 11 3-11',aspd:'M13 2L5 14h6l-1 8 9-13h-6z',hp:'M3 11h18a9 9 0 01-18 0zM8 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4',def:'M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z',boss:'M4 8l4 4 4-8 4 8 4-4-2 12H6z',gold:'M12 3a9 9 0 100 18 9 9 0 000-18M12 7v10M9 9h5M9 15h6',range:'M12 12m-3 0a3 3 0 106 0 3 3 0 10-6 0M12 3V1M12 23v-2M3 12H1M23 12h-2M12 5a7 7 0 100 14 7 7 0 000-14',crit:'M12 3v5M12 16v5M3 12h5M16 12h5M12 12h.01M12 5a7 7 0 100 14 7 7 0 000-14',critDmg:'M12 2l2.5 6.5L21 7l-4 5 4 5-6.500-1.500L12 22l-2.500-6.500L3 17l4-5-4-5 6.500 1.500z',steal:'M12 21C5 16 3 12 3 8.500A4.500 4.500 0 0112 7a4.500 4.500 0 019 1.500C21 12 19 16 12 21z',exp:'M12 3l9 5-9 5-9-5zM6 11v5c3 3 9 3 12 0v-5',multi:'M4 4c3 5 3 11 1 16M10 3c3 5 3 13 1 18M16 4c3 5 3 11 1 16M19 7h4M21 5v4',join:'M12 21C5 16 3 12 3 8.500A4.500 4.500 0 0112 7a4.500 4.500 0 019 1.500C21 12 19 16 12 21z',uniq:'M12 2c1 5 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z',meat:'M14 3a7 7 0 016 11c-3 3-7 2-10 5l-3 2-2-2 2-3c3-3 2-7 5-10a7 7 0 012-3M15 8h.01',bone:'M6 4a2.500 2.500 0 00-2 4 2.500 2.500 0 004 2l6 6a2.500 2.500 0 002 4 2.500 2.500 0 004-2 2.500 2.500 0 00-4-2.500l-6-6A2.500 2.500 0 006 4',ball:'M12 3a9 9 0 100 18 9 9 0 000-18M3 12h18M12 3c4 5 4 13 0 18',clone:'M9 4a4 4 0 100 8 4 4 0 000-8M2 21c0-9 14-9 14 0M16 4a4 4 0 010 8M18 14c3 1 4 4 4 7',bolt:'M6 14a5 5 0 011-9.500 6 6 0 0111 1.500 4 4 0 010 8M13 10l-3 5h4l-3 6',twice:'M12 2c1 5 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z'};
