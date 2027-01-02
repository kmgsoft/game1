// 광고 자리. 스킬 카드를 한 번 더 바꿀 때만 씀. 웹 시험판에는 광고가 없어 바로 통과하고, 앱과 토스에서는 끝까지 봐야 참
import {kit} from './kit/kit.js';
export const ads={get noAds(){ return kit.own||!kit.real; },async reward(){ if(this.noAds) return true; const r=await kit.reward(); if(r!=='ok') kit.say(kit.adWord[r]); return r==='ok'; }};
