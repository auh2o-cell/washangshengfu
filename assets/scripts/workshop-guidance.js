/* Visual demonstrations never change the player's progress or intercept input. */
window.WorkshopGuidance=(()=>{
 let area,hand,label,key='',ghost=null,animations=[];
 const dismissed=new Set();
 function init(host){
  area=host;hand=document.createElement('div');hand.className='craft-gesture';hand.hidden=true;hand.setAttribute('aria-hidden','true');
  hand.innerHTML='<svg viewBox="0 0 40 48"><path d="M14 28V7a4 4 0 0 1 8 0v14c4-5 7-2 7 1 5-3 8 1 7 5l-1 9c-1 6-5 10-12 10-6 0-9-3-12-7L3 29c-3-4 2-8 5-5l6 4Z" fill="#fff2d6" stroke="#59442b" stroke-width="2.5"/></svg>';
  label=document.createElement('span');label.className='craft-gesture-label';label.hidden=true;area.append(hand,label);
 }
 function clear(){animations.forEach(a=>a.cancel());animations=[];ghost?.remove();ghost=null;if(hand)hand.hidden=true;if(label)label.hidden=true;key=''}
 function dismiss(){if(key)dismissed.add(key);clear()}
 function reset(){dismissed.clear();clear()}
 function show(config){
  if(!config||dismissed.has(config.key)){clear();return}
  const unchanged=key===config.key;
  if(!unchanged){clear();key=config.key}
  const {from,to}=config;
  hand.hidden=false;label.hidden=false;hand.style.left=from.x+'px';hand.style.top=from.y+'px';
  label.textContent=config.label;label.style.left=Math.max(100,Math.min(area.clientWidth-100,from.x))+'px';label.style.top=Math.min(area.clientHeight-30,Math.max(4,from.y+42))+'px';
  if(unchanged)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const dx=to.x-from.x,dy=to.y-from.y;
  const frames=config.type==='knead'?[
   {transform:'translate(0,0)'},{transform:`translate(${dx}px,-12px)`},{transform:'translate(0,10px)'},{transform:`translate(${-dx}px,-8px)`},{transform:'translate(0,0)'}
  ]:[{transform:'translate(0,0)',opacity:0},{transform:'translate(0,0)',opacity:1,offset:.15},{transform:`translate(${dx}px,${dy}px)`,opacity:1,offset:.8},{transform:`translate(${dx}px,${dy}px)`,opacity:0}];
  if(hand.animate)animations.push(hand.animate(frames,{duration:2300,iterations:3}));
  if(config.ghost&&config.svg){
   ghost=config.ghost.cloneNode(true);ghost.removeAttribute('id');ghost.setAttribute('aria-hidden','true');ghost.style.pointerEvents='none';ghost.style.opacity='.65';config.svg.appendChild(ghost);
   if(ghost.animate)animations.push(ghost.animate([{transform:`translate(${config.offset.x}px,${config.offset.y}px)`,opacity:.65},{transform:'translate(0px,0px)',opacity:.65,offset:.8},{transform:'translate(0px,0px)',opacity:0}],{duration:2300,iterations:3,fill:'forwards'}));
  }
 }
 return{init,show,clear,dismiss,reset};
})();
