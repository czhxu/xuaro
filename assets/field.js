(() => {
'use strict';
/* XUARO • parameter fields. Normalized coordinates share a single camera. */
const TAU = Math.PI * 2, {sin,cos,exp,abs,sqrt} = Math;
const clamp = (x,a=0,b=1) => Math.max(a,Math.min(x,b));
function ink(c, a) {return 'rgba('+c.join(',')+','+clamp(a)+')'}
function mix(a,b,t) {return a.map((v,i)=>Math.round(v+(b[i]-v)*clamp(t)))}
function stroke(c, color, width) {
  c.strokeStyle=color; c.lineWidth=width; c.stroke();
}
function point(c,x,y,r,fill) {
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
function wave(c,v) {
  const {w,h,t,dx,dy,dark,scale,N,full,spin=0,tilt=0,pulse=0,zoom=1}=v;
  const palette=dark
    ? [[74,118,211],[73,202,255],[30,97,255],[144,221,255],[51,88,255],[126,210,255],[61,124,255]]
    : [[91,151,230],[20,87,127],[9,44,78],[94,168,179],[28,61,97],[61,131,153],[31,95,129]];
  const width=Math.max(.57,scale*1.19);
  const n=v.calm?116:v.small&&!full?106:N<110?132:184, m=N, X=new Float32Array(n+1), Y=new Float32Array(n+1);
  const shift=sin(.52*t),lift=sin(.43*t);
  const cp=cos(spin),sp=sin(spin),ca=cos(tilt),sa=sin(tilt);
  // Keep all four projected corners inside the view, including on rotation.
  // For every corner, y' = y*3/(3-depth); fitting that bounding prism also
  // bounds the interior since the complete prism is in front of the camera.
  let R=zoom*Math.min(w*.78,h*1.14);
  if(full){
    for(const U of [-.51,.51])for(const L of [-.295,.295])for(const V of [-.343,.344]){
      const x=U*cp-L*sp, d=U*sp+L*cp, y=V*ca-d*sa;
      const factor=(3-d*ca-V*sa)/3;
      R=Math.min(R, w*.47*factor/(abs(x)+.0001), h*.47*factor/(abs(y)+.0001))
    }
  }
  // Hoist values shared by all strands in this frame.
  const waveX=new Float64Array(n+1), edge=new Float64Array(n+1);
  for(let j=0;j<=n;j++){
    const u=waveX[j]=full?j/n*1.02+.055:j/n*1.61-.46;
    const q=(u-.015)*5.6;
    edge[j]=.15*exp(-q*q);
  }
  for(let i=0;i<=m;i++){
    const s=i/m, k=s*6, b=Math.min(5,k|0), z=s-.5;
    const p=mix(palette[b],palette[b+1],k-b);
    const center=.65+.23*z+.061*sin(s*4.9+t*.23)+dx*z*.15;
    const span=5.2+.75*cos(4.2*s+t*.19);
    const base=.66+.12*s+.014*sin(t*.48+s*5);
    const high=.55-.425*s+.075*sin(4.5*s+.14)+lift*.022+dy*z*.13;
    const far=.31+.25*s+.03*shift;
    const ridge=.107-.058*cos(s*6.5+.5+t*.25),end=.32-.23*sin(s*5.3+.3*sin(t*.18));
    c.beginPath();
    for(let j=0;j<=n;j++){
      const u=waveX[j];
      const f=(u-center)*span, e=(u-far)*7.1, r=(u-1.09+.14*s)*6.1;
      let y=base-high*exp(-f*f)-ridge*exp(-e*e)+.036*sin(13*u+6*s+t*.39)
        +.031*cos(9*u-3*s-t*.21)+edge[j]-end*exp(-r*r);
      if(pulse)y+=.097*pulse*cos((u-v.hit)*13-z*6);
      if(full) {
        // Rotate a finite strip of the graph in three dimensions.
        const U=u-.565, V=clamp((y-.47)*.61,-.343,.344), L=z*.59;
        const x=U*cp-L*sp, d=U*sp+L*cp, size=R*3/(3-d*ca-V*sa);
        X[j]=w*.5+x*size; Y[j]=h*.5+(V*ca-d*sa)*size;
      } else {
        X[j]=u*w;
        Y[j]=(.08+.89*y+.025*dy+.039*dx*sin(u*6+s*3))*h;
      }
      c.lineTo(X[j],Y[j]);
    }
    let col;
    if(full||v.small)col=ink(p,.88);
    else{
      const g=c.createLinearGradient(-.38*w,0,1.1*w,0);
      g.addColorStop(0,ink(p,0));g.addColorStop(.28,ink(p,.08));
      g.addColorStop(.49,ink(p,.68));g.addColorStop(.75,ink(p,.92));g.addColorStop(1,ink(p,.72));
      col=g;
    }
    if(v.calm) {stroke(c,col,width*.82);continue}
    // Lay a soft translucent ridge beneath each individual filament.
    c.globalAlpha=.15;
    stroke(c,col,width*4.45);
    c.globalAlpha=.96;
    stroke(c,col,width);
    c.globalAlpha=1;
    if(i%13===0){
      for(let a=0;a<10;a++){
        const f=(t*.036+i*1.618+a/10)%1;
        const j=(full?f:(.47+f*.53))*n,b=j|0;
        const x=X[b]+(X[b+1]-X[b])*(j-b);
        const y=Y[b]+(Y[b+1]-Y[b])*(j-b);
        point(c,x,y,scale*(a%4===0?1.9:1.17),ink([246,253,255],Math.min(1,5*f)));
      }
    }
  }
}
function orbit(c,v,cloud=false) {
  const {w,h,t,dx,dy,dark,scale,full,spin=0,tilt=0,zoom=1}=v;
  const cx=w*(full?.5:.636),cy=h*(full?.5:.46);
  const radius=Math.min(h*(cloud?.337:.315),w*(full?.34:.269))*zoom;
  const pitch=.67+.14*sin(t*.29)+dy*.52+tilt,roll=-.5+dx*.56+spin;
  const cr=cos(roll),sr=sin(roll),ca=cos(pitch),sa=sin(pitch);
  const n=Math.floor(v.N*(cloud?.56:1.54)),steps=cloud?124:70;
  const parts=[];
  const pulse=v.pulse||0;
  for(let i=0;i<n;i++){
    const u=TAU*i/n+.096*t;
    const cu=cos(u),su=sin(u),f=u*3-.48*t;
    const base=.8+.085*sin(f),rise=.285*sin(f+.6);
    const r=.285+.085*cos(3*u-.4*t)+pulse*.12;
    const z=base*su*sa+rise*ca;
    parts.push({u,f,cu,su,base,rise,r,z})
  }
  parts.sort((a,b)=>a.z-b.z);
  const deep=dark?[36,95,223]:[91,160,247],close=dark?[109,222,255]:[5,39,140];
  for(const {u,cu,su,f,base,rise,r,z} of parts){
    const sheen=.5+.5*sin(f+u+t*.4),depth=.5+.50*z;
    const tone=mix(deep,close,depth);
    const p=mix(tone,dark?[201,242,255]:[14,115,242],sheen*.38);
    const a=.44+depth*.52;
    const co=cos(2*u+.24*t),si=sin(2*u+.24*t);
    c.beginPath();
    for(let j=0;j<=steps;j++){
      const b=(cloud?Math.PI:TAU)*j/steps;
      let d,L;
      if(cloud){
        const f=1+.085*sin(4*u+2*b+.3*t)*sin(b)+.081*sin(7*b-2*u+.46*t)*sin(b)+pulse*.24*sin(b*5);
        d=f*sin(b); L=f*cos(b);
      }else{
        const ex=r*cos(b),ey=.41*sin(b);
        d=base+ex*co-ey*si;L=rise+ex*si+ey*co;
      }
      const x=cu*d,y=su*d*ca-L*sa,Z=su*d*sa+L*ca;
      const size=radius*4.45/(4.45-Z);
      const X=cx+(x*cr-y*sr)*size,Y=cy+(x*sr+y*cr)*size;
      if(cloud){
        const rr=Math.max(.36,(1.18+.73*Z)*scale);
        c.moveTo(X+rr,Y); c.arc(X,Y,rr,0,TAU);
      }else c.lineTo(X,Y)
    }
    if(cloud){c.fillStyle=ink(p,a);c.fill()}
    else stroke(c,ink(p,a),Math.max(.58,1.03*scale));
  }
}
function cloud(c,v){orbit(c,v,true)}
// The field is generative art; no market feed, device sensors or remote scripts.
const root=document.documentElement;
const prefersDark=matchMedia('(prefers-color-scheme: dark)');
const compact=matchMedia('(max-width:780px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const isDark=()=>root.dataset.theme ? root.dataset.theme==='dark' : prefersDark.matches;
const en=root.lang==='en';
const tr=(zh,english)=>en?english:zh;
const hero=document.querySelector('.x-hero');
const journal=document.body.classList.contains('x-journal');
function checkTheme(){
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta&&!journal)meta.content=isDark()?'#08101f':'#f9fbff';
}
function watchTheme(onChange){
  const refresh=()=>{checkTheme();onChange()};
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-theme']});
  prefersDark.addEventListener?.('change',refresh);
  checkTheme();
}
function sizeCanvas(c,el,W,H,cap=2){
  const dpi=Math.min(cap,window.devicePixelRatio||1,sqrt(3100000/(W*H)));
  const width=Math.round(W*dpi),height=Math.round(H*dpi);
  if(el.width!==width||el.height!==height){el.width=width;el.height=height}
  c.setTransform(width/W,0,0,height/H,0,0);
}
// The archive and Journal get a still impression; never run a loop behind text.
if(!hero){
  const parent=journal?document.body:document.querySelector('main');
  if(!parent)return;
  const layer=document.createElement('div');
  layer.className='x-field-band'; layer.setAttribute('aria-hidden','true');
  const el=document.createElement('canvas');
  layer.append(el);parent.prepend(layer);
  const ctx=el.getContext('2d');if(!ctx)return;
  const topic=location.pathname.replace(/^\/en\//,'/');
  const seed=Array.from(topic).reduce((s,a)=>(s+a.charCodeAt(0)*7)%131,0);
  const draw=()=>{
    const W=el.clientWidth,H=el.clientHeight;
    if(!W||!H)return;
    sizeCanvas(ctx,el,W,H,1.45);ctx.clearRect(0,0,W,H);
    wave(ctx,{w:W,h:H,dx:0,dy:0,t:seed*.15,N:53,scale:1.07,calm:true,dark:isDark()});
  };
  watchTheme(draw);
  if(window.ResizeObserver)new ResizeObserver(draw).observe(el);else window.addEventListener('resize',draw);
  if(!window.ResizeObserver)draw();return;
}
const stage=hero.querySelector('.x-stage'),holder=stage.parentElement;
const canvas=stage.querySelector('canvas');
const ctx=canvas.getContext('2d');
if(!ctx)return;
const names=[tr('流线','Flow'),tr('点云','Cloud'),tr('环面','Torus')];
const icons=[
  '<path d="M2 7q5-5 10-1t10-1M2 13q5-5 10-1t10-1M2 19q5-5 10-1t10-1"/>',
  '<g fill="currentColor" stroke="none">'+[4,12,20].map((x,i)=>[4,12,20].map((y,j)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===1||j===1?2:1.35)+'"/>').join('')).join('')+'</g>',
  '<ellipse cx="12" cy="12" rx="11" ry="6.6" transform="rotate(-35 12 12)"/><ellipse cx="12" cy="12" rx="6" ry="2.6" transform="rotate(-35 12 12)"/>',
  '<path d="M8 5v14M16 5v14" stroke-width="3.2"/>',
  '<path d="M6 4l13 8-13 8z" fill="currentColor"/>',
  '<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
  '<path d="M5 5l14 14M19 5L5 19"/>',
  '<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7"/>'
];
function icon(i){return '<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[i]+'</svg>'}
const bar=document.createElement('div');
bar.className='x-tools';bar.setAttribute('role','group');
bar.setAttribute('aria-label',tr('背景效果','Background'));
const expand=tr('互动模式','Explore');
bar.innerHTML='<div class="x-picks">'+names.map((name,i)=>'<button type="button" data-surface="'+i+'">'+icon(i)+'<span>'+name+'</span></button>').join('')+'</div>'+
  '<button type="button" class="x-play"></button><button type="button" class="x-open">'+icon(5)+expand+'</button>';
stage.append(bar);
const modes=Array.from(bar.querySelectorAll('[data-surface]'));
const play=bar.querySelector('.x-play'),open=bar.querySelector('.x-open');
const dialog=document.createElement('dialog');
dialog.className='x-lab';dialog.setAttribute('aria-label',expand);
const help=tr('拖动或用方向键旋转，轻点改变形态。','Drag or use arrow keys to rotate. Tap to reshape.');
const resetText=tr('重置视角','Reset view');
dialog.innerHTML='<div class="x-top"><span class="x-brand">XUARO</span><button type="button" autofocus>'+icon(6)+tr('退出互动','Exit')+'</button></div>'+
  '<div class="x-guidance">'+help+'</div>';
document.body.append(dialog);
const close=dialog.querySelector('button');
const reset=document.createElement('button');
reset.type='button';reset.className='x-reset';reset.innerHTML=icon(7)+resetText;bar.append(reset);
const fx=[wave,cloud,orbit];
const constrained=!!navigator.connection?.saveData||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=2;
let mode=0,paused=reduced.matches||!!navigator.connection?.saveData,full=false,inView=true;
const pref='xuaro-field-1';
try{
  const chosen=JSON.parse(localStorage.getItem(pref));
  if(chosen&&[0,1,2].includes(chosen.mode)){
    mode=chosen.mode;paused=!!chosen.paused||reduced.matches;
  }
}catch{}
function syncTools(save=false){
  modes.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===mode)));
  const label=paused?tr('播放背景动画','Play animation'):tr('暂停背景动画','Pause animation');
  play.title=label;play.setAttribute('aria-label',label);play.innerHTML=icon(paused?4:3);
  if(save)try{localStorage.setItem(pref,JSON.stringify({mode,paused}))}catch{}
}
// Light plotting guides and a moving focus track behind the relief.
function tracks(c,v) {
  const {w,h,t,dx,dy,scale,dark,full}=v;
  const color=dark?[118,187,255]:[33,98,206];
  const k=full?.5:.636;
  c.save();
  c.translate(dx*scale*10,dy*scale*10);
  const radius=Math.min(w*.345,h*.41);
  for(let i=-3;i<=3;i++){
    const x=k*w+i*radius*.47;
    const y=h*(full?.5:.46);
    c.beginPath();c.moveTo(x,y-radius*.88);c.lineTo(x,y+radius*.88);
    stroke(c,ink(color,.102),.7);
    for(let j=-2;j<=2;j++){
      const yy=y+j*radius*.44;
      c.beginPath();c.moveTo(x-3,yy);c.lineTo(x+3,yy);c.moveTo(x,yy-3);c.lineTo(x,yy+3);
      stroke(c,ink(color,.31),.9);
    }
  }
  if(mode||full) {
    c.beginPath();c.ellipse(k*w,h*(full?.5:.46),radius,radius,0,0,TAU);
    c.setLineDash([2,5]);stroke(c,ink(color,.45),.9);c.setLineDash([]);
    for(let a=0;a<3;a++){
      const p=t*.084+TAU*a/3;
      point(c,k*w+radius*cos(p),h*(full?.5:.46)+radius*sin(p),2.55,ink(color,.78))
    }
  }else{
    for(let n=0;n<3;n++){
      const ph=t*.13+n*1.81;
      const line=(u)=>h*(.49+.17*cos(6.3*u+ph)+.078*sin(9.4*u-ph)-.28*(u-.63)+.065*n);
      c.beginPath();
      for(let i=0;i<=125;i++){const u=.09+i/130;c.lineTo(w*u,line(u))}
      const g=c.createLinearGradient(.11*w,0,w*.75,0);
      g.addColorStop(0,ink(color,0));g.addColorStop(1,ink(color,.39));
      c.setLineDash(n?[1,4]:[]);stroke(c,g,.87);c.setLineDash([]);
      for(let a=0;a<3;a++){
        const u=.33+(.034*t+n*.16+a*.25)%.77;
        const opacity=clamp((u-.33)*9);
        const x=w*u,y=line(u);
        point(c,x,y,6.2*scale,ink(color,.13*opacity));point(c,x,y,2.85*scale,ink(color,.8*opacity));
      }
    }
  }
  c.restore();
}
let t=0,px=0,py=0,dx=0,dy=0,spin=0,tilt=0,impulse=10,hit=.6;
let W=0,H=0,frame=0,last=0,small=false,view,drag;
function paint(){
  if(!W||!H)return;
  const {w,h,left,top,scale,N}=view;
  ctx.clearRect(0,0,W,H);
  ctx.save();ctx.translate(left,top);ctx.lineJoin='round';
  const pulse=impulse<1.55?sin(impulse*8)*exp(-2.6*impulse):0;
  const v={w,h,t,dx,dy,dark:isDark(),scale,N,small,full,spin,tilt,pulse,hit};
  tracks(ctx,v);fx[mode](ctx,v);
  ctx.restore();
}
function size(){
  W=canvas.clientWidth;H=canvas.clientHeight;
  if(!W||!H)return;
  small=compact.matches;
  sizeCanvas(ctx,canvas,W,H,full?1.75:constrained?1.2:small?1.5:1.6);
  let w,h,left,top;
  if(full){
    w=W;h=H;left=top=0;
  }else if(small){
    w=W*(mode?1.19:1.4);h=H*.96;left=W*.5-w*.63;top=0;
  }else{
    w=W*.74;h=H;left=W-w;top=0;
  }
  const scale=clamp(Math.min(w/950,h/600),.55,1.42);
  view={w,h,left,top,scale,N:full?(small||constrained?65:Math.min(166,Math.round(144*scale)+10)):constrained?46:small?57:Math.min(124,Math.round(110*scale)+10)};
  paint();
}
function tick(now) {
  frame=0;
  if(!active())return;
  if(last&&now-last<(constrained&&!full?1000/15:small||constrained?1000/20:1000/30)-1){queue();return}
  const delta=last?clamp((now-last)*.001,0,.08):0;
  last=now;t+=delta*.75;impulse+=delta;
  const follow=1-exp(-5*delta);
  dx+=(px-dx)*follow;dy+=(py-dy)*follow;
  paint();queue();
}
function active(){return !paused&&!document.hidden&&(full||inView)}
function queue(){if(!frame&&active())frame=requestAnimationFrame(tick)}
function sync(){
  if(frame)cancelAnimationFrame(frame);
  frame=last=0;if(!document.hidden&&(full||inView))queue();
}
function zero(){
  px=py=dx=dy=spin=tilt=0;impulse=10;drag=null;canvas.classList.remove('is-dragging');
}
function nudge(u=.6){
  if(paused){t+=2.3;paint();return}
  hit=u;impulse=0;queue();
}
modes.forEach((button,i)=>button.addEventListener('click',()=>{
  if(i===mode)return;
  mode=i;zero();syncTools(true);size();
  if(!reduced.matches&&!paused)canvas.animate?.([{opacity:.16},{opacity:1}],{duration:330,easing:'ease-out'});
}));
play.addEventListener('click',()=>{paused=!paused;syncTools(true);sync()});
reset.addEventListener('click',()=>{zero();t=0;paint()});
open.addEventListener('click',()=>{
  if(full)return;
  full=true;zero();
  dialog.prepend(stage);
  canvas.tabIndex=0;canvas.removeAttribute('aria-hidden');
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',help);
  root.classList.add('x-exploring');
  dialog.showModal();size();sync();
});
close.addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{
  full=false;zero();
  canvas.removeAttribute('tabindex');canvas.removeAttribute('role');canvas.removeAttribute('aria-label');
  canvas.setAttribute('aria-hidden','true');
  holder.append(stage);root.classList.remove('x-exploring');
  size();sync();open.focus({preventScroll:true});
});
dialog.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key.startsWith('Arrow')){
    e.preventDefault();
    if(e.key==='ArrowLeft')spin-=.13;if(e.key==='ArrowRight')spin+=.13;
    if(e.key==='ArrowUp')tilt-=.13;if(e.key==='ArrowDown')tilt+=.13;paint()
  }else if(e.target===canvas&&(e.key===' '||e.key==='Enter')){e.preventDefault();nudge()}
});
hero.addEventListener('pointermove',e=>{
  if(paused||full||e.pointerType==='touch'||reduced.matches||!inView)return;
  const box=canvas.getBoundingClientRect();
  px=clamp((e.clientX-box.left)/W*2-1,-1,1);
  py=clamp((e.clientY-box.top)/H*2-1,-1,1);
},{passive:true});
hero.addEventListener('pointerleave',()=>{px=py=0});
canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,spin,tilt,id:e.pointerId,moved:false};
  if(full){canvas.setPointerCapture(e.pointerId);canvas.classList.add('is-dragging')}
});
canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(Math.hypot(x,y)>4)drag.moved=true;
  if(full&&drag.moved){
    spin=drag.spin+x*4.8/W;tilt=drag.tilt+y*4.8/H;
    if(paused)paint();
  }
});
canvas.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return;
  if(!drag.moved&&(full||!paused))nudge((e.clientX-canvas.getBoundingClientRect().left-view.left)/view.w);
  drag=null;canvas.classList.remove('is-dragging')
});
canvas.addEventListener('pointercancel',()=>{drag=null;canvas.classList.remove('is-dragging')});
compact.addEventListener?.('change',size);
if('ResizeObserver' in window)new ResizeObserver(()=>{if(W!==canvas.clientWidth||H!==canvas.clientHeight)size()}).observe(canvas);
else window.addEventListener('resize',size);
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
  const next=entries[entries.length-1].isIntersecting;if(inView!==next){inView=next;sync()}
}).observe(hero);
reduced.addEventListener?.('change',()=>{
  if(reduced.matches){paused=true;zero();syncTools();sync()}
});
document.addEventListener('visibilitychange',sync);
window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
if(typeof dialog.showModal!=='function')open.hidden=true;
watchTheme(paint);
syncTools();size();queue();

