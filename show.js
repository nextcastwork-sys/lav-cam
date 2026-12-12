/* LaV CAM おまかせ演出 と 推しおみくじ */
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

/* ---- 推しおみくじ ---- */
const LUCK=['超大吉','大吉','中吉','吉'];
const WORDS=[
 '緊張しても大丈夫。最初の一歩を踏み出せたことが、もうすごいよ。',
 '今日のあなたの笑顔、まわりを明るくするよ。まずは一回、ニッコリ！',
 'うまくできない日は、伸びる前の日。あせらずいこう。',
 '気になることは聞いてみよう。質問した人から、道がひらくよ。',
 '好きなことを好きと言える人は、強い。その気持ちを大事にしてね。',
 '一人じゃないよ。隣の人に声をかけると、いいことがあるかも。',
 '昨日より1ミリ進めたら、今日は成功！',
 'あなたの「やってみたい」を、わたしは応援してる。',
];
const ACTION=[['jump','ジャンプ'],['heart','ハート投げ'],['spin','くるりん'],['clap','拍手'],['cheer','コール']];
const style=document.createElement('style');
style.textContent=`#kuji{position:fixed;inset:0;z-index:20;display:none;align-items:center;justify-content:center;background:rgba(10,4,24,.72);padding:20px}
#kuji .card{width:100%;max-width:320px;background:#fff;color:#2b1b3d;border-radius:22px;padding:20px;text-align:center;border:6px solid var(--c,#ff5fa2)}
#kuji .luck{font-size:30px;font-weight:800;color:var(--c,#ff5fa2)}
#kuji img{display:block;margin:8px auto;max-width:90%;max-height:90px}
#kuji .who{font-size:20px;font-weight:700}
#kuji .card p{margin:12px 0;line-height:1.7;font-size:15px;color:#2b1b3d;text-shadow:none;opacity:1}
#kuji small{display:block;color:#6b5b7d;margin-bottom:10px}
#kuji button{display:block;width:100%;margin-top:8px;padding:12px;border-radius:999px;border:0;font-weight:700;font-size:15px;background:#eee7f4;color:#2b1b3d}
#kuji button.main{background:#e8468c;color:#fff}`;
document.head.appendChild(style);
const box=document.createElement('div'); box.id='kuji'; box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); document.body.appendChild(box);
let timer=0;
const close=()=>{clearInterval(timer); box.style.display='none';};
box.onclick=e=>{if(e.target===box) close();};
function draw(){
  clearInterval(timer); box.style.display='flex';
  const all=app().members; let i=0;
  box.innerHTML='<div class="card"><div class="luck">？</div><div class="who"></div></div>';
  const who=box.querySelector('.who'), card=box.querySelector('.card');
  timer=setInterval(()=>{ const m=all[i%all.length]; who.textContent=m.def.name; card.style.setProperty('--c',m.def.color); if(++i>12){clearInterval(timer); result(pick(all));} },100);
}
function result(m){
  const [id,label]=pick(ACTION);
  box.innerHTML=`<div class="card" style="--c:${m.def.color}"><div class="luck">${pick(LUCK)}</div><img src="logo/${m.id}.png" alt=""><div class="who">${m.def.name}</div><p>${pick(WORDS)}</p><small>ラッキーアクション：${label}</small></div>`;
  const card=box.firstChild, add=(text,cls,fn)=>{const b=document.createElement('button'); b.textContent=text; b.className=cls; b.onclick=fn; card.appendChild(b);};
  if(m.available) add(`${m.def.name}と撮る`,'main',async()=>{ close(); if(!m.inScene) await app().addToScene(m,true); if(!m.inScene) return;
    app().setActive(m); if(window.LavEmote) setTimeout(()=>LavEmote.run('act',id,[m]),600); });
  else { const s=document.createElement('small'); s.textContent=`${m.def.name}のVRMを読み込むと、一緒に撮れます`; card.appendChild(s); }
  add('もう一回ひく','',draw); add('とじる','',close);
}
chip(document.querySelector('#panel-kuji'),'🔮','おみくじをひく',draw);
window.LavShow=Show;
})();
