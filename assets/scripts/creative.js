(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const works=[
  {title:'瓦猫的日常新意',names:['瓦猫项链','瓦猫茶壶','瓦猫工艺品'],category:'随身 · 茶席 · 陈设',copy:'从佩戴的小物到茶席与陈设，瓦猫的模样走出屋脊，融入不同的生活场景。'},
  {title:'瓦猫的多样表达',names:['喜兔瓦猫','扎染瓦猫','龙年瓦猫'],category:'生肖 · 纹样 · 造型',copy:'耳朵、纹样与身形各有变化，同一个瓦猫主题，也可以拥有不同的神态。'},
  {title:'瓦猫茶具',category:'茶席里的相伴',copy:'把瓦猫的眉眼与神态融入茶具造型，让熟悉的守护形象来到一方茶席。'},
  {title:'瓦猫香台',category:'案头的一缕清香',copy:'卷曲的线条、张开的嘴与升起的轻烟，让瓦猫成为案头别致的一景。'},
  {title:'瓦猫冰箱贴',category:'日常里的小小祝福',copy:'小巧的轮廓与多彩的表情，将瓦猫变成可以留在日常生活里的小物件。'},
  {title:'青花瓦猫挂件',category:'随身的一点青花',copy:'小小挂件保留瓦猫鲜明的眉眼与大口，青白相映，灵动可亲。'},
  {title:'青花瓦猫摆件',category:'青花系列 · 第一组',copy:'青白色彩之间，两只瓦猫各具神态。凑近看看它们的眼睛、嘴边纹样与身前细节。'},
  {title:'青花瓦猫摆件',category:'青花系列 · 第二组',copy:'青花底色上点缀明亮色彩，三种不同的造型，为桌边添一份活泼的趣味。'},
  {title:'青花瓦猫工艺品',category:'青花里的匠心',copy:'高耸的额饰、舒展的卷纹与青白釉色相互映衬，呈现瓦猫鲜明而丰富的造型。'}
 ];

 let current=0,touch=null,swiped=false;
 let dwell=null,hoverTarget=null,locked=false,settleUntil=0,lastPoint=null;
 const path=i=>'../assets/images/creative-'+(i+1)+'.jpg';
 const label=i=>works[i].names?works[i].names.join(' · '):works[i].title+(i===6?' · 一':i===7?' · 二':'');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function cancelDwell(){clearTimeout(dwell);dwell=null;hoverTarget=null}
 function arm(i,e){
  if(e.pointerType!=='mouse'||!fine.matches||locked||Date.now()<settleUntil||i===current||$('viewer').open||document.hidden)return;
  if(hoverTarget===i&&dwell!==null)return;
  cancelDwell();hoverTarget=i;
  dwell=setTimeout(()=>{dwell=null;if(hoverTarget===i&&!locked){show(i)}},500);
 }
 const cards=works.map((w,i)=>{
  const b=document.createElement('button'),img=document.createElement('img'),caption=document.createElement('span');
  b.type='button';b.className='work-card';b.dataset.index=String(i);img.decoding='async';img.alt=w.names?'从左至右：'+w.names.join('、'):w.title;img.draggable=false;
  caption.className='card-caption';caption.textContent=label(i);b.append(img,caption);
  b.onclick=()=>{if(swiped){swiped=false;return}if(i===current)openViewer();else{show(i)}};
  b.addEventListener('pointerenter',e=>arm(i,e));
  b.addEventListener('pointerleave',()=>{if(hoverTarget===i)cancelDwell()});
  b.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return;
   const moved=lastPoint&&Math.hypot(e.clientX-lastPoint.x,e.clientY-lastPoint.y)>3;
   lastPoint={x:e.clientX,y:e.clientY};
   if(Date.now()<settleUntil)return;
   if(moved)locked=false;
   if(!locked)arm(i,e);
  });
  $('card-deck').appendChild(b);return b;
 });
 const thumbs=works.map((w,i)=>{const b=document.createElement('button'),img=document.createElement('img'),caption=document.createElement('span');b.type='button';b.setAttribute('aria-label','第'+(i+1)+'组：'+label(i));img.src=path(i);img.alt='';img.loading='lazy';img.decoding='async';caption.textContent=label(i);b.append(img,caption);b.onclick=()=>{show(i)};$('thumbnails').appendChild(b);return b});
 function show(i,initial=false){
  cancelDwell();if(!initial){locked=true;settleUntil=Date.now()+(reduced.matches?0:700)}
  current=(i+works.length)%works.length;const w=works[current];
  cards.forEach((b,n)=>{
   let offset=(n-current+works.length)%works.length;if(offset>4)offset-=works.length;
   b.dataset.offset=String(offset);b.dataset.away=String(Math.abs(offset)>2);
   // Fetch only visible cards. Keep loaded sources for immediate revisits.
   if(Math.abs(offset)<=2&&!b.children[0].src){b.children[0].fetchPriority=offset===0?'high':'low';b.children[0].src=path(n)}
   b.tabIndex=Math.abs(offset)>2?-1:0;b.setAttribute('aria-hidden',String(Math.abs(offset)>2));
   b.setAttribute('aria-label',label(n)+(offset===0?'，点击查看大图':'，点击移到中央'));
   b.setAttribute('aria-current',String(offset===0));
  });
  $('category').textContent=w.category;$('name').textContent=w.title;$('number').textContent=String(current+1).padStart(2,'0')+' / 09';$('count').textContent=(current+1)+' / 9';$('description').textContent=w.copy;
  $('names').replaceChildren();(w.names||[]).forEach((name,n)=>{const p=document.createElement('p'),position=document.createElement('span');position.textContent=['左','中','右'][n];p.append(position,document.createTextNode(name));$('names').appendChild(p)});
  thumbs.forEach((b,n)=>b.setAttribute('aria-current',String(n===current)));
 }
 function move(n){show(current+n)}
 function openViewer(){cancelDwell();const w=works[current];$('viewer-title').textContent=w.title;$('viewer-image').src=path(current);$('viewer-image').alt=w.names?w.names.join('、'):w.title;$('viewer-caption').textContent=w.names?'从左至右：'+w.names.join(' · '):w.category;$('viewer').showModal()}
 $('previous').onclick=()=>move(-1);$('next').onclick=()=>move(1);
 $('carousel').addEventListener('pointerleave',()=>{cancelDwell()});
 document.addEventListener('visibilitychange',()=>{cancelDwell()});
 window.addEventListener('pagehide',()=>{cancelDwell()});
 window.addEventListener('blur',cancelDwell);
 document.addEventListener('keydown',e=>{if($('viewer').open||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}});
 $('coverflow').addEventListener('pointerdown',e=>{swiped=false;cancelDwell();touch=e.pointerType==='touch'?{x:e.clientX,y:e.clientY}:null});
 $('coverflow').addEventListener('pointerup',e=>{if(touch&&Math.abs(e.clientX-touch.x)>50&&Math.abs(e.clientX-touch.x)>Math.abs(e.clientY-touch.y)){swiped=true;move(e.clientX<touch.x?1:-1)}touch=null});
 $('coverflow').addEventListener('pointercancel',()=>{touch=null});
 $('close-viewer').onclick=()=>$('viewer').close();$('viewer').addEventListener('close',()=>{locked=true});
 show(0,true);
})();
