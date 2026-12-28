(() => {
  'use strict';
  if (!document.documentElement.classList.contains('handheld-landscape')) return;
  const museum = document.body.dataset.view === 'museum';
  const gallery = museum ? document.getElementById('gallery') : null;
  const image = museum ? gallery.querySelector('.museum-art > img') : null;
  if (museum) {
    const header = document.querySelector('header');
    const menu = document.createElement('details');
    menu.className = 'explore-menu';
    const toggle = document.createElement('summary');
    toggle.setAttribute('aria-label', '展开或收起展区与音乐设置');
    const panel = document.createElement('div');
    panel.className = 'explore-controls';
    header.querySelectorAll('button').forEach(button => panel.appendChild(button));
    menu.append(toggle, panel);
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape') { menu.open = false; toggle.focus(); }
    });
    header.appendChild(menu);
  }
  function fit() {
    document.body.style.setProperty('--explore-height', `${window.visualViewport?.height || innerHeight}px`);
    if (!museum) return;
    const w = gallery.clientWidth, h = gallery.clientHeight;
    const sourceW = image.naturalWidth || 1671, sourceH = image.naturalHeight || 941;
    const scale = Math.max(w / sourceW, h / sourceH);
    const width = sourceW * scale, height = sourceH * scale;
    // All photographs and clickable zones stay on the same proportional plane.
    gallery.style.setProperty('--museum-width', `${width}px`);
    gallery.style.setProperty('--museum-height', `${height}px`);
    gallery.style.setProperty('--museum-x', `${(w - width) / 2}px`);
    gallery.style.setProperty('--museum-y', `${(h - height) * .38}px`);
  }
  image?.addEventListener('load', fit);
  window.addEventListener('resize', fit);
  window.visualViewport?.addEventListener('resize', fit);
  if (gallery) new ResizeObserver(fit).observe(gallery);
  fit();
})();
