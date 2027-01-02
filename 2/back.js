// 뒤로 가기를 눌러도 게임이 꺼지지 않게 함: 화면을 만질 때마다 방문 기록을 몇 칸 쌓아 두고, 뒤로 가면 그 칸만 줄어듦
const WEB=!window.KMG&&!window.KTOSS, DEEP=8, WORD='뒤로 가기로는 게임이 안 꺼져요'; let note=null, timer=0;
const depth=()=>{ const n=history.state?.back; return Number.isFinite(n)?n:0; };
// 모자란 만큼 다시 쌓음 (브라우저는 사람이 만졌을 때 쌓은 것만 인정함)
function fill(){ try{ for(let n=depth()+1;n<=DEEP;n++) history.pushState({back:n},''); }catch{} }
// 잠깐 떴다 사라지는 안내
function tell(){ if(!note){ note=document.createElement('div'); note.setAttribute('role','status'); note.style.cssText='position:fixed;left:50%;bottom:18%;transform:translateX(-50%);z-index:9999;background:#1d1a16e6;color:#fff;font-size:17px;padding:10px 18px;border-radius:12px;pointer-events:none;white-space:nowrap'; note.textContent=WORD; document.body.append(note); } note.hidden=false; clearTimeout(timer); timer=setTimeout(()=>{ note.hidden=true; },1400); }
if(WEB) for(const t of['pointerup','touchend','click','keydown']) addEventListener(t,fill,{capture:true,passive:true});
if(WEB) addEventListener('popstate',()=>{ tell(); fill(); });
