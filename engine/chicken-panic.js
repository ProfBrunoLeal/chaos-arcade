/* Chicken Panic — original deterministic runner, independent of audio and drawing. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChickenPanic=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const finish=4700,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const layout=[
 [320,'pit',76],[580,'hay',34],[850,'pit',82],[1110,'crate',42],[1370,'barrel',36],
 [1650,'pit',90],[1920,'hay',35],[2175,'crate',44],[2460,'pit',88],[2740,'barrel',36],
 [3020,'pit',86],[3290,'crate',40],[3550,'barrel',40],[3830,'pit',94],[4110,'hay',37],[4390,'pit',88]
];
const settings={easy:{label:'Tranquilo',speed:115,air:155,gravity:730,jump:330,width:.83,height:.8},normal:{label:'Desafio',speed:130,air:160,gravity:780,jump:330,width:1,height:1},chaos:{label:'Caos',speed:155,air:180,gravity:850,jump:345,width:1.08,height:1.12}};
function create(difficulty='normal'){
 const cfg=settings[difficulty]||settings.normal;
 return {difficulty:settings[difficulty]?difficulty:'normal',cfg,obstacles:layout.map(([x,type,w],i)=>({x,type,w:w*cfg.width,h:(type==='hay'?30:type==='crate'?41:32)*cfg.height,i})),x:0,y:0,vy:0,clock:0,ready:2,grounded:true,state:'ready',jumps:0,cleared:0,events:[],passed:new Set(),reason:''};
}
function start(s){s.state='playing';s.events.push({type:'start'})}
function obstacleX(o,t){return o.type==='barrel'?o.x+Math.sin(t*1.4+o.i)*22:o.x}
function end(s,reason){s.state=reason==='vitória'?'won':'lost';s.reason=reason;s.events.push({type:s.state,reason})}
function step(s,dt,controls={}){
 if(s.state!=='playing')return;dt=clamp(Number(dt)||0,0,.05);
 if(s.ready>0){s.ready=Math.max(0,s.ready-dt);if(!s.ready)s.events.push({type:'kickoff'});return}
 s.clock+=dt;
 const {cfg}=s;
 if(controls.jump&&s.grounded){s.grounded=false;s.vy=-cfg.jump;s.jumps++;s.events.push({type:'jump',x:s.x})}
 const speed=s.grounded?(controls.walk?cfg.speed:0):cfg.air;
 const prevY=s.y;s.x+=speed*dt;
 const pit=s.obstacles.some(o=>o.type==='pit'&&s.x>o.x+2&&s.x<o.x+o.w-2);
 if(s.grounded&&pit)s.grounded=false;
 if(!s.grounded){s.vy+=cfg.gravity*dt;s.y+=s.vy*dt;if(!pit&&prevY<=0&&s.y>=0&&s.vy>=0){s.y=0;s.vy=0;s.grounded=true}}
 for(const o of s.obstacles){
  const x=obstacleX(o,s.clock);
  if(o.type!=='pit'&&s.x+10>x&&s.x-10<x+o.w&&s.y>-o.h+3){end(s,o.type==='barrel'?'Bateu no barril!':o.type==='hay'?'Tropeçou no feno!':'Bateu na caixa!');return}
  if(!s.passed.has(o.i)&&s.x>x+o.w+24){s.passed.add(o.i);s.cleared++;s.events.push({type:'clear',obstacle:o.type,x:s.x})}
 }
 if(s.y>110){end(s,'Caiu no buraco!');return}
 if(s.x>=finish){s.x=finish;end(s,'vitória')}
}
function voiceController(){let baseline=.008,reference=.055,filtered=0,latched=false;return {
 calibrateSilence(samples){const a=samples.filter(Number.isFinite).sort((x,y)=>x-y);if(a.length)baseline=clamp(a[Math.floor((a.length-1)*.8)],.001,.18);reference=Math.max(reference,baseline+.03);filtered=0;latched=false;return baseline},
 calibrateSpeech(samples){const a=samples.filter(Number.isFinite).sort((x,y)=>x-y);if(a.length)reference=Math.max(baseline+.012,a[Math.floor((a.length-1)*.8)]);filtered=0;latched=false;return reference},
 update(rms,dt,sensitivity=6){const normalized=clamp((Math.max(0,rms-baseline)/Math.max(.012,reference-baseline))*Math.pow(1.15,sensitivity-6),0,1);filtered+=(normalized-filtered)*Math.min(1,Math.max(0,dt)*18);
  let jump=false;if(filtered>=.72&&!latched){latched=true;jump=true}else if(filtered<.39)latched=false;return {level:filtered,walk:filtered>.17,jump}},
 reset(){latched=false;filtered=0},get baseline(){return baseline},get reference(){return reference}
 }}
return {finish,settings,create,start,step,obstacleX,voiceController,clamp}
});
