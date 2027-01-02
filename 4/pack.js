// 작은 용량 형식 풀기 (art3d/pack.py와 짝): gzip → 머리글(JSON) + 배열들
export async function unpack(url){
const r=await fetch(url); if(!r.ok) throw new Error(url); const raw=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n=new DataView(raw).getUint32(0,true), meta=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,n))), D=new Uint8Array(raw,4+n), out={}, T={H:Uint16Array,h:Int16Array,B:Uint8Array,I:Uint32Array};
for(const k in meta.arrays){ const [t,len,c,at,delta]=meta.arrays[k], N=len*c, w=T[t].BYTES_PER_ELEMENT, a=new T[t](N); for(let j=0;j<c;j++){ let p=0; for(let i=0;i<len;i++){ const q=j*len+i; let v=0; for(let b=0;b<w;b++) v+=D[at+b*N+q]*2**(8*b); if(delta){ if(w>1) v=v%2?-(v+1)/2:v/2; p+=v; a[i*c+j]=p; } else a[i*c+j]=v; } } out[k]=a; }
return {meta,a:out};
}
