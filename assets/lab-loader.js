// Direct experiment and anchor links stay eager. Other visits pay for the
// simulations only when the visitor approaches the bench or activates it.
(()=>{
  const zone=document.getElementById('lab');
  if(!zone)return;
  const anchor=document.querySelector('a[href="#lab"]');
  let io,loading=false,queued;
  function start(){
    if(loading)return;
    loading=true;
    io?.disconnect();
    zone.setAttribute('aria-busy','true');
    const s=document.createElement('script');
    s.src='__LAB_SOURCE__';
    s.onload=()=>{
      zone.removeAttribute('aria-busy');
      zone.removeEventListener('click',handle,true);
      if(queued?.isConnected)queued.click();
      queued=null;
    };
    s.onerror=()=>{
      loading=false;
      zone.removeAttribute('aria-busy');
      const retry=document.createElement('button');
      retry.textContent=document.documentElement.lang==='en'?'Retry loading the lab':'重新加载实验';
      retry.onclick=()=>{retry.remove();start()};
      document.getElementById('feedback').replaceChildren(retry);
    };
    document.head.append(s);
  }
  function handle(e){
    const target=e.target.closest('[data-exp],#simulate,#restart,#freeze');
    if(target){e.preventDefault();queued=target}
    start();
  }
  zone.addEventListener('click',handle,true);
  zone.addEventListener('focusin',start,{once:true});
  anchor?.addEventListener('pointerdown',start,{once:true,passive:true});
  anchor?.addEventListener('click',start,{once:true});
  if(!('IntersectionObserver'in window)||location.hash==='#lab'||new URLSearchParams(location.search).has('exp'))start();
  else{
    io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))start()},{rootMargin:'240px 0px'});
    io.observe(zone);
  }
})();
