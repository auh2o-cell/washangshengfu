(()=>{
 'use strict';
 const host=document.getElementById('landscape-host'),frame=document.getElementById('landscape-frame');
 const allowed=['index.html','workshop.html','roof-blessings.html','pages/elder.html','pages/museum.html','pages/creative.html'];
 const requested=new URLSearchParams(location.search).get('page')||'index.html';
 const page=allowed.includes(requested.split(/[?#]/)[0])?requested:'index.html';
 function fit(){
  // 以“实际可见区域”为准：手机浏览器地址栏/工具栏占位时，布局视口会比可视视口高，
  // 直接按布局视口铺满会把页面底部（对白卡、开始按钮等）裁掉一截。
  const vv=window.visualViewport;
  const width=Math.round(vv&&vv.width?vv.width:host.clientWidth);
  const height=Math.round(vv&&vv.height?vv.height:host.clientHeight);
  if(!width||!height)return;
  host.style.left=(vv&&vv.offsetLeft?vv.offsetLeft:0)+'px';
  host.style.top=(vv&&vv.offsetTop?vv.offsetTop:0)+'px';
  host.style.right='auto';
  host.style.bottom='auto';
  host.style.width=width+'px';
  host.style.height=height+'px';
  const rotated=height>width;
  // Real CSS pixels, not a 1280px desktop page reduced to unreadable text.
  frame.style.width=Math.max(width,height)+'px';
  frame.style.height=Math.min(width,height)+'px';
  frame.style.transform=`translate(-50%,-50%) rotate(${rotated?90:0}deg)`;
  frame.style.visibility='visible';
 }
 frame.src=page;
 window.addEventListener('resize',fit);
 window.addEventListener('orientationchange',()=>setTimeout(fit,120));
 if(window.visualViewport){
  window.visualViewport.addEventListener('resize',fit);
  window.visualViewport.addEventListener('scroll',fit);
 }
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(fit).observe(host);
 fit();
 setTimeout(fit,300);
 setTimeout(fit,900);
})();
