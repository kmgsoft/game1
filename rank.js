// 무한 탑 순위. 인터넷 저장소(이 페이지의 공용 자료)가 있으면 올리고 받아 옴. 없거나 끊기면 null을 돌려주고 게임은 그대로 됨
const wait=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('늦음')),ms))]);
let link=null; const open=()=>link??=(async()=>{ if(!window.claude?.use) return null; const [db,user]=await wait(Promise.all([window.claude.use('db'),window.claude.use('user')]),12000), id=await user?.id?.(); return db&&id?{db,id}:null; })().catch(()=>{ link=null; return null; });
const num=(v,m)=>Number.isFinite(+v)?Math.max(0,Math.min(m,Math.floor(+v))):0, clean=s=>String(s??'').replace(/[\u0000-\u001f<>&"']/g,'').trim().slice(0,8);
export const rank={clean,
// 내 기록 올리기. 이미 올린 층보다 높을 때만 바꿈 (이름만 바뀐 때는 이름만)
async post(me){ try{ const c=await open(); if(!c) return false; const d=c.db.doc('rank/'+c.id), old=(await wait(d.get(),10000)).data(), f=num(me.floor,99999); if(old&&num(old.floor,99999)>=f&&old.name===clean(me.name)) return true; const keepOld=old&&num(old.floor,99999)>=f; await wait(d.set({name:clean(me.name)||'이름 없음',floor:keepOld?old.floor:f,lv:num(me.lv,99),gear:clean(me.gear),at:keepOld?old.at:Date.now()}),10000); return true; }catch(e){ console.warn('순위 올리기 실패',e?.code||e); return false; } },
// 높은 층부터 50명. 같은 층이면 먼저 오른 사람이 위
async top(){ try{ const c=await open(); if(!c) return null; const q=await wait(c.db.collection('rank').orderBy('floor','desc').limit(200).get(),10000); return q.docs.map(s=>{ const d=s.data()||{}; return {me:s.id===c.id,name:clean(d.name)||'이름 없음',floor:num(d.floor,99999),lv:num(d.lv,99),gear:clean(d.gear),at:num(d.at,9e15)}; }).sort((a,b)=>b.floor-a.floor||a.at-b.at).slice(0,50); }catch(e){ console.warn('순위 받기 실패',e?.code||e); return null; } }};
