// 3인칭 사람: 메이크휴먼 CC0 몸·옷·신발·머리 + 뼈 23개. 걷기·쥐기·비틀기는 전부 계산으로 움직임
import * as T from './lib/lib.js'; import {full} from './look.js';
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), Q=()=>new T.Quaternion(), M=new T.Matrix4(), UP=v(0,1,0), cl=(x,a,b)=>Math.max(a,Math.min(b,x));
// 두 방향(주축, 보조축)으로 회전 만들기
const frame=(a,b,o=Q())=>{ const x=v().copy(a).normalize(), z=v().crossVectors(x,b).normalize(), y=v().crossVectors(z,x); return o.setFromRotationMatrix(M.makeBasis(x,y,z)); };
const between=(a0,b0,a1,b1)=>frame(a1,b1).multiply(frame(a0,b0).invert());
let D=null; const TL=new T.TextureLoader(), tx=(n,c)=>{ const q=TL.load('m/man_'+n+'.webp'); if(c) q.colorSpace=T.SRGBColorSpace; q.anisotropy=4; return q; }, std=(n,nm,o)=>new T.MeshStandardMaterial({map:tx(n,1),normalMap:nm?tx(n+'_n'):null,...o});
const LOOK={skin:()=>std('skin',0,{roughness:.58}),suit:()=>std('suit',1,{roughness:.9,side:T.DoubleSide,color:0xf2f2f2}),shoe:()=>std('shoe',1,{roughness:.62}),hair:()=>std('hair',0,{roughness:.6,alphaTest:.42,side:T.DoubleSide,color:0x7a7068}),brow:()=>std('brow',0,{roughness:.8,transparent:true,depthWrite:false,color:0x554a44}),eye:()=>std('eye',0,{roughness:.12})};
// 몸 자료 받기
export async function loadMan(){ try{ const J=await (await fetch('m/man.json')).json(), b=await (await fetch('m/man.bin')).arrayBuffer(), n=J.n; let o=0; const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(b,o,n*3),3)); o+=n*12; g.setAttribute('uv',new T.BufferAttribute(new Float32Array(b,o,n*2),2)); o+=n*8; g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,o,n*4),4,true)); o+=n*4; g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,o,n*4),4)); o+=n*4; g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b,o,n*4),4,true)); o+=n*4; g.setIndex(new T.BufferAttribute(new Uint16Array(b,o,J.g.reduce((s,q)=>s+q[2],0)),1)); { const d=new Float32Array(n*3); d.set(new Float32Array(b,J.m[0],J.m[1]*3)); g.morphAttributes.position=[new T.BufferAttribute(d,3)]; g.morphTargetsRelative=true; } J.g.forEach(([m,s,c],i)=>g.addGroup(s,c,i)); D={J,g}; }catch(e){ console.warn('사람 모델 없음',e); } return !!D; }
export class Man{
constructor(own){
const J=own||D.J, g=own?null:D.g, m=J.g.map(([k])=>LOOK[k]()); this.g=new T.Group(); this.P={}; this.B={}; const L=[]; J.b.forEach(([k,p,q])=>{ const b=new T.Bone(); b.name=k; this.P[k]=v(...q); this.B[k]=b; b.pa=p<0?null:L[p]; (b.pa||this.g).add(b); b.position.copy(this.P[k]); if(b.pa) b.position.sub(this.P[b.pa.name]); b.w=Q(); L.push(b); }); if(own) this.g.updateMatrixWorld(true); const s=this.mesh=own?{morphTargetInfluences:[0]}:new T.SkinnedMesh(g,m); if(!own){ s.castShadow=s.receiveShadow=true; s.frustumCulled=false; this.g.add(s); this.g.updateMatrixWorld(true); s.bind(new T.Skeleton(L),new T.Matrix4()); }
this.L=L; this.J=J; this.gr={L:v(...J.grip.L),R:v(...J.grip.R)}; this.ax={L:v(...J.axis.L),R:v(...J.axis.R)}; this.pm={L:v(...J.palm.L),R:v(...J.palm.R)}; this.ph=0; this.mv=0; this.tw=0; this.ln=0; this.st=0; this.dir=v(0,0,-1); this.la=v(-.3,.95,.02);
}
// 몸 안 좌표에서 그 뼈 마디가 지금 어디 있는지 (부모부터 정해져 있어야 함)
at(k,o=v()){ const b=this.B[k]; if(!b.pa) return o.copy(b.position); return o.copy(b.position).applyQuaternion(b.pa.w).add(this.at(b.pa.name)); }
set(k,q){ const b=this.B[k]; b.w.copy(q); b.quaternion.copy(q); if(b.pa) b.quaternion.premultiply(Q().copy(b.pa.w).invert()); }
// 두 마디 팔다리: 뿌리에서 목표까지 닿게 굽힘. pole=무릎·팔꿈치가 향할 쪽
limb(a,b,c,t,pole){
const S=this.at(a), d=v().subVectors(t,S), l1=this.P[a].distanceTo(this.P[b]), l2=this.P[b].distanceTo(this.P[c]), l=cl(d.length(),Math.abs(l1-l2)+.02,l1+l2-.004); d.normalize(); const k=(l1*l1+l*l-l2*l2)/(2*l), h=Math.sqrt(Math.max(0,l1*l1-k*k)), p=v().copy(pole).addScaledVector(d,-pole.dot(d)).normalize(), E=v().copy(S).addScaledVector(d,k).addScaledVector(p,h), W=v().copy(S).addScaledVector(d,l), r1=v().subVectors(this.P[b],this.P[a]), r2=v().subVectors(this.P[c],this.P[b]), r=v().subVectors(this.P[c],this.P[a]).normalize(), rp=v().copy(r1).addScaledVector(r,-r1.dot(r)); if(rp.length()<.012) rp.copy(a[0]==='t'?v(0,0,-1):v(0,-.3,1)); this.set(a,between(r1,rp,v().subVectors(E,S),p)); this.set(b,between(r2,rp,v().subVectors(W,E),p)); return [E,W];
}
// 손이 자루를 쥠: 자루 가운데 g, 자루 방향 y(머리 쪽)
hold(s,g,y,pole){
const ua='ua'+s, fa='fa'+s, tw='tw'+s, ha='ha'+s, f0=v().crossVectors(this.ax[s],this.pm[s]), sg=Math.sign(f0.dot(v().subVectors(this.gr[s],this.P[ha])))||1; f0.multiplyScalar(sg); let w=v().copy(g), q=Q(), E; for(let i=0;i<3;i++){ [E]=this.limb(ua,fa,ha,w,pole); const f=v().subVectors(w,E); f.addScaledVector(y,-f.dot(y)); if(f.lengthSq()<1e-4) f.copy(f0); q.copy(between(this.ax[s],f0,y,f.normalize())); w.copy(g).sub(v().subVectors(this.gr[s],this.P[ha]).applyQuaternion(q)); } this.limb(ua,fa,ha,w,pole);
// 아래팔 비틀림은 팔과 손이 반씩
const a=v().subVectors(this.P[ha],this.P[fa]).normalize(), r=Q().copy(this.B[fa].w).invert().multiply(q), d=r.x*a.x+r.y*a.y+r.z*a.z, t=Q().set(a.x*d,a.y*d,a.z*d,r.w); if(t.lengthSq()<1e-6) t.identity(); t.normalize(); if(t.w<0) t.set(-t.x,-t.y,-t.z,-t.w); t.slerp(Q(),.45); this.set(tw,Q().copy(this.B[fa].w).multiply(t)); this.set(ha,q);
}
// 자세 한 번 잡기. o={vx,vz:몸 기준 속도, pitch, low:얼마나 낮췄나, R:{p,y} 오른손 자루, L:왼손 자루 또는 null, act:휘두르는 중}
pose(o,dt){
const sp=Math.hypot(o.vx,o.vz), P=this.P, q=Q(), e=new T.Euler(0,0,0,'YXZ'), sm=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k)); this.mv=sm(this.mv,cl(sp/2.6,0,1),10); if(sp>.2) this.dir.lerp(v(o.vx/sp,0,o.vz/sp),1-Math.exp(-dt*12)); this.ph+=dt*(sp*2.35+(this.mv>.05&&sp<.2?2:0)); const m=this.mv, t=performance.now()/1000, g=o.R.p;
this.tw=sm(this.tw,o.tw||0,30); this.ln=sm(this.ln,(o.ln||0)+m*.07,26); this.act=sm(this.act||0,o.act?1:0,7); const ac=this.act*(1-m); this.low=sm(this.low||0,o.low,12);
const hy=P.hips.y-.022-.035*ac-this.low*.72-Math.abs(Math.sin(this.ph))*.0*m-.03*m+Math.cos(this.ph*2)*.016*m, h=this.B.hips.position.set(Math.sin(this.ph)*.014*m,hy,P.hips.z+this.ln*.10); e.set(-this.ln*.25,this.tw*.25+Math.sin(this.ph)*.08*m,0); this.set('hips',q.setFromEuler(e)); e.set(-this.ln*.6,this.tw*.6-Math.sin(this.ph)*.05*m,0); this.set('spine',q.setFromEuler(e)); e.set(-this.ln*.95+Math.sin(t*1.7)*.008,this.tw-Math.sin(this.ph)*.07*m,0); this.set('chest',q.setFromEuler(e)); e.set(-this.ln*.5+o.pitch*.35,this.tw*.35,0); this.set('neck',q.setFromEuler(e)); e.set(o.pitch*.8-this.ln*.1,0,0); this.set('head',q.setFromEuler(e));
this.mesh.morphTargetInfluences[0]=o.L?1-(o.L.k??1):1;
// 다리: 걸을 때는 발이 땅을 밀고 지나가고, 서 있을 때는 왼발을 앞에 둠
for(const s of'LR'){ const sd=s==='L'?-1:1, a=this.ph+(s==='L'?0:Math.PI), c=Math.cos(a), up=Math.max(0,Math.sin(a)), st=.36*m, x=sd*(.105+.015*(1-m)+.06*ac+this.low*.10), z0=(s==='L'?-.05-.17*ac:.03+.18*ac)*(1-m)*(1+this.low*.6), lift=up*.13*m, T0=v(x-this.dir.x*c*st*-1*-1,P['fo'+s].y+lift,z0+.02-this.dir.z*c*st), kp=v(sd*(.22+this.low*.3),0,-1); this.limb('th'+s,'ca'+s,'fo'+s,T0,kp); const roll=m*(c<-.35?(-c-.35)*.75:0)*(1-up*.3)-m*Math.max(0,c-.5)*.35; e.set(-roll*-this.dir.z*-1,-sd*(.20+.12*(1-m)),0); this.set('fo'+s,q.setFromEuler(e)); e.set(Math.max(0,roll)*.0,-sd*.2,0); this.set('to'+s,q.setFromEuler(e)); }
// 어깨는 손 쪽으로 조금 따라감
for(const s of'LR'){ const sd=s==='L'?-1:1, G=s==='R'?o.R:o.L, c=this.B.chest.w; let tg=G?.p, gk=G?(G.k??1):0; {  const sw=Math.sin(this.ph+(s==='L'?Math.PI:0)); this.la.set(-(this.side||.245),(this.side?.76:.80)-this.low*.6+.05*m+.05*ac,-.03-.05*ac+.24*m*Math.cos(this.ph+Math.PI)); if(gk<.999) tg=gk<.001?this.la:v().lerpVectors(this.la,tg,gk); } const S=this.at('ua'+s), d=v().subVectors(tg,S), r=Q().setFromAxisAngle(v(0,0,1).applyQuaternion(c),sd*cl((d.y)*.35,-.05,.4)), r2=Q().setFromAxisAngle(UP,sd*cl(Math.max(0,-d.z-.25)*.5-Math.max(0,sd*-d.x-.1)*-.4,0,.45)); this.set('sh'+s,r2.multiply(r).multiply(c)); const pole=v(sd*.55,-.75,.45); const fy=v(sd*-.1,-.15,-1).normalize(), fp=v(sd*.12,.05,1); if(gk>.999) this.hold(s,G.p,G.y,pole); else if(gk<.001) this.hold(s,tg,fy,fp); else this.hold(s,tg,fy.lerp(G.y,gk).normalize(),fp.lerp(pole,gk)); }
}
}
