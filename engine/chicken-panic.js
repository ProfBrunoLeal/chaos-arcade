/* Chicken Panic — original deterministic runner, independent of audio and drawing. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChickenPanic=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const finish=4700,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const layout=[
 [320,'pit',76],[580,'hay',34],[850,'pit',82],[1110,'crate',42],[1370,'barrel',36],
 [1650,'pit',90],[1920,'hay',35],[2175,'crate',44],[2460,'pit',88],[2740,'barrel',36],
 [3020,'pit',86],[3290,'crate',40],[3550,'barrel',40],[3830,'pit',94],[4110,'hay',37],[4390,'pit',88]
];
const stages={
 farm:{label:'Fuga da Fazenda',finish:4700,layout},
 barn:{label:'Celeiro Maluco',finish:3850,layout:[[300,'hay',32],[580,'crate',38],[850,'barrel',35],[1130,'pit',78],[1400,'crate',40],[1670,'hay',35],[1940,'barrel',36],[2210,'pit',84],[2480,'crate',38],[2750,'barrel',37],[3020,'pit',86],[3290,'hay',32],[3560,'crate',36]]},
 swamp:{label:'Pântano Misterioso',finish:4200,layout:[[320,'pit',72],[600,'stump',35],[880,'pit',82],[1160,'stone',36],[1440,'pit',84],[1720,'stump',38],[2000,'barrel',35],[2280,'pit',88],[2560,'stone',40],[2840,'pit',88],[3120,'stump',38],[3400,'barrel',37],[3680,'pit',90],[3960,'stone',36]]}
};
const endlessStage={label:'Fuga Infinita',finish:null,layout:[]};
const stageInfo=m=>m==='endless'?endlessStage:stages[m]||stages.farm;
const bosses=[{name:'Trator Rabugento',color:'#db463c',amp:16,speed:1.2},{name:'Espantalho Saltitante',color:'#bd8d40',amp:21,speed:1.6},{name:'Galo Guardião',color:'#8b5cf6',amp:13,speed:2}];
function random(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296}
function extend(s){
 if(s.stage!=='endless')return;
 while(s.nextX<s.x+1000){
  const i=s.nextId++,tier=Math.floor(i/7),boss=i%7===6,pool=tier===0?['pit','hay','crate','barrel']:['pit','pit','hay','crate','barrel','stone','stump'],type=boss?'boss':pool[Math.floor(random(s)*pool.length)],surprise=!boss&&i>2&&random(s)<.24;
  const width=type==='pit'?70+Math.floor(random(s)*Math.min(18,8+tier*2)):type==='boss'?43:32+Math.floor(random(s)*6),height=type==='crate'?38:type==='boss'?38:type==='stone'?33:type==='stump'?32:30;
  s.obstacles.push({x:s.nextX,type,w:width*s.cfg.width,h:height*s.cfg.height,i,hidden:surprise,revealed:!surprise,boss:boss?bosses[tier%bosses.length]:null,announced:false});
  s.nextX+=Math.max(215,290-tier*5)+(boss?60:Math.floor(random(s)*18));
 }
}
const skins={classic:{label:'Galinha Clássica',body:'#fff8e1',wing:'#e8dfc5',head:'#fff9e9',crest:'#ef4444',need:'Disponível desde o início'},gold:{label:'Douradinha',body:'#ffd34d',wing:'#e9a820',head:'#ffe782',crest:'#d95b33',need:'Chegue a 2.400 unidades'},ninja:{label:'Ninja Penosa',body:'#313c58',wing:'#19213a',head:'#4a5574',crest:'#8b5cf6',need:'Vença 1 fase'},rebel:{label:'Galo Rebelde',body:'#d22f5c',wing:'#8b1f50',head:'#f5a1b8',crest:'#facc15',need:'Vença 3 fases'}};
function recordKey(stage,difficulty){return stage==='farm'?difficulty:stage+':'+difficulty}
function updateRecord(records,s){const k=recordKey(s.stage,s.difficulty),old=records[k]||{},r={distance:Math.max(Number(old.distance)||0,Math.floor(s.x)),wins:Number(old.wins)||0};if(Number.isFinite(old.time)&&old.time>0)r.time=old.time;if(s.state==='won'){r.wins++;r.time=Math.min(r.time||Infinity,s.clock)}if(s.stage==='endless')r.bosses=Math.max(Number(old.bosses)||0,s.bosses||0);r.coins=(Number(old.coins)||0)+(s.coins||0);records[k]=r;return r}
function unlocked(records){let distance=0,wins=0;for(const [k,r] of Object.entries(records||{})){if(!/^(?:(?:barn|swamp|endless):)?(?:easy|normal|chaos)$/.test(k)||!r||typeof r!=='object')continue;distance=Math.max(distance,Number(r.distance)||0);wins+=Number(r.wins)||0}return ['classic',...(distance>=2400?['gold']:[]),...(wins>=1?['ninja']:[]),...(wins>=3?['rebel']:[])]}
function result(s){return {won:s.state==='won',distance:Math.floor(s.x),time:s.clock,cleared:s.cleared}}
function duelWinner(results){if(results.length!==2)return null;const [a,b]=results;if(a.won!==b.won)return a.won?1:2;if(a.distance!==b.distance)return a.distance>b.distance?1:2;if(a.won&&b.won&&Math.abs(a.time-b.time)>.01)return a.time<b.time?1:2;return 0}
const settings={easy:{label:'Tranquilo',speed:115,air:155,gravity:730,jump:330,width:.83,height:.8},normal:{label:'Desafio',speed:130,air:160,gravity:780,jump:330,width:1,height:1},chaos:{label:'Caos',speed:155,air:180,gravity:850,jump:345,width:1.08,height:1.12}};
function create(difficulty='normal',stage='farm',seed=12345){
 const cfg=settings[difficulty]||settings.normal,track=stageInfo(stage);
 const s={difficulty:settings[difficulty]?difficulty:'normal',cfg,stage:stage==='endless'||stages[stage]?stage:'farm',goal:track.finish,obstacles:track.layout.map(([x,type,w],i)=>({x,type,w:w*cfg.width,h:(type==='hay'?30:type==='crate'?41:type==='stump'?34:type==='stone'?36:32)*cfg.height,i})),x:0,y:0,vy:0,clock:0,ready:2,grounded:true,state:'ready',jumps:0,cleared:0,events:[],passed:new Set(),reason:'',seed:seed>>>0,rng:seed>>>0,nextX:320,nextId:0,bosses:0,coins:0,shield:0,boostUntil:0,magnetUntil:0,nextCoin:120,ignored:new Set()};extend(s);return s;
}
function start(s){s.state='playing';s.events.push({type:'start'})}
function obstacleX(o,t){return o.type==='boss'?o.x+Math.sin(t*o.boss.speed+o.i)*o.boss.amp:o.type==='barrel'?o.x+Math.sin(t*1.4+o.i)*22:o.x}
function end(s,reason){s.state=reason==='vitória'?'won':'lost';s.reason=reason;s.events.push({type:s.state,reason})}
function stop(s){if(s.stage==='endless'&&s.state==='playing'){s.state='stopped';s.reason='Corrida encerrada';s.events.push({type:'stopped',reason:s.reason})}}
function step(s,dt,controls={}){
 if(s.state!=='playing')return;dt=clamp(Number(dt)||0,0,.05);
 if(s.ready>0){s.ready=Math.max(0,s.ready-dt);if(!s.ready)s.events.push({type:'kickoff'});return}
 s.clock+=dt;
 const {cfg}=s;
 if(controls.jump&&s.grounded){s.grounded=false;s.vy=-cfg.jump*(s.clock<s.boostUntil?1.18:1);s.jumps++;s.events.push({type:'jump',x:s.x})}
 const speed=s.grounded?(controls.walk?cfg.speed:0):cfg.air;
 const prevY=s.y;s.x+=speed*dt;extend(s);
 while((s.goal===null||s.nextCoin<=s.goal)&&s.x+(s.clock<s.magnetUntil?45:10)>=s.nextCoin){s.coins++;s.nextCoin+=120;s.events.push({type:'coin',x:s.x});if(s.coins%15===0){s.shield=1;s.events.push({type:'power',name:'Escudo'})}else if(s.coins%15===5){s.boostUntil=s.clock+5;s.events.push({type:'power',name:'Superpulo'})}else if(s.coins%15===10){s.magnetUntil=s.clock+8;s.events.push({type:'power',name:'Ímã'})}}
 const pit=s.obstacles.some(o=>o.type==='pit'&&s.x>o.x+2&&s.x<o.x+o.w-2);
 if(s.grounded&&pit)s.grounded=false;
 if(!s.grounded){s.vy+=cfg.gravity*dt;s.y+=s.vy*dt;if(!pit&&prevY<=0&&s.y>=0&&s.vy>=0){s.y=0;s.vy=0;s.grounded=true}}
 for(const o of s.obstacles){
  const x=obstacleX(o,s.clock);
  if(s.stage==='endless'&&x-s.x<265&&!o.announced){o.announced=true;if(o.type==='boss')s.events.push({type:'boss-warning',name:o.boss.name,x:o.x});if(o.hidden){o.revealed=true;s.events.push({type:'surprise',obstacle:o.type,x:o.x})}}
  if(!s.ignored.has(o.i)&&o.type!=='pit'&&s.x+10>x&&s.x-10<x+o.w&&s.y>-o.h+3){if(s.shield){s.shield=0;s.ignored.add(o.i);s.events.push({type:'shield'});continue}end(s,o.type==='boss'?'O chefão venceu!':o.type==='barrel'?'Bateu no barril!':o.type==='hay'?'Tropeçou no feno!':o.type==='stump'?'Tropeçou no tronco!':o.type==='stone'?'Bateu na pedra!':'Bateu na caixa!');return}
  if(!s.passed.has(o.i)&&s.x>x+o.w+24){s.passed.add(o.i);s.cleared++;s.events.push({type:'clear',obstacle:o.type,x:s.x});if(o.type==='boss'){s.bosses++;s.events.push({type:'boss-clear',name:o.boss.name,bosses:s.bosses,x:s.x})}}
 }
 if(s.y>110){end(s,'Caiu no buraco!');return}
 if(s.stage==='endless'){s.obstacles=s.obstacles.filter(o=>{if(o.x+o.w<s.x-240){s.passed.delete(o.i);s.ignored.delete(o.i);return false}return true})}else if(s.x>=s.goal){s.x=s.goal;end(s,'vitória')}
}
function voiceController(){let baseline=.008,reference=.055,filtered=0,latched=false;return {
 calibrateSilence(samples){const a=samples.filter(Number.isFinite).sort((x,y)=>x-y);if(a.length)baseline=clamp(a[Math.floor((a.length-1)*.8)],.001,.18);reference=Math.max(reference,baseline+.03);filtered=0;latched=false;return baseline},
 calibrateSpeech(samples){const a=samples.filter(Number.isFinite).sort((x,y)=>x-y);if(a.length)reference=Math.max(baseline+.012,a[Math.floor((a.length-1)*.8)]);filtered=0;latched=false;return reference},
 update(rms,dt,sensitivity=6){const normalized=clamp((Math.max(0,rms-baseline)/Math.max(.012,reference-baseline))*Math.pow(1.15,sensitivity-6),0,1);filtered+=(normalized-filtered)*Math.min(1,Math.max(0,dt)*18);
  let jump=false;if(filtered>=.72&&!latched){latched=true;jump=true}else if(filtered<.39)latched=false;return {level:filtered,walk:filtered>.17,jump}},
 reset(){latched=false;filtered=0},get baseline(){return baseline},get reference(){return reference}
 }}
return {finish,settings,stages,stageInfo,bosses,skins,recordKey,updateRecord,unlocked,result,duelWinner,create,start,stop,step,obstacleX,voiceController,clamp}
});