// Static line studies echo the main field without adding any animation loops.
function mountTiles(){
const tiles=Array.from(document.querySelectorAll('.home-links a'),(link,i)=>{
  const art=document.createElement('canvas');
  art.width=260;art.height=220;art.setAttribute('aria-hidden','true');
  link.append(art);
  const c=art.getContext('2d');
  return ()=>{
    if(!c)return;
    c.setTransform(2,0,0,2,130,110);c.clearRect(-65,-55,130,110);
    const blue=isDark()?[99,176,255]:[25,78,112];
    for(let j=0;j<=29;j++){
      const a=j/29, b=a*TAU;
      c.beginPath();
      if(i===0){
        for(let k=0;k<=64;k++){
          const u=k/64,x=(u-.5)*87+(a-.5)*20;
          c.lineTo(x,11*sin(u*7+a*2.5)-sin(u*4-a*2.5)*18+(a-.5)*35-x*.19)
        }
      }else if(i===1){
        const d=cos(a*3.1)*26;
        c.moveTo(-37,d);c.lineTo(0,d-15);c.lineTo(37,d);c.lineTo(0,d+15);c.closePath()
      }else if(i===2){
        const x=(a-.5)*61;
        c.ellipse(x,-.7*x,10+a*8,12+17*a,-.35,0,TAU)
      }else if(i===3){
        c.ellipse(0,0,41,2+abs(sin(b/2))*16,b/2,0,TAU);
      }else if(i===4){
        c.ellipse(cos(b)*28,sin(b)*14,12+3*cos(b*3),18+6*sin(b*3),b,0,TAU)
      }else{
        c.ellipse(0,0,48,6+13*sin(a*Math.PI),a*1.36-1.16,0,TAU)
      }
      stroke(c,ink(blue,.28+.56*a),.94)
    }
  };
});
const repaintTiles=()=>tiles.forEach(paintTile=>paintTile());
repaintTiles();watchTheme(repaintTiles);
}
const gallery=document.querySelector('.home-links');
if(gallery&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){io.disconnect();mountTiles()}
  },{rootMargin:'240px'});
  io.observe(gallery);
}else if(gallery)mountTiles();

})();
