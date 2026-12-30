// 광고 자리. 지금은 광고가 없어 바로 통과함. 앱에 광고를 붙이면 reward 안에서 보상형 광고를 틀고, 끝까지 봤을 때만 참을 돌려줌
// noAds=광고 없애기(1,000원)를 산 사람. 결제를 붙이면 구매 기록을 확인해 켬
export const ads={noAds:false,ready:false,async reward(){ if(this.noAds||!this.ready) return true; return false; }};
