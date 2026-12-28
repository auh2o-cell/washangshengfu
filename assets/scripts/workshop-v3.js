(()=>{
'use strict';
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const parts=[
 {id:'body',name:'身体',layers:[9]},
 {id:'rear-left',name:'左后爪',layers:[1,2,3,4]},
 {id:'rear-right',name:'右后爪',layers:[5,6,7,8]},
 {id:'front-paws',name:'前爪',layers:[10,11,12,13,14,15,16,17,18]},
 {id:'face',name:'脸',layers:[20,19,40,41,42,43,44,45,46,47,48,49,50,51,52]},
 {id:'horn',name:'角',layers:[21,39]},
 {id:'eye-left',name:'左眼',layers:[23,24,28,29,30,31,32]},
 {id:'eye-right',name:'右眼',layers:[26,27,33,34,35,36,37]},
 {id:'nose',name:'鼻子',layers:[38,53]},
 {id:'whisker-left',name:'左胡须',layers:[22,54]},
 {id:'whisker-right',name:'右胡须',layers:[25,55]}
];
const sculptGroups=[{name:'身体',indices:[0]},{name:'爪子',indices:[1,2,3]},{name:'脸',indices:[4]},{name:'角',indices:[5]},{name:'眼睛',indices:[6,7]},{name:'鼻子',indices:[8]},{name:'胡须',indices:[9,10]}];
const sculptGroup=()=>sculptGroups.find(g=>g.indices.includes(index));
const continuesGroup=()=>index<10&&sculptGroup().indices.includes(index+1);
const blueLayers=[21,22,23,24,25,26,27,30,35,38,39,53,54,55];
const blueParts=parts.map((p,i)=>p.layers.some(n=>blueLayers.includes(n))?i:-1).filter(i=>i>=0);
let blueGlazed=new Set(),glazePass=0,sculptTimer=null;
const glazeTargets=()=>glazePass===0?parts.map((_,i)=>i):blueParts;
const glazeSet=()=>glazePass===0?glazed:blueGlazed;
const glazingDone=()=>glazed.size===parts.length&&blueGlazed.size===blueParts.length;
const guide=window.WorkshopGuidance;
guide.init($('art-area'));
const steps=[['和泥揉泥','先将泥料揉匀。按住泥团来回揉动，或点击“揉一揉”。'],['分件捏塑','按住部件来回轻捏，使它逐渐成形；也可点击“轻捏一下”。'],['拼合瓦猫','将当前部件拖回淡色轮廓处，或点击“放入对应位置”。'],['为瓦猫点睛','依次点亮两只眼睛。点击眼睛的位置，或使用下方的左右眼按钮。'],['上釉 · 青花迎福','先涂白釉，再点染青花蓝。按住瓦猫涂抹，或使用下方施釉按钮。'],['入窑烧制','将施好釉的瓦猫拖进右侧窑炉，或点击“送入窑中”。'],['青花迎福','蓝白釉面已经烧成。把亲手制作的瓦猫和祝愿一起留在祝福卡上。']];
let phase=0,intro=0,started=false,index=0,amount=0,placed=0,eyes=new Set(),glazed=new Set(),firing=false,ready=false,timer=null,cardToken=0,cardURL='',drag=null,offset={x:0,y:0};
let svg,groups,fullBox,boxes,eyeBoxes={},paints=[],movingPart=null,movingIndex=-1;
const eyeGuide=document.createElement('button');eyeGuide.id='eye-guide';eyeGuide.type='button';eyeGuide.hidden=true;eyeGuide.innerHTML='<span aria-hidden="true" class="eye-ring"></span><span class="eye-guide-label">点击点睛</span>';
$('art-area').appendChild(eyeGuide);
let eyePress=null;
eyeGuide.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.button!==0)return;eyePress={id:e.pointerId,n:eyes.has(31)?36:31};eyeGuide.setPointerCapture(e.pointerId)});
eyeGuide.addEventListener('pointerup',e=>{e.stopPropagation();if(eyePress?.id!==e.pointerId)return;const n=eyePress.n;eyePress=null;if(eyeGuide.hasPointerCapture(e.pointerId))eyeGuide.releasePointerCapture(e.pointerId);awaken(n)});
eyeGuide.addEventListener('pointercancel',()=>{eyePress=null});
eyeGuide.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0)awaken(eyes.has(31)?36:31)});
function waitingOffset(){
 if(!fullBox||placed>=parts.length)return{x:0,y:0};
 const b=boxes[placed],left=parts[placed].id.includes('left')||(!parts[placed].id.includes('right')&&placed%2===0),gap=fullBox.width*.23;
 return{x:(left?fullBox.x-gap-b.width:fullBox.x+fullBox.width+gap)-b.x,y:fullBox.y+fullBox.height*.53-b.y-b.height/2};
}
function updateEyeGuide(){
 eyeGuide.hidden=!started||phase!==3||eyes.size===2;
 if(eyeGuide.hidden)return;
 const n=eyes.has(31)?36:31,b=eyeBoxes[n],m=svg.getScreenCTM();if(!m)return;
 const p=new DOMPoint(b.x+b.width/2,b.y+b.height/2).matrixTransform(m),r=$('art-area').getBoundingClientRect();
 eyeGuide.style.left=(p.x-r.left)+'px';eyeGuide.style.top=(p.y-r.top)+'px';eyeGuide.setAttribute('aria-label',n===31?'点击左眼，为瓦猫点睛':'点击右眼，完成点睛');eyeGuide.dataset.eye=n;
}
function fitCraftSpace(){
 if(!started||!document.documentElement.classList.contains('handheld-landscape'))return;
 const stage=document.querySelector('.stage'),r=stage.getBoundingClientRect(),top=document.querySelector('.instruction').getBoundingClientRect(),bottom=$('controls').getBoundingClientRect();
 stage.style.setProperty('--craft-top',Math.ceil(top.bottom-r.top+8)+'px');
 stage.style.setProperty('--craft-bottom',Math.ceil(r.bottom-bottom.top+8)+'px');
 updateEyeGuide();
}
function union(bs){const x=Math.min(...bs.map(b=>b.x)),y=Math.min(...bs.map(b=>b.y));return{x,y,width:Math.max(...bs.map(b=>b.x+b.width))-x,height:Math.max(...bs.map(b=>b.y+b.height))-y}}
function boxString(b,pad=20){return[b.x-pad,b.y-pad,b.width+2*pad,b.height+2*pad].join(' ')}
function layerNumber(g){return Number(g.id.match(/^part_(\d+)_/)[1])}
function mix(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*t))}
function colorFor(n,fill){
 const c=fill.match(/[\d.]+/g),v=c&&c.length>=3?c.slice(0,3).map(Number):[145,132,110],lum=(v[0]+v[1]+v[2])/765;
 if(lum<.29||[31,36].includes(n))return '#263a4c';
 const base=blueLayers.includes(n)?[44,94,151]:[238,239,237];
 const tint=lum>.66?mix(base,[251,252,250],(lum-.66)*1.7):mix(base,blueLayers.includes(n)?[32,55,95]:[183,192,200],Math.max(0,(.53-lum)*.65));
 return 'rgb('+tint.join(',')+')';
}
function initializeArt(){
 const doc=new DOMParser().parseFromString(window.WORKSHOP_PARTS_SVG,'image/svg+xml');
 if(doc.querySelector('parsererror'))throw Error('瓦猫图层读取失败');
 svg=document.importNode(doc.documentElement,true);svg.removeAttribute('width');svg.removeAttribute('height');svg.setAttribute('role','img');svg.setAttribute('aria-label','根据原始拆件拼合的新瓦猫');$('cat-art').appendChild(svg);
 groups=[...svg.querySelectorAll('g[id^="part_"]')];
 if(groups.length!==55)throw Error('瓦猫图层不完整');
 groups.forEach(g=>{g.dataset.layer=layerNumber(g)});
 boxes=parts.map(p=>union(groups.filter(g=>p.layers.includes(layerNumber(g))).map(g=>g.getBBox())));
 fullBox=union(groups.map(g=>g.getBBox()));
 for(const n of [31,36])eyeBoxes[n]=groups.find(g=>layerNumber(g)===n).getBBox();
 for(const g of groups){for(const el of g.querySelectorAll('path,polygon,circle,ellipse,rect')){const fill=getComputedStyle(el).fill;if(fill==='none')continue;paints.push({el,fill,n:layerNumber(g),fired:colorFor(layerNumber(g),fill)});}}
 svg.setAttribute('viewBox',boxString(fullBox));
 window.WorkshopSculpture.init(svg);
}
function whiteFor(p){const c=p.fill.match(/[\d.]+/g),lum=c&&c.length>=3?c.slice(0,3).map(Number).reduce((a,b)=>a+b,0)/765:.5;return lum<.29||[31,36].includes(p.n)?'#263a4c':`rgb(${mix([238,239,237],[183,192,200],Math.max(0,(.53-lum)*.65)).join(',')})`}
function applyPaint(){for(const p of paints){const owner=parts.findIndex(part=>part.layers.includes(p.n));p.el.style.fill=phase>=4&&glazed.has(owner)?(blueGlazed.has(owner)?p.fired:whiteFor(p)):p.fill;}}
function updateGesture(){
 if(!started){guide.clear();return}
 const r=$('art-area').getBoundingClientRect();
 const center=el=>{const b=el.getBoundingClientRect();return{x:b.left+b.width/2-r.left,y:b.top+b.height/2-r.top}};
 const point=(x,y)=>{const m=svg.getScreenCTM();if(!m)return{x:0,y:0};const p=new DOMPoint(x,y).matrixTransform(m);return{x:p.x-r.left,y:p.y-r.top}};
 if(phase===0&&amount===0){const p=center($('knead-clay'));guide.show({key:'knead',type:'knead',from:p,to:{x:p.x+30,y:p.y},label:'按住泥团，来回揉动'});return}
 if(phase===2&&placed===0&&!drag){const b=boxes[0],to=point(b.x+b.width/2,b.y+b.height/2),from=point(b.x+b.width/2+offset.x,b.y+b.height/2+offset.y);guide.show({key:'assemble',type:'drag',from,to,label:'按住身体，拖进淡色轮廓',ghost:movingPart,svg,offset});return}
 if(phase===4&&!glazingDone()){
  const i=glazeTargets().find(i=>!glazeSet().has(i));
  if(i!==undefined){const b=boxes[i],from=point(b.x+b.width*.35,b.y+b.height*.35),to=point(b.x+b.width*.65,b.y+b.height*.75);guide.show({key:'glaze-'+glazePass,type:'brush',from,to,label:glazePass?'按住涂抹，点染青花蓝':'按住涂抹，先施白釉'});return}
 }
 guide.clear();
}
function updateArt(){
 if(phase!==1)window.WorkshopSculpture.hide();
 if(phase!==2||placed>=parts.length){movingPart?.remove();movingPart=null;movingIndex=-1;}
 $('knead-clay').hidden=phase!==0;
 // Once inside the kiln, keep the clay hidden through the ready-to-open state.
 $('cat-art').hidden=phase===0||(phase===5&&(firing||ready));
 $('art-area').className='art-area'+(phase===5?' kiln':'')+(firing?' firing':'')+(phase===6?' done':'');
 $('kiln-target').hidden=phase!==5||ready;
 if(phase===0){eyeGuide.hidden=true;$('knead-clay').style.transform=`scale(${1+Math.sin(amount)*.04},${1-amount*.001})`;return;}
 svg.setAttribute('viewBox',boxString(phase===1?boxes[index]:fullBox,phase===2?65:20));
 const sculptOpacity=phase===1?window.WorkshopSculpture.render(boxes[index],parts[index].id,amount):1;
 for(const g of groups){
  const n=layerNumber(g),owner=parts.findIndex(p=>p.layers.includes(n));
  g.style.display=phase===1&&owner!==index?'none':'';g.style.opacity='1';g.removeAttribute('transform');
  if(phase===1)g.style.opacity=String(sculptOpacity);
  if(phase===2){if(owner>=placed)g.style.opacity=owner===placed?'.23':'.08';}
  if((n===31||n===36)&&!eyes.has(n))g.style.display='none';
 }
 // The draggable copy paints above all assembled layers. Originals never change order.
 if(phase===2&&placed<parts.length){
  if(movingIndex!==placed){
   movingPart?.remove();movingPart=document.createElementNS(NS,'g');movingPart.id='pending-part';movingPart.setAttribute('aria-label','待拼合：'+parts[placed].name);movingPart.dataset.part=parts[placed].id;
   for(const g of groups.filter(g=>parts[placed].layers.includes(layerNumber(g)))){const copy=g.cloneNode(true);copy.removeAttribute('id');copy.removeAttribute('data-layer');copy.style.opacity='1';copy.removeAttribute('transform');copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));movingPart.appendChild(copy)}
   svg.appendChild(movingPart);movingIndex=placed;
  }
  movingPart.setAttribute('transform',`translate(${offset.x} ${offset.y})`);
 }
 updateEyeGuide();
}
function refresh(){
 const stage=document.querySelector('.stage');stage.dataset.step=started?phase:-1;
 stage.style.backgroundImage=phase>=5&&started?"url('assets/images/kiln-room.webp')":"url('assets/images/workshop-background.webp')";
 $('selection').hidden=started;$('controls').hidden=!started;document.querySelector('.instruction').hidden=!started;$('art-area').hidden=!started;
 $('kiln-open').hidden=!(started&&phase===5&&ready);
 const s=steps[phase];$('stage-label').textContent=`工序 ${phase+1} / 7`;$('stage-title').textContent=phase===1?`捏塑 · ${sculptGroup().name}`:s[0];$('stage-help').textContent=s[1];
 if(phase===5&&(firing||ready))$('stage-help').textContent=ready?'瓦猫还在窑内。点击“开窑”，迎接青花成品。':'瓦猫已送入窑中，正在烧制，请稍候。';
 if(phase===1){const id=parts[index].id,action=id.includes('whisker')?'搓长泥条，弯出卷曲的胡须':id==='horn'?'向上提拉，捏出尖角':id.includes('eye')?'揉出轮廓，轻压出眼窝':id==='face'?'压出脸形，再撑开大口':id==='nose'?'捏起鼻梁，压出鼻头':id.includes('paw')||id.includes('rear')?'揉厚泥坯，压出爪掌': '揉匀泥块，塑出坐立的身体';$('stage-help').textContent=amount>=100?'这个部件捏好了，可以继续制作下一件。':action+'。按住泥坯揉动，或点击“轻捏一下”。';}
 if(phase===2)$('stage-help').textContent=placed<11?`将${offset.x<0?'左':'右'}侧的「${parts[placed].name}」拖到中间对应位置。`:'部件已拼合完成，可以为瓦猫点睛了。';
 if(phase===3)$('stage-help').textContent=eyes.size===2?'两只眼睛已点亮，可以开始上釉。':eyes.has(31)?'左眼已点亮，请点击右眼的金色光圈。':'请点击左眼的金色光圈，为瓦猫点睛。';
 if(phase===1&&amount>=100)$('stage-help').textContent=continuesGroup()?'这一件捏好了，马上接着捏同组下一件。':'这一组捏好了，可以继续下一组。';
 if(phase===4){$('stage-title').textContent=glazePass?'上釉 · 点染青花蓝':'上釉 · 先施白釉';$('stage-help').textContent=glazingDone()?'蓝白釉色已完成，入窑后保持这套配色。':glazePass?'白釉已完成。按住角、眼饰、鼻子和胡须涂抹，点染青花蓝。':'按住瓦猫来回涂抹，先为各个部位施上白釉。';}
 document.querySelectorAll('.journey li').forEach((li,i)=>{li.className=i===phase?'current':i<phase?'complete':'';if(i===phase)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')});
 $('part-list').replaceChildren();
 if([1,2,4].includes(phase))parts.forEach((p,i)=>{const e=document.createElement('span'),done=phase===1?i<index:phase===2?i<placed:glazed.has(i),active=phase===1?i===index:phase===2?i===placed:!done&&i===parts.findIndex((_,k)=>!glazed.has(k));e.className='part-chip'+(done?' finished':'')+(active?' active':'');e.textContent=(done?'✓ ':'')+p.name;$('part-list').appendChild(e)});
 const progress=phase===0||phase===1?amount:phase===2?placed/11*100:phase===3?eyes.size/2*100:phase===4?(glazed.size+blueGlazed.size)/(11+blueParts.length)*100:phase===5?amount:100;
 $('work-progress').value=progress;
 const status=[`泥料揉匀 ${Math.round(amount)}%`,`当前部件成形 ${Math.round(amount)}%`, `已拼合 ${placed} / 11 个部件`,`已点睛 ${eyes.size} / 2 只眼睛`,`已施釉 ${glazed.size} / 11 个部件`,ready?'烧制完成，可以开窑':firing?`窑火烧制中 ${Math.round(amount)}%`:'等待入窑','制作完成 · 青花迎福'];
 $('work-status').textContent=phase===1?`${sculptGroup().name} ${sculptGroup().indices.indexOf(index)+1}/${sculptGroup().indices.length} · 成形 ${Math.round(amount)}%`:phase===4?`白釉 ${glazed.size}/11 · 青花蓝 ${blueGlazed.size}/${blueParts.length}`:status[phase];
 $('piece-name').textContent=phase===1?parts[index].name:phase===2&&placed<11?'正在安放：'+parts[placed].name:phase===6?'青花迎福 · 出窑成品':phase===4?'素坯施釉':phase===0?'揉匀泥料，开始造物':'瓦猫制作台';
 $('piece-count').textContent=phase===1?`${index+1} / 11 个部件`:phase===6?'一只瓦猫，守一方安宁':'鼠标 / 手指 / 下方按钮';
 $('art-hint').textContent=phase===1?'轻捏部件，让泥坯逐渐成形':phase===2&&placed<11?'拖回轮廓，拼合成一只瓦猫':phase===4?'先施白釉，再点染青花蓝':phase===3?'为两只眼睛分别点睛':'';
 $('assist').hidden=[3,6].includes(phase);$('assist').disabled=phase===0||phase===1?amount>=100:phase===2?placed>=11:phase===4?glazed.size>=11:phase===5?(firing||ready):false;
 $('assist').textContent=['揉一揉','轻捏一下','放入对应位置','','给下一部件施釉','送入窑中',''][phase];
 $('advance').textContent=['进入分件捏塑',index===10?'开始拼合':'捏下一个部件','为瓦猫点睛','开始上釉','送往窑炉','开窑 · 看成品','制作祝福卡'][phase];
 $('advance').disabled=phase===0||phase===1?amount<100:phase===2?placed<11:phase===3?eyes.size<2:phase===4?glazed.size<11:phase===5?!ready:false;
 if(phase===1){$('advance').textContent=continuesGroup()?'组内自动接续':index===10?'开始拼合':'进入下一组';$('advance').disabled=amount<100||continuesGroup();}
 if(phase===4){$('assist').disabled=glazingDone();$('assist').textContent=glazePass?'点染下一处青花蓝':'给下一部件施白釉';$('advance').disabled=!glazingDone();}
 $('extra-actions').replaceChildren();
 if(phase===4)for(const [pass,label]of [[0,'白釉'],[1,'青花蓝']]){const swatch=document.createElement('span');swatch.className='glaze-choice'+(glazePass===pass?' active':'')+(pass===0&&glazed.size===11?' finished':'');swatch.innerHTML=`<i class="glaze-swatch ${pass?'glaze-blue':'glaze-white'}"></i>${label}${pass===0&&glazed.size===11?' ✓':''}`;$('extra-actions').appendChild(swatch)}
 if(phase===3)for(const [n,label]of [[31,'点左眼'],[36,'点右眼']]){const b=document.createElement('button');b.textContent=eyes.has(n)?label+' ✓':label;b.disabled=eyes.has(n);b.addEventListener('click',()=>awaken(n));$('extra-actions').appendChild(b)}
 $('kiln-caption').textContent=ready?'烧制完成 · 点击下方开窑':firing?'蓝白釉面正在烧成':'将泥坯拖到这里';
 updateArt();
 fitCraftSpace();
 updateGesture();
}
function changePhase(p){clearTimeout(sculptTimer);sculptTimer=null;guide.clear();phase=p;amount=0;drag=null;offset=waitingOffset();applyPaint();refresh();$('stage-title').focus({preventScroll:true})}
function knead(value=20){if(phase!==0&&phase!==1)return;guide.dismiss();amount=Math.min(100,amount+value);refresh();if(phase===1&&amount===100&&continuesGroup()&&!sculptTimer){sculptTimer=setTimeout(()=>{sculptTimer=null;if(phase!==1||amount!==100)return;drag=null;index++;amount=0;refresh()},550)}}
function place(){if(phase!==2||placed>=11)return;placed++;offset=waitingOffset();refresh()}
function awaken(n){if(phase!==3||eyes.has(n))return;eyes.add(n);refresh();window.gameBgmDuck?.();try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;const ac=new Audio(),o=ac.createOscillator(),gain=ac.createGain();o.frequency.value=n===31?587:784;gain.gain.setValueAtTime(.06,ac.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.6);o.connect(gain);gain.connect(ac.destination);o.start();o.stop(ac.currentTime+.6);o.onended=()=>ac.close()}catch{/* Sound is optional. */}}
function glaze(i){if(phase!==4||i<0||!glazeTargets().includes(i)||glazeSet().has(i))return;guide.dismiss();glazeSet().add(i);if(glazePass===0&&glazed.size===11){glazePass=1;drag=null;}applyPaint();refresh()}
function fire(){if(phase!==5||firing||ready)return;firing=true;amount=0;refresh();const started=performance.now();timer=setInterval(()=>{amount=Math.min(100,(performance.now()-started)/60);if(amount>=100){clearInterval(timer);timer=null;firing=false;ready=true;}refresh()},150)}
$('assist').addEventListener('click',()=>{guide.dismiss();if(phase<2)knead();else if(phase===2)place();else if(phase===4)glaze(glazeTargets().find(i=>!glazeSet().has(i))??-1);else if(phase===5)fire()});
$('advance').addEventListener('click',()=>{if($('advance').disabled)return;if(phase===1&&index<10){index++;amount=0;refresh();return;}if(phase===6){openCard();return;}changePhase(phase+1)});
function svgPoint(e){const matrix=svg.getScreenCTM();return matrix?new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()):{x:0,y:0}}
function inside(p,b,pad=0){return p.x>=b.x-pad&&p.x<=b.x+b.width+pad&&p.y>=b.y-pad&&p.y<=b.y+b.height+pad}
function glazeAt(e){const p=svgPoint(e);const hits=glazeTargets().filter(i=>inside(p,boxes[i]));if(hits.length){const i=hits.reverse().find(i=>!glazeSet().has(i));if(i!==undefined)glaze(i)}}
const area=$('art-area');
area.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag||phase===6||!started)return;
 const p=svgPoint(e);
 if(phase===1&&!inside(p,boxes[index],15))return;
 if(phase===3){for(const n of [31,36]){if(inside(p,eyeBoxes[n],18))awaken(n)}return;}
 const touchPad=e.pointerType==='touch'?Math.max(25,22/(svg.getScreenCTM()?.a||1)):25;
 if(phase===2&&(placed>=11||!inside(p,{...boxes[placed],x:boxes[placed].x+offset.x,y:boxes[placed].y+offset.y},touchPad)))return;
 if(phase===5){const r=$('cat-art').getBoundingClientRect();if(firing||ready||!inside({x:e.clientX,y:e.clientY},{x:r.x,y:r.y,width:r.width,height:r.height}))return;}
 guide.dismiss();drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,p,offset:{...offset},travel:0};area.setPointerCapture(e.pointerId);if(phase<2)knead(5);if(phase===4)glazeAt(e);
});
area.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const distance=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;drag.travel+=distance;
 if(phase<2&&distance>0)knead(Math.min(5,distance*.12));
 if(phase===2){const p=svgPoint(e);offset={x:drag.offset.x+p.x-drag.p.x,y:drag.offset.y+p.y-drag.p.y};updateArt();}
 if(phase===4&&distance>2)glazeAt(e);
 if(phase===5)$('cat-art').style.transform=`translate(${e.clientX-drag.px}px,${e.clientY-drag.py}px)`;
});
function endDrag(e,cancel=false){if(!drag||drag.id!==e.pointerId)return;if(!cancel&&phase===2){const tolerance=Math.max(35,Math.min(boxes[placed].width,boxes[placed].height)*.38);if(Math.hypot(offset.x,offset.y)<tolerance)place();else{offset=waitingOffset();refresh();$('work-status').textContent='再靠近对应轮廓一些，或点击“放入对应位置”。';}}
 if(!cancel&&phase===5){const b=$('kiln-target').getBoundingClientRect();if(inside({x:e.clientX,y:e.clientY},{x:b.x,y:b.y,width:b.width,height:b.height}))fire();}
 if(cancel&&phase===2){offset=waitingOffset();refresh()}
 $('cat-art').style.transform='';drag=null;if(area.hasPointerCapture(e.pointerId))area.releasePointerCapture(e.pointerId);
}
area.addEventListener('pointerup',e=>endDrag(e));area.addEventListener('pointercancel',e=>endDrag(e,true));area.addEventListener('lostpointercapture',()=>{drag=null});
function reset(){clearInterval(timer);clearTimeout(sculptTimer);sculptTimer=null;guide.reset();blueGlazed=new Set();glazePass=0;timer=null;phase=0;intro=0;started=false;index=0;amount=0;placed=0;eyes=new Set();glazed=new Set();firing=false;ready=false;drag=null;cardToken++;cardURL='';$('card-image').hidden=true;$('card-image').removeAttribute('src');$('card-save').disabled=true;if($('blessing-dialog').open)$('blessing-dialog').close();$('cat-art').style.transform='';applyPaint();updateIntro();refresh()}
function updateIntro(){
 $('conversation').hidden=intro===0;$('elder-hint').hidden=intro>0;$('continue-dialogue').hidden=intro!==1;$('theme-choices').hidden=intro!==2;
 $('dialogue').textContent=intro===1?'一团泥，要慢慢揉，也要用心捏。今天咱们一起做一只青花迎福瓦猫，让它替你守住一份平安。':'先把泥揉匀，再分别捏好身体、爪子、脸、角、眼睛、鼻子和胡须。拼合、点睛，先施白釉，再点染青花蓝，最后入窑烧成。';
}
$('elder').addEventListener('click',()=>{if(intro!==0)return;intro=1;updateIntro();$('continue-dialogue').focus()});
$('continue-dialogue').addEventListener('click',()=>{intro=2;updateIntro();$('start-crafting').focus()});
$('start-crafting').addEventListener('click',()=>{started=true;changePhase(0)});
$('kiln-open').addEventListener('click',()=>{if(phase===5&&ready)changePhase(6)});
$('reset').addEventListener('click',()=>{if(phase===0&&amount===0||confirm('重新开始制作？当前制作进度将清空。'))reset()});
$('card-again').addEventListener('click',reset);$('card-close').addEventListener('click',()=>$('blessing-dialog').close());$('card-retry').addEventListener('click',openCard);
function loadImage(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('成品图像无法生成'));image.src=src})}
async function openCard(){
 if(phase!==6)return;const token=++cardToken;if(!$('blessing-dialog').open)$('blessing-dialog').showModal();$('card-message').textContent='正在将你的新瓦猫制作成祝福卡……';$('card-retry').hidden=true;$('card-save').disabled=true;
 try{
  const clone=svg.cloneNode(true);clone.setAttribute('xmlns',NS);clone.setAttribute('width','800');clone.setAttribute('height','1100');clone.setAttribute('viewBox',boxString(fullBox));clone.removeAttribute('role');
  const image=await loadImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone)));
  if(token!==cardToken||phase!==6)return;
  const c=document.createElement('canvas');c.width=900;c.height=1350;const ctx=c.getContext('2d');ctx.fillStyle='#f7f1e3';ctx.fillRect(0,0,900,1350);ctx.strokeStyle='#315f87';ctx.lineWidth=4;ctx.strokeRect(34,34,832,1282);ctx.strokeStyle='#b49a62';ctx.lineWidth=1;ctx.strokeRect(48,48,804,1254);
  ctx.textAlign='center';ctx.fillStyle='#254f7b';ctx.font='bold 57px KaiTi,STKaiti,serif';ctx.fillText('青花迎福',450,135);ctx.font='23px Microsoft YaHei,sans-serif';ctx.fillStyle='#73684f';ctx.fillText('一只瓦猫，守一方安宁',450,185);ctx.drawImage(image,115,215,670,900);
  ctx.fillStyle='#254f7b';ctx.font='32px KaiTi,STKaiti,serif';ctx.fillText('愿你所行皆坦途，所遇皆温暖。',450,1175);ctx.font='20px Microsoft YaHei,sans-serif';ctx.fillStyle='#756e60';ctx.fillText('和泥 · 捏塑 · 拼合 · 点睛 · 上釉 · 窑烧',450,1230);ctx.font='17px Microsoft YaHei,sans-serif';ctx.fillText('瓦上生福 · 亲手造物的祝愿',450,1270);
  cardURL=c.toDataURL('image/png');$('card-image').src=cardURL;$('card-image').hidden=false;$('card-save').disabled=false;$('card-message').textContent='祝福卡已生成。手机可长按图片保存，也可以点击下方保存按钮。';
 }catch(error){if(token!==cardToken)return;$('card-message').textContent='生成未完成，请重试。';$('card-retry').hidden=false;console.error(error)}
}
$('card-save').addEventListener('click',()=>{if(!cardURL)return;const a=document.createElement('a');a.href=cardURL;a.download='瓦上生福-青花迎福祝福卡.png';a.click()});
window.addEventListener('pagehide',()=>{clearInterval(timer);clearTimeout(sculptTimer);guide.clear()});
window.addEventListener('resize',()=>requestAnimationFrame(()=>{fitCraftSpace();guide.clear();updateGesture()}));
if(typeof ResizeObserver!=='undefined'){const layoutObserver=new ResizeObserver(fitCraftSpace);layoutObserver.observe(document.querySelector('.instruction'));layoutObserver.observe($('controls'));layoutObserver.observe(document.querySelector('.stage'));}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>updateEyeGuide()).observe($('cat-art'));
try{initializeArt();updateIntro();refresh()}catch(error){$('stage-title').textContent='素材暂未加载';$('stage-help').textContent='请刷新页面重试，并确认工坊素材文件完整。';$('assist').disabled=true;console.error(error)}
})();
