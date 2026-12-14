/* LaV CAM おまかせ演出 */
(()=>{
const app=()=>window.__chika, pick=a=>a[Math.floor(Math.random()*a.length)];
const inScene=()=>app().members.filter(m=>m.inScene&&m.vrm);
const chip=(box,emoji,name,fn)=>{const b=document.createElement('button'); b.className='chip'; b.innerHTML=`<span class="em">${emoji}</span><span>${name}</span>`; b.onclick=fn; box.appendChild(b); return b;};

/* ---- おまかせ演出 ---- */
const Show={on:false};
let t=0, seg=-1, shot=null, cur={z:1,x:0,y:0}, used=false, before=null, btn, v=null;
const calm=()=>!!(window.LavStage&&LavStage.calm);
function nextShot(list){
  const n=seg%4; /* 全体 → 寄り → 全体 → 顔アップ */
  if(n===0||n===2||!list.length) return {z:n===2?1.12:1};
  if(n===1) return {z:1.3, who:list, lift:-.25};
  return {z:list.length>2?1.9:1.6, who:[pick(list)], lift:0};
}
function act(){
  if(!window.LavEmote||(window.LavDance&&LavDance.on)) return; /* ダンス中は振り付けを優先 */
  const ids=LavEmote.ids, r=Math.random();
  LavEmote.run(r<.65?'act':'pose', pick(r<.65?ids.act:ids.pose), inScene());
}
function focus(camera,who,lift){
  let x=0,y=0,n=0;
  who.forEach(m=>{const h=m.vrm.humanoid.getRawBoneNode('head'); if(!h) return; v=v||camera.position.clone(); h.getWorldPosition(v); v.y+=lift; v.project(camera); x+=(v.x+1)/2; y+=(1-v.y)/2; n++;});
  return n?[x/n,y/n]:[.5,.5];
}
Show.frame=(dt,camera,song,realBg)=>{
  if(!Show.on){
    if(used){ camera.zoom=1; camera.clearViewOffset(); camera.updateProjectionMatrix(); used=false; cur={z:1,x:0,y:0}; }
    return;
  }
  t+=dt;
  const len=16*60/175*(calm()?2:1), time=song!=null?song:t, s=Math.floor(time/len);
  const list=inScene();
  if(s!==seg){ seg=s; shot=nextShot(list); act();
    if(window.LavStage&&!calm()&&s%4===0) LavStage.set(['live','cute','night'][(s/4)%3]); }
  camera.zoom=1; camera.clearViewOffset(); camera.updateProjectionMatrix(); used=true;
  if(realBg) return; /* カメラ映像が背景のときは、人物だけが拡大してずれるので寄らない */
  let z=shot.z, x=0, y=0;
  if(shot.who){ const who=shot.who.filter(m=>list.includes(m)); if(who.length){ camera.updateMatrixWorld(); const p=focus(camera,who,shot.lift);
      x=.5+(p[0]-.5)*z-.5; y=.5+(p[1]-.5)*z-.36; } }
  const k=1-Math.exp(-(calm()?1.5:3)*dt);
  cur.z+=(z-cur.z)*k; cur.x+=(x-cur.x)*k; cur.y+=(y-cur.y)*k;
  camera.zoom=cur.z; camera.setViewOffset(1,1,cur.x,cur.y,1,1); /* 内部で投影を更新する */
};
Show.toggle=()=>{
  if(!Show.on){
    if(!inScene().length) return app().toast('先にメンバーを呼び出してください');
    before=window.LavStage?LavStage.theme:null; if(window.LavStage&&!LavStage.theme) LavStage.set('live');
    Show.on=true; t=0; seg=-1;
    app().toast(app().music.playing?'おまかせ演出を始めます':'おまかせ演出を始めます（曲を流すとテンポに合います）');
  }else{ Show.on=false; if(window.LavStage) LavStage.set(before); if(window.LavEmote) LavEmote.reset(); }
  btn.classList.toggle('on',Show.on);
};
btn=chip(document.querySelector('#panel-stage'),'🎬','おまかせ演出',Show.toggle);
document.querySelector('#panel-stage').prepend(btn);

window.LavShow=Show;
})();
