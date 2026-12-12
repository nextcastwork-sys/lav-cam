/* LaV CAM ライブステージ（照明と飾り） */
(()=>{
const S={theme:null,calm:false,ctx:null};
const THEMES={
 live:{name:'ライブ',emoji:'🎤',sky:['#0b0624','#2a0f55','#5b1470'],cols:['#ff4fa3','#4fd8ff','#b16bff','#ffe45c','#5cffb0']},
 cute:{name:'ラブリー',emoji:'🎀',sky:['#4a1650','#b2427f','#ff8fbf'],cols:['#ff7eb6','#ffd1e8','#c9a0ff','#fff3a6','#9fe8ff']},
 night:{name:'宇宙',emoji:'🌌',sky:['#01020d','#08133a','#16306b'],cols:['#6ea8ff','#8af7ff','#a98bff','#ffffff','#ff8ad8']},
};
const mk=()=>{const c=document.createElement('canvas'); c.style.pointerEvents='none'; c.style.display='none'; return c;};
const back=mk(), front=mk(), gl=document.querySelector('#gl');
gl.parentNode.insertBefore(back,gl); gl.parentNode.insertBefore(front,gl.nextSibling);
const logo=new Image(); logo.src='logo/lav.png';
const rnd=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453; return v-Math.floor(v);};
let clock=0;
/* 床の高さにある点を画面の位置に直す */
function proj(cam,x,y,z,W,H){
  const a=cam.matrixWorldInverse.elements, p=cam.projectionMatrix.elements;
  const vx=a[0]*x+a[4]*y+a[8]*z+a[12], vy=a[1]*x+a[5]*y+a[9]*z+a[13], vz=a[2]*x+a[6]*y+a[10]*z+a[14];
  if(vz>-.05) return null;
  const w=p[11]*vz+p[15]; return [((p[0]*vx+p[8]*vz)/w*.5+.5)*W, (.5-(p[5]*vy+p[9]*vz)/w*.5)*H];
}
function heart(c,x,y,r){c.beginPath();c.moveTo(x,y+r*.8);c.bezierCurveTo(x-r*1.6,y-r*.3,x-r*.6,y-r*1.3,x,y-r*.45);c.bezierCurveTo(x+r*.6,y-r*1.3,x+r*1.6,y-r*.3,x,y+r*.8);c.fill();}
function beams(c,W,H,t,T,power){
  c.save(); c.globalCompositeOperation='lighter';
  for(let i=0;i<6;i++){
    const x=W*(.06+.176*i), sw=Math.sin(t*(S.calm?.35:.8)+i*1.7)*.55+(i<3?.18:-.18), col=T.cols[i%T.cols.length];
    const L=H*.98, ex=x+Math.sin(sw)*L, ey=H*.04+Math.cos(sw)*L, wd=W*.13;
    const g=c.createLinearGradient(x,H*.04,ex,ey); g.addColorStop(0,col); g.addColorStop(1,'rgba(0,0,0,0)');
    c.globalAlpha=power; c.fillStyle=g; c.beginPath(); c.moveTo(x-3,H*.04); c.lineTo(ex-wd,ey); c.lineTo(ex+wd,ey); c.lineTo(x+3,H*.04); c.fill();
  }
  c.restore();
}
function drawBack(c,W,H,t,beat,camera,solid){
  const T=THEMES[S.theme], u=Math.min(W,H), pulse=S.calm?.3:Math.pow(1-(beat%1),2);
  c.clearRect(0,0,W,H);
  if(!solid){ beams(c,W,H,t,T,.16); return; }
  const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,T.sky[0]); g.addColorStop(.55,T.sky[1]); g.addColorStop(1,T.sky[2]);
  c.fillStyle=g; c.fillRect(0,0,W,H);
  for(let i=0;i<90;i++){ c.globalAlpha=.25+.5*Math.abs(Math.sin(t*.9+i)); c.fillStyle='#fff'; c.fillRect(rnd(i,1)*W,rnd(i,2)*H*.6,u*.004,u*.004); }
  c.globalAlpha=1;
  const hz=proj(camera,0,0,-2.4,W,H), fy=Math.max(H*.35,Math.min(H*.9,hz?hz[1]:H*.7));
  /* LEDビジョン */
  const sw=Math.min(W*.86,H*.8), sh=Math.min(sw*.56,fy*.62), sx=(W-sw)/2, sy=Math.max(H*.09,fy-sh-u*.09);
  c.save(); c.shadowColor=T.cols[0]; c.shadowBlur=u*.04*(1+pulse); c.fillStyle='#0d0720'; c.fillRect(sx,sy,sw,sh); c.restore();
  c.lineWidth=u*.008; c.strokeStyle=T.cols[0]; c.strokeRect(sx,sy,sw,sh);
  const n=22; for(let i=0;i<n;i++){ const v=.18+.5*Math.abs(Math.sin(beat*Math.PI*.5+i*.9))*(.5+.5*rnd(i,3)); c.fillStyle=T.cols[i%T.cols.length]; c.globalAlpha=.55;
    for(let j=0;j<v*12;j++) c.fillRect(sx+sw*(i+.15)/n, sy+sh-(j+1)*sh/13, sw/n*.7, sh/22); }
  c.globalAlpha=1;
  if(logo.complete&&logo.naturalWidth){ const lh=sh*.62*(1+.05*pulse), lw=lh*logo.naturalWidth/logo.naturalHeight; c.drawImage(logo,W/2-lw/2,sy+sh*.45-lh/2,lw,lh); }
  /* ミラーボール */
  const mx=W*.5, my=Math.max(H*.065,sy-u*.05), mr=u*.045;
  c.strokeStyle='#aaa'; c.lineWidth=1; c.beginPath(); c.moveTo(mx,0); c.lineTo(mx,my-mr); c.stroke();
  for(let a=-3;a<=3;a++) for(let b=-3;b<=3;b++){ if(a*a+b*b>10) continue; const l=55+35*Math.sin(a*2.1+b*1.3+t*2); c.fillStyle=`hsl(${260+a*25},60%,${l}%)`; c.fillRect(mx+a*mr/3.3-mr/7,my+b*mr/3.3-mr/7,mr/3.6,mr/3.6); }
  beams(c,W,H,t,T,.34);
  /* 床 */
  const fg=c.createLinearGradient(0,fy,0,H); fg.addColorStop(0,'#2a1248'); fg.addColorStop(1,'#09040f'); c.fillStyle=fg; c.fillRect(0,fy,W,H-fy);
  const line=(a,b)=>{const p=proj(camera,a[0],0,a[1],W,H), q=proj(camera,b[0],0,b[1],W,H); if(p&&q){c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();}};
  c.lineWidth=u*.003; c.strokeStyle=T.cols[1]; c.globalAlpha=.5;
  for(let x=-4;x<=4;x+=.8) line([x,-2.4],[x,1.2]);
  for(let z=-2.4;z<=1.2;z+=.6) line([-4,z],[4,z]);
  c.globalAlpha=1;
  for(let i=0;i<9;i++){ const p=proj(camera,-3+i*.75,0,-2.3,W,H); if(!p) continue; c.fillStyle=T.cols[(i+Math.floor(beat/2))%T.cols.length]; c.shadowColor=c.fillStyle; c.shadowBlur=u*.03; c.beginPath(); c.arc(p[0],p[1],u*.012*(1+pulse*.5),0,7); c.fill(); }
  c.shadowBlur=0;
  /* トラスと灯体 */
  c.strokeStyle='#8b86a8'; c.lineWidth=u*.005; const ty=H*.022, th=H*.022;
  c.beginPath(); c.moveTo(0,ty); c.lineTo(W,ty); c.moveTo(0,ty+th); c.lineTo(W,ty+th); for(let x=0;x<W;x+=th){c.moveTo(x,ty); c.lineTo(x+th/2,ty+th); c.lineTo(x+th,ty);} c.stroke();
  for(let i=0;i<6;i++){ c.fillStyle=T.cols[i%T.cols.length]; c.beginPath(); c.arc(W*(.06+.176*i),H*.04,u*.018,0,7); c.fill(); }
  /* 風船とハート */
  for(let i=0;i<14;i++){ const side=i%2, x=(side?W*.985-rnd(i,4)*W*.12:W*.015+rnd(i,4)*W*.12), y=sy+rnd(i,5)*(fy-sy)+Math.sin(t*1.2+i)*u*.012, r=u*(.022+.018*rnd(i,6));
    c.fillStyle=T.cols[i%T.cols.length];
    if(i%3===0) heart(c,x,y,r); else { c.beginPath(); c.ellipse(x,y,r*.85,r,0,0,7); c.fill(); c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.arc(x-r*.3,y-r*.35,r*.2,0,7); c.fill(); c.strokeStyle='rgba(255,255,255,.4)'; c.lineWidth=1; c.beginPath(); c.moveTo(x,y+r); c.lineTo(x,y+r*2.6); c.stroke(); } }
}
function drawFront(c,W,H,t,beat){
  const T=THEMES[S.theme], u=Math.min(W,H);
  c.clearRect(0,0,W,H);
  for(let i=0;i<60;i++){ const sp=.05+.07*rnd(i,7), y=((rnd(i,8)+t*sp)%1.1-.05)*H, x=rnd(i,9)*W+Math.sin(t*2+i)*u*.02;
    c.save(); c.translate(x,y); c.rotate(t*2+i); c.fillStyle=T.cols[i%T.cols.length]; c.globalAlpha=.85; c.fillRect(-u*.007,-u*.004*Math.abs(Math.cos(t*3+i)),u*.014,u*.008*Math.abs(Math.cos(t*3+i))+1); c.restore(); }
  c.save(); c.globalCompositeOperation='lighter';
  for(let i=0;i<18;i++){ const a=Math.max(0,Math.sin(t*2.2+i*2.3)); if(a<.4) continue; const x=rnd(i,10)*W, y=rnd(i,11)*H*.75, r=u*.016*a;
    c.strokeStyle='#fff'; c.globalAlpha=a; c.lineWidth=1.5; c.beginPath(); c.moveTo(x-r,y); c.lineTo(x+r,y); c.moveTo(x,y-r); c.lineTo(x,y+r); c.stroke(); }
  c.restore();
  /* 客席のペンライト（画面の左右下） */
  for(let i=0;i<26;i++){ const x=(i+.5)/26*W, edge=Math.abs(x/W-.5)*2, sw=Math.sin(beat*Math.PI+ (S.calm?0:rnd(i,12)*.6))*.28;
    const by=H*1.015, len=u*(.05+.07*edge*edge+.02*rnd(i,13)), ex=x+Math.sin(sw)*len, ey=by-Math.cos(sw)*len;
    c.lineCap='round'; c.strokeStyle=T.cols[i%T.cols.length]; c.shadowColor=c.strokeStyle; c.shadowBlur=u*.025; c.lineWidth=u*.014; c.beginPath(); c.moveTo(x+Math.sin(sw)*len*.35,by-Math.cos(sw)*len*.35); c.lineTo(ex,ey); c.stroke(); }
  c.shadowBlur=0;
}
/* 毎フレーム呼ぶ。camera: 3Dのカメラ, song: 再生中の曲の秒数(なければnull), solid: 背景も描くか */
S.frame=(dt,camera,song,solid)=>{
  if(!S.theme) return;
  clock+=dt; const t=S.calm?clock*.5:clock, beat=(song!=null?song:clock)*175/60*(S.calm?.25:.5);
  const r=Math.min(window.devicePixelRatio||1,1.5), W=Math.round(innerWidth*r), H=Math.round(innerHeight*r);
  for(const cv of [back,front]) if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
  drawBack(back.getContext('2d'),W,H,t,beat,camera,solid);
  drawFront(front.getContext('2d'),W,H,t,beat);
};
/* 写真・動画に描き込む */
S.under=(c,W,H)=>{ if(S.theme&&back.width) c.drawImage(back,0,0,W,H); };
S.over=(c,W,H)=>{ if(S.theme&&front.width) c.drawImage(front,0,0,W,H); };
function set(id){
  S.theme=id; for(const cv of [back,front]) cv.style.display=id?'block':'none'; mark();
}
const box=document.querySelector('#panel-stage');
const mark=()=>box.querySelectorAll('.chip').forEach(b=>b.classList.toggle('on',b.dataset.id==='calm'?S.calm:b.dataset.id===(S.theme||'off')));
const chip=(id,emoji,name,fn)=>{const b=document.createElement('button'); b.className='chip'; b.dataset.id=id; b.innerHTML=`<span class="em">${emoji}</span><span>${name}</span>`; b.onclick=fn; box.appendChild(b);};
Object.entries(THEMES).forEach(([id,T])=>chip(id,T.emoji,T.name,()=>set(id)));
chip('off','🚫','ステージなし',()=>set(null));
chip('calm','🕯','照明おだやか',()=>{S.calm=!S.calm; mark();});
mark();
S.set=set;
window.LavStage=S;
})();
