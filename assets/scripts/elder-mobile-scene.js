(() => {
  'use strict';
  if (!document.documentElement.classList.contains('handheld-landscape')) return;
  const scene = document.querySelector('.scene');
  const image = document.querySelector('.mobile-background');
  const objects = document.getElementById('objects');
  const header = document.querySelector('header');
  if (header) {
    const menu = document.createElement('details');
    menu.className = 'elder-controls-menu';
    const toggle = document.createElement('summary');
    toggle.setAttribute('aria-label', '故事与音乐设置');
    toggle.title = '展开或收起故事与音乐设置';
    const triangle = document.createElement('span');
    triangle.setAttribute('aria-hidden', 'true');
    triangle.className = 'controls-triangle';
    toggle.appendChild(triangle);
    const panel = document.createElement('div');
    panel.className = 'elder-controls-panel';
    // Move the original nodes, preserving their listeners and music state.
    header.querySelectorAll('button').forEach(button => panel.appendChild(button));
    header.querySelector('div')?.remove();
    menu.appendChild(toggle);
    menu.appendChild(panel);
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape') { menu.open = false; toggle.focus(); }
    });
    header.appendChild(menu);
  }
  // Coordinates measured against the un-cropped mobile artwork, in percent.
  const targets = [
    ['photo', '查看老照片', 5, 54, 9.3, 13],
    ['tile', '查看瓦片', 14.4, 55, 9.2, 13],
    ['clay', '查看泥坯', 24.2, 54.5, 8, 13],
    ['cat', '了解小瓦猫', 32.5, 40, 9.2, 27.5]
  ];
  targets.forEach(([key, label, x, y, width, height]) => {
    const original = objects.querySelector(`[data-item="${key}"]`);
    const target = document.createElement('button');
    target.type = 'button';
    target.className = 'object-hit';
    target.setAttribute('aria-label', label);
    target.style.cssText = `--hit-x:${x}%;--hit-y:${y}%;--hit-w:${width}%;--hit-h:${height}%`;
    // Forward to the existing button, including the cat annotation listener.
    target.addEventListener('click', () => original.click());
    objects.appendChild(target);
  });
  function fit() {
    document.body.style.setProperty('--elder-height', `${window.visualViewport?.height || innerHeight}px`);
    const width = scene.clientWidth, height = scene.clientHeight;
    const sourceWidth = image.naturalWidth || 1774;
    const sourceHeight = image.naturalHeight || 887;
    const scale = Math.max(width / sourceWidth, height / sourceHeight);
    const artWidth = sourceWidth * scale, artHeight = sourceHeight * scale;
    // Retain the elder and the table at the left; crop spare wall at the right
    // or foreground below, instead of cropping the face from the top.
    scene.style.setProperty('--elder-art-width', `${artWidth}px`);
    scene.style.setProperty('--elder-art-height', `${artHeight}px`);
    scene.style.setProperty('--elder-art-x', '0px');
    scene.style.setProperty('--elder-art-y', '0px');
  }
  image.addEventListener('load', fit);
  window.addEventListener('resize', fit);
  window.visualViewport?.addEventListener('resize', fit);
  new ResizeObserver(fit).observe(scene);
  fit();
})();
