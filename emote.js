/* LaV CAM エモート（表情・全身ポーズ・全身アクション） */
(()=>{
const D=Math.PI/180, S=Math.sin, PI=Math.PI, abs=Math.abs;
const EXPR=['happy','angry','sad','relaxed','surprised','aa','ih','ou','ee','oh','blink','blinkLeft','blinkRight'];
/* 角度は度。腕: z=上げ下げ（左は+で上）、y=前後（左は-で前）。脚: x=-で前に上げる */
const down={leftUpperArm:[0,0,-72],rightUpperArm:[0,0,72],leftLowerArm:[0,-10,0],rightLowerArm:[0,10,0]};
const P=o=>({...down,...o});
const FACE=[
 ['wink','😉','ウインク',{blinkLeft:1,happy:.6}],
 ['smile','😆','大笑い',{happy:1,aa:.7}],
 ['wow','😲','びっくり',{surprised:1,oh:.7}],
 ['cry','🥺','うるうる',{sad:1}],
 ['angry','😤','ぷんぷん',{angry:1,ou:.5}],
 ['relax','😌','うっとり',{relaxed:1,blink:.7}],
 ['kiss','😘','ちゅっ',{blinkRight:1,ou:1,happy:.3}],
 ['sleep','😴','すやすや',{blink:1,relaxed:.6}],
];
const POSE=[
 ['star','⭐','スター',{face:{happy:1,aa:.5},b:P({leftUpperArm:[0,0,38],rightUpperArm:[0,0,-38],leftUpperLeg:[0,0,13],rightUpperLeg:[0,0,-13],head:[0,0,7]})}],
 ['idol','💖','きゅるん',{face:{blinkLeft:1,happy:.8},b:P({leftUpperArm:[0,-35,-58],leftLowerArm:[0,-135,0],rightUpperArm:[0,35,58],rightLowerArm:[0,135,0],spine:[6,0,6],head:[0,0,12],leftLowerLeg:[70,0,0]})}],
 ['model','💃','モデル立ち',{face:{relaxed:.8},b:P({rightUpperArm:[0,0,45],rightLowerArm:[0,0,-105],hips:[0,0,6],spine:[0,0,-9],head:[0,-12,-6],leftUpperLeg:[0,0,9]})}],
 ['point','👉','指さし',{face:{happy:.7},b:P({rightUpperArm:[0,82,10],rightLowerArm:[0,4,0],chest:[0,8,0],leftUpperArm:[0,0,-42],leftLowerArm:[0,0,100]})}],
 ['shy','🙈','てれ',{face:{happy:.5,blink:.6},b:P({leftUpperArm:[0,-55,-45],leftLowerArm:[0,-130,0],rightUpperArm:[0,55,45],rightLowerArm:[0,130,0],head:[14,0,-9],spine:[8,0,0],leftUpperLeg:[0,0,-3],rightUpperLeg:[0,0,3]})}],
];
/* アクション: t=経過秒、返り値 {b:骨の角度, y:ジャンプ, yaw:回転, drop:しゃがみ, face} */
const ACT=[
 ['jump','🤸','ジャンプ',2.2,t=>{const c=(t%.73)/.73, up=S(PI*c); return {y:up*.18, drop:(1-up)*.05, face:{happy:1,aa:.6},
   b:P({leftUpperArm:[0,0,-40+up*105],rightUpperArm:[0,0,40-up*105],leftLowerLeg:[up*55,0,0],rightLowerLeg:[up*55,0,0]})};}],
 ['spin','🌀','くるりん',1.8,t=>{const k=Math.min(1,t/1.5), e=k*k*(3-2*k); return {yaw:e*720, y:S(PI*k)*.08, face:{happy:1},
   b:P({leftUpperArm:[0,0,-20],rightUpperArm:[0,0,20],head:[0,0,6]})};}],
 ['cheer','📣','コール',3,t=>{const s=S(t*PI*2*175/60/2); return {drop:abs(s)*.035, face:{happy:.8,aa:.4+.4*abs(s)},
   b:P({rightUpperArm:[0,20,-45-s*28],rightLowerArm:[0,0,-35-s*30],leftUpperArm:[0,-30,-55],leftLowerArm:[0,-100,0],spine:[s*4,0,0]})};}],
 ['penlight','🪄','ペンライト',6,t=>{const s=S(t*PI*1.46); return {face:{happy:1}, wand:s,
   b:P({rightUpperArm:[0,68,32+s*6],rightLowerArm:[0,0,-80+s*30],leftUpperArm:[0,0,-72],head:[s*3,0,0]})};}],
 ['clap','👏','拍手',2.4,(t,id)=>{const s=abs(S(t*PI*3)), a=({chika:52,fuka:49,konomi:48,mitsuki:52,nagisa:52}[id]||50), b=a-10; /* 手が重ならない開き具合 */ return {face:{happy:1},
   b:P({leftUpperArm:[0,-a-s*8,-42],rightUpperArm:[0,a+s*8,42],leftLowerArm:[0,-b-s*8,0],rightLowerArm:[0,b+s*8,0],head:[0,0,S(t*5)*6]})};}],
 ['bow','🙇','おじぎ',2.6,t=>{const k=Math.min(1,t/.6,Math.max(0,(2.4-t)/.6)); return {face:{relaxed:.8,blink:k},
   b:P({spine:[30*k,0,0],chest:[20*k,0,0],head:[10*k,0,0],leftUpperArm:[0,-14*k,-76],rightUpperArm:[0,14*k,76]})};}],
 /* キック: 膝を曲げて上げる → 一気に伸ばす → 曲げて戻す → 下ろす */
 ['kick','🦵','キック',2.3,t=>{
   const K=[[0,0,0],[.5,-62,112],[.65,-62,112],[.82,-86,4],[1.3,-86,4],[1.6,-62,112],[2.05,0,0]]; /* 秒, 太もも, 膝 */
   let i=0; while(i<K.length-2&&t>K[i+1][0]) i++;
   const A=K[i], B=K[i+1], u=Math.min(1,Math.max(0,(t-A[0])/(B[0]-A[0]))), e=u*u*(3-2*u);
   const hip=A[1]+(B[1]-A[1])*e, knee=A[2]+(B[2]-A[2])*e, k=Math.min(1,-hip/62);
   return {face:{happy:.8,aa:t>.65&&t<1.4?.8:.2},
   b:P({rightUpperLeg:[hip,0,0],rightLowerLeg:[knee,0,0],rightFoot:[18*k,0,0],spine:[-10*k,0,0],leftUpperArm:[0,0,-72+80*k],rightUpperArm:[0,0,72-80*k]})};}],
 ['heart','🫶','ハート投げ',2.4,t=>{const k=Math.min(1,Math.max(0,(t-.8)/.35)); return {y:S(PI*k)*.08, face:{blinkRight:k,happy:.8,ou:1-k},
   b:P({leftUpperArm:[0,-40-45*k,-58+40*k],leftLowerArm:[0,-130+112*k,0],rightUpperArm:[0,40+45*k,58-40*k],rightLowerArm:[0,130-112*k,0],head:[0,0,9]})};}, {at:.9,type:'heart'}],
];
const st=new WeakMap();
const E={all:false,ctx:null};
function info(o){
  let s=st.get(o); if(s&&s.vrm===o.vrm) return s;
  if(s&&s.wand) o.root.remove(s.wand);
  const h=o.vrm.humanoid, hips=h.getNormalizedBoneNode('hips');
  s={vrm:o.vrm,h,hips,rest:hips.position.y,v0:o.vrm.meta&&o.vrm.meta.metaVersion==='0',w:0,cur:null,pose:null,used:new Set(),face:null,fw:0,dropped:false};
  st.set(o,s); return s;
}
function tube(o,r,y0,y1,color,opacity){
  const sh=o.shadow, pos=[], idx=[], N=14;
  let G=sh.geometry.constructor; while(Object.getPrototypeOf(G.prototype).setAttribute) G=Object.getPrototypeOf(G.prototype).constructor;
  [[y0,0],[y0,r],[y1,r],[y1+r*.8,0]].forEach(([y,w])=>{for(let i=0;i<N;i++){const a=i/N*PI*2; pos.push(Math.cos(a)*w,y,Math.sin(a)*w);}});
  for(let j=0;j<3;j++)for(let i=0;i<N;i++){const p=j*N+i,q=j*N+(i+1)%N; idx.push(p,p+N,q,q,p+N,q+N);}
  const g=new G(); g.setAttribute('position',new sh.geometry.attributes.position.constructor(new Float32Array(pos),3)); g.setIndex(idx);
  return new sh.constructor(g,new sh.material.constructor({color,transparent:opacity<1,opacity,depthWrite:opacity===1,toneMapped:false,side:2}));
}
function makeWand(o){
  const color=(o.def&&o.def.color)||'#ff5fa2', w=tube(o,.014,-.07,.05,'#e8e8f0',1);
  w.add(tube(o,.017,.05,.36,color,1), tube(o,.032,.05,.38,color,.3), tube(o,.009,.06,.35,'#ffffff',.7));
  return w;
}
function wand(o,s,swing){
  if(swing===null){ if(s.wand) s.wand.visible=false; return; }
  if(!s.wand){ s.wand=makeWand(o); o.root.add(s.wand); }
  s.h.update();
  const a=s.h.getRawBoneNode('rightHand'), b=s.h.getRawBoneNode('rightMiddleProximal')||a;
  const p=a.getWorldPosition(o.root.position.clone()), q=b.getWorldPosition(o.root.position.clone());
  o.root.updateWorldMatrix(true,false); s.wand.position.copy(o.root.worldToLocal(p.lerp(q,.8)));
  s.wand.rotation.set(.2+swing*.55,0,0); s.wand.visible=true;
}
function targets(){ const c=E.ctx; if(!c) return []; const l=c.members(); return E.all?l:l.filter(o=>o===c.active()).slice(0,1); }
function play(kind,id){
  const list=targets(); if(!list.length) return E.ctx&&E.ctx.toast('先にメンバーを呼び出してください');
  list.forEach(o=>{
    const s=info(o);
    if(kind==='face') s.face=s.face===id?null:id;
    else if(kind==='pose'){ s.cur=null; s.pose=s.pose===id?null:id; }
    else { s.pose=null; s.cur={id,t:0,fired:false}; }
  });
  mark();
}
function run(kind,id,list){ list.forEach(o=>{ if(!o.vrm) return; const s=info(o); if(kind==='pose'){s.cur=null;s.pose=id;} else {s.pose=null;s.cur={id,t:0,fired:false};} }); mark(); }
function reset(){ (E.ctx?E.ctx.members():[]).forEach(o=>{const s=info(o); s.cur=s.pose=s.face=null;}); mark(); }
E.apply=(o,dt)=>{
  if(!o.vrm) return; const s=info(o);
  const pose=s.pose&&POSE.find(x=>x[0]===s.pose)[3], act=s.cur&&ACT.find(x=>x[0]===s.cur.id);
  let f=null, face=null;
  if(act){ s.cur.t+=dt; f=act[4](s.cur.t,o.id); face=f.face;
    if(act[5]&&!s.cur.fired&&s.cur.t>=act[5].at){ s.cur.fired=true; const p=o.root.getWorldPosition(E.ctx.camera.position.clone());
      E.ctx.fx.burst(act[5].type,p.x,p.y+1.35,p.z+.3,40); }
    if(s.cur.t>=act[3]){ s.cur=null; mark(); } }
  else if(pose){ f=pose; face=pose.face; }
  if(f) s.last=f;
  s.w+=((f?1:0)-s.w)*(1-Math.exp(-(f?14:9)*dt));
  if(s.face) face=FACE.find(x=>x[0]===s.face)[3];
  if(s.w>.002&&s.last){
    const L=s.last, w=s.w, sign=s.v0?-1:1;
    const names=new Set([...Object.keys(L.b),'hips','spine','chest','head','leftUpperLeg','rightUpperLeg','leftLowerLeg','rightLowerLeg','leftFoot','rightFoot','leftShoulder','rightShoulder','leftHand','rightHand']);
    names.forEach(n=>{
      const node=s.h.getNormalizedBoneNode(n); if(!node) return;
      const a=L.b[n]||[0,0,0], cx=Math.cos(a[0]*D/2), sx=S(a[0]*D/2), cy=Math.cos(a[1]*D/2), sy=S(a[1]*D/2), cz=Math.cos(a[2]*D/2), sz=S(a[2]*D/2);
      /* q = qy * qz * qx */
      const x=cy*cz*sx+sy*sz*cx, y=sy*cz*cx+cy*sz*sx, z=cy*sz*cx-sy*cz*sx, q=cy*cz*cx-sy*sz*sx;
      const t=node.quaternion.clone().set(sign*x,y,sign*z,q);
      if(n==='hips'&&L.yaw){ const yq=t.clone().set(0,S(L.yaw*D/2),0,Math.cos(L.yaw*D/2)); t.premultiply(yq); }
      node.quaternion.slerp(t,w); s.used.add(n);
    });
    o.root.position.y+=(L.y||0)*w; o.shadow.position.y=.002-(L.y||0)*w;
    if(L.drop){ s.hips.position.y=s.rest*(1-L.drop*w*1.0); s.dropped=true; }
    else if(s.dropped){ s.hips.position.y=s.rest; s.dropped=false; }
  }else if(s.used.size){
    s.used.forEach(n=>{const node=s.h.getNormalizedBoneNode(n); node&&node.quaternion.identity();}); s.used.clear();
    s.hips.position.y=s.rest; o.shadow.position.y=.002; s.dropped=false; s.w=0;
  }
  wand(o,s,s.cur&&f&&f.wand!==undefined?f.wand:null);
  const em=o.vrm.expressionManager;
  if(em){
    if(face){ EXPR.forEach(e=>em.setValue(e,face[e]||0)); s.faced=true; }
    else if(s.faced){ EXPR.forEach(e=>em.setValue(e,0)); s.faced=false; }
  }
};
function mark(){
  const o=targets()[0], s=o&&info(o);
  document.querySelectorAll('#panel-emote .chip[data-k]').forEach(b=>{
    const k=b.dataset.k, id=b.dataset.id;
    b.classList.toggle('on', k==='all'?E.all: !!s&&(k==='face'?s.face===id:k==='pose'?s.pose===id:k==='act'?!!s.cur&&s.cur.id===id:false));
  });
}
function chip(box,k,id,emoji,name,fn){
  const b=document.createElement('button'); b.className='chip'; b.dataset.k=k; b.dataset.id=id;
  b.innerHTML=`<span class="em">${emoji}</span><span>${name}</span>`; b.onclick=fn; box.appendChild(b); return b;
}
const box=document.querySelector('#panel-emote');
chip(box,'all','all','👥','全員で',()=>{E.all=!E.all; mark();});
chip(box,'reset','reset','↺','もどす',reset);
ACT.forEach(a=>chip(box,'act',a[0],a[1],a[2],()=>play('act',a[0])));
POSE.forEach(a=>chip(box,'pose',a[0],a[1],a[2],()=>play('pose',a[0])));
FACE.forEach(a=>chip(box,'face',a[0],a[1],a[2],()=>play('face',a[0])));
E.ids={act:ACT.map(a=>a[0]),pose:POSE.map(a=>a[0]),face:FACE.map(a=>a[0])};
E.run=run; E.reset=reset; E.define=(id,d)=>POSE.push([id,'','',d]);
window.LavEmote=E;
})();
