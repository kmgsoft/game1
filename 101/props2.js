// 소품 더: 병원, 학교, 가게, 놀이 시설, 길가. 스캔 모델 이름표도 여기서 더함
import {b,c,s,P,L,each,pick,hb,PI,PCB,SC} from './props.js';
const W=(s,k)=>each(s,k), st='#c8ccd0', dk='#2a2e34', wd='#a87848', wh='#eef0f2';
// ── 잠자리·병원
export const bed2=(k='#6a86c8',w=1.1)=>P('침대',620000,[b(w,.28,1.95,0,.1,0,'wood',wd),b(w,.75,.06,0,.1,-1,'wood',wd),W(4,i=>b(.07,.1,.07,(i%2*2-1)*(w/2-.08),0,(i>1?1:-1)*.88,'wood','#7a5030')),W(6,i=>b(w/2-.02,.2,.62,(i%2-.5)*(w/2),.38,(Math.floor(i/2)-1)*.64,'fabric','#f2f0ec',{bev:.02,ic:'#f2e8b8'})),b(w,.09,1.2,0,.58,.34,'fabric',k,{bev:.035,ic:'#fff'}),b(w*.6,.13,.36,0,.58,-.72,'fabric','#fff',{bev:.05,ic:'#fff'})],{fx:'feather'});
export const bunk=()=>P('이층 침대',780000,[W(4,i=>b(.07,1.75,.07,(i%2*2-1)*.5,0,(i>1?1:-1)*.97,'metal','#4a6a9a')),W(2,j=>[b(1,.06,1.94,0,.35+j*.95,0,'metal','#4a6a9a'),W(3,i=>b(.94,.14,.63,0,.41+j*.95,(i-1)*.64,'fabric','#e8ecf0',{bev:.02,ic:'#f2e8b8'})),b(.9,.06,1,0,.56+j*.95,.4,'fabric',j?'#c86a4a':'#4a8a6a',{bev:.02}),b(.5,.1,.3,0,.56+j*.95,-.74,'fabric','#fff',{bev:.04})]),W(5,i=>b(.36,.03,.03,.28,.3+i*.28,1.02,'metal','#8aa0c0')),b(.03,.26,1.2,.5,1.55,-.2,'metal','#4a6a9a')]);
export const hbed=()=>P('병원 침대',3400000,[b(.9,.08,1.95,0,.42,0,'metal',st),W(3,i=>b(.86,.14,.64,0,.5+(i?0:.06),(i-1)*.65,'fabric','#d8ecf4',{bev:.02,ic:'#f2e8b8',rx:i?0:-.22})),b(.86,.07,1.05,0,.64,.4,'fabric','#f4f8fa',{bev:.03}),b(.55,.12,.34,0,.72,-.72,'fabric','#fff',{bev:.05}),b(.92,.5,.05,0,.42,-1,'plas','#e8e0c8'),b(.92,.36,.05,0,.42,1,'plas','#e8e0c8'),W(4,i=>c(.06,.06,.05,(i%2*2-1)*.38,.0,(i>1?1:-1)*.8,'plas',dk,{rz:PI/2,n:10})),W(4,i=>b(.04,.34,.04,(i%2*2-1)*.38,.1,(i>1?1:-1)*.8,'metal',st)),W(2,i=>b(.03,.2,.9,(i*2-1)*.47,.62,.0,'metal',st))]);
export const iv=()=>L('링거대',90000,[W(5,i=>b(.28,.03,.04,Math.cos(i*1.257)*.13,.02,-Math.sin(i*1.257)*.13,'metal',st,{ry:i*1.257})),c(.012,.014,1.75,0,.04,0,'metal',st,{n:8}),b(.3,.015,.015,0,1.78,0,'metal',st),b(.11,.2,.04,.12,1.55,0,'plas','#e4f2f6',{bev:.015}),c(.02,.02,.06,.12,1.45,0,'glass','#cfe8ee',{n:8})],{fx:'water'});
export const ecg=()=>L('환자 감시 장치',6800000,[b(.44,.04,.4,0,.06,0,'plas',wh),c(.025,.025,.9,0,.1,0,'metal',st,{n:9}),b(.42,.34,.16,0,1,0,'plas','#dfe4e8',{ic:PCB}),b(.36,.27,.008,0,1.03,.084,'glow','#fff',{pic:'heart'}),b(.34,.1,.28,0,.5,0,'plas',wh),W(4,i=>c(.03,.03,.03,(i%2*2-1)*.18,0,(i>1?1:-1)*.16,'plas',dk,{rz:PI/2,n:8}))],{fx:'spark'});
export const xray=()=>P('엑스레이 판독기',1900000,[b(.9,.7,.08,0,0,0,'metal',wh,{ic:PCB}),W(2,i=>b(.4,.6,.008,(i*2-1)*.21,.05,.044,'glow','#fff',{pic:'bones'}))],{anchor:k=>k.mat==='metal',fx:'spark'});
export const surgeon=()=>P('수술대',28000000,[c(.16,.3,.12,0,0,0,'metal',st,{n:14}),c(.13,.13,.6,0,.12,0,'metal','#9aa0a8',{n:12}),W(4,i=>b(.56,.1,.48,0,.74,(i-1.5)*.49,'fabric','#2a4a5a',{bev:.03,ic:'#d8c89a'})),b(.5,.03,1.96,0,.71,0,'metal',st)]);
export const oplamp=()=>P('무영등',15000000,[c(.03,.03,.5,0,.32,0,'metal',st,{n:9}),c(.5,.42,.12,0,.18,0,'plas',wh,{n:20,ic:PCB}),W(7,i=>c(.09,.09,.02,i?Math.cos(i*1.047)*.28:0,.155,i?Math.sin(i*1.047)*.28:0,'glow','#fffdf0',{n:12}))],{anchor:k=>k.b[1]>.8,fx:'spark'});
// ── 학교·일터
export const chalk=(w=3.6)=>P('칠판',480000,[W(3,i=>b(w/3,1.15,.03,(i-1)*w/3,0,0,i===1?'pic':'plas',i===1?'#fff':'#2c4a3c',{pic:i===1?'chalk':undefined,ic:'#2c4a3c'})),b(w+.1,.05,.06,0,1.15,0,'wood',wd),b(w+.1,.05,.1,0,-.05,.03,'wood',wd),W(4,i=>c(.007,.007,.07,-.5+i*.2,.0,.06,'plas',['#fff','#f0d080','#f09a8a','#fff'][i],{rz:PI/2,nc:1}))],{anchor:k=>k.mat==='plas'&&!k.nc||k.mat==='pic'});
export const podium=()=>P('교탁',260000,[b(.8,.03,.55,0,1,0,'wood',wd),b(.76,.95,.03,0,.03,.24,'wood','#c89a68'),W(2,i=>b(.03,.97,.5,(i*2-1)*.37,.02,0,'wood','#c89a68')),b(.74,.03,.46,0,.5,0,'wood',wd)]);
export const locker=(k='#5a7a9a',n=3)=>P('사물함',420000,[W(n+1,i=>b(.02,1.8,.45,(i-n/2)*.38,.08,0,'metal',k)),b(n*.38,.02,.45,0,1.88,0,'metal',k),b(n*.38,.08,.42,0,0,0,'metal',dk),b(n*.38,1.8,.015,0,.08,-.22,'metal',k),W(n*2,i=>[b(.35,.86,.018,(i%n-(n-1)/2)*.38,.1+Math.floor(i/n)*.89,.22,'metal',k),b(.02,.09,.02,(i%n-(n-1)/2)*.38+.13,.5+Math.floor(i/n)*.89,.235,'metal','#ddd',{nc:1})]),W(n,i=>b(.24,.3,.2,(i-(n-1)/2)*.38,.12,0,'fabric',['#c84a4a','#e8c04a','#4a8ac8'][i%3],{bev:.03}))],{fx:'paper'});
export const server=()=>P('서버 랙',38000000,[W(4,i=>b(.04,2,.04,(i%2*2-1)*.28,0,(i>1?1:-1)*.42,'metal','#15171b')),b(.6,.03,.9,0,2,0,'metal','#15171b'),b(.6,.04,.9,0,0,0,'metal','#15171b'),W(11,i=>[b(.5,.13,.8,0,.06+i*.175,0,'metal',i%3?'#2a2e36':'#3a404a',{ic:PCB}),b(.5,.11,.006,0,.07+i*.175,.404,'glow','#fff',{pic:'code',nc:i%2?1:undefined})])],{fx:'spark'});
export const counter=(w=1.8,k='#8a5a34')=>P('계산대',950000,[b(w,.05,.65,0,.95,0,'granite','#e0dcd4'),W(Math.round(w/.6),i=>b(w/Math.round(w/.6)-.01,.92,.03,-w/2+w/Math.round(w/.6)*(i+.5),.03,.28,'wood',k)),W(2,i=>b(.03,.94,.58,(i*2-1)*(w/2-.02),.01,0,'wood',k)),b(w-.06,.03,.5,0,.45,-.03,'wood',wd)]);
export const atm=()=>P('현금 인출기',24000000,[hb(.8,1.6,.7,0,0,0,'metal','#d8dce0',{ic:PCB}),b(.5,.36,.01,0,1.05,.355,'glow','#fff',{pic:'atm'}),b(.6,.05,.25,0,.88,.42,'metal','#8a929a',{rx:.2}),b(.8,.28,.72,0,1.6,0,'plas','#1a5ab8'),b(.7,.2,.01,0,1.64,.365,'pic','#fff',{pic:'pay'}),W(3,i=>b(.5,.16,.4,0,.1+i*.22,0,'paper','#7ab87a'))],{fx:'money'});
export const safe=(z=1)=>P('금고',12000000,[hb(.75*z,1*z,.7*z,0,.06,0,'metal','#3a4048',{ic:'#8a929a'},.05),b(.62*z,.86*z,.05,0,.06+.07*z,.37*z,'metal','#5a626c'),c(.09*z,.09*z,.06,0,.06+.42*z,.42*z,'metal','#d8b040',{rx:PI/2,n:16}),W(3,i=>b(.03,.24*z,.03,.2*z,.06+.38*z,.43*z,'metal','#ddd',{rz:i*1.047,nc:1})),W(6,i=>b(.28*z,.1*z,.34*z,(i%2-.5)*.3*z,.12+Math.floor(i/2)*.13*z,0,'metal','#e8b830')),W(4,i=>b(.1,.06,.1,(i%2*2-1)*.28*z,0,(i>1?1:-1)*.25*z,'metal',dk))],{fx:'money'});
export const bench2=(n=4,k='#3a6a9a')=>P('대합실 의자',680000,[b(n*.56,.06,.08,0,.34,-.05,'metal',dk),W(n,i=>[b(.5,.05,.46,(i-(n-1)/2)*.56,.4,0,'plas',k,{bev:.015}),b(.5,.42,.05,(i-(n-1)/2)*.56,.48,-.24,'plas',k,{rx:-.16,bev:.015})]),W(2,i=>[b(.05,.34,.05,(i*2-1)*(n*.28-.3),0,-.05,'metal',dk),b(.06,.04,.5,(i*2-1)*(n*.28-.3),0,-.05,'metal',dk)])]);
export const pew=(w=2.2)=>P('긴 의자',340000,[b(w,.05,.42,0,.42,0,'wood','#8a5a34'),b(w,.5,.04,0,.46,-.22,'wood','#8a5a34',{rx:-.12}),W(3,i=>b(.05,.44,.42,(i-1)*(w/2-.06),0,0,'wood','#6a4428'))]);
export const board=(k='board',w=1.4,h=.9,n='안내판')=>P(n,120000,[b(w,h,.02,0,0,0,'pic','#fff',{pic:k,ic:'#e8e8e8'}),b(w+.06,.04,.05,0,h,0,'metal',st),b(w+.06,.04,.05,0,-.04,0,'metal',st),W(2,i=>b(.04,h,.05,(i*2-1)*(w/2+.01),0,0,'metal',st))],{anchor:q=>q.mat==='metal'});
export const screen=(k='film',w=4.2,h=2)=>P('대형 화면',18000000,[W(6,i=>b(w/3,h/2,.06,(i%3-1)*w/3,(i>2?1:0)*h/2,0,'plas','#101216',{bev:0,ic:PCB})),b(w-.1,h-.1,.008,0,.05,.036,'glow','#fff',{pic:k,ic:'#1a2a40'})],{anchor:q=>q.mat==='plas',fx:'spark'});
// ── 가게
export const cooler=(w=1.3)=>P('음료 냉장고',2900000,[hb(w,1.95,.68,0,0,0,'metal','#e8ecf0',{ic:'#9aa4ac'},.03),W(4,i=>b(w-.08,.015,.55,0,.42+i*.36,0,'metal','#c8d0d6')),W(2,i=>b(w/2-.03,1.6,.014,(i*2-1)*w/4,.2,.335,'glass','#cfeaf2')),W(18,i=>c(.034,.036,.2,-w/2+.13+i%6*(w-.26)/5,.44+Math.floor(i/6)*.36,.14,i%2?'glass':'plas',pick(['#d83a2a','#2f8a4a','#e8a030','#3a7ad0','#7a4a2a']),{n:8})),b(w-.06,.22,.012,0,1.7,.345,'glow','#fff',{pic:'drink'})],{fx:'water'});
export const chest=()=>P('아이스크림 냉동고',1400000,[hb(1.3,.8,.7,0,0,0,'plas','#3a8ad0',{ic:wh},.05),W(2,i=>b(.62,.015,.6,(i*2-1)*.31,.8,0,'glass','#dff0f6')),W(12,i=>b(.16,.05,.1,-.5+i%6*.2,.62,i>5?.14:-.14,'paper',pick(['#f05a7a','#ffd23a','#6ad0e8','#fff','#8a5a34']),{ry:i})),b(1.2,.4,.008,0,.2,.355,'pic','#fff',{pic:'drink'})],{fx:'fog'});
export const gondola=(k='mix',w=1.2)=>P('진열대',520000,[b(w,1.5,.03,0,0,-.2,'metal','#dfe4e8'),W(2,i=>b(.03,1.5,.45,(i*2-1)*w/2,0,0,'metal','#c8ced4')),W(4,i=>b(w-.04,.02,.42,0,.08+i*.38,.01,'metal','#eef0f2')),W(24,i=>{ const x=-w/2+.12+i%6*(w-.24)/5, y=.1+Math.floor(i/6)*.38, q=(i*7+Math.floor(i/5)+Math.round(w*3))%5; return k==='can'||k==='mix'&&q<2?c(.042,.042,.12+q*.03,x,y,.06,'metal',['#d83a2a','#2f8a4a','#e8c030','#3a6ad0','#e87a2a'][q],{n:9}):k==='wine'?c(.036,.038,.24,x,y,.06,'glass',['#2a4a2a','#5a1a22','#3a3a1a'][q%3],{n:8}):b(.13,.2+q*.02,.08,x,y,.06,'paper',['#e85a3a','#f0c030','#3a9ad8','#5ab86a','#b86ad0'][q],{bev:0}); })],{fx:'paper'});
export const hanger=()=>P('옷걸이 행거',380000,[W(2,i=>[b(.035,1.5,.035,(i*2-1)*.65,.03,0,'metal',dk),b(.05,.03,.5,(i*2-1)*.65,0,0,'metal',dk)]),c(.015,.015,1.34,0,1.5,0,'metal',dk,{rz:PI/2,n:8}),W(11,i=>b(.055,.78+i%3*.14,.42,-.53+i*.106,.58-i%3*.14,0,'fabric',pick(['#c84a4a','#3a5a9a','#e8e0d0','#4a8a6a','#2a2a30','#e8b04a','#b86a9a']),{bev:.02}))]);
export const showcase=(k='#e8b830')=>P('유리 진열장',2600000,[hb(1.2,.7,.5,0,0,0,'wood','#5a3a24',{},.03),b(1.2,.3,.012,0,.7,.24,'glass','#dff0f4'),b(1.2,.3,.012,0,.7,-.24,'glass','#dff0f4'),W(2,i=>b(.012,.3,.47,(i*2-1)*.594,.7,0,'glass','#dff0f4')),b(1.2,.012,.5,0,1,0,'glass','#e4f4f8'),W(8,i=>i%2?c(.03,.03,.02,-.48+i*.137,.7,i%4>1?.1:-.08,'metal',k,{n:10}):b(.07,.05,.07,-.48+i*.137,.7,i%4>1?.1:-.08,'fabric','#3a1a4a'))],{fx:'money'});
export const grill=()=>P('불판 식탁',580000,[c(.5,.5,.04,0,.72,0,'metal','#b8bec4',{n:20}),c(.07,.09,.68,0,.04,0,'metal','#8a929a',{n:12}),c(.28,.3,.04,0,0,0,'metal','#6a7278',{n:16}),c(.17,.13,.05,0,.76,0,'metal','#1c1c1e',{n:16}),W(4,i=>c(.06,.04,.025,Math.cos(i*1.57+.7)*.33,.76,Math.sin(i*1.57+.7)*.33,'cer','#fff',{n:10})),W(2,i=>c(.033,.035,.2,i?.34:-.34,.76,0,'glass',i?'#3f8f4a':'#8a5a2a',{n:8})),W(5,i=>b(.07,.012,.04,Math.cos(i*1.25)*.08,.812,Math.sin(i*1.25)*.08,'fabric','#a8483a',{ry:i}))],{fx:'fog'});
export const drumseat=(k='#d83a2a')=>L('동그란 의자',28000,[c(.17,.17,.06,0,.42,0,'fabric',k,{n:14}),c(.14,.17,.42,0,0,0,'metal',st,{n:12})]);
export const coinw=()=>P('빨래방 세탁기',5200000,[hb(.7,1.05,.7,0,0,0,'metal',st,{ic:'#8a9098'}),hb(.7,.95,.7,0,1.05,0,'metal',st,{ic:'#8a9098'}),W(2,i=>[c(.24,.24,.04,0,.27+i*1.02,.36,'metal','#8a9098',{rx:PI/2,n:20}),c(.19,.19,.03,0,.32+i*1.02,.385,'glass','#9ac4d0',{rx:PI/2,n:18}),b(.5,.1,.01,0,.86+i*1.02,.356,'glow','#fff',{pic:'panel'})])],{fx:'water'});
export const pump=()=>P('주유기',32000000,[b(.9,.18,.6,0,0,0,'conc','#c8c4bc'),hb(.7,1.55,.42,0,.18,0,'metal','#d8402f',{ic:PCB}),b(.5,.4,.012,0,1.15,.215,'glow','#fff',{pic:'panel'}),b(.72,.3,.44,0,1.73,0,'plas','#fff'),b(.6,.2,.01,0,1.78,.225,'pic','#fff',{pic:'pay'}),W(2,i=>[b(.05,.2,.12,(i*2-1)*.4,.95,.05,'plas',i?'#2f8a4a':'#e8c030'),c(.018,.018,.7,(i*2-1)*.4,.3,.05,'plas','#1a1a1c',{n:7})])],{fx:'boom'});
// ── 놀이
export const poolt=()=>P('당구대',6500000,[W(4,i=>b(1.27,.05,.72,(i%2-.5)*1.27,.74,(i>1?.5:-.5)*.72,'granite','#3a7a5a',{bev:0})),W(2,i=>[b(2.8,.1,.12,0,.74,(i*2-1)*.78,'wood','#5a2e1a'),b(.12,.1,1.6,(i*2-1)*1.34,.74,0,'wood','#5a2e1a')]),b(2.5,.22,1.4,0,.5,0,'wood','#6a3a22'),W(4,i=>b(.18,.52,.18,(i%2*2-1)*1.05,0,(i>1?1:-1)*.55,'wood','#5a2e1a')),W(9,i=>s(.031,.031,.031,-.5+i%3*.2+i*.06,.79,-.3+Math.floor(i/3)*.25,'cer',['#f4f4f0','#d83a2a','#e8c030','#2a4a9a','#1a1a1c'][i%5],{n:10}))]);
export const cue=()=>P('큐대 꽂이',240000,[b(.9,.05,.2,0,.1,0,'wood','#5a2e1a'),b(.9,.05,.14,0,.95,-.03,'wood','#5a2e1a'),W(2,i=>b(.06,1,.14,(i*2-1)*.45,0,-.03,'wood','#5a2e1a')),W(6,i=>c(.007,.014,1.4,-.35+i*.14,.15,.02,'wood','#d8b078',{n:7}))]);
export const arcade=(k='#3a2a8a')=>P('오락기',2400000,[W(2,i=>b(.03,1.7,.7,(i*2-1)*.33,0,0,'ply',k)),b(.63,.9,.03,0,0,.28,'ply',k,{ic:PCB}),b(.63,.04,.34,0,.92,.24,'plas','#1a1a20',{rx:.12}),b(.56,.44,.012,0,1,.06,'glow','#fff',{pic:'game'}),b(.63,.5,.1,0,.97,-.02,'plas','#15151a',{ic:PCB}),b(.63,.22,.3,0,1.48,.14,'plas','#f0c030'),b(.63,1.68,.03,0,.02,-.33,'ply',k),W(4,i=>c(.018,.018,.02,-.02+i*.07,.975,.24,'plas',['#e83a2a','#3ad06a','#3a8ae8','#e8d03a'][i],{n:8})),c(.012,.012,.08,-.18,.97,.24,'metal','#ddd',{n:7}),s(.026,.026,.026,-.18,1.04,.24,'plas','#e83a2a',{n:8})],{fx:'money'});
export const sing=()=>P('노래방 기계',3800000,[hb(.7,.9,.5,0,0,0,'plas','#1a1a24',{ic:PCB}),b(1.2,.72,.05,0,1,0,'plas','#101216',{ic:PCB}),b(1.16,.68,.008,0,1.02,.03,'glow','#fff',{pic:'sing'}),b(.1,.12,.1,0,.9,0,'metal',dk),W(3,i=>b(.6,.02,.01,0,.2+i*.2,.255,'glow','#fff',{pic:'panel',nc:1}))],{fx:'spark'});
export const speaker=(z=1)=>P('스피커',2200000,[hb(.6*z,1.2*z,.5*z,0,0,0,'ply','#1c1c20',{ic:wd},.03),c(.22*z,.22*z,.05,0,.15*z,.26*z,'fabric','#2c2c32',{rx:PI/2,n:20}),c(.08*z,.08*z,.03,0,.29*z,.29*z,'metal','#8a929a',{rx:PI/2,n:14}),c(.16*z,.16*z,.04,0,.72*z,.26*z,'fabric','#2c2c32',{rx:PI/2,n:18})],{fx:'spark'});
export const drums=()=>P('드럼',3200000,[c(.3,.3,.42,0,.02,.0,'ply','#b8242c',{rx:PI/2,n:20}),W(4,i=>c([.17,.19,.22,.18][i],[.17,.19,.22,.18][i],.2,[-.22,.22,.55,-.58][i],[.66,.66,.4,.5][i],[.05,.05,-.3,-.25][i],'ply','#b8242c',{n:16})),W(4,i=>c(.012,.012,.55,[-.22,.22,.55,-.58][i],.1,[.05,.05,-.3,-.25][i],'metal',st,{n:6})),W(3,i=>[c(.012,.016,.95,[-.72,.74,-.35][i],0,[.1,.15,.3][i],'metal',st,{n:6}),c(.2,.2,.008,[-.72,.74,-.35][i],.95+i*.06,[.1,.15,.3][i],'metal','#d8b040',{n:18})])]);
export const mic=()=>L('마이크',180000,[c(.13,.14,.03,0,0,0,'metal',dk,{n:12}),c(.011,.012,1.35,0,.03,0,'metal',dk,{n:7}),c(.02,.015,.13,0,1.37,0,'plas','#1a1a1c',{n:8}),s(.03,.033,.03,0,1.48,0,'metal','#8a929a',{n:9})],{fx:'spark'});
export const tread=()=>P('러닝머신',4200000,[b(.75,.16,1.7,0,.02,0,'plas','#22252a',{bev:.02}),b(.52,.02,1.5,0,.18,0,'fabric','#101012'),W(2,i=>b(.06,1.1,.08,(i*2-1)*.36,.16,.7,'metal','#8a929a')),b(.8,.3,.08,0,1.2,.72,'plas','#22252a',{ic:PCB}),b(.5,.2,.008,0,1.25,.675,'glow','#fff',{pic:'panel'}),W(2,i=>b(.04,.04,.5,(i*2-1)*.36,1.05,.48,'metal','#8a929a'))],{fx:'spark'});
export const press=()=>P('역기 벤치',1600000,[W(2,i=>b(.3,.1,.62,0,.38,(i-.5)*.63,'fabric','#1a1a1e',{bev:.03,ic:'#e8c030'})),b(.1,.36,1.1,0,.02,0,'metal','#c8242c'),W(2,i=>[b(.07,1.1,.07,(i*2-1)*.5,0,-.5,'metal','#c8242c'),b(.5,.06,.07,(i*2-1)*.25,0,-.5,'metal','#c8242c')]),c(.014,.014,1.9,0,1.1,-.5,'metal',st,{rz:PI/2,n:8}),W(4,i=>c(.22-i%2*.05,.22-i%2*.05,.045,(i>1?1:-1)*(.72+i%2*.05),.9+i%2*.05,-.5,'tire','#1a1a1c',{rz:PI/2,n:18}))]);
export const dumb=()=>P('아령 거치대',900000,[W(2,i=>b(.06,.95,.45,(i*2-1)*.8,0,0,'metal','#22252a')),W(2,i=>b(1.6,.04,.34,0,.32+i*.42,0,'metal','#22252a')),W(10,i=>{ const x=-.64+i%5*.32, y=.36+Math.floor(i/5)*.42, z=.05+i%5*.008; return [c(z,z,.07,x-.085,y,.02,'tire','#1a1a1c',{rz:PI/2,n:10}),c(z,z,.07,x+.085,y,.02,'tire','#1a1a1c',{rz:PI/2,n:10}),c(.013,.013,.14,x,y+z-.013,.02,'metal',st,{rz:PI/2,n:6})]; })]);
export const bag=()=>P('샌드백',380000,[c(.19,.19,.55,0,0,0,'fabric','#b8242c',{n:16,ic:'#c8b080'}),c(.19,.19,.55,0,.55,0,'fabric','#1a1a1e',{n:16,ic:'#c8b080'}),W(3,i=>b(.015,.4,.015,Math.cos(i*2.1)*.08,1.1,Math.sin(i*2.1)*.08,'metal',st)),b(.35,.06,.35,0,1.5,0,'metal',dk)],{anchor:q=>q.a[1]>1.45});
export const ring=()=>P('복싱 링',9000000,[W(9,i=>b(1.5,.3,1.5,(i%3-1)*1.5,0,(Math.floor(i/3)-1)*1.5,'ply','#2a5a9a',{bev:0,ic:wd})),W(4,i=>c(.06,.06,1.35,(i%2*2-1)*2.15,.3,(i>1?1:-1)*2.15,'metal',i%2?'#c8242c':'#2a5ab8',{n:10})),W(12,i=>{ const k=i%4, y=.72+Math.floor(i/4)*.36; return k<2?b(4.2,.035,.035,0,y,(k*2-1)*2.15,'fabric','#f0f0f0'):b(.035,.035,4.2,((k-2)*2-1)*2.15,y,0,'fabric','#f0f0f0'); })]);
export const lane=()=>P('볼링 레인',18000000,[W(5,i=>b(1.1,.06,1.5,0,0,(i-2)*1.5,'wood','#d8a868',{bev:0})),W(2,i=>b(.22,.04,7.5,(i*2-1)*.68,0,0,'metal','#4a5058',{bev:0}))],{anchor:q=>q.mat==='wood'});
export const pin=()=>L('볼링 핀',28000,[c(.03,.055,.14,0,0,0,'wood','#f6f4ee',{n:10,ic:wd}),c(.022,.055,.13,0,.14,0,'wood','#f6f4ee',{n:10,ic:wd}),c(.03,.022,.05,0,.27,0,'wood','#d8302f',{n:10,ic:wd}),s(.032,.035,.032,0,.31,0,'wood','#f6f4ee',{n:10,ic:wd})]);
export const ball=(k='#2a4ab8')=>L('볼링공',160000,[s(.108,.108,.108,0,0,0,'cer',k,{n:14,k:9,ic:'#2a2a2e'})]);
export const seats=(n=3,k='#a8242c')=>P('극장 의자',520000,[W(n,i=>[b(.5,.14,.48,(i-(n-1)/2)*.58,.36,.04,'fabric',k,{bev:.04,ic:'#e6dca8'}),b(.5,.68,.13,(i-(n-1)/2)*.58,.4,-.24,'fabric',k,{bev:.04,rx:-.1,ic:'#e6dca8'})]),W(n+1,i=>b(.07,.62,.5,(i-n/2)*.58,0,0,'plas','#1c1c20'))]);
export const tub=()=>P('욕조',1900000,[b(1.6,.08,.75,0,.05,0,'cer','#fff'),W(2,i=>[b(1.6,.5,.07,0,.06,(i*2-1)*.35,'cer','#fff'),b(.07,.5,.64,(i*2-1)*.77,.06,0,'cer','#fff')]),b(1.44,.3,.62,0,.13,0,'glass','#8ad0e0',{hp:3}),c(.02,.02,.25,.68,.55,0,'metal',st,{n:8}),b(.14,.03,.03,.62,.78,0,'metal',st)],{fx:'water'});
export const sink=()=>P('세면대',240000,[s(.28,.1,.22,0,.72,.02,'cer','#fff',{n:16}),b(.56,.04,.46,0,.86,0,'cer','#fff',{bev:.015}),c(.09,.12,.74,0,0,-.05,'cer','#fff',{n:12}),c(.016,.016,.16,0,.9,-.16,'metal',st,{n:8}),b(.03,.02,.12,0,1.05,-.11,'metal',st)],{fx:'water'});
export const shower=()=>P('샤워기',180000,[c(.014,.014,1.1,0,.9,.05,'metal',st,{n:7}),b(.16,.07,.08,0,.9,.04,'metal',st),c(.08,.05,.03,0,1.95,.16,'metal',st,{n:14}),b(.03,.03,.16,0,1.99,.08,'metal',st)],{anchor:q=>q.a[1]<1&&q.mat==='metal',fx:'water'});
export const sunbed=(k='#f4f0e4')=>L('일광욕 의자',120000,[b(.62,.05,1.15,0,.3,.3,'fabric',k,{bev:.015}),b(.62,.05,.75,0,.48,-.56,'fabric',k,{rx:.6,bev:.015}),W(4,i=>b(.04,.3,.04,(i%2*2-1)*.28,0,[-.35,-.35,.8,.8][i],'plas','#fff')),W(2,i=>b(.04,.05,1.5,(i*2-1)*.3,.26,.15,'plas','#fff'))]);
export const parasol=(k='#e84a3a')=>P('파라솔',180000,[c(.24,.28,.1,0,0,0,'conc','#d8d4cc',{n:12}),c(.02,.022,2.2,0,.1,0,'metal','#e8e8e8',{n:8}),W(8,i=>{ const a=i/8*PI*2; return b(.92,.02,1.1,Math.sin(a)*.6,2.02,Math.cos(a)*.6,'fabric',i%2?'#fff':k,{ry:a,rx:.28,bev:0}); }),s(.05,.05,.05,0,2.3,0,'plas','#fff',{n:8})]);
export const tent=(k='#e87a2a')=>P('텐트',350000,[W(2,i=>[b(1.1,.02,1.5,(i*2-1)*.5,.72,-.76,'fabric',k,{rz:(i*2-1)*-.92,bev:0}),b(1.1,.02,1.5,(i*2-1)*.5,.72,.76,'fabric',k,{rz:(i*2-1)*-.92,bev:0})]),b(2.1,.03,3,0,0,0,'fabric','#4a5a4a',{bev:0}),W(2,i=>c(.016,.016,1.5,0,0,(i*2-1)*1.5,'metal',st,{n:7})),c(.016,.016,3.05,0,1.48-1.52+.02,0,'metal',st,{rx:PI/2,n:7}),b(1,.25,.7,-.3,.04,-.5,'fabric','#3a5a9a',{bev:.05})]);
// ── 길·들
export const container=(k='#b8442c')=>P('컨테이너',5500000,[...each(2,j=>each(5,i=>b(1.2,2.3,.05,-2.4+i*1.2,.12,(j*2-1)*1.19,'metal',k,{bev:0,ic:'#888'}))).flat(),W(5,i=>b(1.2,.05,2.4,-2.4+i*1.2,2.42,0,'metal',k,{bev:0,ic:'#888'})),b(.05,2.3,2.33,-2.98,.12,0,'metal',k,{bev:0}),W(2,i=>b(.05,2.3,1.15,2.98,.12,(i-.5)*1.17,'metal',k,{bev:0})),b(6,.12,2.4,0,0,0,'metal','#3a3e44',{bev:0}),W(4,i=>b(.03,2.2,.03,3.02,.15,-.9+i*.6,'metal',st,{nc:1})),W(24,i=>b(.06,2.2,.03,-2.8+i%12*.51,.17,(i>11?1:-1)*1.23,'metal',k,{bev:0,nc:1}))]);
export const scaff=(n=2)=>P('비계',1200000,[W((n+1)*2,i=>c(.024,.024,3.7,(Math.floor(i/2)-n/2)*1.5,0,(i%2*2-1)*.4,'metal','#c8ccd0',{n:7})),W(4,j=>W(2,i=>c(.02,.02,n*1.5+.3,0,.0+.55+j*.95-.02,(i*2-1)*.4,'metal','#c8ccd0',{rz:PI/2,n:6}))),W(n*2,i=>b(1.46,.04,.72,(i%n-(n-1)/2)*1.5,1.5+Math.floor(i/n)*1.9,0,'ply','#c8a468')),W(n+1,i=>W(2,j=>c(.02,.02,.84,(i-n/2)*1.5,1.4+j*1.9,0,'metal','#c8ccd0',{rx:PI/2,n:6})))]);
export const brickp=()=>P('벽돌 더미',260000,[W(18,i=>b(.38,.16,.38,(i%3-1)*.4,.1+Math.floor(i/6)*.17,(Math.floor(i/3)%2-.5)*.4,'brick','#ffffff',{bev:0})),b(1.25,.1,.85,0,0,0,'wood','#b8946a')]);
export const pipesp=()=>L('쇠파이프 묶음',320000,[W(9,i=>c(.055,.055,2.6,0,[0,0,0,0,.096,.096,.096,.19,.19][i],[-.17,-.057,.057,.17,-.113,0,.113,-.057,.057][i],'metal',i%2?'#9aa2a8':'#8a6a4a',{rz:PI/2,n:9}))]);
export const hay=()=>L('볏짚',25000,[W(4,i=>b(.5,.24,.5,(i%2-.5)*.5,Math.floor(i/2)*.24,0,'fabric','#d8b84a',{bev:.03,ic:'#e8d080'})),W(2,i=>b(1.02,.5,.012,0,-.005,(i*2-1)*.15,'paper','#8a6a2a',{nc:1}))]);
export const cone=()=>L('안전 고깔',15000,[b(.34,.03,.34,0,0,0,'plas','#1c1c1e'),c(.09,.13,.25,0,.03,0,'plas','#f05a1c',{n:12}),c(.06,.09,.15,0,.28,0,'plas','#fff',{n:12}),c(.025,.06,.2,0,.43,0,'plas','#f05a1c',{n:12})]);
export const gate=()=>P('개찰구',14000000,[W(2,i=>[b(.26,1,1.5,(i*2-1)*.45,0,0,'metal',st,{bev:.02,rt:.05}),b(.24,.01,.4,(i*2-1)*.45,1,.4,'glow','#fff',{pic:'pay',dir:[0,1,0]})]),W(2,i=>b(.28,.6,.03,(i*2-1)*.17,.3,0,'plas','#d8302f'))],{fx:'spark'});
export const column2=(h=3.2,k='#e8e2d4')=>P('돌기둥',4200000,[b(.8,.18,.8,0,0,0,'granite',k),W(Math.round((h-.4)/.5),i=>c(.27,.28,(h-.4)/Math.round((h-.4)/.5),0,.18+i*(h-.4)/Math.round((h-.4)/.5),0,'granite',k,{n:16})),b(.76,.2,.76,0,h-.22,0,'granite',k)]);
export const ruin=(h=1.6,k='#cfc4ac')=>P('무너진 기둥',2600000,[b(.85,.2,.85,0,0,0,'granite',k),W(Math.max(1,Math.round(h/.5)),i=>c(.28,.29,.5,0,.2+i*.5,0,'granite',k,{n:14}))]);
export const wallp=(w=2,h=1.4,m='brick',k='#ffffff')=>P('담벼락',380000,[W(Math.round(w/1),i=>b(w/Math.round(w/1),h,.2,-w/2+w/Math.round(w/1)*(i+.5),0,0,m,k,{bev:0})),b(w+.06,.08,.28,0,h,0,'conc','#c8c4bc',{bev:0})]);
export const mail=()=>P('우체통',680000,[b(.5,.9,.45,0,.25,0,'metal','#d8242c',{bev:.02,ic:'#888',rt:.03}),c(.25,.25,.45,0,.92,0,'metal','#d8242c',{rx:PI/2,n:18}),b(.3,.04,.01,0,1,.23,'metal','#1a1a1c',{nc:1}),W(2,i=>b(.07,.25,.3,(i*2-1)*.17,0,0,'metal','#2a2e34')),W(4,i=>b(.24,.02,.16,0,.3+i*.05,0,'paper','#fff',{ry:i}))],{fx:'paper'});
export const stall=(k='#d83a2a')=>P('노점',2400000,[b(2,.05,.95,0,.85,0,'wood',wd),b(2,.8,.03,0,.05,.45,'wood','#c89a68'),W(4,i=>b(.05,i>1?2.15:1.95,.05,(i%2*2-1)*.97,0,(i>1?-1:1)*.44,'metal','#8a929a')),W(7,i=>b(.3,.02,1.35,-.9+i*.3,2.02,.1,'fabric',i%2?'#fff':k,{rx:.15,bev:0})),W(3,i=>[b(.55,.1,.6,-.62+i*.62,.9,0,'wood','#d8b078'),W(5,j=>s(.055,.05,.055,-.78+i*.62+j%3*.15,1,(j>2?.12:-.1),'cer',['#e8402a','#f0a030','#7ab83a'][i],{n:8,k:5}))])]);
export const boat=(k='#2a6a9a')=>P('나룻배',2800000,[W(5,i=>b([.5,.95,1.05,.95,.4][i],.06,.7,0,.05,(i-2)*.7,'wood',wd)),W(2,j=>W(5,i=>b(.05,.42,.72,(j*2-1)*[.25,.47,.53,.47,.2][i],.06,(i-2)*.7,'wood',k,{rz:(j*2-1)*-.18}))),W(2,i=>b(.95,.04,.24,0,.33,(i-.5)*1.1,'wood','#c89a68')),W(2,i=>c(.018,.02,2,(i*2-1)*.2,.38,-1+.0,'wood','#d8b078',{rx:PI/2,n:7}))]);
export const crane=()=>P('낚시 의자',45000,[b(.45,.03,.4,0,.4,0,'fabric','#3a6a4a'),b(.45,.4,.03,0,.45,-.2,'fabric','#3a6a4a',{rx:-.15}),W(4,i=>b(.025,.42,.025,(i%2*2-1)*.2,0,(i>1?1:-1)*.17,'metal',st))]);
export const snowman=()=>P('눈사람',0,[s(.42,.38,.42,0,0,0,'plaster','#f8fbff',{n:16,k:10,ic:'#fff'}),s(.3,.28,.3,0,.66,0,'plaster','#f8fbff',{n:14,k:9,ic:'#fff'}),s(.2,.2,.2,0,1.14,0,'plaster','#f8fbff',{n:14,k:9,ic:'#fff'}),c(.005,.03,.2,0,1.3,.18,'wood','#f08a2a',{rx:PI/2,n:8}),W(2,i=>s(.018,.018,.018,(i*2-1)*.07,1.4,.17,'cer','#15151a',{nc:1,n:6,k:4})),W(2,i=>b(.5,.02,.02,(i*2-1)*.5,.95,0,'wood','#5a4028',{rz:(i*2-1)*.4})),c(.15,.15,.16,0,1.5,0,'fabric','#1a1a22',{n:14}),c(.24,.24,.02,0,1.49,0,'fabric','#1a1a22',{n:16})]);
export const dome=()=>P('달 기지',88000000,[W(8,i=>{ const a=i/8*PI*2; return b(1.55,1.5,.08,Math.sin(a)*1.85,0,Math.cos(a)*1.85,i===0?'glass':'metal',i===0?'#9ad0e8':'#e8ecf0',{ry:a,bev:0,ic:PCB}); }),W(8,i=>{ const a=i/8*PI*2; return b(1.25,1.1,.08,Math.sin(a)*1.42,1.42,Math.cos(a)*1.42,'metal',i%2?'#e8ecf0':'#f0a030',{ry:a,rx:-.85,bev:0,ic:PCB}); }),c(1,1,.1,0,2.08,0,'metal','#c8d0d8',{n:16}),c(.02,.03,1,0,2.18,0,'metal','#e84a3a',{n:7})],{fx:'fog'});
export const rover=()=>P('탐사차',120000000,[b(1.3,.28,1.9,0,.42,0,'metal','#e8ecf0',{ic:PCB,rt:.04}),b(1.5,.04,1,0,.85,-.35,'glass','#1a2a5a',{hp:2}),b(.05,.15,.05,0,.7,-.35,'metal',st),W(6,i=>c(.24,.24,.2,(i%2*2-1)*.78,0,(Math.floor(i/2)-1)*.78,'metal','#8a929a',{rz:PI/2,n:14})),c(.03,.03,.8,.35,.7,.7,'metal',st,{n:7}),b(.3,.16,.16,.35,1.48,.7,'metal','#f0a030',{ic:PCB}),W(2,i=>c(.04,.04,.03,.29+i*.12,1.52,.79,'glass','#1a1a2a',{rx:PI/2,n:10}))],{fx:'spark'});
export const rocket=()=>P('로켓',990000000,[W(6,i=>c(.55,.55,.9,0,.7+i*.9,0,'metal',i%3?'#f0f2f4':'#d8302f',{n:18,ic:PCB})),c(.05,.55,1.3,0,6.1,0,'metal','#d8302f',{n:18}),W(4,i=>{ const a=i*PI/2; return b(.06,1.4,.8,Math.sin(a)*.85,0,Math.cos(a)*.85,'metal','#3a4048',{ry:a}); }),c(.4,.3,.7,0,0,0,'metal','#4a5058',{n:16}),c(.2,.2,.02,0,4.5,.55,'glass','#3a5a8a',{rx:PI/2,n:14})],{fx:'boom'});
export const rugr=(k='#8a2a2a')=>L('양탄자',450000,[W(6,i=>b(.7,.012,.8,(i%3-1)*.7,0,(i>2?.5:-.5)*.8,'fabric',i%2?k:'#c89a4a',{bev:0}))]);
export const sunf=()=>P('해바라기',9000,[c(.016,.024,1.45,0,0,0,'bark','#5f8f3a',{n:6,ic:'#a8c070'}),W(3,i=>b(.3,.02,.16,(i%2*2-1)*.16,.4+i*.28,0,'leaf','#4f8a34',{flat:1,rz:(i%2*2-1)*.35})),W(9,i=>b(.15,.075,.018,Math.cos(i*.698)*.15,1.5-.0375+Math.sin(i*.698)*.15,.04,'paper','#f4b81c',{rz:i*.698,bev:0})),c(.095,.095,.035,0,1.4825,.05,'wood','#4a2e18',{rx:PI/2,n:12})],{fx:'paper'});
export const coins=()=>L('금화 더미',99000000,[c(.1,.42,.24,0,0,0,'metal','#e8b830',{n:14}),W(14,i=>c(.032,.032,.008,Math.cos(i*2.4)*(.14+i*.026),.02+((14-i)*.014),Math.sin(i*2.4)*(.14+i*.026),'metal','#ffd34a',{n:9,rx:i%3*.3}))],{fx:'money'});
export const gold=()=>L('금괴',85000000,[W(6,i=>b(.24,.07,.1,(i<3?(i-1)*.0:0),[0,0,0,.07,.07,.14][i],[-.11,0,.11,-.055,.055,0][i],'metal','#f0c040',{bev:.012}))]);
export const mount=(k='#5a8a3a')=>P('나무 울타리',90000,[W(3,i=>b(.1,1.05,.1,(i-1)*1,0,0,'wood','#8a6a48')),W(3,i=>b(2.1,.12,.04,0,.22+i*.32,.06,'wood','#a8845a'))]);
export const totem=()=>P('이정표',120000,[b(.1,2,.1,0,0,0,'wood','#8a6a48'),W(3,i=>b(.8,.18,.04,(i%2*2-1)*.18,1.3+i*.24,.06,'wood',['#c89a68','#b8845a','#d8b078'][i],{rz:(i-1)*.06}))]);
export const mast=()=>P('돛대',3800000,[W(5,i=>c(.13-i*.015,.145-i*.015,1.2,0,i*1.2,0,'wood','#8a6038',{n:10})),c(.06,.06,3.6,0,2.3,0,'wood','#8a6038',{rz:PI/2,n:8}),W(6,i=>b(1.1,1,.02,(i%3-1)*1.1,i>2?3:2,.1,'fabric','#efe6d0',{bev:0})),c(.5,.4,.45,0,4.9,0,'wood',wd,{n:12})]);
// ── 스캔 모델 이름표: 이름|값|재료|무게|처음 덩어리 수|그 밖(l=들썩임 m=밀림 k=크기 f=터짐 i=속)
const T=`armchair_01|안락의자|450000|fabric|18|12|m
barbershopchair_01|이발소 의자|2200000|metal|68|16|
classicconsole_01|장식 탁자|980000|wood|36|12|m
classicnightstand_01|협탁|320000|wood|14|9|l
coffeetable_01|탁자|280000|wood|24|10|m
gothiccabinet_01|백작의 옷장|8800000|wood|140|20|m
gothiccommode_01|백작의 서랍장|6400000|wood|78|14|m
greenchair_01|초록 의자|360000|fabric|12|11|l
ottoman_01|발 받침|180000|fabric|9|8|l
rockingchair_01|흔들의자|420000|wood|11|12|l
schoolchair_01|교실 의자|45000|wood|5|10|l
schooldesk_01|책상|85000|wood|12|11|l
shelf_01|나무 선반|240000|wood|26|12|m
sofa_01|소파|1400000|fabric|42|14|m
woodentable_01|낮은 탁자|210000|wood|22|10|m
woodentable_03|작업 탁자|260000|wood|24|11|m
chinese_armchair|자단 의자|1800000|wood|16|12|l|k=.72
chinese_sofa|자단 긴 의자|5200000|wood|62|16|m
chinese_screen_panels|병풍|2400000|wood|14|10|l
chinese_cabinet|자개장|9800000|wood|96|20|m|k=.85
chinese_console_table|제상|1600000|wood|28|12|m
chinese_tea_table|찻상|680000|wood|14|10|l
chinese_stool|자단 걸상|320000|wood|8|9|l|k=.8
coffee_table_round_01|둥근 탁자|320000|wood|26|11|m
gallinera_chair|등나무 의자|160000|wood|5|11|l
gallinera_table|등나무 탁자|140000|wood|8|10|l
gothic_coffee_table|무거운 탁자|2200000|wood|54|12|m
industrial_coffee_table|공장풍 탁자|340000|metal|22|10|m
mid_century_lounge_chair|디자이너 의자|3800000|wood|19|13|l
modern_coffee_table_02|대리석 탁자|890000|cer|38|10|m
painted_wooden_cabinet|칠한 수납장|420000|wood|38|13|m
painted_wooden_cabinet_02|칠한 찬장|880000|wood|64|18|m|k=.85
painted_wooden_chair_01|칠한 의자|60000|wood|5|10|l
painted_wooden_chair_02|칠한 안락의자|120000|wood|8|11|l|k=.85
painted_wooden_nightstand|칠한 협탁|80000|wood|8|9|l
painted_wooden_shelves|작은 선반|90000|wood|7|9|l
painted_wooden_sofa|칠한 긴 의자|360000|wood|34|15|m|k=.85
painted_wooden_table|긴 식탁|480000|wood|48|15|m|k=.85
round_wooden_table_01|둥근 식탁|460000|wood|38|13|m|k=.78
round_wooden_table_02|작은 둥근 탁자|180000|wood|15|10|l
side_table_01|곁탁자|120000|wood|7|8|l
side_table_tall_01|높은 곁탁자|140000|wood|6|8|l
small_wooden_table_01|앉은뱅이 탁자|90000|wood|9|9|l
steel_frame_shelves_02|철제 선반|180000|metal|16|12|m
steel_frame_shelves_03|큰 철제 선반|420000|metal|44|18|m
vintage_wooden_drawer_01|큰 서랍장|620000|wood|74|14|m|k=.8
wooden_bookshelf_worn|낡은 책장|340000|wood|48|16|m
wooden_display_shelves_01|진열 선반|260000|wood|22|13|m
worn_metal_rack|녹슨 선반|120000|rust|28|13|m
bar_chair_round_01|바 의자|130000|metal|8|9|l
folding_wooden_stool|접이 의자|35000|wood|3|9|l
painted_wooden_stool|칠한 걸상|40000|wood|4|9|l
wooden_stool_01|나무 걸상|45000|wood|5|8|l
metal_stool_01|쇠 의자|90000|metal|7|9|l
metal_stool_02|쇠 걸상|70000|metal|6|8|l
dining_table|큰 식탁|1200000|wood|62|15|m|k=.86
vintage_day_bed|낮잠 침대|1300000|fabric|48|15|m
old_bed_frame|쇠 침대|240000|metal|32|15|m
ammo_box|탄약통|45000|metal|4|7|l
barrel_stove|드럼통 난로|180000|rust|38|11|l
concrete_road_barrier_02|콘크리트 벽|350000|conc|640|8|m|i=conc
ladder_sectioned_01|사다리|95000|metal|9|11|l
rusted_wheel_rim_01|녹슨 바퀴|15000|rust|9|7|l
spray_paint_bottles_02|래커 통|18000|metal|1|6|l
pipe_wrench|파이프 렌치|32000|metal|1.6|5|l
camera_01|사진기|2800000|plas|1.2|6|l|f=spark
cheesebox_01|치즈|12000|paper|.4|5|l
drill_01|전동 드릴|160000|plas|1.5|6|l|f=spark
lantern_01|등불|48000|metal|1|6|l
megaphone_01|확성기|65000|plas|1|6|l|f=spark
ukulele_01|우쿨렐레|180000|wood|.5|7|l
alarm_clock_01|자명종|22000|metal|.4|6|l
all_purpose_cleaner|세제|6000|plas|.7|5|l|f=water
american_football|미식축구공|45000|fabric|.5|5|l
antique_katana_01|일본도|8800000|steel|1.2|6|l
baseball_01|야구공|12000|fabric|.15|4|l
bleach_bottle|표백제|4500|plas|1|5|l|f=water
book_encyclopedia_set_01|백과사전|280000|paper|9|8|l|f=paper
brass_blowtorch|토치|85000|metal|1.5|6|l
brass_goblets|황동 술잔|140000|metal|1.2|7|l
brass_pan_01|프라이팬|45000|metal|1.1|5|l
brass_pot_01|냄비|68000|metal|1.6|6|l
cannon_01|대포|42000000|rust|420|14|m
carved_wooden_elephant|나무 코끼리|35000|wood|.3|5|l|k=2
cassette_player|카세트|78000|plas|.6|6|l|f=spark
compost_bags|거름 포대|24000|paper|60|9|m|i=plaster
croissant|크루아상|3500|paper|.1|4|l
dartboard|다트판|48000|wood|3|7|
dirty_football|헌 축구공|9000|fabric|.4|5|l
football|럭비공 상자|32000|fabric|.5|5|l
gamepad|조종기|68000|plas|.3|6|l|k=.5|f=spark
hamburger_buns|햄버거 빵|4200|paper|.3|5|l
handsaw_wood|톱|24000|metal|.5|6|l
jug_01|물병|38000|cer|1|7|l
kite_shield|기사 방패|3600000|wood|5|9|l
lateral_sea_marker|항로 표지|18000000|metal|260|14||k=.55
machete|정글도|45000|metal|.6|5|l
metal_detector|금속 탐지기|380000|plas|2|8|l|f=spark
ornate_medieval_dagger|단검|1900000|steel|.5|5|l
picke_dirty_01|곡괭이|32000|wood|3|7|l
pot_enamel_01|법랑 주전자|28000|metal|.8|6|l
rubber_duck_toy|고무 오리|9000|plas|.2|5|l
seadogs_compass|나침반|240000|metal|.4|5|l|k=1.4
spinning_wheel_01|물레|1400000|wood|9|13|l
strawberry_chocolate_cake|딸기 케이크|42000|paper|1|6|l
tea_set_01|찻잔 세트|380000|cer|2.4|10|l
treasure_chest|보물 상자|99000000|wood|36|12|l|f=money
vintage_telephone_wall_clock|벽 전화기|420000|wood|4|9|
vintage_crutches_01|목발|28000|wood|2|8|l
wheelchair_01|휠체어|680000|metal|19|16|l
wine_bottles_01|포도주|890000|glass|3|9|l|f=water
wooden_axe|손도끼|28000|wood|1.4|5|l
wooden_bowl_01|나무 그릇|18000|wood|.5|5|l
wooden_bucket_01|나무 양동이|24000|wood|2.2|8|l
wooden_bucket_02|나무 함지|28000|wood|3|8|l
wooden_cutting_board|도마|22000|wood|1|5|l
wooden_lantern_01|나무 등|36000|wood|1|7|l
cashregister_01|계산기|1900000|metal|21|12|l|f=money
gaming_console|게임기|560000|plas|2|7|l|f=spark
scandinavian_masonry_heater|벽난로|6800000|brick|640|18||i=brick
vintage_radio_transceiver|무전기|1600000|metal|14|10|l|f=spark
street_lamp_02|벽등|380000|metal|9|9|
vintage_oil_lamp|석유 등|140000|metal|1.8|8|l
chandelier_01|샹들리에|7800000|metal|24|14||f=spark
chandelier_02|작은 샹들리에|4200000|metal|16|13||f=spark
chinese_chandelier|등롱|1400000|wood|11|12||f=spark
modern_ceiling_lamp_01|천장등|240000|metal|4|8||f=spark
hanging_industrial_lamp|공장등|180000|metal|5|8||f=spark
binoculars|쌍안경|240000|plas|.8|6|l
bunsen_burner|가스버너|88000|metal|1|6|l|f=spark
chemistry_set|실험 기구|460000|glass|4|12|l|f=fog
circuit_board|회로 기판|320000|plas|.8|7|l|f=spark
dustpan|쓰레받기|5000|plas|.4|5|l
industrial_microscope|전자 현미경|28000000|metal|11|9|l|f=spark
industrial_pastic_container|플라스틱 상자|28000|plas|3|8|l
life_jacket|구명조끼|68000|fabric|1|7|l
lifebuoy|구명환|55000|plas|2.5|8|l
long_life_food|비상식량|24000|paper|3|7|l
medical_box|구급상자|88000|metal|3|7|l
metal_jerrycan|기름통|38000|metal|12|7|l|f=boom2
metal_jerrycan_green|군용 기름통|42000|metal|12|7|l|f=boom2
metal_toolbox|공구통|68000|metal|8|8|l
ocean_buoy|부표|4800000|metal|120|12|m|k=.8
old_drill_press|낡은 드릴|480000|rust|58|12|m
old_gas_mask|방독면|120000|fabric|1|7|l|k=.6
old_military_crate|군용 궤짝|95000|wood|30|12|m
plastic_broom|빗자루|8000|plas|.6|6|l
plastic_container|수납함|22000|plas|2.4|8|l
plastic_crate_02|야채 상자|12000|plas|1.5|7|l
plastic_crate_03|음료 상자|12000|plas|1.5|7|l
plastic_jerrycan|물통|9000|plas|4|6|l|f=water
plastic_thermos|보온병|28000|plas|.7|6|l
portable_cassette_player|휴대 카세트|95000|plas|.4|6|l|f=spark
portable_searchlight|손전등|85000|plas|1.6|6|l|f=spark
projector_screen|영사막|240000|fabric|6|10|l
rubber_boots|장화|18000|plas|1.4|7|l
small_lpg_tank|작은 가스통|65000|metal|13|7|l|f=boom2
television_02|작은 텔레비전|80000|plas|11|9|l|f=spark
vintage_electric_kettle|전기 주전자|38000|metal|1.2|7|l|f=water
vintage_microscope|현미경|890000|metal|4|8|l
vintage_spacecraft_instrument|우주선 계기|180000000|metal|6|8|l|f=spark
wooden_ladder|접이 사다리|58000|wood|8|11|l
wooden_ladder_02|큰 접이 사다리|78000|wood|12|12|l
wooden_military_crate|탄약 상자|45000|wood|18|10|l
potted_plant_04|작은 화분|18000|cer|1.2|7|l|i=conc
dead_tree_trunk|쓰러진 나무|0|bark|120|10|m|i=bark
dead_tree_trunk_02|죽은 나무둥치|0|bark|480|14|m|i=bark
island_tree_01|큰 나무|3200000|bark|380|20||i=bark
island_tree_02|해송|2400000|bark|260|18||i=bark
quiver_tree_01|사막 나무|1800000|bark|160|14||i=bark
tree_stump_01|나무 그루터기|0|bark|180|10||i=bark
tree_stump_02|그루터기|0|bark|150|10||i=bark
brass_candleholders|황동 촛대|280000|metal|5|12|l
brass_vase_01|황동 꽃병|320000|metal|3|8|l
brass_vase_02|황동 항아리|240000|metal|2.4|7|l
bronze_shark_statue|청동 상어|4800000|rust|28|10|l|i=rust
bronze_whale_statue|청동 고래|9800000|rust|120|13|m|i=rust
bull_head|황소 머리|1200000|cer|8|9|l|i=cer
ceramic_vase_02|백자|42000000|cer|2|8|l
chess_set|체스판|480000|wood|4|12|l
fancy_picture_frame_01|금테 그림|1800000|wood|3|7|
fancy_picture_frame_02|큰 금테 그림|3600000|wood|5|8|
hanging_picture_frame_01|풍경화|240000|wood|2|6|
hanging_picture_frame_02|옛날 사진|180000|wood|2|6|
horse_head|말 머리상|1900000|cer|14|9|l|i=cer
lion_head|사자 머리상|2200000|granite|22|9|l|i=granite
mantel_clock_01|탁상시계|680000|wood|3|7|l|k=1.5
ornate_mirror_01|장식 거울|890000|metal|4|8|
standing_chalkboard_01|입간판|95000|wood|9|11|l
standing_picture_frame_01|가족사진|18000|wood|.5|5|l
sungka_board|놀이판|45000|wood|1.5|6|l
throw_pillows_01|쿠션|58000|fabric|1|6|l|f=feather
vintage_suitcase|여행 가방|240000|fabric|9|9|l|k=.5
brass_vase_03|작은 황동병|88000|metal|.8|6|l|k=1.4
ceramic_vase_03|청자|68000000|cer|1.6|7|l
ceramic_vase_04|분청사기|38000000|cer|1.9|7|l
bananas|바나나|4500|paper|1|5|l|k=.6
carrot_cake|당근 케이크|38000|paper|1|6|l
food_apple_01|사과|1500|cer|.2|4|l|i=plaster
food_pomegranate_01|석류|3000|cer|.3|4|l|i=plaster
boulder_01|큰 바위|0|granite|900|9||i=granite
moon_rock_02|월석|500000000|granite|9|6|l|i=granite|k=1.6
moon_rock_04|작은 월석|200000000|granite|4|5|l|i=granite|k=2
rock_07|돌덩이|0|granite|16|6|l|i=granite|k=1.6
stone_fire_pit|모닥불 자리|80000|granite|160|12||i=granite
namaqualand_boulder_02|납작 바위|0|granite|900|10||i=granite
namaqualand_boulder_04|바윗덩이|0|granite|1400|12||i=granite
bench_vice_01|바이스|180000|metal|14|7|l
crowbar_01|쇠지렛대|28000|metal|2.5|5|l
rusted_spade_01|삽|18000|rust|2|6|l
tire_pump|바람 넣는 펌프|24000|metal|1.5|7|l
can_rusted|찌그러진 깡통|0|rust|.1|5|l
metal_jug|쇠 주전자|42000|metal|1.3|6|l
multi_cleaner_bottle|분무기|6000|plas|.6|5|l|f=water
oil_tin|식용유|18000|metal|2|6|l
planter_box_02|긴 화분|48000|wood|26|9|m|i=conc
planter_box_03|큰 나무 화분|88000|wood|46|11|m|i=conc
planter_pot_clay|토분|12000|cer|3|7|l
plastic_bottle_gallon|우유 통|5000|plas|2|5|l|f=water
russian_food_cans_01|통조림|3000|metal|.5|5|l|k=1.4
watering_can_metal_01|물뿌리개|28000|metal|1|7|l|f=water
wicker_basket_01|바구니|24000|wood|.6|7|l
wicker_basket_02|빵 바구니|22000|wood|.6|7|l
wine_barrel_01|포도주 통|880000|wood|58|13|l|f=water
filmstrip_projector_8mm|영사기|1900000|metal|9|10|l|f=spark
vintage_video_camera|방송 카메라|4800000|metal|3|7|l|k=2.4|f=spark
garden_hose_wall_mounted_01|호스 걸이|42000|metal|4|8|
large_iron_gate|철문|3800000|rust|190|18|
large_castle_door|성문|12000000|wood|260|18|
vintage_day_bed|낮잠 침대|1300000|fabric|48|15|m`;
for(const l of T.split('\n')){ const [id,n,p,mat,kg,k,f,...x]=l.split('|'), o={}; if(f==='l') o.loose=1; if(f==='m') o.mov=1; for(const q of x){ const [a,v]=q.split('='); if(a==='k') o.k=+v; if(a==='f') o.fx=v; if(a==='i'){ o.in=v; o.ic={conc:'#4a3222',bark:'#c8a878',granite:'#a8a29a',cer:'#f0ece4',rust:'#6a5a30',brick:'#b8846a',plaster:'#e8e0d0'}[v]; } } if(/boulder|rock_|stump/.test(id)) o.hp=.3; SC[id]??=[n,+p,mat,+kg,+k,o]; }
