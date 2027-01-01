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
const modes={
 fractal:[t('分形深潜','Fractals'),t('海马谷藏在哪里？','Inside Seahorse Valley'),t('点选图中边界放大 3 倍，或用滑块探索海马谷。','Click a boundary to zoom 3× or explore the valley with the slider.'),t('从 z = 0 迭代 z² + c。颜色表示逃逸速度，深色表示在当前上限内未逃逸。','Iterate z² + c from zero. Color encodes escape speed. Dark regions did not escape before the limit.'),['zoom',t('放大级别','Zoom level'),0,18,5],['limit',t('迭代上限','Iteration limit'),40,300,150]],
 fourier:[t('傅里叶绘图','Fourier'),t('圆能画出方波吗？','Can circles draw a square wave?'),t('叠加奇次谐波，观察波峰边缘仍然存在的过冲。','Stack odd harmonics. Watch the overshoot near the jumps.'),'y = (4/π) Σ sin(kθ)/k · k = 1, 3, …, 2N − 1',['terms',t('谐波数','Terms'),1,35,6],['frequency',t('每分钟周期数','Cycles per minute'),2,30,10]],
 waves:[t('波源干涉','Waves'),t('哪里会始终平静？','Where do waves cancel?'),t('移动相位，观察两列波抵消形成的静止暗纹。','Shift the phase and track the dark lines of destructive interference.'),t('理想等幅波叠加，忽略衰减。两源相距 d，波长为 1。','Two equal waves without attenuation. Source spacing d in wavelengths.'),['spacing',t('间距 d / λ','Spacing d / λ'),1,8,4],['phase',t('相位差 °','Phase offset °'),0,360,0]],
 orbit:[t('轨道力学','Orbits'),t('离开圆轨道之后','Beyond a circular orbit'),t('调高切向初速度，试试何时能摆脱引力束缚。','Raise the tangential speed. When does the orbit escape?'),t('理想二体模型，μ = r₀ = 1。偏心率 e = |v₀² − 1|，采用速度 Verlet 积分。','Ideal Kepler orbit, μ = r₀ = 1. Eccentricity e = |v₀² − 1|. Velocity Verlet integration.'),['velocity',t('初速 / 圆轨道速度 (%)','Launch speed (% circular)'),50,170,120],['clockRate',t('时间倍率','Time scale'),1,10,4]]
};
let mode,elapsed=0,rows=[],cx=-.743643887037151,cy=.13182590420533;
const TAU=2*Math.PI,buffer=document.createElement('canvas'),ctx=buffer.getContext('2d');
for(const [name,[title]] of Object.entries(modes)){
 const button=document.createElement('button');button.dataset.exp=name;button.textContent=title;document.querySelector('.switches').append(button)
}
$('chance').insertAdjacentHTML('afterend','<div id="more" hidden><h3></h3><p></p><div id="ranges"></div><div class="metric" id="result"></div><p id="note"></p><button id="play"></button> <button id="again">'+t('重置','Reset')+'</button><details><summary>'+t('模型与算法','Model')+'</summary><p></p></details></div>');
function setup(useQuery){
 const [title,heading,desc,model,...controls]=modes[mode];
 const box=$('more');box.querySelector('h3').textContent=heading;box.querySelector('p').textContent=desc;box.querySelector('details p').textContent=model;
 $('ranges').innerHTML=controls.map(([id,label,min,max,v])=>'<label for="'+id+'">'+label+'<output id="'+id+'V"></output></label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+v+'">').join('');
 cx=-.743643887037151;cy=.13182590420533;
 if(useQuery&&mode==='fractal'&&['cx','cy'].every(k=>params.has(k)&&Math.abs(Number(params.get(k)))<=4)){cx=Number(params.get('cx'));cy=Number(params.get('cy'))}
 for(const [id] of controls){
 if(useQuery&&/^\d{1,3}$/.test(params.get(id)))$(id).value=params.get(id);
 $(id).oninput=()=>{if(mode==='orbit')elapsed=0;refresh()}
 }
 $('play').hidden=mode==='fractal';elapsed=0;refresh()
}
function refresh(){
 put('feedback','');for(const [id] of modes[mode].slice(4))put(id+'V',read(id));draw()
}
$('again').onclick=()=>setup(false);
$('play').onclick=()=>{paused=!paused;sync()};
function line(points,color,width=1){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function circle(x,y,r,color,filled=false){
 c.beginPath();c.arc(x,y,r,0,TAU);if(filled){c.fillStyle=color;c.fill()}else{c.lineWidth=1;c.strokeStyle=color;c.stroke()}
}
const aqua='#65ebdb',gold='#ffbe7c';
function metric(value,note,legend){put('result',value);put('note',note);put('legend',legend)}
function fourier(){
 const n=read('terms'),theta=elapsed*TAU*read('frequency')/60,R=Math.min(h*.28,w*.118),left=.18*w,start=w*.39;
 let x=left,y=h*.47;
 line([[0,y],[w,y]],'#345063');
 for(let k=1;k<2*n;k+=2){
 const r=4*R/Math.PI/k;circle(x,y,r,'#538db7');const u=x+r*Math.cos(k*theta),v=y-r*Math.sin(k*theta);
 line([[x,y],[u,v]],gold);x=u;y=v
 }
 circle(x,y,3,gold,true);line([[x,y],[start,y]],gold);
 rows=['angle,value'];const points=[];
 for(let i=0;i<=600;i++){
 const a=theta-TAU*1.5*i/600;let s=0;for(let k=1;k<2*n;k+=2)s+=Math.sin(k*a)/k;
 s*=4/Math.PI;points.push([start+(w-start)*i/600,h*.47-R*s]);rows.push(a+','+s)
 }
 line(points,aqua,2);metric('k = '+(2*n-1),t('最高谐波阶数','Highest harmonic'),t('旋转矢量  /  合成波形','Phasors  /  Waveform'))
}
let cache;
function orbit(){
 const v=read('velocity')/100,e=Math.abs(v*v-1),bound=v*v<2,period=bound?TAU/(2-v*v)**1.5:Infinity;
 const X=w*.5,Y=h*.46;
 const duration=Math.min(period,16),now=elapsed*read('clockRate')*.16%duration;
 if(!cache||cache.v!==v){
 let x=1,y=0,u=0,q=v,points=[],extent=2.3;
 rows=['time,x,y,vx,vy'];const dt=duration/4000;
 for(let i=0;i<=4000;i++){
 if(i%5===0){
 points.push([x,y]);extent=Math.max(extent,Math.abs(x),Math.abs(y));
 rows.push([i*dt,x,y,u,q].join(','))
 }
 let f=dt*.5/(x*x+y*y)**1.5;u-=x*f;q-=y*f;x+=u*dt;y+=q*dt;
 f=dt*.5/(x*x+y*y)**1.5;u-=x*f;q-=y*f
 }
 cache={v,points,extent,rows}
 }
 rows=cache.rows;
 const scale=Math.min(w*.46,h*.39)/cache.extent;
 const points=cache.points.map(([x,y])=>[X+x*scale,Y-y*scale]),body=points[Math.floor(now/duration*800)];
 for(let j=1;j<=4;j++)circle(X,Y,j*scale,'#1d3b52');
 line(points,'#468ea3',1.6);line([[X,Y],body],'#677480');
 for(let j=0;j<points.length;j+=25)circle(...points[j],1.6,aqua,true);
 circle(X,Y,10,gold,true);circle(...body,6,'white',true);
 metric('e = '+e.toFixed(3),!bound?t('逃逸 · 双曲线','Escape · hyperbola'):e===0?t('圆轨道','Circular orbit'):t('束缚 · 椭圆','Bound · ellipse'),t('等时间隔采样 · 最多演示 16 个时间单位后重播','Equal time samples · replay after at most 16 time units'))
}
function field(){
 const fract=mode==='fractal',W=Math.min(Math.round(w),fract?900:350),H=Math.round(W*h/w),S=Math.min(W,H);
 buffer.width=W;buffer.height=H;const img=ctx.createImageData(W,H),data=img.data;
 const z=fract?3**read('zoom'):1,max=fract?read('limit'):0,d=fract?0:read('spacing'),phi=fract?0:read('phase')*Math.PI/180;
 const ox=z===1?-.5:cx,oy=z===1?0:cy;
 rows=[fract?'real,imaginary,iterations':'x,y,amplitude'];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const k=4*(j*W+i),x=(i-W/2)/S,y=(H/2-j)/S;
 if(fract){
 const a=ox+x*3.3/z,b=oy+y*3.3/z;
 let r=0,s=0,m=0;
 while(m<max&&r*r+s*s<4){const u=r*r-s*s+a;s=2*r*s+b;r=u;m++}
 const v=m===max?0:.5+.5*Math.cos(.24*(m-Math.log2(Math.log(Math.sqrt(r*r+s*s))))+2);
 data[k]=5+245*v**4;data[k+1]=20+185*v;data[k+2]=36+170*Math.sqrt(v);
 if(j===Math.floor(H/2))rows.push([a,b,m].join(','))
 }else{
 const a=12*x,b=12*y,L=TAU*elapsed*.6;
 const u=(Math.cos(TAU*Math.sqrt((a-d/2)**2+b*b)-L)+Math.cos(TAU*Math.sqrt((a+d/2)**2+b*b)-L+phi))/2;
 data[k]=6+(u>0?78*u:-240*u);data[k+1]=23+Math.abs(u)*(u>0?200:140);data[k+2]=39+Math.abs(u)*(u>0?188:50);
 if(j===Math.floor(H/2))rows.push([a,b,u].join(','))
 }
 data[k+3]=255
 }
 ctx.putImageData(img,0,0);c.drawImage(buffer,0,0,w,h);
 if(fract)metric('× '+z.toLocaleString('en-US'),t('中心 ','Center ')+ox.toFixed(10)+' '+(oy>=0?'+':'−')+' '+Math.abs(oy).toFixed(10)+'i','Mandelbrot · CSV '+t('水平中线','center row'));
 else{for(let sign of [-1,1])circle(w/2+sign*d*S*w/W/24,h/2,4,'white',true);
 metric(Math.abs(Math.cos(phi/2)).toFixed(3),t('中点相对振幅','Relative midpoint amplitude'),t('青色波峰 · 琥珀色波谷 · CSV 水平中线','Crests / troughs · CSV center row'))}
}
canvas.onclick=e=>{
 if(mode!=='fractal'||read('zoom')>=18)return;
 const z=3**read('zoom'),s=3.3/Math.min(w,h)/z;
 cx=(z===1?-.5:cx)+(e.offsetX-w/2)*s;cy=(z===1?0:cy)+(h/2-e.offsetY)*s;
 $('zoom').value=read('zoom')+1;refresh()
};

function draw(){if(!w)return;c.fillStyle='#071827';c.fillRect(0,0,w,h);if(mode==='fourier')fourier();else if(mode==='orbit')orbit();else if(modes[mode])field();else chaos?attractor():chart()}
function resize(){
 const width=canvas.clientWidth,height=canvas.clientHeight;
 const d=Math.min(devicePixelRatio,2);
 if(w===width&&h===height&&canvas.width===Math.floor(width*d)&&canvas.height===Math.floor(height*d))return;
 w=width;h=height;
 canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);draw()
}
function tick(now){frame=0;if(paused||document.hidden||!active)return;
 if(now-last>=(w<500?48:32)){if(chaos)advance(w<500?14:9);else elapsed+=Math.min(.08,(now-last)/1000);draw();last=now}
 frame=requestAnimationFrame(tick)
}
function sync(){
 if(frame)cancelAnimationFrame(frame);frame=0;
 put('freeze',paused?t('继续','Resume'):t('暂停','Pause'));
 put('play',$('freeze').textContent);
 if(!['chance','fractal'].includes(mode)&&!paused&&active&&!document.hidden)frame=requestAnimationFrame(tick)
}
function choose(name,useQuery=false){
 mode=Object.prototype.hasOwnProperty.call(modes,name)||name==='chaos'?name:'chance';
 chaos=mode==='chaos';$('chaos').hidden=!chaos;$('chance').hidden=mode!=='chance';$('more').hidden=!modes[mode];
 document.querySelectorAll('[data-exp]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.exp===mode)));
 canvas.classList.toggle('rotate',chaos);canvas.tabIndex=chaos?0:-1;
 canvas.style.cursor=mode==='fractal'?'zoom-in':'';
 canvas.setAttribute('aria-label',document.querySelector('[data-exp="'+mode+'"]').textContent);
 put('feedback','');if(modes[mode])setup(useQuery);else if(chaos)reset();else simulate();sync()
}
document.querySelectorAll('[data-exp]').forEach(button=>button.onclick=()=>choose(button.dataset.exp));
keys.forEach(k=>$(k).oninput=()=>{put('feedback','');chaos?reset():simulate()});
$('simulate').onclick=()=>{seed=(Math.random()*4294967296)>>>0||1;simulate();put('feedback',t('已重新抽样','New sample generated'))};
$('freeze').onclick=()=>{paused=!paused;sync()};$('restart').onclick=reset;
let drag;
canvas.onpointerdown=e=>{if(chaos){drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}};
canvas.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.01;pitch=drag[3]+(e.clientY-drag[1])*.01;draw()}};
canvas.onlostpointercapture=()=>drag=null;
canvas.onkeydown=e=>{if(!chaos||!e.key.startsWith('Arrow'))return;e.preventDefault();e.stopPropagation();yaw+=.13*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));pitch+=.13*((e.key==='ArrowUp')-(e.key==='ArrowDown'));draw()};
function save(blob,ext){
 if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='XUARO-'+mode+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('saveplot').onclick=()=>canvas.toBlob(blob=>save(blob,'png'));
$('savedata').onclick=()=>{
 const data=modes[mode]?rows:chaos?['time,xA,yA,zA,xB,yB,zB,rho,epsilon',...paths.map(([i,a,b])=>[i*.005,...a,...b,read('rho'),10**(-read('delta'))].join(','))]:['score,observed,expected,threshold,seed',...bins.map((v,i)=>[i,v,read('people')*coeff[i]/1024,read('hits'),seed].join(','))];
 save(new Blob([data.join('\n')],{type:'text/csv'}),'csv')
};
$('share').onclick=async()=>{
 const url=new URL(location.pathname,location.origin);url.hash='lab';url.searchParams.set('exp',mode);
 if(modes[mode]){
 for(const [k] of modes[mode].slice(4))url.searchParams.set(k,read(k));
 if(mode==='fractal'){url.searchParams.set('cx',cx);url.searchParams.set('cy',cy)}
 }else{
 keys.forEach(k=>url.searchParams.set(k,read(k)));url.searchParams.set('seed',seed);}
 try{await navigator.clipboard.writeText(url.href);put('feedback',t('已复制实验参数链接','Experiment settings copied'))}catch{put('feedback',url.href)}
};
choose(params.get('exp'),true);resize();if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);else window.addEventListener("resize",resize);
if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{active=entry.isIntersecting;sync()}).observe(canvas);else{active=true;sync()}
document.addEventListener('visibilitychange',sync);motion.addEventListener?.('change',()=>{if(motion.matches){paused=true;sync()}});
})();
