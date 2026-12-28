(()=>{'use strict';
 const script=document.currentScript,elder=script.dataset.music==='elder';
 const track=elder?'elder-bgm':'courtyard-bgm';
 const audio=new Audio(new URL('../audio/'+track+'.mp3',script.src).href);
 audio.loop=true;audio.preload='metadata';audio.volume=.10;
 const read=key=>{try{return sessionStorage.getItem(key)}catch{return null}};
 const save=(key,value)=>{try{sessionStorage.setItem(key,String(value))}catch{}};
 let enabled=read('wasf-music')!=='off',pending=false,duckTimer,suspended=false;
 const button=document.createElement('button');button.type='button';
 button.style.cssText='font:12px Microsoft YaHei,sans-serif;white-space:nowrap;padding:7px 10px;border:1px solid #c5ab71;border-radius:6px;background:#34433c;color:#fff3d1;cursor:pointer;flex-shrink:0';
 button.title='仅控制背景音乐，不影响游戏音效';
 (document.querySelector('.header-controls')||document.querySelector('header')||document.body).appendChild(button);
 function label(){button.disabled=suspended;button.textContent=!enabled?'背景音乐：关':suspended?'背景音乐：暂停':audio.paused?'点击播放音乐':'背景音乐：开';button.setAttribute('aria-pressed',String(enabled&&!audio.paused&&!suspended))}
 async function play(){if(suspended||!enabled||document.hidden||pending||!audio.paused)return;pending=true;try{await audio.play();if(suspended||!enabled||document.hidden)audio.pause()}catch{/* Browser autoplay restrictions: retry on the next user gesture. */}finally{pending=false;label()}}
 audio.addEventListener('loadedmetadata',()=>{const time=Number(read('wasf-time-'+track));if(Number.isFinite(time)&&time>0&&Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=time%audio.duration});
 audio.addEventListener('error',()=>{button.textContent='音乐加载失败，点击重试'});
 button.addEventListener('click',()=>{if(suspended)return;if(enabled&&audio.paused){play();return}enabled=!enabled;save('wasf-music',enabled?'on':'off');if(enabled)play();else audio.pause();label()});
 for(const event of ['pointerdown','keydown'])document.addEventListener(event,e=>{if(e.target!==button)play()},{passive:true});
 function remember(){save('wasf-time-'+track,audio.currentTime||0)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){remember();audio.pause();label()}else play()});
 window.addEventListener('pagehide',()=>{remember();audio.pause()});
 window.addEventListener('pageshow',()=>play());
 // Existing effects keep their original gain. Only the music is ducked.
 window.gameBgmDuck=()=>{if(suspended)return;clearTimeout(duckTimer);audio.volume=.02;duckTimer=setTimeout(()=>{audio.volume=.10},750)};
 // A story session must not be interrupted by gesture/visibility autoplay retries.
 // Keep the user's music preference and playback position unchanged.
 window.gameBgmSuspend=value=>{suspended=Boolean(value);clearTimeout(duckTimer);audio.volume=.10;if(suspended)audio.pause();label();if(!suspended)play()};
 window.gameBgmPlay=play;
 label();play();
})();
