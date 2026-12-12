/* LaV CAM ダンス再生（モーション+表情） */
(()=>{
const EXPR=['happy','angry','sad','relaxed','surprised','aa','ih','ou','ee','oh','blink','blinkLeft','blinkRight'];
let meta=null, ctx=null, clock=0, last=0, adjust=0, cx=0, frameT=null, prevT=0;
const data={}, state=new WeakMap();
const D={on:false};
async function load(id){
  if(data[id]!==undefined) return;
  data[id]=null;
  try{
    const r=await fetch(`dance/${id}.bin`); if(!r.ok) throw 0;
    const b=await r.arrayBuffer(), stride=meta.bones.length*3+3;
    data[id]={m:new Int16Array(b,0,meta.frames*stride), f:new Uint8Array(b,meta.frames*stride*2), stride};
  }catch(e){ delete data[id]; ctx&&ctx.toast('ダンスデータを読み込めませんでした'); }
}
D.toggle=async c=>{
  ctx=c;
  if(D.on){ D.on=false; ctx.music.pause(); c.members().forEach(restore); c.layout(true); c.refresh(); return; }
  if(!c.members().length) return c.toast('先にメンバーを呼び出してください');
  try{ meta=meta||await (await fetch('dance/meta.json')).json(); }catch(e){ return c.toast('ダンスデータを読み込めませんでした'); }
  await Promise.all(c.members().map(m=>load(m.id)));
  D.on=true; clock=0; cx=null; last=performance.now();
  if(c.music.tracks.length){
    try{ if(c.music.index<0) await c.music.select(0,false); c.music.el.currentTime=0; await c.music.play(); }catch(e){ c.toast('曲を再生できませんでした'); }
  }else c.toast('曲がないので、無音で踊ります');
  c.refresh();
};
D.nudge=s=>{ adjust=Math.round((adjust+s)*10)/10; ctx&&ctx.toast(`動きのタイミング ${adjust>0?'+':''}${adjust.toFixed(1)}秒`); };
function time(){
  const now=performance.now(), dt=Math.min((now-last)/1000,.1); last=now;
  const el=ctx.music.index>=0?ctx.music.el:null;
  if(el){ clock=el.currentTime; } else clock=(clock+dt)%(meta.frames/meta.fps);
  return Math.max(0,Math.min(clock+adjust,(meta.frames-1)/meta.fps));
}
function restore(o){
  const s=state.get(o); if(!s||!o.vrm) return;
  s.nodes.forEach(n=>n&&n.quaternion.identity()); if(s.hips) s.hips.position.copy(s.rest);
  o.vrm.expressionManager&&EXPR.forEach(e=>o.vrm.expressionManager.setValue(e,0));
  state.delete(o);
}
/* 毎フレーム、各メンバーの vrm.update の直前に呼ぶ */
D.apply=(o,cam,view,aspect,ar)=>{
  if(!D.on||!o.vrm) return;
  const d=data[o.id]; if(!d){ d===undefined&&load(o.id); return; }
  const list=ctx.members(), t=time(), fi=t*meta.fps, a=Math.floor(fi), b=Math.min(a+1,meta.frames-1), w=fi-a;
  let s=state.get(o);
  if(!s){
    const h=o.vrm.humanoid, nodes=meta.bones.map(n=>h.getNormalizedBoneNode(n)), hips=h.getNormalizedBoneNode('hips');
    s={nodes,hips,rest:hips.position.clone(),v0:o.vrm.meta&&o.vrm.meta.metaVersion==='0',t};
    state.set(o,s);
  }
  const m=d.m, A=a*d.stride, B=b*d.stride, k=1/32767;
  s.nodes.forEach((n,i)=>{
    if(!n) return;
    const q=j=>{ const x=m[j]*k,y=m[j+1]*k,z=m[j+2]*k; return [x,y,z,Math.sqrt(Math.max(0,1-x*x-y*y-z*z))]; };
    const p=q(A+i*3), r=q(B+i*3), sg=p[0]*r[0]+p[1]*r[1]+p[2]*r[2]+p[3]*r[3]<0?-1:1;
    const v=p.map((x,j)=>x*(1-w)+r[j]*sg*w), l=Math.hypot(...v)||1, f=s.v0?-1:1;
    n.quaternion.set(f*v[0]/l, v[1]/l, f*v[2]/l, v[3]/l);
  });
  const H=meta.bones.length*3, pos=i=>(m[A+H+i]*(1-w)+m[B+H+i]*w)/1000;
  s.hips.position.y=s.rest.y*(1+pos(1));
  /* 並び中心を追いかけて、全員が画面に入るようにする */
  if(o===list[0]){
    const xs=list.filter(x=>data[x.id]).map(x=>{const e=data[x.id];return e.m[a*e.stride+H]/1000;});
    const mid=(Math.max(...xs)+Math.min(...xs))/2;
    cx=cx===null?mid:cx+(mid-cx)*.04;
    if(!ar){ const tan=Math.tan(28*Math.PI/360), half=Math.max(.6,...xs.map(x=>Math.abs(x-cx)+.4));
      /* 下の操作欄に足が隠れないように画角を決める */
      const f=Math.min(.5,(document.querySelector('#dock')?.offsetHeight||0)/innerHeight);
      view.z=Math.max(1.75/(1-f-.1)/(2*tan), half/(aspect*tan)); view.y=2*view.z*tan*(.5-f); }
  }
  o.root.position.set(pos(0)-(cx||0), o.root.position.y*0, pos(2)); o.root.rotation.y=0;
  if(Math.abs(t-s.t)>.5) o.vrm.springBoneManager&&o.vrm.springBoneManager.reset();
  s.t=t;
  const em=o.vrm.expressionManager;
  if(em){
    EXPR.forEach(e=>em.setValue(e,0));
    const F=meta.face.length, v={}; meta.face.forEach((e,i)=>v[e]=(d.f[a*F+i]*(1-w)+d.f[b*F+i]*w)/255);
    meta.face.forEach(e=>em.setValue(e, e.startsWith('blink')?v[e]*(1-v.happy): e==='happy'?v[e]*.8:v[e]));
  }
};
window.LavDance=D;
})();
