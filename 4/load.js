// 그림 읽기. 한 번 읽은 것은 다시 씀
import * as T from './lib/three.js';
const M=new Map(); let wait=0; export const loading=()=>wait;
export function tex(url,color=true,rep=true){ if(M.has(url)) return M.get(url); const t=new T.Texture(); t.flipY=false; t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace; if(rep){ t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=4; } wait++; const im=new Image(); im.onload=()=>{ wait--; t.image=im; t.needsUpdate=true; }; im.onerror=()=>{ wait--; }; im.src=url; M.set(url,t); return t; }
// 다 쓴 큰 그림을 메모리에서 비움
export function drop(t){ for(const [k,v] of M) if(v===t) M.delete(k); t.dispose(); t.image=null; }
