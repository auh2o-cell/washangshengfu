(()=>{'use strict';
const $=id=>document.getElementById(id),dialog=$('exhibit'),visited=new Set();
const sourceA='<a href="https://www2.xinhuanet.com/ci/20251124/c506dd3a55764ddca10d5a158c8a014e/c.html" target="_blank" rel="noopener noreferrer">新华网 · 2025年11月24日人物报道</a>';
const sourceB='<a href="https://www.xinhuanet.com/photo/20260430/764ec022c9c94bc2aef9e281752af102/c.html?page=2" target="_blank" rel="noopener noreferrer">新华网 · 2026年4月30日青年手艺人报道</a>';
const slot=(name,note)=>`<div class="placeholder" role="img" aria-label="${name}，照片待补充"><span class="frame-mark" aria-hidden="true">留影</span><span>${name}</span><small>照片待补充<br>${note}</small></div>`;
const photos={
 '传承人肖像':['museum-learning.jpg','苏龙祥展示瓦猫'],
 '家人与授徒记录':['museum-teaching.jpg','手艺的接力 · 传习现场'],
 '泥料与练泥过程':['museum-clay.jpg','泥料与塑形 · 制作现场'],
 '制作工具实物':['museum-tools.jpg','手边的工具 · 泥坯刻纹特写'],
 '窑炉与烧制过程':['museum-kiln.jpg','开窑、取件实拍']
};
const layout=(name,note,copy)=>{const photo=photos[name];return `<div class="exhibit-layout">${photo?`<figure class="exhibit-photo"><img src="../assets/images/${photo[0]}" alt="${photo[1]}"><figcaption>${photo[1]}</figcaption></figure>`:slot(name,note)}<div class="copy">${copy}</div></div>`};
const workCard=(title,description,files,wide=false)=>`<section class="work-card${wide?' work-card-wide':''}"><div class="work-images${files.length>2?' triptych':files.length>1?' paired':''}">${files.map((file,i)=>`<img src="../assets/images/${file}" alt="${title}${files.length>1?' · 实拍 '+(i+1):''}">`).join('')}</div><div class="work-caption"><h3>${title}</h3><p>${description}</p></div></section>`;
const sections={person:{title:'一人与一捧泥',category:'人物墙 · 认识手艺人',tabs:[
 ['人物与学艺',()=>layout('传承人肖像','苏龙祥本人照片','<h3>苏龙祥 · 泥人苏</h3><p>在大理喜洲的瓦猫小院里，人们称苏龙祥为“泥人苏”。他是云南省非物质文化遗产泥塑代表性传承人，也是家族第四代泥塑、面塑传人。</p><ul class="timeline"><li><b>童年 · 跟着长辈接触泥土</b>从小跟着爷爷玩泥巴，在长辈的示范中接触泥塑。</li><li><b>1994年 · 开始独立创作</b>此后持续从事泥塑制作与传授。</li><li><b>三十余年 · 创作也授徒</b>2025年报道记载：独立创作近23000件作品，带出200余名学徒。数字为当时报道口径。</li></ul><div class="source">资料来源：'+sourceA+'；'+sourceB+'。</div>')],
 ['手艺的接力',()=>layout('家人与授徒记录','家庭制作、带徒或研学照片','<h3>从长辈的手，到年轻人的手</h3><p>苏龙祥从长辈那里学到技法，也把经验传给学徒。传承不只是一件作品被留下，更是有人继续练习、继续制作。</p><p>苏悦与潘星伟夫妇师从苏悦的父亲苏龙祥，在喜洲共同经营瓦猫小院，开展文创制作、学生研学与游客体验。</p><p>屋脊上的传统形象，因新一代人的参与，继续进入今天的生活。</p><div class="source">资料来源：'+sourceA+'；'+sourceB+'。</div>')]
 ]},craft:{title:'泥与火之间',category:'工具台 · 材料与技艺',tabs:[
 ['泥料',()=>layout('泥料与练泥过程','原料、处理过程的真实照片','<h3>先认识这捧泥</h3><p>制作瓦猫的陶土，是能够在手中揉压、捏合与刻划的泥料。带着水分的泥柔软可塑，从一团泥、一片泥板，逐渐变成瓦猫的身体、立耳和大口。</p><p>泥料的软硬与均匀程度，影响着塑形时的手感。揉练、压平、接合、修整，每一次手上的动作，都在为泥坯添上新的形状；待泥坯干燥后，再进入烧制环节。</p><p>照片记录了制作现场：桌上的泥料与手中的泥坯，正是瓦猫成形的起点。</p>')],
 ['工具',()=>layout('制作工具实物','工具全貌、局部与使用动作','<h3>手边的工具</h3><p>小小的修整工具，如何在泥面上留下刻纹？</p><p>常用工具：竹塑刀、木刮片、细雕刻刀、毛笔（上釉）、修坯刀、小擀泥棍、陶拍，主要用来塑形、刻花纹、修细节、上釉；他的视频里也会用简单小刀、木片修整泥坯。</p>')],
 ['窑火',()=>layout('窑炉与烧制过程','窑体、装窑、出窑照片','<h3>从泥坯，到烧制后的作品</h3><p>开窑、取件实拍：匠人俯身进入窑内，将烧制后的瓦猫小心取出。从柔软的泥料到成形的陶塑，窑火是其中重要的一环。</p><p>窑炉类型、温度、时长与烧制方法，需以实际工艺为准。游戏中的烧制流程是简化体验，不作为实际工艺参数。</p>')]
 ]},works:{title:'从屋脊到日常',category:'作品柜 · 创作与新生',tabs:[
 ['作品欣赏',()=>'<div class="work-grid masterpieces">'+
 workCard('大黑天瓦猫','苏龙祥的代表性作品，色彩浓烈，造型繁复。',['museum-daheitian.jpg'])+
 workCard('青花系列瓦猫','结合青花瓷纹样，是很有特色的创新款。',['museum-blue-series.jpg'])+
 workCard('爱情瓦猫','成对瓦猫，寄寓相守相伴的美好祝愿。',['museum-love-cats.jpg'])+'</div>'],
 ['传统',()=>'<div class="copy"><h3>屋脊上的守望</h3><p>传统民居屋顶上的老瓦猫，立在瓦垄与屋脊之间，寄托着人们守护屋宅、迎福避邪的美好愿望。</p></div><div class="work-grid traditional">'+
 workCard('传统民居屋顶上的老瓦猫','远望屋脊，瓦猫的身影与层层屋瓦相伴。',['museum-roof-1.jpg'])+
 workCard('屋脊上的老瓦猫 · 近景','张开的大口、竖起的耳朵，留下朴拙而鲜明的轮廓。',['museum-roof-2.jpg'])+'</div>'],
 ['创新',()=>'<div class="copy"><h3>让瓦猫走进日常</h3><p>从屋脊瑞兽到茶具、香台与小巧文创，熟悉的瓦猫形象有了新的相遇方式。</p></div><div class="work-grid innovations">'+
 workCard('瓦猫茶具','把瓦猫造型做成茶具，将神兽变成日用器物，兼具造型趣味与实用性。',['museum-teaware.jpg'])+
 workCard('瓦猫香台','瓦猫造型结合香插功能，成为兼顾观赏与使用的香道文创。',['museum-incense.jpg'])+
 workCard('青花瓦猫文创','借鉴扎染与青花的蓝白纹样，延伸出小巧吊坠、钥匙扣、摆件等文创形式，吸引年轻人的关注与选购。图中展示了瓦猫摆件与小巧挂坠。',['museum-blue-crafts-1.jpg','museum-blue-crafts-2.jpg','museum-blue-pendants.jpg'],true)+
 workCard('爱情瓦猫','可分可合，成双成对，寄托相守的寓意，是很出圈的浪漫创新款。',['museum-love-innovation.jpg'],true)+'</div>']
 ]}};
function render(key,index){const section=sections[key];$('content').innerHTML=section.tabs[index][1]();if(key==='works'){const h=document.createElement('p');h.className='work-zoom-hint';h.textContent='点按作品图片，可以放大细看';$('content').prepend(h)}$('tabs').replaceChildren();section.tabs.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',String(i===index));b.onclick=()=>render(key,i);$('tabs').appendChild(b)});dialog.scrollTop=0}
function open(key){const s=sections[key];dialog.dataset.section=key;$('exhibit-title').textContent=s.title;$('exhibit-category').textContent=s.category;render(key,0);visited.add(key);$('visit-status').textContent=`已走访 ${visited.size} / 3 个展区 · 随时可以回看或返回院落`;dialog.showModal()}
document.querySelectorAll('[data-zone]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.zone)));$('close').onclick=()=>dialog.close();$('labels').onclick=()=>{const on=$('gallery').classList.toggle('show-labels');$('labels').setAttribute('aria-pressed',String(on));$('labels').textContent=on?'隐藏展区名称':'显示展区名称'};
})();

/* ===== 作品柜：点按图片放大查看 ===== */
(()=>{
 'use strict';
 const dialog=document.getElementById('exhibit'),content=document.getElementById('content');
 if(!dialog||!content)return;
 const box=document.createElement('div');
 box.className='work-lightbox';
 box.hidden=true;
 box.setAttribute('role','dialog');
 box.setAttribute('aria-label','作品大图');
 box.innerHTML='<div class="work-lightbox-bar"><p class="work-lightbox-caption"></p><button class="work-lightbox-close" type="button" aria-label="关闭大图">×</button></div><div class="work-lightbox-stage"><img alt=""></div><span class="work-lightbox-hint">点图片放大 / 再点一下还原 · 缩放后可拖动查看</span>';
 dialog.appendChild(box);
 const stage=box.querySelector('.work-lightbox-stage'),img=box.querySelector('img'),cap=box.querySelector('.work-lightbox-caption');
 let scale=1,tx=0,ty=0,down=false,moved=false,sx=0,sy=0,ox=0,oy=0;
 const apply=()=>{img.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';box.classList.toggle('is-zoomed',scale>1)};
 function reset(){scale=1;tx=0;ty=0;img.style.transformOrigin='center center';apply()}
 function close(){box.hidden=true;reset()}
 function open(src,text){img.src=src;img.alt=text||'作品大图';cap.textContent=text||'';reset();box.hidden=false}
 content.addEventListener('click',e=>{
  if(dialog.dataset.section!=='works')return;
  const im=e.target.closest('.work-images img');
  if(!im)return;
  open(im.currentSrc||im.src,im.alt||'');
 });
 box.querySelector('.work-lightbox-close').addEventListener('click',close);
 box.addEventListener('click',e=>{if(e.target===box||e.target===stage)close()});
 stage.addEventListener('pointerdown',e=>{if(scale<=1)return;down=true;moved=false;sx=e.clientX;sy=e.clientY;ox=tx;oy=ty;try{stage.setPointerCapture(e.pointerId)}catch(_){}});
 stage.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;tx=ox+dx;ty=oy+dy;apply()});
 ['pointerup','pointercancel'].forEach(t=>stage.addEventListener(t,()=>{down=false}));
 img.addEventListener('click',e=>{
  e.stopPropagation();
  if(moved){moved=false;return}
  if(scale>1){reset();return}
  const r=img.getBoundingClientRect();
  const px=Math.min(100,Math.max(0,(e.clientX-r.left)/r.width*100)),py=Math.min(100,Math.max(0,(e.clientY-r.top)/r.height*100));
  img.style.transformOrigin=px.toFixed(1)+'% '+py.toFixed(1)+'%';
  scale=2.2;tx=0;ty=0;apply();
 });
 box.addEventListener('wheel',e=>{if(box.hidden)return;e.preventDefault();scale=Math.min(4,Math.max(1,scale*(e.deltaY<0?1.15:0.87)));if(scale===1){tx=0;ty=0;img.style.transformOrigin='center center'}apply()},{passive:false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden){e.stopPropagation();close()}});
 dialog.addEventListener('close',close);
})();
