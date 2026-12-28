(function(root){
 'use strict';
 const TYPES=[{name:'元宝',value:20},{name:'铜钱',value:10},{name:'福签',value:15},{name:'乌云',value:-15,status:'slow',duration:3},{name:'邪火',value:-15,status:'reverse',duration:2.5},{name:'病菌',value:-15,status:'freeze',duration:1}];
 class RoofGame{
  constructor(random=Math.random){this.random=random;this.width=1200;this.reset()}
  reset(){this.state='ready';this.time=30;this.score=0;this.caught=0;this.hits=0;this.x=this.width/2;this.target=this.width/2;this.items=[];this.effects=[];this.spawn=0.45;this.direction=0;this.lastEvent=null;this.serial=0;this.status=null;this.statusTime=0;this.protection=0}
  resize(width){const ratio=width/this.width;this.width=width;this.x=Math.max(65,Math.min(width-65,this.x*ratio));this.target=Math.max(65,Math.min(width-65,this.target*ratio));this.items.forEach(item=>{item.x=Math.max(60,Math.min(width-60,item.x*ratio))});this.effects.forEach(effect=>{effect.x*=ratio})}
  start(){this.reset();this.state='playing'}
  pause(){if(this.state==='playing')this.state='paused';this.direction=0}
  resume(){if(this.state==='paused')this.state='playing'}
  setTarget(x){this.target=Math.max(65,Math.min(this.width-65,x))}
  move(x){if(this.status==='freeze')return;this.setTarget(this.status==='reverse'?this.x-(x-this.x):x)}
  drag(delta){if(this.status==='freeze')return;this.setTarget(this.target+delta*(this.status==='reverse'?-1:1))}
  get rating(){return this.score>=300?'福满屋脊':this.score>=200?'守福成功':'继续守护'}
  update(dt){
   if(this.state!=='playing')return;
   if(!Number.isFinite(dt)||dt<=0)return;
   if(dt>.05){let remaining=Math.min(dt,this.time);while(remaining>0&&this.state==='playing'){const slice=Math.min(.05,remaining);this.update(slice);remaining-=slice}return}
   dt=Math.max(0,Math.min(dt,this.time));this.time=Math.max(0,this.time-dt);
   this.protection=Math.max(0,this.protection-dt);
   if(this.statusTime>0){this.statusTime=Math.max(0,this.statusTime-dt);if(!this.statusTime){this.status=null;this.target=this.x}}
   const factor=this.status==='freeze'?0:this.status==='slow'?.6:1;
   if(this.direction)this.move(this.x+this.direction*680*(this.width/1200)*factor*dt);
   const distance=this.target-this.x;this.x+=Math.sign(distance)*Math.min(Math.abs(distance),850*(this.width/1200)*factor*dt);
   this.spawn-=dt;
   if(this.spawn<=0){const good=this.random()<.7;const type=(good?0:3)+Math.floor(this.random()*3);this.items.push({type,x:60+this.random()*(this.width-120),y:85,speed:175+this.random()*65+(30-this.time)*2,id:++this.serial});this.spawn=.52+this.random()*.25}
   this.lastEvent=null;
   this.items=this.items.filter(item=>{const before=item.y;item.y+=item.speed*dt;
    if(before<=516&&item.y>=462&&item.y<=550&&Math.abs(item.x-this.x)<66){const t=TYPES[item.type];if(t.value<0&&this.protection>0)return false;this.score=Math.max(0,this.score+t.value);if(t.value>0)this.caught++;else{this.hits++;this.status=t.status;this.statusTime=t.duration;this.protection=1.5;this.target=this.x}this.lastEvent={...t,id:item.id};this.effects.push({x:item.x,y:470,text:(t.value>0?'+':'')+t.value,good:t.value>0,life:.85});return false}return item.y<640});
   this.effects=this.effects.filter(e=>(e.life-=dt)>0);
   if(this.time<=0){this.time=0;this.state='ended';this.direction=0}
  }
 }
 root.RoofGame=RoofGame;root.ROOF_TYPES=TYPES;if(typeof module!=='undefined')module.exports={RoofGame,TYPES};
})(typeof window!=='undefined'?window:globalThis);
