(() => {
  const root = document.documentElement;
  const nav = document.getElementById('site-navigation');
  const menu = document.querySelector('.nav-menu');
  if (nav && !nav.querySelector('a[href="/commerce/"],a[href="/en/commerce/"]')) {
    const en = root.lang === 'en';
    const link = document.createElement('a');
    link.href = en ? '/en/commerce/' : '/commerce/';
    link.textContent = en ? 'Commerce' : '商业平台';
    nav.append(link);
  }
  if (nav && menu) {
    const set = open => {
      nav.classList.toggle('is-open', open);
      menu.setAttribute('aria-expanded', String(open));
    };
    menu.addEventListener('click', () => set(!nav.classList.contains('is-open')));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        set(false);
        menu.focus();
      }
    });
    document.addEventListener('pointerdown', event => {
      if (!nav.contains(event.target) && !menu.contains(event.target)) set(false);
    });
    root.classList.add('nav-ready');
  }
  const input = document.querySelector('#q-search');
  if (input) {
    const filter = input.closest('.q-filter');
    const status = filter.querySelector('output');
    const items = Array.from(document.querySelectorAll('.q-index li'));
    const en = root.lang === 'en';
    const render = () => {
      const query = input.value.trim().toLocaleLowerCase();
      let count = 0;
      for (const li of items) {
        li.hidden = !li.textContent.toLocaleLowerCase().includes(query);
        if (!li.hidden) count += 1;
      }
      status.textContent = en ? (count ? count + ' of ' + items.length + ' notes' : 'No matching notes') : (count ? count + ' / ' + items.length + ' 篇' : '没有匹配的笔记');
    };
    filter.hidden = false;
    input.addEventListener('input', render);
    render();
  }
})();
