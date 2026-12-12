/* LaV CAM ロゴ（グループ＋メンバー名） */
(()=>{
const img={};
['lav','chika','fuka','konomi','mitsuki','nagisa'].forEach(k=>{ const i=new Image(); i.src=`logo/${k}.png`; img[k]=i; });
const ok=i=>i&&i.complete&&i.naturalWidth;
let el=null, shown='';
const solo=list=>list.length===1?list[0].id:'';
window.LavLogo={
  /* グループロゴ（画面左上・起動画面） */
  html:h=>`<img src="logo/lav.png" alt="LaV" style="height:${Math.round(h*1.5)}px;width:auto;display:block;margin:0 auto;filter:drop-shadow(0 2px 5px rgba(0,0,0,.35))">`,
  /* 写真・動画・フレーム内のグループロゴ。(x,y)左上、h高さの枠に収める */
  gem(c,x,y,h){ const i=img.lav; if(!ok(i)) return; const H=h*1.25, w=H*i.naturalWidth/i.naturalHeight; c.drawImage(i,x,y-(H-h)/2,w,H); },
  /* 1人のときは、その子の名前ロゴを画面上部に出す */
  update(list){
    const id=solo(list), top=!!document.querySelector('#lyric.show'), dock=document.querySelector('#dock')?.offsetHeight||0;
    const key=id+top+dock; if(key===shown) return; shown=key;
    if(!el){ el=document.createElement('img'); el.alt='';
      el.style.cssText='position:fixed;left:50%;transform:translateX(-50%);width:min(50vw,24vh,260px);pointer-events:none;z-index:2;filter:drop-shadow(0 3px 6px rgba(0,0,0,.25))';
      document.body.appendChild(el); }
    el.style.display=id?'block':'none'; if(!id) return;
    if(el.getAttribute('src')!==`logo/${id}.png`) el.src=`logo/${id}.png`;
    el.style.top=top?'calc(env(safe-area-inset-top,0px) + 74px)':'auto'; el.style.bottom=top?'auto':`${dock+4}px`;
  },
  draw(c,W,H,list,lyric){
    const i=img[solo(list)]; if(!ok(i)) return;
    const w=Math.min(W*.62,H*.3), h=w*i.naturalHeight/i.naturalWidth;
    c.drawImage(i,(W-w)/2,lyric?H*.075:H*.95-h,w,h);
  }
};
})();
