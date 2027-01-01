// Warm only a public page the visitor has shown intent to open.
// No session, search, form, API, or third-party URLs are eligible.
(() => {
  const c = navigator.connection;
  if (c?.saveData || ['slow-2g','2g','3g'].includes(c?.effectiveType)) return;
  const prefetched=new Set();
  const link=document.createElement('link');
  if(!link.relList?.supports?.('prefetch'))return;
  function hint(a){
    if(!a?.isConnected || a.download || a.hasAttribute('download') || a.target ||
        a.origin!==location.origin || a.search || a.hash || a.pathname===location.pathname ||
        document.hidden || prefetched.size>=3 || prefetched.has(a.href))return;
    if(!/^\/(?:en\/)?(?:(?:index|research|about|technology|capabilities|insights|other|contact|community)\.html|(?:commerce|store|tools|deals|api|intel|bounty|domains|deploy)\/|research-notes\/(?:quant\/([\w-]+\.html)?|rational-structures\.html))?$/.test(a.pathname))return;
    const l=document.createElement('link');
    l.rel='prefetch';l.as='document';l.href=a.href;l.fetchPriority='low';
    prefetched.add(a.href);document.head.append(l);
  }
  let timer;
  document.addEventListener('pointerover', e=>{
    if(e.pointerType!=='mouse')return;
    const a=e.target.closest('a[href]');
    if(!a || a.contains(e.relatedTarget))return;
    clearTimeout(timer);
    timer=setTimeout(()=>hint(a),95);
  },{passive:true});
  document.addEventListener('pointerout',e=>{
    const a=e.target.closest('a[href]');
    if(a&&!a.contains(e.relatedTarget))clearTimeout(timer);
  },{passive:true});
  document.addEventListener('pointerdown',e=>{
    if(e.isPrimary&&e.button===0&&!e.metaKey&&!e.altKey&&!e.ctrlKey&&!e.shiftKey)hint(e.target.closest('a[href]'));
  },{passive:true});
})();
