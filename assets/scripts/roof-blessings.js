(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('game'),c=canvas.getContext('2d'),game=new RoofGame();
const overlay=$('overlay'),title=$('title'),message=$('message'),rules=$('rules'),summary=$('summary'),start=$('start'),pause=$('pause');
let keys=new Set(),held=0,pointer=null,pointerX=null,last=0,noticeUntil=0,audio=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
// Keep a constant logical height while widening the playfield on wide phones.
// This avoids stretching the cat/tokens or cropping away reachable game space.
if(document.documentElement?.classList.contains('handheld-landscape')){
 const stage=$('stage');
 function fitPhone(){
  document.body.style.setProperty('--roof-height',`${window.visualViewport?.height||innerHeight}px`);
  const box=stage.getBoundingClientRect();if(!box.width||!box.height)return;
  const width=Math.round(675*box.width/box.height);
  if(canvas.width!==width){canvas.width=width;game.resize(width);pointerX=null}
 }
 window.addEventListener('resize',fitPhone);
 window.visualViewport?.addEventListener('resize',fitPhone);
 new ResizeObserver(fitPhone).observe(stage);
 fitPhone();
}
function paintellipse(pen,x,y,rx,ry,color,stroke){pen.beginPath();pen.ellipse(x,y,rx,ry,0,0,Math.PI*2);pen.fillStyle=color;pen.fill();if(stroke){pen.strokeStyle=stroke;pen.lineWidth=3;pen.stroke()}}
function ellipse(...args){paintellipse(c,...args)}
function paintpath(pen,points,color,stroke){pen.beginPath();points.forEach((p,i)=>i?pen.lineTo(...p):pen.moveTo(...p));pen.closePath();pen.fillStyle=color;pen.fill();if(stroke){pen.strokeStyle=stroke;pen.lineWidth=3;pen.stroke()}}
function path(...args){paintpath(c,...args)}
function tone(good){window.gameBgmDuck?.();try{if(!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.type='sine';o.frequency.setValueAtTime(good?620:200,audio.currentTime);o.frequency.exponentialRampToValueAtTime(good?840:130,audio.currentTime+.12);g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18);o.start();o.stop(audio.currentTime+.2)}catch{}}
function unlockAudio(){try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{})}catch{}}
function token(item,context){const pen=context||c,ellipse=(...args)=>paintellipse(pen,...args),path=(...args)=>paintpath(pen,...args);pen.save();pen.translate(item.x,item.y);if(!reduced)pen.rotate(Math.sin(item.y/65)*.07);const t=item.type;
 ellipse(0,2,31,31,t<3?'#fff3cbdc':'#e0e6e8e8',t<3?'#b88d35':'#75818c');
 if(t===0){ellipse(0,0,13,11,'#eeb94e','#ac7024');path([[-25,-5],[-16,17],[15,17],[25,-5],[8,6],[-8,6]],'#f1c357','#ac7024')}
 if(t===1){ellipse(0,0,22,22,'#e5b454','#946225');ellipse(0,0,16,16,'#f3cb73','#bd8a38');pen.fillStyle='#876a3a';pen.fillRect(-6,-6,12,12);pen.strokeStyle='#ffe4a0';pen.strokeRect(-7,-7,14,14)}
 if(t===2){path([[-15,-22],[15,-22],[15,23],[0,18],[-15,23]],'#a94731','#dfb35e');pen.font='bold 26px KaiTi,serif';pen.textAlign='center';pen.fillStyle='#ffdda0';pen.fillText('福',0,9)}
 if(t===3){ellipse(-12,1,14,11,'#606b81');ellipse(0,-7,16,14,'#606b81');ellipse(14,1,13,11,'#606b81');path([[-3,4],[5,4],[0,13],[7,13],[-5,25],[-1,15],[-8,15]],'#e6bd76')}
 if(t===4){path([[0,-25],[7,-9],[17,-15],[22,4],[13,22],[-11,23],[-22,9],[-14,-7],[-7,1]],'#15253f','#7fbce3');path([[0,-3],[10,12],[3,23],[-9,17]],'#3a6895')}
 if(t===5){pen.strokeStyle='#657c68';pen.lineWidth=4;for(let i=0;i<8;i++){const a=i*Math.PI/4;pen.beginPath();pen.moveTo(Math.cos(a)*12,Math.sin(a)*12);pen.lineTo(Math.cos(a)*24,Math.sin(a)*24);pen.stroke();ellipse(Math.cos(a)*24,Math.sin(a)*24,3,3,'#657c68')}ellipse(0,0,17,17,'#91a88b','#5b725f');ellipse(-5,-3,3,4,'#405a4e');ellipse(6,-3,3,4,'#405a4e');pen.strokeStyle='#405a4e';pen.beginPath();pen.moveTo(-6,8);pen.lineTo(6,8);pen.stroke()}
 pen.restore()}
