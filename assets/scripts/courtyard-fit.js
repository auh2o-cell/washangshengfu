(()=>{
 'use strict';
 const screen=document.getElementById('courtyard-screen'),viewport=screen.querySelector('.viewport');
 // Also cover a phone already in landscape when it opens the page directly.
 if(matchMedia('(pointer:coarse) and (max-width:1400px)').matches)document.documentElement.classList.add('handheld-landscape');
 function fit(){
  const active=!screen.hidden;document.body.classList.toggle('courtyard-active',active);
  if(!active||!document.documentElement.classList.contains('handheld-landscape'))return;
  const height=window.visualViewport?.height||innerHeight;
  document.body.style.setProperty('--courtyard-height',height+'px');
  const r=viewport.getBoundingClientRect();
  // Cover the complete viewport, moving image AND hotspots as one coordinate system.
  const scale=Math.max(r.width/1672,r.height/941),w=1672*scale,h=941*scale;
  const header=screen.querySelector('header').getBoundingClientRect().height;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const lowY=Math.max(r.height-h,header+12-h*.1694),highY=Math.min(0,r.height-20-h*.6948);
  const y=lowY<=highY?clamp((r.height-h)*.16,lowY,highY):clamp((r.height-h)*.16,r.height-h,0);
  const lowX=Math.max(r.width-w,22-w*.132),highX=Math.min(0,r.width-22-w*.905);
  const x=lowX<=highX?clamp((r.width-w)/2,lowX,highX):(r.width-w)/2;
  for(const [key,value]of Object.entries({width:w,height:h,x,y}))screen.style.setProperty('--courtyard-scene-'+key,value+'px');
  // Labels can move slightly inward at cropped edges; their anchor lights stay on the artwork.
  for(const tag of screen.querySelectorAll('.tag')){
   tag.style.marginLeft='0px';tag.style.marginTop='0px';
   const b=tag.getBoundingClientRect();
   tag.style.marginLeft=(Math.max(4-b.left,0)+Math.min(r.right-4-b.right,0))+'px';
   tag.style.marginTop=(Math.max(r.top+header+4-b.top,0)+Math.min(r.bottom-4-b.bottom,0))+'px';
  }
 }
 new MutationObserver(fit).observe(screen,{attributes:true,attributeFilter:['hidden']});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(fit).observe(viewport);
 window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);
 window.addEventListener('pageshow',fit);fit();
})();
