(() => {
  const root = document.documentElement;
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const theme = document.querySelector('#theme');
  const resolvedTheme = () => root.dataset.theme || (scheme.matches ? 'dark' : 'light');
  function syncTheme() {
    theme.textContent = resolvedTheme() === 'dark' ? '浅色模式' : '深色模式';
  }
  theme.addEventListener('click', () => {
    root.dataset.theme = resolvedTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('journal-theme', root.dataset.theme); } catch {}
    syncTheme();
  });
  scheme.addEventListener?.('change', syncTheme);
  syncTheme();

  const feed = document.querySelector('#feed');
  const status = document.querySelector('#status');
  const filters = document.querySelector('.filters');
  const statusText = document.createTextNode('');
  const viewer = document.querySelector('#viewer');
  const viewerImage = document.querySelector('#viewer-image');
  const viewerTitle = document.querySelector('#viewer-title');
  const previous = document.querySelector('#previous');
  const next = document.querySelector('#next');
  const position = document.querySelector('#image-position');
  const mediaDetails = {
    'game-may-2026-trim.mp4': ['迷你世界 · 2026年5月1日', './media/mini-world.webp'],
    'game-clip.mp4': ['游戏剪辑', './media/game-clip.webp'],
  };
  let activeGallery, activeImage, returnFocus;

  function localMedia(path, directory) {
    try {
      const u = new URL(path, location.href);
      return u.origin === location.origin && u.pathname.startsWith('/journal/' + directory + '/') ? u.href : null;
    } catch { return null; }
  }
  function updateViewer() {
    const info = activeGallery[activeImage];
    viewerTitle.textContent = info.title;
    viewerImage.src = info.url;
    viewerImage.alt = info.alt;
    previous.disabled = activeImage === 0;
    next.disabled = activeImage >= activeGallery.length - 1;
    position.textContent = (activeImage + 1) + ' / ' + activeGallery.length;
  }
  function step(n) {
    if (!activeGallery || activeImage + n < 0 || activeImage + n >= activeGallery.length) return;
    activeImage += n;
    const from = document.activeElement;
    updateViewer();
    if (from.disabled) (n > 0 ? previous : next).focus();
  }
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  document.querySelector('#close-viewer').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => { viewerImage.removeAttribute('src'); returnFocus?.focus(); });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  function create(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }

  function entry(post) {
    const box = create('article', 'entry');
    const text = post.text || '';
    const index = text.indexOf(' · ');
    let title = text;
    let note = '';
    if (index !== -1) {
      title = text.slice(0, index);
      note = text.slice(index + 3);
    }
    const copy = create('div', 'entry-copy');
    const time = create('time', '', post.date);
    time.dateTime = post.date;
    copy.append(time, create('h4', '', title));
    if (note) copy.append(create('p', '', note));
    box.append(copy);
    const gallery = (post.images || []).map((path, i) => ({
      url: localMedia(path, 'photos'), alt: title + ' · 照片 ' + (i + 1), title,
    })).filter(img => img.url);
    if (gallery.length) {
      const grid = create('div', 'photos');
      gallery.forEach((info, i) => {
        const a = create('a');
        a.href = info.url;
        const img = create('img');
        img.src = info.url;
        img.alt = info.alt;
        img.loading = 'lazy';
        img.decoding = 'async';
        a.append(img);
        a.addEventListener('click', e => {
          if (!viewer.showModal || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          activeGallery = gallery; activeImage = i; returnFocus = a;
          updateViewer();
          viewer.showModal();
        });
        grid.append(a);
      });
      box.append(grid);
    }
    const sources = (post.videos || []).map(path => localMedia(path, 'videos')).filter(Boolean);
    if (sources.length) {
      box.classList.add('has-video');
      const grid = create('div', 'videos');
      sources.forEach((src, i) => {
        const [label, poster] = mediaDetails[new URL(src).pathname.split('/').pop()] || ['视频 ' + (i + 1)];
        const figure = create('figure');
        const video = create('video');
        video.controls = true;
        video.preload = 'none';
        video.playsInline = true;
        video.src = src;
        if (poster) video.poster = poster;
        video.setAttribute('aria-label', label);
        const fallback = create('a', '', '打开视频');
        fallback.href = src;
        video.append(fallback);
        figure.append(video, create('figcaption', '', label));
        grid.append(figure);
      });
      box.append(grid);
    }
    return box;
  }

  fetch('./posts.json', {cache:'no-cache'}).then(response => {
    if (!response.ok) throw new Error('posts unavailable');
    return response.json();
  }).then(posts => {
    if (!Array.isArray(posts)) throw new Error('posts unavailable');
    posts.sort((a,b) => String(b.date).localeCompare(String(a.date)));
    const years = new Map();
    for (const post of posts) {
      const year = String(post.date).slice(0,4);
      if (!years.has(year)) {
        const group = create('section','year-group');
        const cards = create('div','cards');
        group.append(create('h3','',year),cards);
        feed.append(group);
        years.set(year,{group,cards});
      }
      const item = entry(post);
      item.dataset.images = String(Boolean(post.images?.length));
      item.dataset.videos = String(Boolean(post.videos?.length));
      years.get(year).cards.append(item);
    }
    status.replaceChildren(statusText);
    function filter(key) {
      let count = 0;
      for (const {group,cards} of years.values()) {
        let visible = 0;
        for (const item of cards.children) {
          item.hidden = key !== 'all' && item.dataset[key] !== 'true';
          if (item.hidden) item.querySelectorAll('video').forEach(v => v.pause());
          else visible += 1;
        }
        group.hidden = visible === 0;
        count += visible;
      }
      statusText.textContent = count ? count + ' 组动态' : '暂时没有这类动态。';
      filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.filter === key)));
    }
    filters.hidden = false;
    filters.addEventListener('click', e => {
      const button = e.target.closest('button[data-filter]');
      if (button) filter(button.dataset.filter);
    });
    filter('all');
  }).catch(() => { status.textContent = '暂时无法加载动态，请刷新后重试。'; });
})();
