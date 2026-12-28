/* Clay silhouettes deform in place; finished artwork is revealed only at the end. */
window.WorkshopSculpture=(()=>{
 const NS='http://www.w3.org/2000/svg',clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
 const shapes={
  body:['M48 8 C78 4 91 24 88 49 C95 73 77 93 51 91 C23 96 10 74 13 51 C6 25 23 10 48 8Z','M48 2 C79 0 96 16 97 38 C100 63 92 89 75 96 C52 102 26 99 15 86 C5 72 4 35 5 14 C18 5 32 2 48 2Z'],
  paw:['M46 7 C69 4 82 22 77 43 C89 61 91 84 71 92 C49 98 18 90 17 71 C13 52 24 36 23 22 C24 13 33 8 46 7Z','M46 1 C77 0 91 26 84 48 C100 66 101 85 88 92 C66 103 26 101 12 91 C1 80 2 59 16 44 C2 25 17 0 46 1Z'],
  front:['M23 8 C39 4 50 12 65 8 C86 4 88 26 85 46 C94 66 91 91 70 94 C52 97 43 91 27 94 C10 94 9 71 16 48 C11 29 9 14 23 8Z','M6 1 C27 0 35 12 50 12 C69 11 78 0 95 1 L92 57 C100 77 99 94 87 98 C75 101 59 98 50 98 C34 99 13 103 5 94 C0 82 3 70 9 58Z'],
  face:['M48 9 C75 4 91 23 91 47 C97 71 80 90 56 91 C27 98 8 82 9 56 C4 31 22 10 48 9Z','M50 1 C78 1 98 20 98 48 C102 76 83 97 54 99 C24 101 2 85 2 56 C0 27 20 3 50 1Z'],
  horn:['M46 14 C59 8 65 23 70 36 L85 74 C88 87 65 93 49 91 C31 94 13 85 18 73 L32 36 C37 23 38 17 46 14Z','M49 1 C57 0 62 11 68 23 L98 71 L54 99 C50 102 44 95 38 91 L2 69 L34 13 C40 4 43 1 49 1Z'],
  eye:['M51 11 C73 12 78 32 83 49 C92 68 82 90 58 93 C37 95 17 87 18 66 C20 45 31 14 51 11Z','M54 1 C78 4 87 31 91 49 L99 85 C97 99 77 101 61 93 C40 98 14 97 2 87 L6 56 C12 28 27 0 54 1Z'],
  nose:['M49 12 C66 9 75 26 70 48 C88 61 88 81 71 91 C49 97 22 91 20 73 C19 62 29 52 28 39 C26 25 35 14 49 12Z','M50 1 C76 1 80 17 81 35 L84 58 C101 66 103 82 88 92 C70 103 30 103 12 92 C-2 81 0 66 16 58 L20 26 C22 8 31 1 50 1Z'],
  whisker:['M64 8 C77 3 85 13 82 29 C76 49 87 64 74 79 C63 93 38 95 20 84 C8 76 16 66 30 71 C47 77 60 68 59 55 C55 36 53 19 64 8Z','M56 2 C70 -1 88 0 93 3 C75 10 80 24 87 40 C98 57 99 65 88 75 C76 85 60 96 37 99 C20 102 8 93 1 88 C22 94 43 86 53 77 C68 64 72 57 67 46 C56 28 47 12 56 2Z']
 };
 let root,path,grooves,texture,source,base,target,active='';
 function el(name,attrs={}){const e=document.createElementNS(NS,name);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);return e}
 function init(svg){
  const defs=el('defs');defs.innerHTML='<radialGradient id="sculpt-clay-shade" cx="30%" cy="23%" r="85%"><stop offset="0" stop-color="#c1ad8c"/><stop offset=".55" stop-color="#958269"/><stop offset="1" stop-color="#625344"/></radialGradient><clipPath id="sculpt-clay-clip"><path/></clipPath>';
  svg.appendChild(defs);root=el('g',{id:'sculpt-clay','aria-label':'正在捏塑的粗泥坯'});path=el('path',{fill:'url(#sculpt-clay-shade)',stroke:'#574a3c','stroke-width':1.4,'stroke-linejoin':'round'});root.appendChild(path);
  texture=el('g',{'clip-path':'url(#sculpt-clay-clip)'});for(let i=0;i<100;i++)texture.appendChild(el('circle',{cx:(i*37.37)%100,cy:(i*61.61)%100,r:.25+(i%4)*.14,fill:i%2?'#e0ceb0':'#594d41',opacity:.14}));root.appendChild(texture);
  grooves=el('g',{'clip-path':'url(#sculpt-clay-clip)',fill:'none',stroke:'#5b4b3a','stroke-width':1.3,'stroke-linecap':'round'});root.appendChild(grooves);svg.appendChild(root);source=svg;root.style.display='none';
 }
 function sample(d){const p=el('path',{d}),length=p.getTotalLength();return Array.from({length:96},(_,i)=>{const q=p.getPointAtLength(length*i/96);return[q.x,q.y]})}
 function kind(id){return id.includes('whisker')?'whisker':id.includes('eye')?'eye':id.includes('rear')?'paw':id==='front-paws'?'front':id}
 function render(b,id,amount){
  if(active!==id){active=id;[base,target]=shapes[kind(id)].map(sample)}
  root.style.display=amount>=100?'none':'';root.dataset.part=id;root.dataset.progress=amount;
  const t=smooth(amount/80),flip=id==='whisker-left'||id==='rear-left';
  root.setAttribute('transform',`translate(${b.x} ${b.y}) scale(${b.width/100} ${b.height/100})`);
  const pts=base.map((p,i)=>{let x=p[0]+(target[i][0]-p[0])*t,y=p[1]+(target[i][1]-p[1])*t;if(flip)x=100-x;return[x,y]});
  const d=pts.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ')+'Z';path.setAttribute('d',d);source.querySelector('#sculpt-clay-clip path').setAttribute('d',d);
  // The base remains volumetric while sockets/mouth are pressed into the clay.
  grooves.replaceChildren();const detail=smooth((amount-30)/50);grooves.style.opacity=detail;
  const k=kind(id);
  if(k==='face')grooves.appendChild(el('ellipse',{cx:50,cy:64,rx:33,ry:5+detail*20,fill:'#655441',stroke:'#c1ac89','stroke-width':3}));
  if(k==='eye')grooves.appendChild(el('ellipse',{cx:51,cy:73,rx:9+detail*12,ry:5+detail*15,fill:'#7a6750',stroke:'#c8b28f','stroke-width':3}));
  if(k==='front')grooves.appendChild(el('path',{d:`M50 45 Q${50-detail*4} 65 50 96`}));
  if(k==='paw')grooves.appendChild(el('path',{d:'M20 58 Q49 45 78 59'}));
  if(k==='nose')grooves.appendChild(el('path',{d:`M25 76 Q35 ${80+detail*9} 50 74 Q66 ${80+detail*9} 78 76`}));
  const finish=smooth((amount-85)/15);
  root.style.opacity=1-finish;
  return finish;
 }
 function hide(){if(root)root.style.display='none'}
 return{init,render,hide};
})();
