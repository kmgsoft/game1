// 광고와 결제. 진짜 일은 kit이 하고, 여기서는 이 게임 말로 바꿔 줌. 웹 시험판만 3초 세기로 대신함
import {kit} from './kit/kit.js';
export const price=()=>kit.price, real=kit.real;
// 보상형 광고 한 편. 끝까지 보면 true. tell(남은 초)은 웹 시험판에서만 부름
export async function watch(tell,stopped,sec=3){ if(kit.real){ const r=await kit.reward(); return r==='ok'?true:kit.adWord[r]||false; } return new Promise(ok=>{ let n=sec; tell(n); const t=setInterval(()=>{ if(stopped()){ clearInterval(t); ok(false); return; } if(--n<=0){ clearInterval(t); ok(true); return; } tell(n); },1000); }); }
// 특수무기 전부 무제한 사기. 산 사람만 ok
export const buy=()=>kit.buy();
