// 광고와 결제가 들어올 자리. 지금은 웹이라 진짜 광고·결제가 없음. 앱이나 토스로 낼 때 이 두 함수만 진짜로 바꾸면 나머지는 그대로 돌아감
export const PRICE='1,000원';
// 보상형 광고 한 편. 끝까지 보면 true, 중간에 닫으면 false. tell(남은 초)로 화면에 알림
export function watch(tell,stopped,sec=3){ return new Promise(ok=>{ let n=sec; tell(n); const t=setInterval(()=>{ if(stopped()){ clearInterval(t); ok(false); return; } if(--n<=0){ clearInterval(t); ok(true); return; } tell(n); },1000); }); }
// 특수무기 전부 무제한 사기. 결제가 연결되면 산 사람만 true
export async function buy(){ return false; }
