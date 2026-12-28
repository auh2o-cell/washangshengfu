(()=>{'use strict';
const parts=[
 {name:'三道须',meaning:'大口内侧的三条刻痕，称为“三道须”。凑近看看这些细细的线条。',areas:[[35.3,42.3,9.7,12.4]]},
 {name:'天赐母骨',meaning:'鼻子称为“天赐母骨”。按照这段讲解，它提醒人们：生命由父母给予，要孝顺父母、敬重长辈。',areas:[[43,29,11,15.2]]},
 {name:'天时',meaning:'画面左侧这一处称为“天时”，与右侧的“地利”、中间的“人和”相呼应。',areas:[[32.4,19.6,8.7,15]]},
 {name:'地利',meaning:'画面右侧这一处称为“地利”，与“天时”“人和”共同组成这只瓦猫上的三处寓意。',areas:[[54.2,19.8,8.7,14.8]]},
 {name:'人和',meaning:'额顶中间这一处称为“人和”。从左侧的天时、右侧的地利，再看到中间的人和。',areas:[[43.4,7.5,9.2,19.5]]},
 {name:'日月眼',meaning:'眼睛里，中间的圆为“日”，外圈为“月”。两只眼睛都能看到这样的内外圆纹。',areas:[[35.6,34.8,7,7.5],[53,34.8,8,7.5]]},
 {name:'卷舌',meaning:'嘴里的舌头向里卷、向上翘。这段讲解借卷起舌头、不说闲话的形象，表达邻里和睦、不说别人坏话的心愿。瓦猫也承载着长辈教孩子做人处事的讲述。',areas:[[43.3,48.5,10.3,7.6]]}
];
const dialog=document.getElementById('object-dialog'),original=document.getElementById('object-image');
const panel=document.createElement('section');panel.id='cat-explorer';panel.hidden=true;
panel.innerHTML='<div class="cat-explorer-top"><span id="cat-guide" role="status"></span><button id="cat-guide-reset">重新引导</button></div><div class="cat-explorer-layout"><div class="cat-map"><img src="../assets/images/elder-wacat-reference.jpg" alt="苏龙祥瓦猫作品；悬停、点击或用 Tab 选择部位，了解细节含义"><div id="cat-hotspots"></div></div><aside class="cat-explanation" aria-live="polite"><small>观其形 · 听其意</small><h3 id="cat-part-name">从三道须开始</h3><p id="cat-part-copy"></p><button id="cat-guide-next">查看下一处</button><small class="cat-reading-note">依这件作品的讲解展开，寓意不作所有瓦猫的统一解释。</small></aside></div>';
original.after(panel);
const get=id=>document.getElementById(id),seen=new Set(),buttons=[];let active=-1;
const phone=document.documentElement.classList.contains('handheld-landscape');
let tapHint;
if(phone){
 tapHint=document.createElement('div');tapHint.className='cat-tap-hint';tapHint.setAttribute('aria-hidden','true');
 const [x,y,w,h]=parts[0].areas[0];tapHint.style.left=(x+w/2)+'%';tapHint.style.top=(y+h/2)+'%';
 tapHint.innerHTML='<i></i><svg viewBox="0 0 40 48" fill="none"><path d="M14 28V7a4 4 0 0 1 8 0v14c4-5 7-2 7 1 5-3 8 1 7 5l-1 9c-1 6-5 10-12 10-6 0-9-3-12-7L3 29c-3-4 2-8 5-5l6 4Z" fill="#fff2d6" stroke="#59442b" stroke-width="2.5"/></svg><span>轻点这里 · 三道须</span>';
 panel.querySelector('.cat-map').appendChild(tapHint);
 const notes=document.createElement('details');notes.className='cat-mobile-notes';
 const summary=document.createElement('summary');summary.textContent='作品说明';notes.appendChild(summary);
 const copy=document.createElement('div');copy.className='cat-mobile-notes-copy';
 for(const id of ['object-copy','object-source']){const p=document.createElement('p');p.textContent=get(id).textContent;copy.appendChild(p)}
 const note=panel.querySelector('.cat-reading-note');copy.appendChild(note.cloneNode(true));
 notes.appendChild(copy);panel.querySelector('.cat-explanation').appendChild(notes);
 // The object's copy is populated when its entry is clicked, not at startup.
 dialog.addEventListener('click',()=>{const paragraphs=copy.querySelectorAll('p');paragraphs[0].textContent=get('object-copy').textContent;paragraphs[1].textContent=get('object-source').textContent});
}
function nextIndex(){return parts.findIndex((_,i)=>!seen.has(i))}
function refresh(){const next=nextIndex();if(tapHint)tapHint.hidden=seen.has(0);get('cat-guide').textContent=next<0?'已看完 7 处细节 · 可以自由回看':`已了解 ${seen.size} / 7 · 下一处：${parts[next].name}`;get('cat-guide-next').hidden=next<0;for(const {button,index}of buttons){button.classList.toggle('suggested',index===next);button.classList.toggle('visited',seen.has(index));button.classList.toggle('selected',index===active);button.setAttribute('aria-pressed',String(index===active))}}
function show(index){if(active===index)return;active=index;seen.add(index);get('cat-part-name').textContent=parts[index].name;get('cat-part-copy').textContent=parts[index].meaning;refresh()}
function reset(){seen.clear();active=-1;get('cat-part-name').textContent='从三道须开始';get('cat-part-copy').textContent=phone?'看左侧瓦猫大口内侧的三条刻痕。跟着小手指，轻点“三道须”，听听它的含义。':'试着把鼠标移到大口左侧的三条刻痕上，看看它叫什么。移开鼠标，图片便恢复干净。也可以点击“查看下一处”，按顺序认识这些细节。';panel.querySelector('.cat-mobile-notes')?.removeAttribute('open');refresh()}
parts.forEach((part,index)=>part.areas.forEach((area,n)=>{const b=document.createElement('button');b.className='cat-hotspot';b.style.cssText=`left:${area[0]}%;top:${area[1]}%;width:${area[2]}%;height:${area[3]}%`;b.setAttribute('aria-label',`${index+1}. ${part.name}${part.areas.length>1?(n===0?'（左眼）':'（右眼）'):''}`);b.setAttribute('aria-controls','cat-part-copy');b.innerHTML=`<span aria-hidden="true">${index+1}</span>`;for(const event of (phone?['click']:['pointerenter','focus','click']))b.addEventListener(event,()=>show(index));get('cat-hotspots').appendChild(b);buttons.push({button:b,index})}));
get('cat-guide-next').onclick=()=>{const i=nextIndex();if(i>=0){show(i);buttons.find(b=>b.index===i).button.focus({preventScroll:true})}};
get('cat-guide-reset').onclick=reset;
document.querySelectorAll('[data-item]').forEach(b=>b.addEventListener('click',()=>{const cat=b.dataset.item==='cat';panel.hidden=!cat;dialog.classList.toggle('cat-exploring',cat);if(cat){original.hidden=true;reset()}}));
dialog.addEventListener('close',()=>{panel.hidden=true;dialog.classList.remove('cat-exploring')});
})();
