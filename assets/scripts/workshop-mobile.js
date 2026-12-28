(()=>{
 if(!document.documentElement.classList.contains('handheld-landscape'))return;
 const header=document.querySelector('header'),menu=document.createElement('details'),toggle=document.createElement('summary'),panel=document.createElement('div');
 menu.className='craft-menu';panel.className='craft-menu-controls';toggle.setAttribute('aria-label','展开或收起工坊设置');
 header.querySelectorAll('button,a').forEach(n=>panel.appendChild(n));header.querySelector('nav')?.remove();menu.append(toggle,panel);header.appendChild(menu);
 menu.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.open=false;toggle.focus()}});
 function fit(){document.body.style.setProperty('--workshop-height',`${window.visualViewport?.height||innerHeight}px`)}
 window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);fit();
})();