// Reuse the actual falling-item artwork in the instructions.
for(let type=0;type<6;type++){const icon=$('rule-token-'+type);if(icon)token({type,x:36,y:36},icon.getContext('2d'))}
const catSprite=$('roof-cat-sprite');
function cat(){if(!catSprite.complete||!catSprite.naturalWidth){catFallback();return}ellipse(game.x,576,60,8,'#273c3940');c.drawImage(catSprite,350,170,1360,1710,game.x-65,412,130,163.46)}
function catFallback(){c.save();c.translate(game.x,576);ellipse(0,0,65,10,'#273c3940');
 const clay=c.createLinearGradient(-45,-130,45,0);clay.addColorStop(0,'#aaa99d');clay.addColorStop(.45,'#858c86');clay.addColorStop(1,'#53665f');const edge='#46564f';
 path([[28,-47],[57,-63],[57,-22],[26,-13]],clay,edge);ellipse(0,-43,31,38,clay,edge);
 path([[-47,-107],[-45,-169],[-33,-183],[-18,-149],[-12,-111]],clay,edge);path([[12,-111],[18,-149],[33,-183],[45,-169],[47,-107]],clay,edge);
 ellipse(-17,-27,12,29,clay,edge);ellipse(17,-27,12,29,clay,edge);ellipse(-19,-3,17,8,clay,edge);ellipse(19,-3,17,8,clay,edge);
 ellipse(0,-109,53,44,clay,edge);ellipse(-25,-139,17,17,'#bab9a7',edge);ellipse(25,-139,17,17,'#bab9a7',edge);ellipse(-25,-139,7,8,'#54665c');ellipse(25,-139,7,8,'#54665c');ellipse(-27,-142,2,2,'#ede7ce');ellipse(23,-142,2,2,'#ede7ce');
 ellipse(0,-99,48,39,'#9ba296',edge);const mouth=c.createRadialGradient(0,-90,3,0,-99,44);mouth.addColorStop(0,'#263b35');mouth.addColorStop(1,'#52685b');ellipse(0,-99,39,31,mouth);path([[-25,-122],[-13,-122],[-18,-106]],'#d2cfb9');path([[13,-122],[25,-122],[18,-106]],'#d2cfb9');path([[-24,-78],[-15,-89],[-11,-74]],'#c5c6af');path([[11,-74],[15,-89],[24,-78]],'#c5c6af');path([[-10,-145],[0,-162],[10,-145]],clay,edge);
 c.strokeStyle='#57685f';c.lineWidth=2;for(const x of [-24,-17,13,20]){c.beginPath();c.moveTo(x,-6);c.lineTo(x,1);c.stroke()}c.restore()}
