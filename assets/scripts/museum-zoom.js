(()=>{
 'use strict';
 const gallery=document.getElementById('gallery'),dialog=document.getElementById('exhibit');
 const preview=document.createElement('div');preview.className='museum-zoom';preview.hidden=true;preview.setAttribute('aria-hidden','true');
 const viewport=document.createElement('div');viewport.className='museum-zoom-viewport';
 const caption=document.createElement('div');caption.className='museum-zoom-caption';
 preview.append(viewport,caption);gallery.appendChild(preview);
 const areas={person:{box:[.108,.28,.185,.35],name:'人物与传承'},craft:{box:[.35,.47,.285,.205],name:'材料与技艺'},works:{box:[.708,.29,.225,.385],name:'作品与创新'}};
 const photos=[...gallery.querySelectorAll('.wall-photo')];let current='',active=null;
 const canHover=matchMedia('(hover: hover) and (pointer: fine)');
 function hide(){preview.hidden=true;current='';active=null}
 function show(key,photo){
  if(dialog.open)return hide();
  const config=areas[key];if(!config)return hide();
  const image=photo?.querySelector('img'),identity=image?image.src:key;
  if(current===identity)return;current=identity;viewport.replaceChildren();
  preview.className='museum-zoom'+(key==='craft'?' museum-zoom-wide':'');
  if(image){
   const large=image.cloneNode();large.className='museum-zoom-photo';large.alt='';viewport.appendChild(large);
   viewport.style.aspectRatio='4 / 3';caption.textContent=image.alt;
  }else{
   const [x,y,w,h]=config.box,scene=document.createElement('div');scene.className='museum-zoom-scene';
   scene.style.cssText='width:'+100/w+'%;height:'+100/h+'%;left:'+(-x/w*100)+'%;top:'+(-y/h*100)+'%;';
   const backdrop=gallery.querySelector('.museum-art > img').cloneNode();backdrop.alt='';scene.appendChild(backdrop);
   if(key==='person'){const wall=gallery.querySelector('.wall-photos').cloneNode(true);scene.appendChild(wall)}
   viewport.appendChild(scene);viewport.style.aspectRatio=String((16/9)*w/h);caption.textContent=config.name;
  }
  preview.hidden=false;
 }
 function photoAt(e){return photos.find(photo=>{const r=photo.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom})}
 gallery.querySelectorAll('[data-zone]').forEach(button=>{
  button.addEventListener('pointerenter',e=>{if(!canHover.matches||e.pointerType==='touch')return;active=button;show(button.dataset.zone,button.dataset.zone==='person'?photoAt(e):null)});
  button.addEventListener('pointermove',e=>{if(active===button&&button.dataset.zone==='person')show('person',photoAt(e))});
  button.addEventListener('pointerleave',hide);
  button.addEventListener('focus',()=>{if(button.matches(':focus-visible')){active=button;show(button.dataset.zone)}});
  button.addEventListener('blur',hide);
  button.addEventListener('click',hide);
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 window.addEventListener('blur',hide);window.addEventListener('resize',hide);
})();
