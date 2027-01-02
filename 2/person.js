import * as T from './lib/three.js';
import {unpack} from './pack.js';
import {pic,LIT_F} from './world.js';
const N=22, BONES=`uniform vec4 bq[${N}]; uniform vec3 bp[${N}]; uniform vec3 br[${N}]; vec3 rot(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); } vec3 bend(vec3 p){ vec3 o=vec3(0.); for(int k=0;k<3;k++){ int i=int(joint[k]+.5); o+=(rot(bq[i],p-br[i])+bp[i])*weight[k]; } return o; } vec3 turn(vec3 n){ vec3 o=vec3(0.); for(int k=0;k<3;k++) o+=rot(bq[int(joint[k]+.5)],n)*weight[k]; return normalize(o); }`;
const V=`attribute vec3 joint; attribute vec3 weight; ${BONES} varying vec2 vU; varying vec3 vN; varying vec3 vW; void main(){ vU=uv; vec3 p=bend(position); vN=normalize(mat3(modelMatrix)*turn(normal)); vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
// 바닥에 눌러 붙인 그림자
export const SHADE={transparent:true,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3};
const SV=`attribute vec3 joint; attribute vec3 weight; ${BONES} uniform vec3 dir; uniform float ground; void main(){ vec4 w=modelMatrix*vec4(bend(position),1.); w.xyz-=dir*max(0.,w.y-ground)/dir.y; w.y=ground+.022; gl_Position=projectionMatrix*viewMatrix*w; }`;
let lib=null; const Q=new T.Quaternion(), A=new T.Quaternion(), B=new T.Quaternion(), P=new T.Vector3();
// 사람 모양과 동작 읽기 (모든 사람이 뼈대와 동작을 함께 씀)
export async function loadPeople(){ return lib??=await unpack('img/people.bin'); }
export class Person{
constructor(who){
const {meta,a}=lib, m=meta.people[who], g=new T.BufferGeometry(), n=a[who+'.p'].length/3, pos=new Float32Array(n*3), F=(q,k)=>Float32Array.from(q,k); for(let i=0;i<pos.length;i++) pos[i]=a[who+'.p'][i]*m.st[i%3]+m.lo[i%3]; g.setAttribute('position',new T.BufferAttribute(pos,3)); g.setAttribute('normal',new T.BufferAttribute(F(a[who+'.n'],v=>(v-128)/127),3)); g.setAttribute('uv',new T.BufferAttribute(F(a[who+'.u'],v=>v/65535),2)); g.setAttribute('joint',new T.BufferAttribute(F(a[who+'.j'],v=>v),3)); g.setAttribute('weight',new T.BufferAttribute(F(a[who+'.w'],v=>v/255),3)); g.setIndex(new T.BufferAttribute(a[who+'.i'],1));
this.m=m; this.rest=m.pos.map(p=>new T.Vector3(...p)); this.q=Array.from({length:N},()=>new T.Vector4(0,0,0,1)); this.cur=this.q.map(()=>new T.Quaternion()); this.p=this.rest.map(v=>v.clone()); this.root=new T.Group(); const bones={bq:{value:this.q},bp:{value:this.p},br:{value:this.rest}};
this.u={map:{value:null},tint:{value:new T.Vector3(1,1,1)},amb:{value:new T.Vector3(.5,.5,.5)},sun:{value:new T.Vector3()},dir:{value:new T.Vector3(.4,.7,.5)},gloss:{value:.10},cut:{value:.4},...bones}; this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.u,vertexShader:V,fragmentShader:LIT_F,side:T.DoubleSide})); this.mesh.frustumCulled=false; this.root.add(this.mesh); this.s={dir:this.u.dir,ground:{value:0},dark:{value:.4},...bones}; this.shade=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.s,vertexShader:SV,fragmentShader:'uniform float dark; void main(){ gl_FragColor=vec4(0.,0.,0.,dark); }',...SHADE})); this.shade.frustumCulled=false; this.shade.renderOrder=1; this.root.add(this.shade);
this.clip='idle'; this.t=0; this.tilt=0; this.reach=0; pic(`img/${who}.webp`).then(t=>{ this.u.map.value=t; }); this.who=who;
}
// 규칙 쪽 상태에 맞는 동작을 고르고, 앞 동작에서 부드럽게 이어 붙임. 발이 미끄러지지 않게 속도에 맞춰 재생
pose(m,dt,time){
const {meta,a}=lib, want={walk:m.v<.25?'idle':'walk',run:'run',jog:'jog',look:'look',angry:'angry',trip:'scratch',grab:'run',hold:'idle'}[m.anim]||'idle', ani=meta.anims[want]; if(want!==this.clip){ this.clip=want; this.t=0; this.mix=0; } this.mix=Math.min(1,(this.mix??1)+dt*(want==='run'?6:5)); this.t+=dt*(ani.speed>.5?Math.max(.55,Math.min(1.5,m.v/ani.speed)):1); const f=(this.t*ani.fps)%ani.n, i=Math.floor(f), j=(i+1)%ani.n, k=f-i, R=a['a.'+want], H=a['h.'+want], K=this.mix>=1?1:1-Math.exp(-dt*11), par=this.m.par, hold=m.anim==='hold', grab=m.anim==='grab', trip=m.anim==='trip';
this.reach+=((grab||hold?1:0)-this.reach)*(1-Math.exp(-dt*14)); this.tilt+=((grab?.62:trip?(m.scared?-.34:.38):hold?.12:m.anim==='run'?.10:0)-this.tilt)*(1-Math.exp(-dt*9));
for(let b=0;b<N;b++){ const x=(i*N+b)*4, y=(j*N+b)*4; A.set(R[x],R[x+1],R[x+2],R[x+3]); B.set(R[y],R[y+1],R[y+2],R[y+3]); A.normalize(); B.normalize(); A.slerp(B,k); this.cur[b].slerp(A,K); Q.copy(this.cur[b]); const upper=b>0&&b<6||b>=6&&b<10||b>=14&&b<18; if(upper&&this.tilt>.01){ B.setFromAxisAngle(P.set(1,0,0),this.tilt*(b>=6?1.25:1)); Q.premultiply(B); } const arm=b>=7&&b<10||b>=15&&b<18; if(arm&&this.reach>.01){ const s=b<10?1:-1; B.setFromUnitVectors(P.set(s*.66,-.75,0).normalize(),new T.Vector3(s*(hold?-.12:-.02),hold?-.28:-.42+.1*Math.sin(time*9+s),1).normalize()); Q.slerp(B,this.reach*(hold?1:.9)); } if(trip&&arm){ B.setFromAxisAngle(P.set(0,0,1),(b<10?1:-1)*(.8+.35*Math.sin(time*15+b))); Q.premultiply(B); } this.q[b].set(Q.x,Q.y,Q.z,Q.w); }
const h=o=>(H[i*3+o]*(1-k)+H[j*3+o]*k)/8000; this.hy=(this.hy??h(1))+(h(1)-(this.hy??h(1)))*K; this.p[0].set(h(0)*K,this.hy+this.rest[0].y-.895,h(2)*K); for(let b=1;b<N;b++){ const p=par[b], q=this.q[p]; P.copy(this.rest[b]).sub(this.rest[p]); Q.set(q.x,q.y,q.z,q.w); P.applyQuaternion(Q); this.p[b].copy(this.p[p]).add(P); }
this.root.position.set(m.x,m.y,m.z); this.root.rotation.y=m.a;
}
light(L,sun,dir,ground=0){ lights(this.u,L,sun,dir); this.s.ground.value=ground; this.s.dark.value=.16+.34*Math.min(1,Math.max(0,Math.max(...L)-.5)/.7); }
free(){ this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.shade.material.dispose(); this.root.removeFromParent(); }
}
// 자리 밝기를 그늘빛과 햇빛으로 나눔
export function lights(u,[r,g,b],full,dir){ const l=Math.max(r,g,b), s=Math.max(0,l-.42), k=1/(1+s*1.5); u.amb.value.set(r*k+.13,g*k+.13,b*k+.135); u.sun.value.set(1.12,.96,.76).multiplyScalar(Math.min(1.5,s*.95)); u.dir.value.copy(dir); }
