(()=>{
const $=s=>document.querySelector(s), en=document.documentElement.lang==='en',t=(z,e)=>en?e:z;
const menu=$('#sections');
if(menu){
 document.body.classList.add('menu-ready');
 const toggle=open=>{menu.setAttribute('aria-expanded',String(open));$('#modules').classList.toggle('expanded',open)};
 menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')==='false');
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}});
}
const suite=$('[data-module=tools] .split');
if(suite){
 const nav=document.createElement('div'),panels=[...suite.children];
 nav.className='suite';suite.prepend(nav);
 const select=i=>panels.forEach((p,j)=>{p.hidden=i!==j;nav.children[j].setAttribute('aria-pressed',String(i===j))});
 panels.forEach((p,i)=>{let btn=document.createElement('button');btn.textContent=p.querySelector('h2').textContent;btn.onclick=()=>select(i);nav.append(btn)});
 select(0);
}
const catalog=$('[data-module=store] .grid,[data-module=deals] .list');
if(catalog){
 const search=document.createElement('input'),count=document.createElement('p');
 search.type='search';search.placeholder=t('搜索名称或说明','Filter by name or description');search.setAttribute('aria-label',search.placeholder);count.setAttribute('role','status');catalog.before(search,count);
 search.oninput=()=>{let n=0;for(const row of catalog.children){row.hidden=!row.textContent.toLowerCase().includes(search.value.trim().toLowerCase());if(!row.hidden)n++}count.textContent=n?n+t(' 项',' results'):t('没有匹配项','No matches')};
}
const output=$('#stats-result');
if(output){
 const bars=document.createElement('div');bars.setAttribute('aria-hidden','true');bars.style.cssText='display:flex;align-items:end;gap:2px;height:100px';bars.hidden=true;output.after(bars);
 new MutationObserver(()=>{
 bars.replaceChildren();bars.hidden=true;
 const a=$('#nums').value.trim().split(/[\s,;，；]+/).map(Number);
 if(!output.textContent.includes('\n')||a.length<2||a.length>10000)return;
 let min=Math.min(...a),max=Math.max(...a);if(max===min)return;
 const buckets=Array(24).fill(0);a.forEach(x=>buckets[Math.min(23,Math.floor((x-min)/(max-min)*24))]++);
 for(const n of buckets){let bar=document.createElement('div');bar.style.cssText='background:var(--green);flex:1;height:'+n/Math.max(...buckets)*100+'%';bars.append(bar)}
 bars.hidden=false;bars.title=t('从最小值到最大值的频数分布','Frequency distribution from minimum to maximum');
 }).observe(output,{childList:true});
}
})();
(()=>{
 const module=document.body.dataset.module;
 if(!module)return;
 const en=document.documentElement.lang==='en';
 const theme=document.querySelector('#theme');
 function update(){theme.setAttribute('aria-pressed',String(document.documentElement.dataset.theme==='dark'));theme.textContent=document.documentElement.dataset.theme==='dark'?'☀':'☾'}
 update();theme.addEventListener('click',update);
 if(module==='bounty'||module==='intel'){
 const q=document.querySelector('#query'),a=document.querySelector('#github-source');
 const change=()=>a.href='https://github.com/search?type='+(module==='intel'?'repositories':'issues')+'&q='+encodeURIComponent(q.value.trim());
 change();q.addEventListener('input',change);
 }
 if(en)return;
 const phrases={'Static hosting':'静态托管','Container installation':'容器安装','Public repositories and issues':'公开仓库与任务','Domain auction marketplace':'域名拍卖市场','Domain marketplace':'域名交易市场','Education eligibility & offers':'教育资格及优惠','Official software licensing':'官方软件授权','Official product information':'官方产品信息','Software bundles from the seller':'销售方软件套装','Official software store':'官方软件商店'};
 for(const p of document.querySelectorAll('.list p'))if(Object.hasOwn(phrases,p.textContent))p.textContent=phrases[p.textContent];
})();
