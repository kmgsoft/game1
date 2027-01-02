// 렌즈: 화면을 한 번 그림판에 그린 뒤 초점 흐림(접사 느낌), 빛 번짐, 가장자리 어둠, 필름 질감을 입혀 내보냄
import * as T from './lib/three.js';
const VS='varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class Lens{
constructor(gl){
this.gl=gl; this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1); this.quad=new T.Mesh(new T.PlaneGeometry(2,2)); this.quad.frustumCulled=false; this.sc=new T.Scene(); this.sc.add(this.quad); const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter}; this.a=new T.WebGLRenderTarget(4,4,{...o,samples:4}); this.a.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType); this.b=[0,1].map(()=>new T.WebGLRenderTarget(4,4,{...o,depthBuffer:false})); this.d=new T.WebGLRenderTarget(4,4,{...o,depthBuffer:false}); const M=(f,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false}), V=v=>({value:v});
// 밝은 곳만 작게 모음 → 가로·세로로 번짐
this.pick=M('varying vec2 v; uniform sampler2D t; void main(){ vec3 c=min(texture2D(t,v).rgb,vec3(6.)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.9,2.2,l),1.); }',{t:V(null)}); this.blur=M('varying vec2 v; uniform sampler2D t; uniform vec2 s; void main(){ vec3 c=texture2D(t,v).rgb*.2; for(int i=1;i<6;i++){ float w=.16-.025*float(i); c+=(texture2D(t,v+s*float(i)*1.6).rgb+texture2D(t,v-s*float(i)*1.6).rgb)*w; } gl_FragColor=vec4(c,1.); }',{t:V(null),s:V(new T.Vector2())});
// 초점: 거리마다 흐림 크기를 구해 원판 모양으로 섞음. 앞의 또렷한 것이 뒤로 번지지 않게 거름
this.dof=M(`varying vec2 v; uniform sampler2D t,z; uniform vec2 px; uniform float focus,near,far,power,maxr; float dist(vec2 u){ float d=texture2D(z,u).r; return near*far/(far-d*(far-near)); } float coc(float d){ return clamp(abs(d-focus)/d*power,0.,1.); }
void main(){ float d0=dist(v), c0=coc(d0); vec3 s=texture2D(t,v).rgb; float w=1.; float R=maxr; for(int i=1;i<30;i++){ float f=float(i), r=sqrt(f/30.), a=f*2.39996; vec2 o=vec2(cos(a),sin(a))*r*R*px; float d=dist(v+o), c=coc(d); float k=d<d0?c:min(c,c0); float q=smoothstep(r-.08,r+.04,k); s+=min(texture2D(t,v+o).rgb,vec3(8.))*q; w+=q; } gl_FragColor=vec4(s/w,1.); }`,{t:V(null),z:V(null),px:V(new T.Vector2()),focus:V(.2),near:V(.006),far:V(24),power:V(0),maxr:V(9)});
this.out=M(`varying vec2 v; uniform sampler2D t,g; uniform float ex,time,vig; uniform vec3 tint; vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+time)*43758.5453); }
void main(){ vec2 q=v-.5; vec3 c=vec3(texture2D(t,v+q*.0014).r,texture2D(t,v).g,texture2D(t,v-q*.0014).b); c+=texture2D(g,v).rgb*.55; c*=ex*tint; c=aces(c*.78); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.07); c=mix(c*vec3(.94,.98,1.06),c*vec3(1.05,1.,.95),smoothstep(.1,.75,l)); c*=1.-vig*dot(q,q)*1.5; c=pow(c,vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.022; gl_FragColor=vec4(c,1.); }`,{t:V(null),g:V(null),ex:V(1),time:V(0),vig:V(1),tint:V(new T.Vector3(1,1,1))}); this.on=true;
}
size(w,h,r){ const W=Math.max(2,Math.round(w*r)), H=Math.max(2,Math.round(h*r)); this.W=W; this.H=H; this.a.setSize(W,H); this.d.setSize(W,H); this.b.forEach(q=>q.setSize(W>>2,H>>2)); this.k=H/1500; }
pass(m,to){ this.quad.material=m; this.gl.setRenderTarget(to); this.gl.render(this.sc,this.cam); }
// focus=초점 거리, power=흐림 세기(0이면 건너뜀)
render(scene,cam,{focus=.2,power=0,exposure=1,vig=1}={}){
const gl=this.gl; gl.setRenderTarget(this.a); gl.render(scene,cam); let src=this.a.texture; if(power>.004){ const u=this.dof.uniforms; u.t.value=src; u.z.value=this.a.depthTexture; u.px.value.set(1/this.W,1/this.H); u.focus.value=focus; u.near.value=cam.near; u.far.value=cam.far; u.power.value=power; u.maxr.value=15*this.k; this.pass(this.dof,this.d); src=this.d.texture; } this.pick.uniforms.t.value=src; this.pass(this.pick,this.b[0]); for(const [i,x,y] of[[0,1,0],[1,0,1],[0,2.4,0],[1,0,2.4]]){ const u=this.blur.uniforms; u.t.value=this.b[i].texture; u.s.value.set(x*4/this.W,y*4/this.H); this.pass(this.blur,this.b[1-i]); } const u=this.out.uniforms; u.t.value=src; u.g.value=this.b[0].texture; u.ex.value=exposure; u.vig.value=vig; u.time.value=(u.time.value+.137)%10; this.pass(this.out,null);
}
}
