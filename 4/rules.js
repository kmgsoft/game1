// 모기 게임 규칙: 날기, 앉기, 피 빨기, 사람의 반격(손바닥·박수·파리채·스프레이·모기향). 화면과 상관없이 숫자만 다룸 (단위 m, 초)
// 판 설정: room=방, who=사람, quota=빨아야 할 피(mg), use=사람이 쓰는 것, sense=예민함, rep=반격 빠르기(클수록 빠름)
// trap=방에 놓인 장애물
const R=(room,who,quota,use,sense,rep,tip,trap)=>({room,who,quota,use,sense,rep,tip,trap});
export const ROOMS={bed:'침실',sofa:'거실',desk:'공부방',dine:'부엌'}, TOOLS={slap:'손바닥',clap:'박수',swat:'파리채',spray:'모기약',coil:'모기향',zap:'전기 모기채'}, TRAPS={coil:['모기향','연기를 마시면 숨이 줄어요. 돌아서 가세요'],fan:['선풍기','바람을 맞으면 밀려나요. 옆으로 들어가세요'],tape:['끈끈이','붙으면 화면을 마구 두드려 떼어 내세요'],lamp:['포충등','가까이 가면 빨려 들어가요. 닿으면 끝'],vapor:['훈증기','몇 초마다 독한 김을 뿜어요. 쉴 때 지나가세요']};
export const LEVELS=[
R('bed','dad',2.5,['slap'],.70,.80,'한자리에 오래 있으면 간지러워서 손바닥이 날아와요!',['tape']),
R('sofa','dad',3,['slap'],.85,.88,'한자리에서는 조금씩만. 부은 자리는 피가 안 나와요',['fan']),
R('desk','son',3.4,['slap','clap'],.95,.92,'얼굴 앞에서 앵앵거리면 두 손으로 박수를 쳐요. 옆으로 피하세요',['vapor']),
R('dine','mom',3.6,['slap','clap'],1.0,.96,'목과 얼굴은 피가 많지만 아주 예민해요',['lamp']),
R('sofa','son',3.8,['slap','spray'],1.0,.96,'모기약 구름에 들어가면 숨이 막혀요. 얼른 빠져나오세요',['tape','fan']),
R('bed','dad',4.2,['slap','coil'],1.0,1.0,'모기향 연기를 돌아서 가세요',['tape']),
R('dine','mom',4.2,['slap','clap','spray'],1.05,1.0,'경계가 높으면 모기약을 들어요',['lamp','fan']),
R('desk','son',4.4,['slap','swat'],1.05,1.0,'파리채는 멀리까지 닿고 빨라요. 그림자를 보세요',['vapor','tape']),
R('sofa','dad',4.6,['slap','swat','coil'],1.05,1.02,'연기와 파리채 사이로',['fan','lamp']),
R('bed','mom',4.8,['slap','spray','coil'],1.1,1.02,'숨이 모자라면 창가에서 쉬세요',['tape','fan']),
R('dine','dad',5,['clap','swat','spray'],1.1,1.05,'배가 부르면 무거워서 느려져요',['lamp','vapor']),
R('desk','son',5,['slap','zap'],1.15,1.05,'전기 모기채는 스치기만 해도 끝이에요',['tape','fan','lamp']),
R('sofa','mom',5.2,['clap','swat','coil'],1.15,1.08,'소리가 안 들리게 천천히 다가가세요',['vapor','tape','fan']),
R('bed','son',5.4,['slap','zap','coil'],1.2,1.08,'자는 척하는 걸지도 몰라요',['lamp','fan']),
R('dine','mom',5.6,['slap','spray','swat','coil'],1.2,1.1,'도구가 넷! 짧게 여러 번',['tape','vapor','lamp']),
R('desk','dad',6,['clap','zap','spray','coil'],1.25,1.12,'마지막 밤. 다 피하고 배불리 나가세요',['fan','tape','lamp','vapor'])];
// 17판부터는 끝없이: 방·사람·도구를 섞고 조금씩 어려워짐
export function level(n){ if(n<LEVELS.length) return {n,...LEVELS[n]}; const k=n-LEVELS.length, rm=Object.keys(ROOMS)[(k*3+1)%4], who=['dad','son','mom'][(k*2+1)%3], sets=[['clap','swat','spray'],['slap','zap','coil'],['clap','zap','spray'],['slap','swat','spray','coil'],['clap','zap','spray','coil']], q=1-Math.exp(-k/25); return {n,room:rm,who,quota:+(5.4+2.2*q).toFixed(1),use:sets[k%5],sense:1.15+.35*q,rep:1.08+.22*q,tip:'끝없는 밤 '+(k+1),trap:[['fan','tape','lamp'],['vapor','lamp','tape'],['fan','vapor'],['tape','fan','vapor'],['lamp','tape','fan','vapor']][(k*3+1)%5]}; }
// 물 자리마다: rate=피 나오는 빠르기(mg/초), cap=한 자리에서 나오는 양, itch=간지러움 빠르기
export const ZONE={얼굴:{rate:.75,cap:1.5,itch:46},목:{rate:.70,cap:1.4,itch:36},팔:{rate:.45,cap:1.0,itch:22},팔뚝:{rate:.46,cap:1.0,itch:21},손:{rate:.50,cap:.9,itch:30},허벅지:{rate:.52,cap:1.2,itch:20},종아리:{rate:.42,cap:1.0,itch:16}};
// 무기: wind=알려 주고 때리기까지(초), r=맞는 반지름
export const HIT={slap:{wind:.98,r:.105},clap:{wind:1.25,r:.135},swat:{wind:1.02,r:.165},zap:{wind:1.28,r:.20}};
// 장비: 모은 피로 삼. 단계마다 [이름, 효과 값]. 값은 step 안에서 바로 쓰임
export const COST=[4,9,18], GEAR={
straw:{name:'주둥이',note:v=>`피 빠는 속도 +${v*100|0}%`,lv:[['종이 빨대',.2],['버블티 빨대',.45],['강철 빨대',.75]]},
wing:{name:'날개',note:v=>`나는 속도 +${Math.round(v*100)}%, 배불러도 덜 느려짐`,lv:[['선풍기 날개',.08],['강철 날개',.16],['제트 날개',.26]]},
helm:{name:'머리',note:v=>v>1?'하룻밤에 두 번 맞아도 살아남음':v>.6?'한 번 맞아도 살아남음':'절반 확률로 한 번 살아남음',lv:[['밥그릇 헬멧',.5],['안전모',1],['철통 보호막',2]]},
mask:{name:'코',note:v=>`모기약·모기향 ${Math.round(v*100)}% 덜 마심`,lv:[['콧구멍 휴지',.25],['마스크',.5],['방독면',.75]]},
sock:{name:'발',note:v=>`앉아도 ${Math.round(v*100)}% 덜 간지러움`,lv:[['양말 여섯 짝',.12],['수면 양말',.24],['깃털 구두',.36]]},
tank:{name:'배',note:v=>`모으는 피 +${Math.round(v*100)}%`,lv:[['고무줄 바지',.2],['피 배낭',.45],['피 탱크',.8]]}};
export const gearOf=o=>Object.fromEntries(Object.keys(GEAR).map(k=>[k,o?.[k]?GEAR[k].lv[o[k]-1][1]:0]));
export const SPEED=.60, DASH=1.95, LAND=.17;
const v3=(x=0,y=0,z=0)=>({x,y,z}), sub=(a,b)=>v3(a.x-b.x,a.y-b.y,a.z-b.z), len=a=>Math.hypot(a.x,a.y,a.z), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const seeded=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; };
export class Hunt{
// W={area:[x0,x1,z0,z1],top,boxes,start,exit:{x,y,z},coil:{x,y,z},spots:[{p,n,zone}],body:()=>[{a,b,r}],head:()=>자리,face:()=>방향,shoulder:s=>자리}
constructor(L,W,seed=1,own=null){
Object.assign(this,{L,W,G:gearOf(own),r:seeded(seed),t:0,p:v3(...W.start),v:v3(),yaw:W.startYaw||0,pitch:0,mode:'fly',spot:null,near:null,blood:0,breath:1,itch:0,alert:0,att:null,rest:0,clouds:[],puffs:[],dash:0,dashCd:0,over:null,events:[],bites:0,full:false,sprayCd:3,sprayT:0,wob:0,sink:0,quiet:0,holdSafe:0,stuck:null,safe:0,gust:0,pull:0,lure:0,easy:false,noLand:0,aimAt:null,combo:0,offAt:-99,had:0,perf:null,perfect:0,bonus:0,zoom:0,fury:0,furyT:24,tired:0,drops:[]}); this.traps=(L.trap||[]).flatMap(k=>[W.traps?.[k]||[]].flat().map((o,i)=>({k,...o,t:this.r()*3,i}))); for(let i=0;i<6;i++) this.drops.push(this.place({})); this.shield=this.G.helm===.5?(this.r()<.5?1:0):this.G.helm; for(const s of W.spots) s.left=ZONE[s.zone].cap; if(L.use.includes('coil')) for(let i=0;i<26;i++) this.puff(i/26*7);
}
say(t,o={}){ this.events.push({t,...o}); }
has(k){ return this.L.use.includes(k); }
// 이번 밤에 모은 피. 죽으면 절반만 남음
get loot(){ return +(this.blood*(1+this.G.tank)*(this.over==='clear'?1:.5)+this.bonus).toFixed(1); }
get fill(){ return Math.min(1.25,this.blood/this.L.quota); }
// 떠다니는 땀방울 자리: 사람 둘레의 빈 공중. 먹으면 잠깐 빨라지고 숨이 참
place(o){ const W=this.W, h=W.head(); for(let i=0;i<40;i++){ const a=this.r()*6.283, q=.45+this.r()*1.0, p=v3(h.x+Math.cos(a)*q,.55+this.r()*1.25,h.z+Math.sin(a)*q); if(p.x<W.area[0]+.3||p.x>W.area[1]-.3||p.z<W.area[2]+.3||p.z>W.area[3]-.3) continue; if(W.boxes.some(b=>p.y>(b[6]||0)-.1&&p.y<b[4]+.1&&Math.abs(p.x-b[0])<b[2]/2+.1&&Math.abs(p.z-b[1])<b[3]/2+.1)) continue; if(this.traps.some(t=>Math.hypot(p.x-t.x,p.z-t.z)<(t.k==='lamp'?.75:.3))) continue; if(W.body().some(c=>dist(p,c.a)<c.r+.16||dist(p,c.b)<c.r+.16)) continue; return Object.assign(o,p,{off:0}); } return Object.assign(o,v3(h.x,1.9,h.z),{off:0}); }
// 땀방울 먹기
sip(dt){ this.zoom=Math.max(0,this.zoom-dt); for(const d of this.drops){ if(d.off>0){ if((d.off-=dt)<=0) this.place(d); continue; } if(this.mode==='fly'&&!this.stuck&&dist(d,this.p)<.13){ d.off=9; this.zoom=1.5; this.breath=Math.min(1,this.breath+.15); this.bonus=+(this.bonus+.1).toFixed(2); this.say('drop',{p:{x:d.x,y:d.y,z:d.z}}); } } }
// 손이 닿기 직전이고 아직 그 자리에 있음 (이때 화면이 느려짐)
get danger(){ const a=this.att; return !!a&&a.wind-a.t<.5&&this.dash<=0&&dist(this.p,this.target())<a.r+.05; }
puff(age=0){ const c=this.W.coil; const q={x:c.x,y:c.y+.03,z:c.z,age:0,a:this.r()*6.28,s:.8+this.r()*.5}; for(let t=0;t<age;t+=.1) this.drift(q,.1); this.puffs.push(q); }
drift(q,dt){ q.age+=dt; const k=q.age, a=q.a+k*.7; q.y=Math.min(this.W.top-.08-.1*q.s,q.y+dt*(.34-.02*k)); const w=this.W.wind||[.05,.03]; q.x+=dt*(Math.sin(a+q.y*3)*.05*Math.min(1,k)+w[0]*q.y); q.z+=dt*(Math.cos(a*1.1+q.y*2)*.05*Math.min(1,k)+w[1]*q.y); q.r=.03+k*.034*q.s; }
// I={x:좌우, y:앞뒤, up:위아래, act:누르고 있음, tap:막 누름, dash:막 누름, dyaw, dpitch}
step(dt,I){
if(this.over) return; if(I.easy&&!this.easy){ this.easy=true; this.furyT=13; this.L=this.L.big?this.L:{...this.L,big:1,quota:+(this.L.quota*1.5).toFixed(1)}; for(const s of this.W.spots) s.left*=1.15; } this.t+=dt; this.noLand-=dt; this.tired=Math.max(0,this.tired-dt); this.sip(dt); this.dashCd=Math.max(0,this.dashCd-dt); this.yaw+=I.dyaw||0; this.pitch=clamp(this.pitch+(I.dpitch||0),-1.1,1.1); if(this.stuck) this.peel(dt,I); else if(this.mode==='fly') this.fly(dt,I); else this.sit(dt,I); this.hazard(dt); if(this.over) return; this.air(dt); this.mind(dt); this.strike(dt); if(!this.full&&this.blood>=this.L.quota){ this.full=true; this.say('full'); } if(this.full&&this.mode==='fly'&&dist(this.p,this.W.exit)<.34) this.end('clear'); if(this.breath<=0) this.hurt('choke');
}
// 맞음: 보호막이 있으면 튕겨 나가고, 없으면 끝
hurt(k){ if(this.over) return; if(this.shield>0){ this.shield--; const s=this.spot, h=this.W.head(), d=s?s.n:sub(this.p,h), l=len(d)||1; this.mode='fly'; this.spot=null; this.stuck=null; this.suck=false; this.breath=Math.max(this.breath,.6); this.dash=.24; this.dv=v3(d.x/l*DASH,Math.max(.6,d.y/l*DASH),d.z/l*DASH); this.v={...this.dv}; this.wob=.6; this.rest=1.6; this.alert=Math.min(this.alert,40); this.say('shield',{left:this.shield,k}); } else this.end(k); }
// 쓰러진 자리에서 이어 하기: 빤 피와 시간은 그대로. 사람한테서 떨어뜨려 놓고 잠깐 쉬게 함
spare(){ const k=this.over; if(!k||k==='clear') return false; this.over=null; this.breath=1; this.shield++; this.hurt('spare'); this.att=null; this.last=null; this.itch=this.alert=0; this.fury=0; this.sprayT=0; this.sprayCd=Math.max(this.sprayCd,5); this.clouds=[]; this.safe=2.5; this.rest=3.5; this.dashCd=0; this.combo=0; this.events.length=0; return true; }
end(how){ if(this.over) return; this.over=how; this.say('over',{how}); }
// 두 자리 사이에 가구가 없는지
open(a,b){ const n=Math.ceil(dist(a,b)/.05); for(let i=1;i<n;i++){ const k=i/n, x=a.x+(b.x-a.x)*k, y=a.y+(b.y-a.y)*k, z=a.z+(b.z-a.z)*k; for(const q of this.W.boxes) if(y>(q[6]||0)+.01&&y<q[4]-.01&&Math.abs(x-q[0])<q[2]/2&&Math.abs(z-q[1])<q[3]/2) return false; } return true; }
// 쉬운 조작: 누르고 있으면 앞으로 날고 민 쪽으로 머리를 돌림. 살 가까이 가면 저절로 붙음
glide(dt,I){
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)), sx=I.sx||0, sy=I.sy||0, mag=Math.min(1,Math.hypot(sx,sy)), bend=v=>Math.sign(v)*Math.abs(v)**1.35, e=k=>1-Math.exp(-dt*k); let best=null, bd=1e9; if(!this.att&&this.noLand<=0&&this.dash<=0&&!this.full) for(const s of this.W.spots){ if(s.left<.12) continue; const q=sub(s.p,this.p), d=len(q); if(d>(I.hold?.6:.75)||(-q.x*s.n.x-q.y*s.n.y-q.z*s.n.z)/d<-.1) continue; const a=Math.abs(wrap(Math.atan2(q.x,q.z)-this.yaw)); if(a>(I.hold?.62:1.5)) continue; const c=d+a*.35; if(c<bd&&this.open(this.p,{x:s.p.x+s.n.x*.03,y:s.p.y+s.n.y*.03,z:s.p.z+s.n.z*.03})){ bd=c; best=s; } } this.aimAt=best;
this.yaw-=bend(sx)*2.5*dt; let slow=1; if(best){ const q=v3(best.p.x+best.n.x*.03-this.p.x,best.p.y+best.n.y*.03-this.p.y,best.p.z+best.n.z*.03-this.p.z), d=len(q), w=I.hold?Math.max(0,1-mag*1.5):1; this.yaw+=wrap(Math.atan2(q.x,q.z)-this.yaw)*w*e(5); this.pitch+=(clamp(Math.asin(clamp(q.y/(d||1),-1,1)),-1.1,1.1)-this.pitch)*w*e(6); slow=1-w*(1-Math.min(1,.32+d*1.5)); if(w<1) this.pitch+=(sy*.95-this.pitch)*(1-w)*e(5); } else this.pitch+=((I.hold?sy*.95:0)-this.pitch)*e(5);
return {x:0,y:I.hold||best?slow*(I.hold?1.25:1.0):0,up:this.wall>this.t&&I.hold?1:0,dash:I.dash,tap:!!best&&this.near===best,pace:(I.pace||1)};
}
fly(dt,I){
if(this.easy) I=this.glide(dt,I);
const slow=I.pace||1, cy=Math.cos(this.yaw), sy=Math.sin(this.yaw), cp=Math.cos(this.pitch), sp=Math.sin(this.pitch), m=Math.hypot(I.x||0,I.y||0), f=(I.y||0)/(m>1&&!this.easy?m:1), s=(I.x||0)/(m>1?m:1), top=SPEED*slow*(this.zoom>0?1.5:1)*(1+this.G.wing)*(1-(.34-.7*this.G.wing)*this.fill)*(.55+.45*Math.min(1,this.breath*2)), want=v3((sy*cp*f+cy*s)*top,(sp*f+(I.up||0)*.75)*top,(cy*cp*f-sy*s)*top); if(this.wob>0){ this.wob-=dt; want.x+=Math.sin(this.t*7)*.18; want.y+=Math.sin(this.t*5+1)*.13; want.z+=Math.cos(this.t*6)*.18; }
if(I.dash&&this.dashCd<=0){ this.dash=.24; this.dashCd=1.15; const l=len(want)||1, d=len(want)>.1?v3(want.x/l,want.y/l,want.z/l):v3(cy,.15,-sy); this.dv=v3(d.x*DASH,d.y*DASH,d.z*DASH); this.graze(); this.say('dash'); } if(this.dash>0){ this.dash-=dt; Object.assign(this.v,this.dv); } else{ const k=1-Math.exp(-dt*(m>.05||I.up?4.2:3.2)); this.v.x+=(want.x-this.v.x)*k; this.v.y+=(want.y-this.v.y)*k; this.v.z+=(want.z-this.v.z)*k; }
const p=this.p; p.x+=this.v.x*dt; p.y+=(this.v.y+Math.sin(this.t*3.1)*.012)*dt; p.z+=this.v.z*dt; this.solid(); this.near=null; let D=LAND; for(const s of this.W.spots){ const d=dist(p,s.p); if(d<D&&(p.x-s.p.x)*s.n.x+(p.y-s.p.y)*s.n.y+(p.z-s.p.z)*s.n.z>-.02){ D=d; this.near=s; } } if(this.near&&I.tap&&this.dash<=0){ this.mode='land'; this.spot=this.near; this.landT=0; this.from={...p}; this.itch=Math.max(0,(this.spot.itch||0)-(this.t-(this.spot.at||0))*4); this.limit=78+this.r()*22; this.holdSafe=.35; this.combo=this.t-this.offAt<8&&this.had>.2&&this.lastSpot!==this.spot?Math.min(5,this.combo+1):0; this.had=0; this.lastSpot=this.spot; this.say('land',{zone:this.spot.zone}); if(this.combo) this.say('combo',{n:this.combo}); }
}
// 맞기 직전에 피했는지 적어 둠
graze(){ const a=this.att; if(a&&a.wind-a.t<.5&&dist(this.p,this.target())<a.r+.07) this.perf=a; }
solid(){
const p=this.p, W=this.W, q=.03; p.x=clamp(p.x,W.area[0]+.05,W.area[1]-.05); p.z=clamp(p.z,W.area[2]+.05,W.area[3]-.05); p.y=clamp(p.y,.04,W.top-.05); for(const b of W.boxes){ const lo=b[6]||0, hi=b[4]; if(p.y>hi+q||p.y<lo-q) continue; const dx=p.x-b[0], dz=p.z-b[1], ox=b[2]/2+q-Math.abs(dx), oz=b[3]/2+q-Math.abs(dz); if(ox<=0||oz<=0) continue; const up=hi+q-p.y, dn=p.y-lo+q, m=Math.min(ox,oz,up,lo>0?dn:9); if(m===up){ p.y=hi+q; this.v.y=Math.max(0,this.v.y); } else if(m===ox){ p.x=b[0]+Math.sign(dx||1)*(b[2]/2+q); this.wall=hi<1.9?this.t+.25:0; } else if(m===oz){ p.z=b[1]+Math.sign(dz||1)*(b[3]/2+q); this.wall=hi<1.9?this.t+.25:0; } else p.y=lo-q; }
for(const c of W.body()){ const ab=sub(c.b,c.a), ap=sub(p,c.a), t=clamp((ap.x*ab.x+ap.y*ab.y+ap.z*ab.z)/(ab.x**2+ab.y**2+ab.z**2||1),0,1), o=v3(c.a.x+ab.x*t,c.a.y+ab.y*t,c.a.z+ab.z*t), d=dist(p,o), r=c.r+.018; if(d<r&&d>1e-6){ const k=r/d; p.x=o.x+(p.x-o.x)*k; p.y=o.y+(p.y-o.y)*k; p.z=o.z+(p.z-o.z)*k; } }
}
// 방에 놓인 장애물: 선풍기 바람, 끈끈이, 포충등, 훈증기
hazard(dt){
this.gust=this.pull=0; this.safe=Math.max(0,this.safe-dt); const p=this.p, fly=this.mode==='fly'&&!this.stuck; for(const o of this.traps){ o.t+=dt; if(o.k==='fan'){ o.a=o.yaw+Math.sin(o.t*.5)*.62; const dx=Math.sin(o.a), dz=Math.cos(o.a), W_=(q,f)=>{ const rx=q.x-o.x, ry=q.y-o.y, rz=q.z-o.z, al=rx*dx+rz*dz, si=Math.hypot(rx-dx*al,rz-dz*al,ry); return al>.02&&al<2.1&&si<.17+al*.24?f*(1-al/2.3)*(1-.6*si/(.17+al*.24)):0; }; if(fly&&this.dash<=0){ const k=W_(p,1); if(k>0){ this.gust=Math.max(this.gust,k); p.x+=dx*k*.85*dt; p.z+=dz*k*.85*dt; if(!(this.gustT>this.t)){ this.gustT=this.t+4; this.say('gust'); } } } for(const q of [...this.puffs,...this.clouds]){ const k=W_(q,.6)*dt; q.x+=dx*k; q.z+=dz*k; } }
else if(o.k==='tape'){ if(fly&&this.safe<=0&&p.y>o.y0-.02&&p.y<o.y1&&Math.hypot(p.x-o.x,p.z-o.z)<.052){ this.stuck={o,n:0,need:6,t:0}; this.v=v3(); this.dash=0; this.say('stuck'); } }
else if(o.k==='lamp'){ const d=dist(p,o); if(fly&&d<.62&&this.dash<=0){ const k=(1-d/.62)*.40*dt/d; this.pull=1-d/.62; p.x+=(o.x-p.x)*k; p.y+=(o.y-p.y)*k; p.z+=(o.z-p.z)*k; if(!(this.lureT>this.t)){ this.lureT=this.t+5; this.say('lure'); } } if(fly&&d<.105&&this.safe<=0){ this.say('fry'); this.hurt('lamp'); this.safe=1.2; } }
else if(o.k==='vapor'){ const c=o.t%5.2; o.heat=c>4.2?(c-4.2):0; if(c<(o.last??0)){ for(let i=0;i<7;i++){ const a=i*.9+this.r(), r=.10+.13*(i%3); this.clouds.push({x:o.x+Math.cos(a)*r*.4,y:o.y+.14,z:o.z+Math.sin(a)*r*.4,vx:Math.cos(a)*r*2.2,vy:1.25+.5*(i%4),vz:Math.sin(a)*r*2.2,r:.04,max:.24+this.r()*.08,age:0,life:2.5,st:1}); } this.say('steam',{p:{x:o.x,y:o.y,z:o.z}}); } o.last=c; } } if(fly) this.solid();
}
// 끈끈이에 붙음: 회피나 앉기를 여러 번 누르면 떨어짐. 버둥거릴수록 사람이 알아챔
peel(dt,I){
const s=this.stuck; s.t+=dt; this.v=v3(); this.near=null; this.suck=false; this.alert=Math.min(100,this.alert+5*dt); if(I.dash||I.tap){ s.n++; this.alert=Math.min(100,this.alert+1.5); this.say('tug',{k:s.n/s.need}); } this.p.x+=(s.o.x+Math.cos(this.yaw)*.022-this.p.x)*Math.min(1,dt*9); this.p.z+=(s.o.z-Math.sin(this.yaw)*.022-this.p.z)*Math.min(1,dt*9); if(s.n>=s.need){ this.stuck=null; this.safe=1; this.dash=.2; this.dashCd=.6; const a=this.yaw+Math.PI; this.dv=v3(Math.sin(a)*DASH*.55,.1,Math.cos(a)*DASH*.55); this.v={...this.dv}; this.say('free'); } else if(s.t>9){ this.stuck=null; this.safe=1.5; this.hurt('tape'); }
}
// 살에 앉아 있을 때. 누르고 있으면 빨고, 방향을 밀거나 회피를 누르면 날아오름
sit(dt,I){
const s=this.spot, z=ZONE[s.zone], g=v3(s.p.x+s.n.x*.0085,s.p.y+s.n.y*.0085,s.p.z+s.n.z*.0085); this.landT+=dt; const k=Math.min(1,this.landT/.22), e=k*k*(3-2*k); this.p=v3(this.from.x+(g.x-this.from.x)*e,this.from.y+(g.y-this.from.y)*e,this.from.z+(g.z-this.from.z)*e); this.v=v3(); this.holdSafe-=dt; this.suck=false; if(k<1) return; if(this.easy){ const go=s.left<=0||this.full; I={x:I.leave?-(I.sx||0):0,y:I.leave?.8:0,up:0,act:!go,dash:!!(I.dash||I.leave)&&this.dashCd<=0||go&&this.holdSafe<=-.15,soft:go&&!I.dash&&!I.leave}; if(!I.dash&&I.y) I.y=1; }
if(I.act&&this.holdSafe<=0){ if(s.left>0){ const q=Math.min(s.left,z.rate*(1+this.G.straw)*(1+.12*this.combo)*dt); s.left-=q; this.blood+=q; this.had+=q; this.suck=true; this.itch+=z.itch*(this.tired>0?.35:this.easy?1.5:1)*(1-this.G.sock)*this.L.sense*(.8+.5*Math.sin(this.t*2.1+s.p.x*9)**2)*dt; if(s.left<=0){ this.bites++; this.say('dry',{zone:s.zone}); } } } else this.itch=Math.max(0,this.itch+(this.itch>5?-5:0)*dt+z.itch*.05*this.L.sense*dt); s.itch=this.itch; s.at=this.t;
if(this.itch>=this.limit&&!this.att&&this.rest<=0&&this.tired<=0&&!this.fury){ this.itch=20; this.alert=Math.min(100,this.alert+26); this.begin(this.has('slap')?'slap':this.has('swat')?'swat':this.has('zap')?'zap':'slap',s); }
if(I.dash||Math.hypot(I.x||0,I.y||0)>.55||(I.up||0)>.3){ this.graze(); this.mode='fly'; this.noLand=.75; this.offAt=this.t; const f=I.soft?.55:I.dash?DASH*.85:1.0, w=I.dash&&this.dashCd<=0; if(w) this.dashCd=1.15; this.p=v3(g.x+s.n.x*.02,g.y+s.n.y*.02,g.z+s.n.z*.02); const sd=v3(Math.cos(this.yaw)*(I.x||0),0,-Math.sin(this.yaw)*(I.x||0)); this.dv=v3(s.n.x*f*.8+sd.x*f*.6,s.n.y*f*.8+.25*f,s.n.z*f*.8+sd.z*f*.6); this.v={...this.dv}; this.dash=w?.17:.07; this.spot=null; this.suck=false; this.say('off'); }
}
// 숨: 모기약 구름과 모기향 연기
air(dt){
let bad=0; if(this.has('coil')){ this.pf=(this.pf||0)+dt; if(this.pf>.27){ this.pf=0; this.puff(); } for(const q of this.puffs){ this.drift(q,dt); if(q.age<6.2&&dist(q,this.p)<q.r*1.05+.02) bad=Math.max(bad,.20*(1-q.age/9)); } this.puffs=this.puffs.filter(q=>q.age<7); }
for(const c of this.clouds){ c.age+=dt; c.r=Math.min(c.max,c.r+dt*(c.max-c.r)*3); c.x+=c.vx*dt; c.y+=c.vy*dt; c.z+=c.vz*dt; const f=Math.exp(-dt*2.2); c.vx*=f; c.vy=c.vy*f-.01*dt; c.vz*=f; if(c.age<c.life&&dist(c,this.p)<c.r*.92) bad=Math.max(bad,.38*(1-c.age/c.life*.6)); } this.clouds=this.clouds.filter(c=>c.age<c.life); this.bad=bad; if(bad>0){ this.breath-=bad*(1-this.G.mask)*dt; if(this.wob<=0&&this.breath<.6){ this.wob=.5; } if(!(this.coughT>this.t)){ this.coughT=this.t+.8; this.say('gas'); } } else this.breath=Math.min(1,this.breath+.16*dt);
}
// 사람의 경계심: 얼굴 가까이서 앵앵거리면 오르고, 멀리 있으면 내려감
mind(dt){
this.rest=Math.max(0,this.rest-dt); const h=this.W.head(), d=dist(this.p,h), v=len(this.v), f=this.W.face(), a=sub(this.p,h), see=(a.x*f.x+a.y*f.y+a.z*f.z)/(d||1); let up=-4.2; if(this.mode==='fly'){ if(d<.55) up=this.tired>0?-20:(9+18*Math.min(1,v*1.5))*(1-d/.62)+3; else if(d<1.3&&see>.55&&this.L.room!=='bed') up=5.5; up*=up>0?this.L.sense:1; } else up=-1.5; this.alert=clamp(this.alert+up*dt,0,100);
if(this.has('spray')){ this.sprayCd-=dt; if(this.sprayT>0){ this.sprayT-=dt; this.jet-=dt; if(this.jet<=0){ this.jet=.11; const s=this.can(), t=this.aim, q=sub(t,s), l=len(q)||1, j=()=>(this.r()-.5)*.35; this.clouds.push({x:s.x+q.x/l*.12,y:s.y+q.y/l*.12,z:s.z+q.z/l*.12,vx:(q.x/l+j())*Math.min(3.2,l*2.3),vy:(q.y/l+j())*Math.min(3.2,l*2.3),vz:(q.z/l+j())*Math.min(3.2,l*2.3),r:.03,max:.19+this.r()*.12,age:0,life:3.2+this.r()}); this.say('hiss'); } } else if(this.sprayCd<=0&&this.tired<=0&&!this.fury&&(this.alert>42||this.r()<dt*.09)&&!this.att&&dist(this.p,h)<2.4){ this.sprayT=.95; this.jet=.5; this.sprayCd=(7.5-this.alert*.03)/this.L.rep; this.aim=v3(this.p.x+this.v.x*.5,this.p.y+this.v.y*.5,this.p.z+this.v.z*.5); this.say('aim',{p:this.aim}); } }
// 발광: 세 번 연달아 때림. 다 피하면 사람이 지쳐서 한동안 마음껏 빨 수 있음
if(this.L.n>0&&this.tired<=0&&!this.fury&&!this.full&&this.blood>.4) this.furyT-=dt; if(this.furyT<=0&&!this.fury&&!this.att&&this.rest<=0&&d<1.2&&this.sprayT<=0){ this.fury=3; this.rest=1.1; this.furyT=this.easy?13+this.r()*8:30+this.r()*12; this.say('fury'); } if(this.fury&&!this.att&&this.rest<=0){ if(d<1.35){ const L=['clap','swat','zap'].filter(q=>this.has(q)), s=this.mode==='land'?this.spot:null; this.begin(s&&this.has('slap')?'slap':L.length?L[Math.floor(this.r()*L.length)]:'slap',s); } else{ this.rest=.7; this.calm(); } }
if(!this.att&&!this.fury&&this.tired<=0&&this.rest<=0&&this.mode==='fly'&&this.alert>=(this.L.room==='bed'?88:80)&&this.sprayT<=0){ const k=['zap','swat','clap'].filter(q=>this.has(q)), far=dist(this.p,this.W.head()); if(k.length&&far<(k[0]==='clap'?.95:1.45)){ this.begin(k[Math.floor(this.r()*k.length)],null); this.alert-=30; } }
}
// 발광이 한 번 지나감. 끝나면 지침
calm(){ if(this.fury&&--this.fury===0){ this.tired=8; this.alert=0; this.itch=0; this.say('tired'); } }
can(){ const s=this.W.shoulder(1), t=this.aim, q=sub(t,s), l=len(q)||1; return v3(s.x+q.x/l*.46,s.y+q.y/l*.46,s.z+q.z/l*.46); }
// 반격 시작: 앉아 있으면 그 자리, 날고 있으면 조금 앞을 노림
begin(k,s){ const h=HIT[k], w=h.wind/this.L.rep, lead=s?0:w*.45; const aim=s?null:v3(this.p.x+this.v.x*lead,this.p.y+this.v.y*lead,this.p.z+this.v.z*lead); this.att={k,s,aim,t:0,wind:w,r:h.r,side:this.hand(s?s.p:aim)}; this.say('wind',{k,wind:w}); }
hand(p){ if(this.att0===undefined){ const a=this.W.shoulder(0), b=this.W.shoulder(1); return dist(a,p)>dist(b,p)?(this.spot&&this.spot.arm===1?0:1):(this.spot&&this.spot.arm===0?1:0); } return 1; }
target(){ const a=this.att; return a.s?a.s.p:a.aim; }
strike(dt){ const a=this.att; if(!a) return; a.t+=dt; if(!a.s&&a.t<a.wind*.55){ const k=1-Math.exp(-dt*5); a.aim.x+=(this.p.x-a.aim.x)*k; a.aim.y+=(this.p.y-a.aim.y)*k; a.aim.z+=(this.p.z-a.aim.z)*k; } if(a.t<a.wind) return; const p=this.target(), d=dist(this.p,p); this.say('hit',{k:a.k,p:{...p},near:d<a.r+.12}); this.att=null; this.last={k:a.k,p:{...p},side:a.side,s:a.s,t:this.t}; this.rest=this.fury?.3:1.6/this.L.rep; if(d<a.r){ this.fury=0; this.combo=0; this.hurt(a.k); } else{ if(this.perf===a){ this.perfect++; this.bonus=+(this.bonus+.3).toFixed(2); this.zoom=1.2; this.say('perfect'); } else if(d<a.r+.16) this.say('close'); this.calm(); } this.perf=null; }
// 별: 1=성공, 빠르면 +1, 한 번에 여러 자리에서 조금씩(경계가 낮게) +1
stars(){ return this.over!=='clear'?0:1+(this.t<this.L.quota*34?1:0)+(this.bites>=2?1:0); }
}
