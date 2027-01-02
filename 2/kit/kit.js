// 공통 부품: 광고·결제·소리 멈춤·뒤로 가기·저장 지키기. 웹, 안드로이드 앱(window.KMG), 토스(window.KTOSS) 어디서 열려도 같은 함수로 씀
// 세 게임이 똑같은 파일을 씀. 게임마다 다른 값은 id.js에만 있음
import {ID} from './id.js';
const AND=window.KMG, TS=window.KTOSS, KEY='kit-'+ID.key, wait=ms=>new Promise(r=>setTimeout(r,ms)), cap=(p,ms,v)=>Promise.race([Promise.resolve(p).catch(()=>v),wait(ms).then(()=>v)]);
export const where=TS?'toss':AND?'android':'web', real=where!=='web';
// ---- 소리: 게임이 만드는 소리 장치를 모두 기억해 두고, 광고·결제·다른 앱으로 나갈 때 한꺼번에 멈춤
const ctx=new Set(), why=new Set();
for(const n of['AudioContext','webkitAudioContext']){ const A=window[n]; if(!A||A.kit) continue; const B=class extends A{ constructor(...a){ super(...a); ctx.add(this); } resume(){ return why.size?Promise.resolve():super.resume(); } wakeUp(){ return super.resume(); } }; B.kit=true; window[n]=B; }
export function hush(k,on){ on?why.add(k):why.delete(k); for(const c of ctx) if(c.state!=='closed') (why.size?c.suspend():c.wakeUp()).catch(()=>{}); }
document.addEventListener('visibilitychange',()=>hush('away',document.hidden));
// ---- 안드로이드 앱과 말 주고받기
let no=0; const asked=new Map(); window.__kmg=(id,v)=>{ const f=asked.get(id); asked.delete(id); f?.(v); };
const ask=(name,arg='')=>new Promise(ok=>{ const id=++no; asked.set(id,ok); try{ AND.call(id,name,String(arg)); }catch{ asked.delete(id); ok(null); } });
// ---- 산 사람인지. 산 기록은 스토어가 주인이고, 여기 적어 둔 것은 인터넷이 없을 때 쓰는 사본
const st={own:false,price:ID.price,sell:false}, subs=new Set(); try{ st.own=real&&JSON.parse(localStorage.getItem(KEY)||'{}').own===true; }catch{}
export const kit={where,real,get own(){ return st.own; },get price(){ return st.price; },get canBuy(){ return real&&st.sell; },onOwn(f){ subs.add(f); f(st.own); return()=>subs.delete(f); }};
function owned(v){ v=!!v; if(v===st.own) return; st.own=v; try{ localStorage.setItem(KEY,JSON.stringify({own:v})); }catch{} for(const f of subs) try{ f(v); }catch(e){ console.warn(e); } }
// 앱이 먼저 알려 주는 것: 산 기록이 바뀜(산 것, 환불된 것), 값이 정해짐
window.__kmgPush=m=>{ if(m.price) st.price=m.price; if('sell' in m) st.sell=!!m.sell; if('own' in m) owned(m.own); draw(); };
// ---- 보상형 광고. 'ok' 끝까지 봄 / 'closed' 중간에 닫음 / 'none' 지금 틀 광고가 없음
let showing=false; kit.reward=async()=>{ if(!real||showing) return 'none'; showing=true; hush('ad',true); try{ const r=await (TS?TS.reward():ask('reward')); return r==='ok'||r==='closed'?r:'none'; }catch{ return 'none'; }finally{ showing=false; hush('ad',false); } };
// ---- 결제. 'ok' / 'cancel' 사람이 닫음 / 'wait' 승인 기다림 / 'fail' 안 됨 / 'off' 아직 안 파는 곳
let paying=false; kit.buy=async()=>{ if(st.own) return 'ok'; if(!real) return 'off'; if(paying) return 'cancel'; paying=true; hush('pay',true); try{ const r=await (TS?TS.buy():ask('buy')); if(r==='ok') owned(true); return r||'fail'; }catch{ return 'fail'; }finally{ paying=false; hush('pay',false); } };
kit.restore=async()=>{ if(!real) return st.own; const r=await cap(TS?TS.restore():ask('restore'),15000,null); if(r===true||r===false) owned(r); return st.own; };
kit.buyWord={ok:'고마워요! 이제 무제한이에요',cancel:'결제를 취소했어요. 돈은 나가지 않았어요',wait:'결제 승인을 기다리고 있어요. 승인되면 저절로 열려요',fail:'결제하지 못했어요. 결제 수단이나 잔액을 확인하고 다시 눌러 주세요',off:'결제는 앱에서만 할 수 있어요'};
kit.adWord={closed:'광고를 끝까지 봐야 받을 수 있어요',none:'지금은 볼 수 있는 광고가 없어요. 조금 뒤에 다시 눌러 주세요'};
// ---- 뒤로 가기. 게임이 처리할 게 없으면(처음 화면이면) 끝낼지 물어봄
let back=()=>false, box=null; kit.onBack=f=>{ back=f; };
function goBack(){ if(showing||paying) return; if(box){ box.close(); return; } let did=false; try{ did=back(); }catch(e){ console.warn(e); } if(!did) kit.ask('게임을 끝낼까요?','지금까지 한 것은 저장돼 있어요','끝내기','계속하기').then(y=>{ if(y) TS?TS.exit():ask('exit'); }); }
window.__kmgBack=goBack; TS?.onBack(goBack);
// ---- 창 (약관·결제·묻기). 게임 모양을 건드리지 않게 이름을 모두 kx로 시작
const css=document.createElement('style'); css.textContent=`.kx{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:#000b;color:#f4f1ea;font:400 16px/1.55 "Apple SD Gothic Neo","Noto Sans KR",sans-serif;text-align:left;text-shadow:none;letter-spacing:0;word-break:keep-all;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text;touch-action:auto}.kx *{box-sizing:border-box}.kxb{width:min(92vw,440px);max-height:min(88%,760px);display:flex;flex-direction:column;background:#1c1b19;border-radius:14px;overflow:hidden}.kx.full .kxb{width:100%;max-width:620px;height:100%;max-height:none;border-radius:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}.kxs{padding:20px 20px 8px;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;flex:1}.kx h2{margin:0 0 8px;font-size:21px;line-height:1.3;color:inherit}.kx h3{margin:20px 0 4px;font-size:16px;color:#ffd05a}.kx p{margin:0 0 8px;color:#d9d4c8;font-size:15px}.kxf{display:flex;gap:8px;padding:12px 20px 18px}.kx button{font:600 16px/1.3 inherit;font-family:inherit;min-height:50px;padding:8px 14px;border:0;border-radius:10px;background:#3a3732;color:#f4f1ea;cursor:pointer;flex:1;text-shadow:none;width:auto}.kx button.y{background:#ffd05a;color:#221900}.kx button:disabled{opacity:.5}.kxl{display:grid;gap:8px;margin:12px 0}.kxp{padding:16px;border-radius:12px;background:#2a2722;margin:12px 0}.kxp small{display:block;color:#b9b3a6;font-size:13px;line-height:1.5;margin-top:8px}.kxp .kxl{margin:10px 0 0}#kxt{position:fixed;left:50%;bottom:16%;transform:translateX(-50%);z-index:99999;max-width:86vw;width:max-content;padding:11px 18px;border-radius:12px;background:#1c1b19f2;color:#fff;font:500 15px/1.45 "Apple SD Gothic Neo","Noto Sans KR",sans-serif;text-align:center;word-break:keep-all;pointer-events:none}`; document.head.append(css);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function open(html,foot,full){ const d=document.createElement('div'), prev=box; d.className='kx'+(full?' full':''); d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.innerHTML=`<div class="kxb"><div class="kxs">${html}</div><div class="kxf">${foot}</div></div>`; for(const t of['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend','click','wheel']) d.addEventListener(t,e=>e.stopPropagation()); document.body.append(d); const me={d,done:null,close(v){ if(box!==me) return; d.remove(); box=prev; me.done?.(v); }}; box=me; return me; }
kit.ask=(t,p,yes='네',cut='아니요')=>new Promise(ok=>{ const b=open(`<h2>${esc(t)}</h2><p>${esc(p)}</p>`,`<button data-n>${esc(cut)}</button><button class="y" data-y>${esc(yes)}</button>`); b.done=v=>ok(v===true); b.d.addEventListener('click',e=>{ if(e.target.closest('[data-y]')) b.close(true); else if(e.target.closest('[data-n]')) b.close(false); }); });
let tN=null, tT=0; kit.say=(w,ms=2600)=>{ if(!tN){ tN=document.createElement('div'); tN.id='kxt'; tN.setAttribute('role','status'); document.body.append(tN); } tN.textContent=w; tN.hidden=false; clearTimeout(tT); tT=setTimeout(()=>{ tN.hidden=true; },ms); };
// 사는 칸: 무엇을 얼마에 사는지, 환불과 미성년자 안내를 사기 전에 보여 줌
const shop=()=>!real?'':st.own?`<div class="kxp"><b>${esc(ID.item)}</b><p>이미 샀어요. 이 게임에서 계속 쓸 수 있어요.</p></div>`:`<div class="kxp"><b>${esc(ID.item)}</b><p>${esc(ID.gives)}</p><div class="kxl"><button class="y" data-buy ${st.sell?'':'disabled'}>${st.sell?`${esc(st.price)}에 사기`:'상품 정보를 불러오지 못했어요'}</button><button data-restore>산 기록 다시 불러오기</button></div><small>한 번만 결제하면 되고 다달이 나가지 않아요. 결제한 날부터 7일 안에 취소할 수 있지만, 이미 쓴 경우에는 법에 따라 취소가 제한될 수 있어요. 미성년자가 부모님(법정대리인) 동의 없이 결제했다면 본인이나 부모님이 취소할 수 있어요. 환불 문의: ${esc(ID.mail)}</small></div>`;
const DOC={terms:['이용약관',()=>ID.terms],privacy:['개인정보 처리방침',()=>ID.privacy],credit:['쓰인 자료와 저작권',()=>ID.credit]}, text=a=>a.map(([h,...p])=>`<h3>${esc(h)}</h3>${p.map(q=>`<p>${esc(q)}</p>`).join('')}`).join('');
let info=null; const main=()=>`<h2>${esc(ID.name)}</h2><p>${esc(ID.age)} · 버전 ${esc(ID.ver)}</p>${shop()}<div class="kxl">${Object.entries(DOC).map(([k,v])=>`<button data-doc="${k}">${v[0]}</button>`).join('')}</div><h3>파는 곳</h3>${ID.seller.map(q=>`<p>${esc(q)}</p>`).join('')}`;
function draw(){ if(info&&box===info) info.d.querySelector('.kxs').innerHTML=main(); }
kit.info=()=>{ if(box) return; info=open(main(),'<button class="y" data-x>닫기</button>',true); info.done=()=>{ info=null; }; info.d.addEventListener('click',async e=>{ const b=e.target.closest('button'); if(!b) return; if('x' in b.dataset) info?.close(); else if(b.dataset.doc){ const q=DOC[b.dataset.doc], w=open(`<h2>${q[0]}</h2>${text(q[1]())}`,'<button class="y" data-x>돌아가기</button>',true); w.d.addEventListener('click',v=>{ if(v.target.closest('[data-x]')) w.close(); }); } else if('buy' in b.dataset){ b.disabled=true; const r=await kit.buy(); kit.say(kit.buyWord[r]||kit.buyWord.fail,3600); draw(); } else if('restore' in b.dataset){ b.disabled=true; await kit.restore(); kit.say(st.own?'산 기록을 찾았어요. 이제 무제한이에요':'이 계정에는 산 기록이 없어요',3200); draw(); } }); };
// ---- 한 시간마다 쉬라고 알림 (게임을 켜 놓고 보고 있는 시간만 셈)
let sec=0; setInterval(()=>{ if(document.hidden||++sec%3600) return; kit.say(`게임한 지 ${sec/3600}시간이 지났어요. 눈도 손도 잠깐 쉬어 주세요`,6000); },1000);
// ---- 토스: 기기 저장이 지워져도 기록이 남게 토스 저장소에 사본을 둠. 비어 있을 때만 되돌림
if(TS){ const last={}, put=()=>{ for(const k of ID.saves) try{ const v=localStorage.getItem(k); if(v&&v!==last[k]){ last[k]=v; TS.put(k,v); } }catch{} }; await cap((async()=>{ for(const k of ID.saves){ if(localStorage.getItem(k)) continue; const v=await TS.get(k); if(v&&!localStorage.getItem(k)){ localStorage.setItem(k,v); last[k]=v; } } })(),2500); document.addEventListener('visibilitychange',()=>{ if(document.hidden) put(); }); setInterval(put,30000);
TS.start(window.__kmgPush); }
if(AND) ask('ready');
window.__kit=kit;
