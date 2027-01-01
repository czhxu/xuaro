(()=>{
'use strict';
// Older Worker versions can still include the original file in the bridge.
if(window.__xuaroInterface)return;
window.__xuaroInterface=true;
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q)),en=document.documentElement.lang==='en',t=(z,e)=>en?e:z,mod=document.body.dataset.module;
const glyph={
 store:'M4 8h16l1 13H3L4 8Zm4 1V6a4 4 0 0 1 8 0v3M8 14q4 5 8 0',
 tools:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h3m4 0h11M7 4h4v4H7zM13 10h4v4h-4zM6 16h4v4H6z',
 intel:'M3 20h18M5 16v-4m5 4V9m5 7v-5m5 5V6M3 8l7-5 5 3 5-4',
 domains:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18M12 3q-8 9 0 18 8-9 0-18Z',
 deals:'M3 4h9l9 9-8 8-10-10ZM7 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0M11 15l4-4',
 deploy:'M3 8l9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5',
 bounty:'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l9-9m-5 1v4h4',
 api:'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
 commerce:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 close:'M5 5l14 14M5 19 19 5',menu:'M3 7h18M3 16h13',
 arrow:'M4 12h16m-6-6 6 6-6 6',up:'M12 20V4m-7 7 7-7 7 7',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 file:'M5 3h9l5 5v13H5ZM14 3v6h5M9 13h6m-6 4h4',
 lab:'M8 3h8m-6 0v7L3 20q0 1 2 1h14q2 0 2-1l-7-10V3M7 15h10',
 mail:'M3 5h18v14H3ZM3 6l9 7 9-7',
 download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
 copy:'M8 8h13v13H8zM16 5V3H3v13h2',tick:'M4 12l5 5 11-11',
 plus:'M12 4v16M4 12h16',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 grid:'M3 4h18v16H3ZM3 9h18M3 14h18M9 9v11m6-11v11',
 calc:'M5 2h14v20H5ZM8 6h8v3H8ZM9 13h.5m5 0h.5m-6 4h.5m5 0h.5'
};
function icon(k){const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('class','xi');p.setAttribute('d',glyph[k]||glyph.file);s.append(p);return s}
function add(node,key){if(node){node.prepend(icon(key));node.classList.add('with-xi')}}
function button(key,label){const b=document.createElement('button');b.type='button';b.title=label;b.setAttribute('aria-label',label);b.className='xi-btn';b.append(icon(key));return b}
const commerce=['store','tools','intel','domains','deals','deploy','bounty','api'];
all('.tabs a').forEach((a,i)=>add(a,commerce[i]));
all('.atlas-feature a').forEach((a,i)=>add(a,['book','file','lab','store'][i]));
all('.suite button').forEach((a,i)=>add(a,['intel','calc','api','grid'][i]));
all('.hero-actions a').forEach((a,i)=>add(a,['lab','commerce','book'][i]));
all('[data-module=commerce] .tile,[data-module=store] .tile').forEach((tile,i)=>{
 let k=mod==='commerce'?commerce[i]:['grid','api','domains','deploy'][i];
 const art=document.createElement('div');art.className='xi-art';art.append(icon(k));tile.prepend(art);
 const a=tile.querySelector('a');if(a){a.setAttribute('aria-label',tile.querySelector('h2').textContent);a.textContent=t('打开','Explore');a.append(icon('arrow'))}
});
for(const [selector,k] of [['#email','mail'],['#export','download'],['#clear','close'],['#search-form button','search'],['#domain-form button','search'],['#load-catalog','api'],['#csv-run','grid'],['#json-format','api'],['#profit','calc'],['#stats','intel'],['.browse','arrow']])add($(selector),k);
const pageKey=location.pathname.split('/').pop().split('.')[0];add($('.page-main .heading .overline'),({research:'lab',technology:'api',insights:'intel',capabilities:'deploy',contact:'mail',other:'domains',community:'grid'})[pageKey]||'book');
const toggle=$('#sections,.nav-menu');
if(toggle){
 const sync=()=>toggle.replaceChildren(icon(toggle.getAttribute('aria-expanded')==='true'?'close':'menu'));
 toggle.setAttribute('aria-label',t('导航菜单','Navigation menu'));toggle.classList.add('xi-btn');sync();
 new MutationObserver(sync).observe(toggle,{attributes:true,attributeFilter:['aria-expanded']});
}
if(mod){
 const theme=$('#theme'),sync=()=>theme.replaceChildren(icon(document.documentElement.dataset.theme==='dark'?'sun':'moon'));sync();theme.addEventListener('click',sync);theme.classList.add('xi-btn');
 const hero=$('main .hero');hero.querySelector('.eyebrow').prepend(icon(mod));
 const actions=$('.top .actions');actions.querySelectorAll('a')[2].classList.add('xi-lang');
 for(const [i,a] of [...actions.querySelectorAll("a")].slice(0,2).entries()){const link=a.cloneNode(true);link.className="xi-mobile-link";add(link,i?"book":"commerce");$(".tabs").append(link)}
 if(mod==='commerce')all('.tile .eyebrow').forEach(e=>e.hidden=true);
}
const host=$('.nav-tools,.top .actions,.x-journal .bar');
if(host&&typeof HTMLDialogElement!=='undefined'){
 const label=t('搜索页面和研究笔记','Find pages and research notes'),open=button('search',label+' (Ctrl K)');
 open.classList.add('find-x');host.insertBefore(open,host.querySelector('a.lang-switch,.xi-lang,#theme'));
 const dialog=document.createElement('dialog');dialog.className='xi-finder';dialog.setAttribute('aria-label',label);
 const line=document.createElement('div'),input=document.createElement('input'),close=button('close',t('关闭','Close')),list=document.createElement('div');
 line.className='find-top';list.className='find-list';input.type='search';input.placeholder=label;input.setAttribute('aria-label',label);input.autocomplete='off';line.append(icon('search'),input,close);dialog.append(line,list);document.body.append(dialog);
 const pages=[[["/commerce/", "数字商业平台", "commerce"], ["/about.html", "关于 XUARO", "file"], ["/api/", "数据接口", "api"], ["/bounty/", "开发悬赏", "bounty"], ["/capabilities.html", "从研究走向应用", "file"], ["/community.html", "研究交流社区", "file"], ["/contact.html", "联系 XUARO", "file"], ["/deals/", "软件优惠", "deals"], ["/deploy/", "部署服务", "deploy"], ["/domains/", "域名情报", "domains"], ["/", "首页", "file"], ["/insights.html", "研究洞察", "file"], ["/intel/", "商业情报", "intel"], ["/other.html", "其他公益", "file"], ["/research-notes/rational-structures.html", "四参数有理数族的代数结构与精确计数", "file"], ["/research.html", "核心研究领域", "file"], ["/store/", "商城", "store"], ["/technology.html", "研究与技术体系", "file"], ["/tools/", "在线工具", "tools"], ["/research-notes/quant/alpha-forge.html", "Alpha Forge：把因子从资金规则中拆出来", "book"], ["/research-notes/quant/capital-manuscripts.html", "两篇资金模型手稿：固定止损与单侧轨道", "book"], ["/research-notes/quant/chain-opportunities.html", "链上新币、退出能力与沉睡资产唤醒", "book"], ["/research-notes/quant/directional-oos.html", "方向性样本外：滚动选择器对照实验", "book"], ["/research-notes/quant/early-grid.html", "AI 动态网格与跨市场原型", "book"], ["/research-notes/quant/flashblade.html", "FlashBlade：短时动量与盘口失衡", "book"], ["/research-notes/quant/funding-basis.html", "资金费率与现货—永续价差", "book"], ["/research-notes/quant/", "量化研究档案", "book"], ["/research-notes/quant/mean-reversion.html", "均值回归：从价格衰竭到概率偏离", "book"], ["/research-notes/quant/options-volatility.html", "BTC／ETH 期权：隐含波动率与对冲成本", "book"], ["/research-notes/quant/predict-orderbook.html", "Predict.fun 第二阶段：订单簿实录与冻结样本外", "book"], ["/research-notes/quant/predict-proxy.html", "Predict.fun 第一阶段：代理赔率与多结果结构", "book"], ["/research-notes/quant/pump-reversal.html", "暴涨币瀑布：事件路径、反转与先涨后跌", "book"], ["/research-notes/quant/quant-rail.html", "Quant Rail：路径账本、停止规则与资金占用", "book"], ["/research-notes/quant/research-infrastructure.html", "AlphaOS 与 Web333：研究平台及工程验收", "book"], ["/research-notes/quant/research-methods.html", "流动性机制与四条研究主线", "book"], ["/research-notes/quant/tail-and-cppi.html", "趋势保险与 CPPI：组合尾部风险", "book"], ["/research-notes/quant/thin-book-mft.html", "MFT：小资金薄盘口冲击研究", "book"]], [["/en/commerce/", "Digital workspace", "commerce"], ["/en/about.html", "About XUARO", "file"], ["/en/api/", "API", "api"], ["/en/bounty/", "Bounty", "bounty"], ["/en/capabilities.html", "From Research to Application", "file"], ["/en/community.html", "Research dialogue", "file"], ["/en/contact.html", "Contact XUARO", "file"], ["/en/deals/", "Deals", "deals"], ["/en/deploy/", "Deploy", "deploy"], ["/en/domains/", "Domains", "domains"], ["/en/", "Home", "file"], ["/en/insights.html", "Research Insights", "file"], ["/en/intel/", "Intel", "intel"], ["/en/other.html", "Public Resources", "file"], ["/en/research-notes/rational-structures.html", "Algebraic Structure and Exact Counting of a Four-Parameter Rational Family", "file"], ["/en/research.html", "Core research areas", "file"], ["/en/store/", "Store", "store"], ["/en/technology.html", "Research and Technology", "file"], ["/en/tools/", "Tools", "tools"], ["/en/research-notes/quant/alpha-forge.html", "Alpha Forge: the factor research layer", "book"], ["/en/research-notes/quant/capital-manuscripts.html", "Two capital-model manuscripts", "book"], ["/en/research-notes/quant/chain-opportunities.html", "On-chain discovery, exit liquidity and dormant assets", "book"], ["/en/research-notes/quant/directional-oos.html", "Directional out-of-sample comparisons", "book"], ["/en/research-notes/quant/early-grid.html", "AI grid and cross-market prototypes", "book"], ["/en/research-notes/quant/flashblade.html", "FlashBlade: short-horizon momentum", "book"], ["/en/research-notes/quant/funding-basis.html", "Funding and spot–perpetual spreads", "book"], ["/en/research-notes/quant/", "Quantitative Research Archive", "book"], ["/en/research-notes/quant/mean-reversion.html", "Mean reversion: price exhaustion and probability deviations", "book"], ["/en/research-notes/quant/options-volatility.html", "BTC and ETH options: implied volatility and hedge costs", "book"], ["/en/research-notes/quant/predict-orderbook.html", "Predict.fun II: recorded books and frozen OOS", "book"], ["/en/research-notes/quant/predict-proxy.html", "Predict.fun I: proxy odds and contract structure", "book"], ["/en/research-notes/quant/pump-reversal.html", "Pump-reversal: event paths and adverse continuation", "book"], ["/en/research-notes/quant/quant-rail.html", "Quant Rail: path ledger and capital usage", "book"], ["/en/research-notes/quant/research-infrastructure.html", "AlphaOS and Web333: infrastructure and engineering validation", "book"], ["/en/research-notes/quant/research-methods.html", "Liquidity mechanisms and the four research tracks", "book"], ["/en/research-notes/quant/tail-and-cppi.html", "Trend insurance and CPPI: portfolio tail risk", "book"], ["/en/research-notes/quant/thin-book-mft.html", "MFT: thin-book impact research", "book"]]];
 const results=()=>{list.replaceChildren();let query=input.value.trim().toLowerCase();
 for(const [path,title,key] of pages[+en]){
 if(!(title+' '+path).toLowerCase().includes(query))continue;
 const a=document.createElement('a');a.href=path;a.append(icon(key),document.createTextNode(title),icon('arrow'));list.append(a);
 }
 if(!list.children.length)list.textContent=t('未找到相关页面，试试其他关键词。','No matching pages. Try another keyword.');list.scrollTop=0};
 function show(){input.value='';results();dialog.showModal();input.focus()}
 open.onclick=show;close.onclick=()=>dialog.close();input.oninput=results;
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!$('dialog[open]')){e.preventDefault();show()}});
 dialog.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();return}const a=[...list.children],i=a.indexOf(document.activeElement);if(e.key==='Enter'&&e.target===input){e.preventDefault();a[0]?.click()}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();(a[i+(e.key==='ArrowDown'?1:-1)]||input).focus()}};
}
if($('.q-article,.x-journal,.page-main,.exchange')){
 const top=button('up',t('回到顶部','Back to top'));top.classList.add('xi-up');document.body.append(top);top.onclick=()=>{window.scrollTo(0,0);$('.logo,.home')?.focus({preventScroll:true})};
 const toc=all('.q-toc a'),bar=document.createElement('div');bar.className='xi-progress';if(toc.length)document.body.append(bar);
 const headings=toc.map(a=>document.getElementById(decodeURIComponent(a.hash.slice(1))));
 let current,scheduled=false;
 const update=()=>{scheduled=false;const show=scrollY>=innerHeight*.7;
 if(top.hidden===show)top.hidden=!show;
 if(!toc.length)return;
 bar.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
 let i=headings.length-1;
 while(i>0&&(!headings[i]||headings[i].getBoundingClientRect().top>=150))i--;
 if(current!==toc[i]){current?.classList.remove('reading');current=toc[i];current?.classList.add('reading')}};
 const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update)}};
 update();addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
}
if($('#inquiry')){
 const jump=document.createElement('a');jump.className='xi-cart';jump.href='#inquiry';$('.hero').after(jump);
 const update=()=>{jump.replaceChildren(icon('store'),document.createTextNode(t('查看询价单','Review inquiry')+' ('+all('#cart button').length+')'))};
 new MutationObserver(update).observe($('#cart'),{childList:true});update();
}
if(mod==='api'){
 const code=$('main code'),copy=button('copy',t('复制接口地址','Copy endpoint URL'));code.after(copy);
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(code.textContent.replace(/^GET /,''));copy.replaceChildren(icon('tick'))}catch{getSelection().selectAllChildren(code);copy.title=t('请手动复制','Copy manually')}setTimeout(()=>copy.replaceChildren(icon('copy')),1800)};
}
})();
