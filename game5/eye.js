// 사람 찾는 일꾼: 화면이 안 끊기게 따로 돈다. 사진은 이 폰 밖으로 안 나간다.
import {FilesetResolver,ObjectDetector,PoseLandmarker} from './ai/vision_bundle.js';
import MF from './ai/wasm/vision_wasm_module_internal.js'; Object.defineProperty(self,'ModuleFactory',{get:()=>MF,set(){},configurable:true});
let det,pose,n=0,big=false; const crop=new OffscreenCanvas(256,256),cx=crop.getContext('2d',{willReadFrequently:false}),mid=new OffscreenCanvas(384,384),mx=mid.getContext('2d'),tiny=new OffscreenCanvas(24,48),tx=tiny.getContext('2d',{willReadFrequently:true}),lum=new OffscreenCanvas(8,8),lx=lum.getContext('2d',{willReadFrequently:true});
// 모형 불러오기: 그래픽칩으로 안 되면 일반 계산으로
async function load(){
  const fs=await FilesetResolver.forVisionTasks(new URL('./ai/wasm',import.meta.url).href,true),U=f=>new URL('./ai/'+f,import.meta.url).href;
  const go=async d=>{ det=await ObjectDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:U('efficientdet_lite0.tflite'),delegate:d},canvas:new OffscreenCanvas(1,1),categoryAllowlist:['person'],scoreThreshold:.38,maxResults:8,runningMode:'IMAGE'}); pose=await PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:U('pose_landmarker_lite.task'),delegate:d},canvas:new OffscreenCanvas(1,1),runningMode:'IMAGE',numPoses:1,minPoseDetectionConfidence:.4}); det.detect(mid); pose.detect(crop); return d; };
  try{ return await go('GPU'); }catch(e){ return await go('CPU'); }
}
// 옷 색 지문: 윗옷·아래옷 색 분포 32칸
function sig(bmp,b){
  tx.drawImage(bmp,b.x+b.w*.22,b.y+b.h*.16,b.w*.56,b.h*.80,0,0,24,48); const d=tx.getImageData(0,0,24,48).data,h=new Float32Array(32);
  for(let y=0;y<48;y++) for(let x=0;x<24;x++){ const i=(y*24+x)*4,r=d[i]/255,g=d[i+1]/255,bl=d[i+2]/255,M=Math.max(r,g,bl),m=Math.min(r,g,bl),c=M-m,o=y<25?0:16; let H=0; if(c>0) H=M===r?((g-bl)/c+6)%6:M===g?(bl-r)/c+2:(r-g)/c+4; const s=M?c/M:0,w=Math.min(1,s*1.8)*Math.min(1,M*2),k=H*2,a=k|0,f=k-a; h[o+a%12]+=w*(1-f); h[o+(a+1)%12]+=w*f; h[o+12+Math.min(3,M*4|0)]+=(1-w)*.8; }
  for(const o of[0,16]){ let s=0; for(let i=0;i<16;i++) s+=h[o+i]; for(let i=0;i<16;i++) h[o+i]=Math.sqrt(h[o+i]/(s||1)); } return Array.from(h);
}
// 겹친 네모 합치기
function nms(L){ L.sort((a,b)=>b.s-a.s); const o=[]; for(const a of L) if(!o.some(b=>{ const w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y); return w>0&&h>0&&w*h>.55*Math.min(a.w*a.h,b.w*b.h); })) o.push(a); return o; }
// 사진 한 장 보기. aim=조준점(사진 좌표), near=가운데만 크게 볼 비율
function look({bmp,aim,near,id}){
  const t0=performance.now(),W=bmp.width,H=bmp.height,L=[]; n++; const zoom=near<1||(n%2===0&&!big),c=Math.min(W,H)*(near<1?near:.6),X=Math.max(0,Math.min(W-c,aim[0]-c/2)),Y=Math.max(0,Math.min(H-c,aim[1]-c/2));
  if(zoom){ mx.drawImage(bmp,X,Y,c,c,0,0,384,384); for(const d of det.detect(mid).detections){ const b=d.boundingBox,k=c/384,e=6; const cut=b.originX<e||b.originY<e||b.originX+b.width>384-e||b.originY+b.height>384-e; if(!cut||near<1) L.push({x:X+b.originX*k,y:Y+b.originY*k,w:b.width*k,h:b.height*k,s:d.categories[0].score}); } }
  if(!zoom||n%3===0) for(const d of det.detect(bmp).detections){ const b=d.boundingBox; L.push({x:b.originX,y:b.originY,w:b.width,h:b.height,s:d.categories[0].score}); }
  const O=nms(L).filter(b=>b.h>H*.05); if(!zoom) big=O.some(b=>Math.max(b.w,b.h)>c*.72); let best=null,bd=1e9;
  for(const b of O){ const dx=Math.max(b.x-aim[0],0,aim[0]-b.x-b.w),dy=Math.max(b.y-aim[1],0,aim[1]-b.y-b.h),d=Math.hypot(dx,dy); if(d<bd){ bd=d; best=b; } b.sig=sig(bmp,b); }
  if(best&&bd<best.w){ const m=Math.max(best.w,best.h)*1.15,px=best.x+best.w/2-m/2,py=best.y+best.h/2-m/2; cx.fillStyle='#777'; cx.fillRect(0,0,256,256); cx.drawImage(bmp,px,py,m,m,0,0,256,256); const p=pose.detect(crop).landmarks[0]; if(p) best.pose=p.map(q=>[(px+q.x*m-best.x)/best.w,(py+q.y*m-best.y)/best.h,q.visibility??1]); }
  let l=0; if(n%6===1){ lx.drawImage(bmp,0,0,8,8); const d=lx.getImageData(0,0,8,8).data; let r=0,g=0,b=0; for(let i=0;i<256;i+=4){ r+=d[i]; g+=d[i+1]; b+=d[i+2]; } l=[r/16320,g/16320,b/16320]; }
  bmp.close(); postMessage({k:'see',id,full:!zoom||n%3===0,box:zoom?[X,Y,c]:null,L:O,ms:performance.now()-t0,l});
}
onmessage=e=>{ if(e.data.k==='load') load().then(d=>postMessage({k:'ready',d}),x=>postMessage({k:'bad',e:String(x&&x.message||x)})); else try{ look(e.data); }catch(x){ postMessage({k:'see',id:e.data.id,L:[],full:false,ms:0,err:String(x&&x.message||x)}); } };
