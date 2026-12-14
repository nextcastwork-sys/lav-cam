/* LaV CAM ファン向けの演出 */
(()=>{
const app=()=>window.__chika, rnd=(a,b)=>a+Math.random()*(b-a);
const inScene=()=>app().members.filter(m=>m.inScene&&m.vrm);
const dancing=()=>!!(window.LavDance&&LavDance.on);
let timers=[];
const later=(ms,fn)=>timers.push(setTimeout(fn,ms));
const clear=()=>{timers.forEach(clearTimeout); timers=[];};
/* 出演中メンバーの中心の位置 */
function center(list){
  const v=list[0].root.position.clone(), s={x:0,y:0,z:0};
  list.forEach(m=>{m.root.getWorldPosition(v); s.x+=v.x; s.y+=v.y; s.z+=v.z;});
  return {x:s.x/list.length, y:s.y/list.length, z:s.z/list.length};
}
function start(needStill,fn){
  const list=inScene();
  if(!list.length) return app().toast('先にメンバーを呼び出してください');
  if(needStill&&dancing()) return app().toast('ダンスを止めてから使ってください');
  clear(); fn(list,center(list));
}
const burst=(type,x,y,z,n)=>app().fx.burst(type,x,y,z,window.LavStage&&LavStage.calm?Math.ceil(n/2):n);
const SHOWS=[
 ['turns','💌','順番にファンサ',()=>start(true,list=>list.forEach((m,i)=>later(i*1800,()=>{ if(m.inScene) app().startFansa(m); })))],
 ['wave','🌊','ウェーブ',()=>start(true,list=>{
   const order=list.slice().sort((a,b)=>a.root.position.x-b.root.position.x);
   [0,1].forEach(r=>order.forEach((m,i)=>later(r*1900+i*260,()=>{ if(!m.inScene) return; LavEmote.run('act','jump',[m]); const p=center([m]); burst('sparkle',p.x,p.y+1.5,p.z+.2,14); })));
 })],
 ['penl','🪄','みんなでペンライト',()=>start(true,list=>LavEmote.run('act','penlight',list))],
 ['shower','💗','ハートシャワー',()=>start(false,(list,c)=>{ for(let i=0;i<20;i++) later(i*220,()=>burst('heart',c.x+rnd(-.9,.9),c.y+rnd(1.7,2.2),c.z+.3,9)); })],
 ['cannon','🎉','紙吹雪キャノン',()=>start(false,(list,c)=>[0,500,1000].forEach(d=>later(d,()=>[-.8,.8].forEach(x=>burst('confetti',c.x+x,c.y+.4,c.z+.3,45)))))],
 ['hanabi','🎆','花火',()=>start(false,(list,c)=>{ for(let i=0;i<10;i++) later(i*380,()=>{ const x=c.x+rnd(-.8,.8), y=c.y+rnd(1.5,2.3); burst('sparkle',x,y,c.z-.2,45); burst(i%2?'diamond':'heart',x,y,c.z-.2,18); }); })],
];
/* ステージの項目は「ライブ」にまとめて表示する（ライブ画面は作り直されるので、そのたびに差し込む） */
const stage=document.querySelector('#panel-stage'); stage.className=''; stage.style.display='contents';
window.LiveExtra=n=>n.insertBefore(stage,n.querySelector('[data-id=add]'));
window.LiveExtra(document.querySelector('#panel-live'));
const box=document.querySelector('#panel-fan');
SHOWS.forEach(([id,emoji,name,fn])=>{const b=document.createElement('button'); b.className='chip'; b.dataset.id=id; b.innerHTML=`<span class="em">${emoji}</span><span>${name}</span>`; b.onclick=fn; box.appendChild(b);});
})();
