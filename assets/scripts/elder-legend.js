(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const chapters=[
  ['雪中救猫','相传，南诏时期，苍山脚下住着一对夫妇。一天，樵夫在回家途中，救下一只冻得奄奄一息的小猫。夫妇俩悉心照料，小猫渐渐恢复了生气。'],
  ['相依相伴','小猫留在了这座小院，与夫妇俩相依为命。日子一年年过去，小猫长大了，两位没有子女的老人也渐渐需要照顾。'],
  ['衔食报恩','在这段传说里，小猫每天站上屋顶，望见哪家升起炊烟，就去哪家讨些食物。它舍不得自己吃，而是把食物叼回家，送到两位老人身旁。'],
  ['屋顶守望','后来，两位老人离世了。小猫仍守在屋顶，不愿离开这座熟悉的宅院，直到生命的最后。村里的人们被它的报恩与守候深深打动。'],
  ['捏土成猫','传说中，村民将小猫火化，把它的骨灰与五色泥土混合，请瓦匠塑成猫的模样，送进窑中烧制。这份守候，就这样被留在了陶土里。'],
  ['守护万家','人们把烧好的瓦猫安放在屋顶，让它继续守望家园。故事流传下来，瓦猫也寄托着人们守护屋宅、迎福避邪的美好愿望。']
 ];
 const cues=[
  ['相传，苍山脚下，一位樵夫救下了受冻的小猫。','夫妇俩悉心照料，让它重新有了生气。'],
  ['小猫留在小院，与夫妇俩相依相伴。','岁月流转，小猫长大，两位老人渐渐年迈。'],
  ['它望着村里的炊烟，挨家讨来食物。','自己舍不得吃，只把食物叼回老人身旁。'],
  ['老人离世后，小猫仍守着这座宅院。','直到生命最后，它也不愿离开熟悉的屋顶。'],
  ['传说，村民将猫的骨灰与五色泥混合。','匠人塑猫入窑，把这份守候留在陶土里。'],
  ['瓦猫从此立于屋脊，守望村落与灯火。','寄托守护屋宅、迎福避邪的美好愿望。']
 ];

 // The supplied recording is the only narration source. Chapter positions are
 // estimated from text length until exact recording cue points are available.
 // Remove the supplied file's duplicated 8.94-second opening; original retained.
 const audio=new Audio('../assets/audio/wamao-legend-narration-clean-v1.mp3');
 audio.preload='metadata';
 let page=0,cue=0,playing=false,voiceOn=true,finished=false,duck=null,epoch=0,pendingPage=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const stage=$('legend-stage');
 const weights=chapters.map(c=>c[1].length),total=weights.reduce((a,b)=>a+b,0);
 const starts=weights.map((_,i)=>weights.slice(0,i).reduce((a,b)=>a+b,0)/total);
 const buttons=chapters.map(([title],i)=>{const b=document.createElement('button');b.textContent=title;b.onclick=()=>select(i);$('legend-chapters').appendChild(b);return b});
 function clear(){epoch++;audio.pause();clearInterval(duck);duck=null}
 function duration(){return Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:0}
 function progress(){const value=finished?100:duration()?Math.min(100,Math.round(audio.currentTime/duration()*100)):Math.round(starts[page]*100);$('legend-fill').style.width=value+'%';$('legend-timeline').setAttribute('aria-valuenow',String(value))}
 function controls(){stage.classList.toggle('is-playing',playing&&!reduced);$('legend-play').textContent=playing?'暂停':finished?'重新播放':'继续播放';$('legend-voice').setAttribute('aria-pressed',String(voiceOn));$('legend-voice').textContent=voiceOn?'旁白：开':'旁白：关'}
 function render(i){page=i;$('legend-heading').textContent=chapters[i][0];$('legend-text').textContent=chapters[i][1];$('legend-page').textContent=`传说绘本 · ${i+1} / ${chapters.length}`;buttons.forEach((b,n)=>b.setAttribute('aria-current',String(n===i)));$('legend-prev').disabled=i===0;$('legend-next').textContent=i===chapters.length-1?'返回榕树下':'下一幕';stage.dataset.scene=String(i);$('legend-art').src=`../assets/images/legend-scene-${i+1}.webp`;$('legend-art').alt=chapters[i][0]+' · 民间传说绘本插画';$('legend-art').style.animation='none';void $('legend-art').offsetWidth;$('legend-art').style.animation='';$('legend-atmosphere').replaceChildren();for(let n=0;n<14;n++){const p=document.createElement('i');p.style.cssText=`left:${(n*37)%100}%;animation-delay:-${n*.7}s;animation-duration:${6+n%5}s;`; $('legend-atmosphere').appendChild(p)}$('legend-subtitle').textContent=cues[page][cue];progress();controls()}
 function seek(i){pendingPage=i;if(duration()){audio.currentTime=starts[i]*duration();pendingPage=null}}
 function sync(){
  if(!duration()||pendingPage!==null)return;
  const fraction=audio.currentTime/duration();let i=0;
  while(i<5&&fraction>=starts[i+1])i++;
  const end=i===5?1:starts[i+1];
  cue=fraction>=(starts[i]+end)/2?1:0;
  if(page!==i)render(i);
  $('legend-subtitle').textContent=cues[page][cue];progress();
 }
 function run(){
  if(!$('legend-dialog').open)return;
  clear();playing=true;finished=false;audio.muted=!voiceOn;controls();
  const token=epoch;
  if(voiceOn){window.gameBgmDuck?.();duck=setInterval(()=>window.gameBgmDuck?.(),500)}
  $('legend-status').textContent='绘本播放中';
  const result=audio.play();
  result?.catch(()=>{if(token!==epoch)return;playing=false;clear();controls();$('legend-status').textContent='音频未能播放，请点击“继续播放”重试。'});
 }
 function select(i){const resume=playing;clear();cue=0;finished=false;render(i);seek(i);if(resume)run()}
 function pause(){playing=false;clear();controls();$('legend-status').textContent='已暂停'}
 window.openWamaoLegend=()=>{window.gameBgmSuspend?.(true);clear();cue=0;finished=false;playing=false;if(!$('legend-dialog').open)$('legend-dialog').showModal();render(0);seek(0);run()};
 $('legend-prev').onclick=()=>{if(page>0)select(page-1)};
 $('legend-next').onclick=()=>{if(page===5)$('legend-dialog').close();else select(page+1)};
 $('legend-play').onclick=()=>{if(playing)pause();else{if(finished){cue=0;finished=false;render(0);seek(0)}run()}};
 $('legend-replay').onclick=window.openWamaoLegend;
 $('legend-voice').onclick=()=>{voiceOn=!voiceOn;audio.muted=!voiceOn;clearInterval(duck);duck=null;if(playing&&voiceOn){window.gameBgmDuck?.();duck=setInterval(()=>window.gameBgmDuck?.(),500)}controls()};
 $('legend-close').onclick=()=>$('legend-dialog').close();
 $('legend-dialog').addEventListener('close',()=>{playing=false;clear();cue=0;finished=false;seek(0);render(0);window.gameBgmSuspend?.(false)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
 window.addEventListener('pagehide',()=>{playing=false;clear()});
 audio.addEventListener('loadedmetadata',()=>{if(pendingPage!==null)seek(pendingPage);sync()});
 audio.addEventListener('timeupdate',sync);
 audio.addEventListener('ended',()=>{playing=false;clear();finished=true;cue=1;render(5);$('legend-status').textContent='故事已结束。愿这一份守候，留在你心里。'});
 audio.addEventListener('error',()=>{playing=false;clear();controls();$('legend-status').textContent='旁白音频加载失败，请刷新页面重试。'});
 $('legend-art').addEventListener('error',()=>{$('legend-status').textContent='本幕插画加载失败，仍可阅读故事与字幕。'});
 render(0);
})();
