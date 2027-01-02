// 카메라와 강아지 사이를 가린 기물을 비치게 함. 카메라는 안 움직이고, 가린 쪽만 점점이 비우고 윤곽만 남김
import * as T from './lib/three.js';
const A={value:new T.Vector4()}, U={value:new T.Vector4()}, P={value:new T.Vector4()}, v=new T.Vector3(), q=new T.Vector3(), z2=new T.Vector2();
const HEAD=`uniform vec4 seeA,seeU,seeP;
void seeThrough(){
#ifdef SEE
float d=1./gl_FragCoord.w; vec3 p=vec3((gl_FragCoord.xy*seeP.xy*2.-1.)*seeP.zw*d,-d), n=normalize(cross(dFdx(p),dFdy(p))); float L=length(seeA.xyz); vec3 f=seeA.xyz/L; float t=dot(p,f), r=length(p-f*t);
float k=seeA.w*(1.-smoothstep(L-.34,L-.16,t))*(1.-smoothstep(.72,1.05,r))*smoothstep(.05,.16,dot(p,seeU.xyz)-seeU.w);
if(k>.004){ float rim=1.-abs(dot(n,normalize(p))), keep=mix(1.,.07+.55*rim*rim*rim,k); ivec2 c=ivec2(gl_FragCoord.xy)&3; int i=c.x+c.y*4; float b=(i==0?0.:i==1?8.:i==2?2.:i==3?10.:i==4?12.:i==5?4.:i==6?14.:i==7?6.:i==8?3.:i==9?11.:i==10?1.:i==11?9.:i==12?15.:i==13?7.:i==14?13.:5.)/16.+.03; if(b>keep) discard; }
#endif
}
`;
let list=[], on=false, k=0, hold=0;
// 재질 하나에 비치는 계산을 심음. 평소에는 꺼 둬서 그리는 값이 그대로임
function plant(m){ if(m.userData.see) return; m.userData.see=true; const o=m.onBeforeCompile, key=o.toString(); m.onBeforeCompile=function(s,r){ o.call(this,s,r); s.uniforms.seeA=A; s.uniforms.seeU=U; s.uniforms.seeP=P; s.fragmentShader=s.fragmentShader.replace(/void\s+main\s*\(\s*(void)?\s*\)\s*\{/,HEAD+'void main(){ seeThrough();'); }; m.customProgramCacheKey=()=>'see|'+key; m.defines??={}; m.needsUpdate=true; }
function flip(v){ if(on===v) return; on=v; for(const m of list){ if(v) m.defines.SEE=1; else delete m.defines.SEE; m.needsUpdate=true; } }
// 새 판: 맵과 기물의 재질을 모으고 두 가지 셰이더를 미리 만들어 둠 (달리다가 멈칫하지 않게)
export function ready(gl,scene,eye,roots,skip){ on=false; k=hold=0; A.value.w=0; const no=new Set(), S=new Set(), each=(o,f)=>o.traverse(c=>{ for(const m of[].concat(c.material||[])) f(m,c); }); for(const o of skip) each(o,m=>no.add(m)); for(const o of roots) each(o,(m,c)=>{ if(c.renderOrder>=0&&!m.transparent&&!no.has(m)) S.add(m); }); list=[...S]; for(const m of list){ plant(m); delete m.defines.SEE; } try{ flip(true); gl.compile(scene,eye); }finally{ flip(false); gl.compile(scene,eye); } }
// 매 장면: 가렸으면 켜고, 트이면 잠깐 뒤에 끔
export function see(dt,blocked,gl,eye,x,y,z,foot){ hold=blocked?.18:hold-dt; const go=hold>0?1:0; k+=(go-k)*(1-Math.exp(-dt*(go?16:7))); if(!go&&k<.02) k=0; flip(k>0); if(!k) return; eye.updateMatrixWorld(); v.set(x,y,z).applyMatrix4(eye.matrixWorldInverse); A.value.set(v.x,v.y,v.z,k); q.set(0,1,0).transformDirection(eye.matrixWorldInverse); U.value.set(q.x,q.y,q.z,foot-eye.position.y); gl.getDrawingBufferSize(z2); const h=Math.tan(eye.fov*Math.PI/360); P.value.set(1/z2.x,1/z2.y,h*eye.aspect,h); }
export const seen=()=>k;
