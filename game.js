/* LaV CAM ミニゲーム：じゃんけん と あっち向いてほい */
(()=>{
const app=()=>window.__chika, pick=a=>a[Math.floor(Math.random()*a.length)];
const HANDS={gu:['✊','グー'],choki:['✌️','チョキ'],pa:['✋','パー']}, BEATS={gu:'choki',choki:'pa',pa:'gu'};
const DIRS={up:['⬆️','👆','上'],left:['⬅️','👈','左'],right:['➡️','👉','右'],down:['⬇️','👇','下']};
/* ---- 手と顔の形（画面から見た向き） ---- */
const downL={leftUpperArm:[0,0,-72],leftLowerArm:[0,-10,0]}, downR={rightUpperArm:[0,0,72],rightLowerArm:[0,10,0]};
function fingers(open){
  const b={};
  ['Index','Middle','Ring','Little'].forEach(f=>{ const c=open.includes(f)?0:80; ['Proximal','Intermediate','Distal'].forEach(j=>b['right'+f+j]=[0,0,c]); });
  if(open.includes('spread')){ b.rightIndexProximal=[0,-10,0]; b.rightMiddleProximal=[0,10,0]; }
  const t=open.includes('Thumb')?0:35; ['Metacarpal','Proximal','Distal'].forEach(j=>b['rightThumb'+j]=[0,t,0]);
  return b;
}
const hand=o=>({...downL,rightUpperArm:[0,35,55],rightLowerArm:[0,15,-125],rightHand:[-90,0,0],head:[0,0,6],...fingers(o)});
const POSES={
  gu:{face:{happy:.6},b:hand([])}, choki:{face:{happy:.6},b:hand(['Index','Middle','spread'])}, pa:{face:{happy:.6},b:hand(['Index','Middle','Ring','Little','Thumb'])},
  ready:{face:{happy:.4},b:hand([])},
  p_up:{face:{aa:.6},b:{...downL,...fingers(['Index']),rightUpperArm:[0,25,-72],rightLowerArm:[0,0,-8]}},
  p_down:{face:{aa:.6},b:{...downL,...fingers(['Index']),rightUpperArm:[0,72,48],rightLowerArm:[0,5,0]}},
  p_left:{face:{aa:.6},b:{...downL,...fingers(['Index']),rightUpperArm:[0,30,4],rightLowerArm:[0,0,0]}},
  p_right:{face:{aa:.6},b:{...downR,leftUpperArm:[0,-30,-4],leftLowerArm:[0,0,0]}},
  h_up:{face:{surprised:.5},b:{...downL,...downR,neck:[-10,0,0],head:[-24,0,0]}},
  h_down:{face:{relaxed:.5},b:{...downL,...downR,neck:[10,0,0],head:[24,0,0]}},
  h_left:{face:{surprised:.5},b:{...downL,...downR,neck:[0,-15,0],head:[0,-35,0]}},
  h_right:{face:{surprised:.5},b:{...downL,...downR,neck:[0,15,0],head:[0,35,0]}},
};
Object.entries(POSES).forEach(([k,v])=>LavEmote.define('g_'+k,v));

const style=document.createElement('style');
style.textContent=`#panel-game.active,#panel-game.on{overflow:visible}
#gbox{display:flex;flex-direction:column;gap:4px;width:100%;align-items:center;color:#fff}
#gbox .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#gbox button{border:1px solid rgba(255,255,255,.25);background:rgba(40,20,60,.85);color:#fff;border-radius:16px;padding:5px 10px;font-weight:700;font-size:13px;min-width:60px;line-height:1.3}
#gbox button .gi{display:block;font-size:20px;line-height:1.2}
#gbox .msg{font-size:14px;font-weight:700;text-align:center;text-shadow:0 1px 4px #000}
#gsign{position:fixed;left:0;right:0;top:45%;z-index:4;text-align:center;pointer-events:none;color:#fff;font-weight:800;text-shadow:0 2px 8px #000}
#gsign .call{font-size:28px}#gsign .hand{font-size:64px;line-height:1.1}`;
document.head.appendChild(style);
const panel=document.querySelector('#panel-game'), box=document.createElement('div'); box.id='gbox'; panel.appendChild(box);
const sign=document.createElement('div'); sign.id='gsign'; sign.setAttribute('aria-live','polite'); document.body.appendChild(sign);
let token=0, mode=null, me=null, score={win:0,lose:0,draw:0};
const say=(call,h)=>{sign.innerHTML=call?`<div class="call">${call}</div>${h?`<div class="hand">${h}</div>`:''}`:'';};
const later=(ms,fn)=>{const t=token; setTimeout(()=>{ if(t===token) fn(); },ms);};
const pose=id=>LavEmote.run('pose',id&&'g_'+id,[me]);
const act=id=>LavEmote.run('act',id,[me]);
function ui(msg,buttons){
  box.innerHTML='';
  const m=document.createElement('div'); m.className='msg'; m.textContent=msg; box.appendChild(m);
  const row=document.createElement('div'); row.className='row'; box.appendChild(row);
  buttons.forEach(([icon,label,fn])=>{const b=document.createElement('button'); b.innerHTML=icon?`<span class="gi">${icon}</span>${label}`:label; b.onclick=fn; row.appendChild(b);});
}
function stop(){ token++; say(''); if(me){ pose(null); me=null; } mode=null; menu(); }
function menu(){ ui('メンバーと遊ぼう',[['✊','じゃんけん',()=>start('janken')],['👉','あっち向いてほい',()=>start('hoi')]]); }
function start(m){
  const st=app().state, list=app().members.filter(x=>x.inScene&&x.vrm);
  if(!list.length) return app().toast('先にメンバーを呼び出してください');
  if(window.LavDance&&LavDance.on) return app().toast('ダンスを止めてから遊んでね');
  if(window.LavShow&&LavShow.on) LavShow.toggle();
  token++; LavEmote.reset(); me=list.includes(st.active)?st.active:list[0]; mode=m; score={win:0,lose:0,draw:0}; round();
}
const scoreText=()=>`${score.win}勝 ${score.lose}敗${mode==='janken'?` ${score.draw}分`:''}`;
const quit=['','やめる',()=>stop()];
function round(aiko){
  token++; pose('ready'); say(aiko?'あいこで…':'最初はグー！','✊');
  ui('…',[quit]);
  later(900,()=>{ say(aiko?'あいこで…':'じゃん・けん…','❔');
    ui(`${me.def.name}と勝負！ 手をえらんでね（${scoreText()}）`,[...Object.entries(HANDS).map(([id,[e,n]])=>[e,n,()=>throwHand(id)]),quit]); });
}
function throwHand(you){
  token++; const cpu=pick(Object.keys(HANDS));   /* 押した手を見ずに選ぶ（公平） */
  const r=you===cpu?'draw':BEATS[you]===cpu?'win':'lose';
  pose(cpu); say('ぽん！',HANDS[cpu][0]);
  const who=`あなた${HANDS[you][0]}　${me.def.name}${HANDS[cpu][0]}`;
  if(r==='draw'){ if(mode==='janken') score.draw++; ui(`${who}　あいこ！`,[quit]); return later(1300,()=>round(true)); }
  if(mode==='janken'){
    score[r]++; ui(`${who}　${r==='win'?'あなたの勝ち！':me.def.name+'の勝ち！'}（${scoreText()}）`,[quit]);
    later(1400,()=>{ say(r==='win'?'やったね！':'ざんねん！'); pose(null); act(r==='win'?'clap':'jump');
      ui(scoreText(),[['🔁','もう一回',()=>round()],quit]); });
  }else{ ui(`${who}　${r==='win'?'あなたが指さす番！':'あなたが顔を向ける番！'}`,[quit]); later(1300,()=>hoi(r==='win')); }
}
function hoi(youPoint){
  token++; pose('ready'); say('あっち向いて…',youPoint?'👆':'❔');
  ui(youPoint?'指さす方向をえらんでね':'自分が顔を向ける方向をえらんでね',[...Object.entries(DIRS).map(([id,[arrow,,n]])=>[arrow,n,()=>go(youPoint,id)]),quit]);
}
function go(youPoint,you){
  token++; const cpu=pick(Object.keys(DIRS)), hit=you===cpu;
  pose((youPoint?'h_':'p_')+cpu);
  say('ホイ！',youPoint?DIRS[you][1]:DIRS[cpu][1]);
  ui(`あなた：${DIRS[you][2]}　${me.def.name}：${DIRS[cpu][2]}`,[quit]);
  later(1700,()=>{
    if(!hit){ say('セーフ！もう一回じゃんけん'); return later(900,()=>round()); }
    score[youPoint?'win':'lose']++; say(youPoint?'あなたの勝ち！':`${me.def.name}の勝ち！`); pose(null); act(youPoint?'clap':'jump');
    ui(scoreText(),[['🔁','もう一回',()=>round()],quit]);
  });
}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{ if(t.dataset.tab!=='game'&&mode) stop(); }));
menu();
window.LavGame={stop};
})();