function draw(){c.clearRect(0,0,canvas.width,675);for(const item of game.items)token(item);cat();for(const e of game.effects){c.save();c.globalAlpha=Math.min(1,e.life*2);c.textAlign='center';c.font='bold 28px Microsoft YaHei';c.lineWidth=4;c.strokeStyle='#fff5df';const y=e.y-(.85-e.life)*65;c.strokeText(e.text,e.x,y);c.fillStyle=e.good?'#466945':'#a44a38';c.fillText(e.text,e.x,y);c.restore()}
 const labels={slow:'减速中',reverse:'方向颠倒',freeze:'冻结中'};const status=[game.status?`${labels[game.status]} ${game.statusTime.toFixed(1)} 秒`:'',game.protection>0?`护佑中 ${game.protection.toFixed(1)} 秒`:''].filter(Boolean).join(' · ');if(status){c.fillStyle='#203a45ed';c.fillRect(canvas.width/2-230,150,460,38);c.textAlign='center';c.font='20px Microsoft YaHei';c.fillStyle='#e3f5ff';c.fillText(status,canvas.width/2,176)}
 c.fillStyle='#243e3250';c.fillRect(35,92,canvas.width-70,4);c.fillStyle='#d6ae57';c.fillRect(35,92,(canvas.width-70)*game.time/30,4)}
function clearInput(){keys.clear();held=0;pointer=null;pointerX=null;game.direction=0;game.target=game.x}
function showPause(){if(game.state!=='playing')return;game.pause();clearInput();overlay.hidden=false;title.textContent='守护暂歇';message.textContent='时间已暂停。准备好了，再继续守护这方屋脊。';rules.hidden=true;summary.hidden=true;start.textContent='继续守福';pause.disabled=true;start.focus()}
function finish(){clearInput();overlay.hidden=false;const win=game.score>=200;title.textContent=game.rating;message.textContent=win?'福气落在屋檐，平安留在心间。':'守护不止一次，再试试，迎接下一份福气。';rules.hidden=true;summary.hidden=false;summary.textContent=`本次福气 ${game.score} 分 · 接福 ${game.caught} 次 · 碰到邪气 ${game.hits} 次（目标 200 分 · 300 分福满屋脊）`;start.textContent='再守一回';pause.disabled=true;$('feedback').textContent='瓦猫守屋宅，寄托迎福避邪的心愿';start.focus()}
start.onclick=()=>{unlockAudio();if(game.state==='paused')game.resume();else game.start();clearInput();overlay.hidden=true;pause.disabled=false;last=performance.now();$('feedback').textContent='接住元宝、铜钱、福签';noticeUntil=0;canvas.focus({preventScroll:true})};pause.onclick=showPause;
function position(e,initial=false){const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*canvas.width;if(initial){game.move(x)}else if(pointerX!==null){game.drag(x-pointerX)}pointerX=x}
canvas.addEventListener('pointerdown',e=>{if(game.state!=='playing'||pointer!==null)return;pointer=e.pointerId;canvas.setPointerCapture(e.pointerId);position(e,true)});
canvas.addEventListener('pointermove',e=>{if(game.state==='playing'&&e.pointerId===pointer)position(e)});
function release(e){if(e.pointerId===pointer){pointer=null;pointerX=null}}canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
for(const [id,direction] of [['left',-1],['right',1]]){const btn=$(id);btn.addEventListener('pointerdown',e=>{if(game.state!=='playing')return;e.preventDefault();btn.setPointerCapture(e.pointerId);held=direction});for(const event of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(event,()=>{held=0;game.target=game.x});btn.addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='Enter')&&game.state==='playing'){e.preventDefault();held=direction}});btn.addEventListener('keyup',()=>{held=0})}
window.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===canvas){e.preventDefault();showPause();return}if(!['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)||game.state!=='playing')return;e.preventDefault();keys.add(e.code)});window.addEventListener('keyup',e=>{keys.delete(e.code);if(!keys.size)game.target=game.x});window.addEventListener('blur',showPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)showPause()});
function frame(now){const dt=Math.max(0,(now-last)/1000);last=now;if(game.state==='playing'){game.direction=held||((keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0));game.update(dt);$('score').textContent=game.score;$('time').textContent=Math.ceil(game.time);if(game.lastEvent){const e=game.lastEvent;$('feedback').textContent=e.value>0?`接到${e.name}，福气 +${e.value}`:`遇到${e.name}，福气 −15`;noticeUntil=now+1300;tone(e.value>0)}else if(noticeUntil&&now>noticeUntil){$('feedback').textContent='左右移动，接福避邪';noticeUntil=0}if(game.state==='ended')finish()}draw();requestAnimationFrame(frame)}requestAnimationFrame(frame);
})();
