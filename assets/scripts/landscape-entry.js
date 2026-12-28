/* Open the original desktop layout inside a landscape viewport on touch devices.
 * The iframe owns its coordinates and dialogs, so CSS rotation does not require
 * separate (and error-prone) game-pointer transformations. */
(()=>{
 'use strict';
 if(window.top!==window.self){
  document.documentElement.classList.add('handheld-landscape');
  return;
 }
 if(!matchMedia('(pointer: coarse)').matches||!matchMedia('(max-width: 1100px)').matches)return;
 const root=new URL('../../',document.currentScript.src);
 const page=location.pathname.slice(root.pathname.length)+location.search+location.hash;
 const allowed=['index.html','workshop.html','roof-blessings.html','pages/elder.html','pages/museum.html','pages/creative.html'];
 if(!allowed.includes(page.split(/[?#]/)[0]))return;
 const target=new URL('landscape.html',root);target.searchParams.set('page',page);
 location.replace(target.href);
})();
