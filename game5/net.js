// 폰끼리 잇기: 공개 중계소로 서로를 찾고, 되면 폰끼리 바로(WebRTC), 안 되면 중계소로 계속. 내용은 방 번호로 잠근다. 사진은 절대 안 보낸다.
const HUB=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'],ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],T=new TextEncoder(),D=new TextDecoder();
const u16=n=>[n>>8,n&255],str=s=>{ const b=T.encode(s); return [...u16(b.length),...b]; },vlen=n=>{ const o=[]; do{ let d=n%128; n=n/128|0; if(n) d|=128; o.push(d); }while(n); return o; },pkt=(h,b)=>new Uint8Array([h,...vlen(b.length),...b]);
// 중계소 한 곳에 붙기 (MQTT 3.1.1 최소판). 끊기면 알아서 다시
class Hub{
  constructor(url,topic,got,st){ this.url=url; this.topic=topic; this.got=got; this.st=st; this.up=false; this.dead=false; this.wait=1500; this.open(); }
  open(){
    if(this.dead) return; let w; try{ w=new WebSocket(this.url,'mqtt'); }catch(e){ return; } this.w=w; w.binaryType='arraybuffer'; let buf=new Uint8Array(0);
    w.onopen=()=>w.send(pkt(0x10,[...str('MQTT'),4,2,...u16(30),...str('gd'+Math.random().toString(36).slice(2,14))]));
    w.onmessage=e=>{ const a=new Uint8Array(e.data),n=new Uint8Array(buf.length+a.length); n.set(buf); n.set(a,buf.length); buf=n;
      for(;;){ if(buf.length<2) return; let i=1,m=1,l=0,b; do{ if(i>=buf.length) return; b=buf[i++]; l+=(b&127)*m; m*=128; }while(b&128&&i<6); if(buf.length<i+l) return; const h=buf[0],p=buf.slice(i,i+l); buf=buf.slice(i+l);
        if(h>>4===2){ if(p[1]===0) w.send(pkt(0x82,[0,1,...str(this.topic),0])); else w.close(); } else if(h>>4===9){ this.up=true; this.wait=1500; this.st(); } else if(h>>4===3){ const t=p[0]<<8|p[1]; this.got(p.slice(2+t)); } } };
    w.onclose=()=>{ this.up=false; this.st(); clearInterval(this.ka); if(!this.dead) setTimeout(()=>this.open(),this.wait=Math.min(15000,this.wait*1.6)); }; w.onerror=()=>{}; clearInterval(this.ka); this.ka=setInterval(()=>w.readyState===1&&w.send(new Uint8Array([0xc0,0])),20000);
  }
  pub(b){ if(this.up&&this.w.readyState===1&&this.w.bufferedAmount<200000) this.w.send(pkt(0x30,[...str(this.topic),...b])); }
  close(){ this.dead=true; clearInterval(this.ka); try{ this.w.close(); }catch(e){} }
}
// 방 하나. me={id,name,...} on=(보낸이,내용) who=(사람들 바뀜)
export class Room{
  constructor(code,me,on,who,hubs){ this.code=code; this.me=me; this.on=on; this.who=who; this.peers=new Map(); this.seen=new Map(); this.q=Promise.resolve(); this.hubs=[]; this.n=0; this.boot(hubs||HUB); }
  // 방 번호로 열쇠 만들고 중계소 모두에 붙기
  async boot(hubs){
    const b=await crypto.subtle.importKey('raw',T.encode('geosil5:'+this.code),'PBKDF2',false,['deriveBits']),bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:T.encode('geosil-daejeon'),iterations:60000},b,384)); if(this.dead) return;
    this.key=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']); const tp='gsdj5/'+[...bits.slice(32)].map(x=>x.toString(16).padStart(2,'0')).join('');
    this.hubs=hubs.map(u=>new Hub(u,tp,p=>this.hear(p),()=>{ this.who(); this.hello(); })); this.tick=setInterval(()=>this.beat(),2000);
  }
  get up(){ return this.hubs.filter(h=>h.up).length; }
  hello(){ this.relay({k:'_hi',me:this.me}); }
  // 2초마다: 나 여기 있다 + 말 없는 사람 정리
  beat(){ const now=Date.now(); this.hello(); for(const [id,p] of this.peers){ if(now-p.last>14000){ this.drop(id); continue; } if(p.dc&&p.dc.readyState==='open') this.wire(p,{k:'_pi',t:now}); } for(const [k,t] of this.seen) if(now-t>30000) this.seen.delete(k); }
  drop(id){ const p=this.peers.get(id); if(!p) return; try{ p.pc&&p.pc.close(); }catch(e){} this.peers.delete(id); this.who(id); }
  wrap(m,to){ return {f:this.me.id,i:this.me.id+':'+(++this.n),to,m}; }
  relay(m,to,env){ const e=env||this.wrap(m,to); this.q=this.q.then(async()=>{ if(!this.key) return; const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.key,T.encode(JSON.stringify(e)))),o=new Uint8Array(12+c.length); o.set(iv); o.set(c,12); this.hubs.forEach(h=>h.pub(o)); }).catch(()=>{}); }
  async hear(p){ try{ const o=JSON.parse(D.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:p.slice(0,12)},this.key,p.slice(12)))); this.take(o,false); }catch(e){} }
  // 받은 것: 내 것·두 번 온 것 버리고 나눠 주기
  take(o,direct){
    if(this.dead||!o||typeof o.f!=='string'||o.f===this.me.id||(o.to&&o.to!==this.me.id)||this.seen.has(o.i)) return; this.seen.set(o.i,Date.now()); const m=o.m; let p=this.peers.get(o.f);
    if(m.k==='_hi'){ const nw=!p; if(nw){ if(this.peers.size>=11) return; p={id:o.f,last:0,ping:null}; this.peers.set(o.f,p); this.hello(); } const was=JSON.stringify(p.me); p.me=m.me; p.last=Date.now(); if(nw&&this.me.id<o.f) this.call(p); if(nw||was!==JSON.stringify(m.me)) this.who(null,nw?o.f:null); return; }
    if(m.k==='_by'){ this.drop(o.f); return; } if(!p) return; p.last=Date.now();
    if(m.k==='_pi'){ this.wire(p,{k:'_po',t:m.t}); return; } if(m.k==='_po'){ p.ping=Date.now()-m.t; return; }
    if(m.k==='_rt'){ this.rtc(p,m); return; } this.on(o.f,m,direct);
  }
  // 폰끼리 바로 잇기 시작
  make(p){ let pc; try{ pc=new RTCPeerConnection({iceServers:ICE}); }catch(e){ return null; } p.pc=pc; p.cand=[]; pc.onicecandidate=e=>e.candidate&&this.relay({k:'_rt',c:e.candidate.toJSON()},p.id); pc.ondatachannel=e=>this.chan(p,e.channel); pc.onconnectionstatechange=()=>{ if(['failed','closed'].includes(pc.connectionState)&&p.pc===pc){ p.dc=null; this.who(); if(this.me.id<p.id&&!this.dead) setTimeout(()=>this.peers.get(p.id)===p&&p.pc===pc&&this.call(p),6000); } }; return pc; }
  chan(p,dc){ dc.onopen=()=>{ p.dc=dc; this.who(); }; dc.onclose=()=>{ if(p.dc===dc) p.dc=null; this.who(); }; dc.onmessage=e=>{ try{ this.take(JSON.parse(e.data),true); }catch(x){} }; }
  async call(p){ try{ p.pc&&p.pc.close(); const pc=this.make(p); if(!pc) return; this.chan(p,pc.createDataChannel('g')); await pc.setLocalDescription(await pc.createOffer()); this.relay({k:'_rt',d:pc.localDescription.toJSON()},p.id); }catch(e){} }
  async rtc(p,m){ try{ if(m.d){ if(m.d.type==='offer'){ p.pc&&p.pc.close(); if(!this.make(p)) return; } const pc=p.pc; await pc.setRemoteDescription(m.d); for(const c of p.cand.splice(0)) await pc.addIceCandidate(c); if(m.d.type==='offer'){ await pc.setLocalDescription(await pc.createAnswer()); this.relay({k:'_rt',d:pc.localDescription.toJSON()},p.id); } } else if(m.c&&p.pc){ if(p.pc.remoteDescription) await p.pc.addIceCandidate(m.c); else p.cand.push(m.c); } }catch(e){} }
  wire(p,m,env){ try{ p.dc.send(JSON.stringify(env||this.wrap(m,p.id))); return true; }catch(e){ return false; } }
  // 보내기: 바로 이어진 폰은 바로, 아닌 폰은 중계소로 (번호가 같아 두 번 와도 한 번만 처리)
  send(m,to){ const env=this.wrap(m,to); let miss=false; for(const p of this.peers.values()){ if(to&&p.id!==to) continue; if(!(p.dc&&p.dc.readyState==='open'&&this.wire(p,m,env))) miss=true; } if(miss) this.relay(m,to,env); }
  leave(){ this.relay({k:'_by'}); this.dead=true; clearInterval(this.tick); setTimeout(()=>{ this.hubs.forEach(h=>h.close()); for(const p of this.peers.values()) try{ p.pc&&p.pc.close(); }catch(e){} },400); }
}
