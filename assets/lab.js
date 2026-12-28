(()=>{
'use strict';
const $=id=>document.getElementById(id),en=document.documentElement.lang==='en',t=(z,e)=>en?e:z;
const canvas=$('plot'),c=canvas.getContext('2d'),params=new URLSearchParams(location.search);
if(!c)return;
const put=(id,s)=>$(id).textContent=s,read=id=>Number($(id).value);
const keys=['people','hits','delta','rho'],motion=matchMedia('(prefers-reduced-motion: reduce)');
keys.forEach(k=>{if(/^\d{1,3}$/.test(params.get(k)))$(k).value=params.get(k)});
let chaos=params.get('exp')==='chaos',seed=Number(params.get('seed'))>>>0||1;
let w,h,bins=[],a,b,paths,time,yaw,pitch,active=false,paused=motion.matches,frame=0,last=0;
const coeff=[1,10,45,120,210,252,210,120,45,10,1];
function simulate(){
 const n=read('people'),k=read('hits'),p=coeff.slice(k).reduce((x,y)=>x+y)/1024;
 put('peopleV',n);put('hitsV',k+'/10');put('single',t('单人达标概率 ','Individual probability ')+(p*100).toFixed(3)+'%');
 const percent=-100*Math.expm1(n*Math.log1p(-p));
 put('odds',percent>=99.995?'> 99.99%':percent.toFixed(2)+'%');
 $('chance').querySelector('h3').textContent=t('谁能猜中至少 '+k+' 次？','Who gets at least '+k+' right?');
 bins=Array(11).fill(0);let state=seed;
 for(let i=0;i<n;i++){
 let score=0;
 for(let j=0;j<10;j++){state^=state<<13;state^=state>>>17;state^=state<<5;score+=state>>>31}
 bins[score]++;
 }
 put('legend',t('本轮达标 ','Qualified ')+bins.slice(k).reduce((x,y)=>x+y)+' / '+n+t('    ·    空心点为理论期望','    ·    Rings show expected counts'));
 draw()
}
function chart(){
 let n=read('people'),k=read('hits'),step=(w-36)/11,base=h-74,scale=(base-68)/Math.max(...bins,n*252/1024);
 c.fillStyle='#b1cfdf';c.font='12px system-ui';c.textAlign='left';c.fillText(t('猜对次数 / 人数','Correct guesses / people'),17,28);
 c.textAlign='right';c.fillStyle='#7ef2c2';c.fillText('≥ '+k+' / 10',w-17,28);
 c.strokeStyle='#294153';for(let i=0;i<=4;i++){let y=base-i*(base-68)/4;c.beginPath();c.moveTo(14,y);c.lineTo(w-14,y);c.stroke()}
 c.textAlign='center';
 bins.forEach((count,i)=>{
 const x=18+(i+.5)*step,y=base-scale*count,ey=base-scale*n*coeff[i]/1024;
 c.fillStyle=i>=k?'#64dcaf':'#438ac2';c.fillRect(x-step*.32,y,step*.64,count*scale);
 c.fillStyle='#d7e9f2';c.fillText(i,x,base+21);
 if(count)c.fillText(count,x,Math.min(y,ey)-10);
 c.beginPath();c.arc(x,ey,3.5,0,Math.PI*2);c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();c.lineWidth=1;
 })
}
function step(u){
 const f=([x,y,z])=>[10*(y-x),x*(read('rho')-z)-y,x*y-8*z/3],move=(p,s)=>u.map((v,i)=>v+s*p[i]);
 const k=f(u),l=f(move(k,.0025)),m=f(move(l,.0025)),n=f(move(m,.005));
 return u.map((v,i)=>v+.005*(k[i]+2*l[i]+2*m[i]+n[i])/6)
}
function advance(n){
 for(let i=0;i<n;i++){a=step(a);b=step(b);time++;paths.push([time,a,b])}
 if(paths.length>4400)paths.splice(0,paths.length-4400)
}
function reset(){
 time=0;yaw=.32;pitch=.22;a=[1,1,1];b=[1+10**(-read('delta')),1,1];paths=[[0,a,b]];
 put('deltaV','10^−'+read('delta'));put('rhoV',read('rho'));
 advance(4200);draw()
}
function attractor(){
 const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
 const zoom=Math.min((w-26)/62,(h-98)/58)*Math.min(1,30/read('rho'));
 for(let j=1;j<=2;j++){
 c.strokeStyle=j===1?'#67c9ff':'#ffb675';c.lineWidth=w<500?.95:1.2;
 c.beginPath();for(const row of paths){const [x,y,z]=row[j],q=x*sy+y*cy;
 c.lineTo(w/2+(x*cy-y*sy)*zoom,(h-20)/2-((z-read('rho')*.9)*cp+q*sp)*zoom)}
 c.globalAlpha=.8;c.stroke();c.globalAlpha=1;
 }
 c.font='12px monospace';c.textAlign='left';c.fillStyle='#c7e1ec';c.fillText('LORENZ   /   t = '+(time*.005).toFixed(2),18,27);
 put('legend',t('蓝色 · 轨迹 A       橙色 · 轨迹 B','Blue · Path A     Orange · Path B'));
 put('distance',Math.hypot(...a.map((v,i)=>v-b[i])).toPrecision(4))
}
function draw(){if(!w)return;c.fillStyle='#071827';c.fillRect(0,0,w,h);chaos?attractor():chart()}
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;const d=Math.min(devicePixelRatio,2);
 canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);draw()
}
function tick(now){frame=0;if(!chaos||paused||document.hidden||!active)return;
 if(now-last>=(w<500?48:32)){advance(w<500?14:9);draw();last=now}
 frame=requestAnimationFrame(tick)
}
function sync(){
 if(frame)cancelAnimationFrame(frame);frame=0;
 put('freeze',paused?t('继续','Resume'):t('暂停','Pause'));
 if(chaos&&!paused&&active&&!document.hidden)frame=requestAnimationFrame(tick)
}
function choose(isChaos){
 chaos=isChaos;$('chaos').hidden=!chaos;$('chance').hidden=chaos;
 document.querySelectorAll('[data-exp]').forEach(button=>button.setAttribute('aria-pressed',String((button.dataset.exp==='chaos')===chaos)));
 canvas.classList.toggle('rotate',chaos);canvas.tabIndex=chaos?0:-1;
 put('feedback','');if(chaos)reset();else simulate();sync()
}
document.querySelectorAll('[data-exp]').forEach(button=>button.onclick=()=>choose(button.dataset.exp==='chaos'));
keys.forEach(k=>$(k).oninput=()=>{put('feedback','');chaos?reset():simulate()});
$('simulate').onclick=()=>{seed=(Math.random()*4294967296)>>>0||1;simulate();put('feedback',t('已重新抽样','New sample generated'))};
$('freeze').onclick=()=>{paused=!paused;sync()};$('restart').onclick=reset;
let drag;
canvas.onpointerdown=e=>{if(chaos){drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}};
canvas.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.01;pitch=drag[3]+(e.clientY-drag[1])*.01;draw()}};
canvas.onlostpointercapture=()=>drag=null;
canvas.onkeydown=e=>{if(!chaos||!e.key.startsWith('Arrow'))return;e.preventDefault();e.stopPropagation();yaw+=.13*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));pitch+=.13*((e.key==='ArrowUp')-(e.key==='ArrowDown'));draw()};
function save(blob,ext){
 if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='XUARO-'+(chaos?'lorenz':'chance')+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('saveplot').onclick=()=>canvas.toBlob(blob=>save(blob,'png'));
$('savedata').onclick=()=>{
 const data=chaos?['time,xA,yA,zA,xB,yB,zB,rho,epsilon',...paths.map(([i,a,b])=>[i*.005,...a,...b,read('rho'),10**(-read('delta'))].join(','))]:['score,observed,expected,threshold,seed',...bins.map((v,i)=>[i,v,read('people')*coeff[i]/1024,read('hits'),seed].join(','))];
 save(new Blob([data.join('\n')],{type:'text/csv'}),'csv')
};
$('share').onclick=async()=>{
 const url=new URL(location.pathname,location.origin);url.hash='lab';url.searchParams.set('exp',chaos?'chaos':'chance');
 keys.forEach(k=>url.searchParams.set(k,read(k)));url.searchParams.set('seed',seed);
 try{await navigator.clipboard.writeText(url.href);put('feedback',t('已复制实验参数链接','Experiment settings copied'))}catch{put('feedback',url.href)}
};
choose(chaos);resize();new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry])=>{active=entry.isIntersecting;sync()}).observe(canvas);
document.addEventListener('visibilitychange',sync);motion.addEventListener?.('change',()=>{if(motion.matches){paused=true;sync()}});
})();
