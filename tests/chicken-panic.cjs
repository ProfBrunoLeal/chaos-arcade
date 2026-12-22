const assert=require('node:assert/strict'),P=require('../engine/chicken-panic.js');
const report=[];
for(const mode of Object.keys(P.settings)){
 let wins=0,min=Infinity,max=0;
 for(const lead of [28,32,36,40,44]){
  const s=P.create(mode);P.start(s);let steps=0;
  while(s.state==='playing'&&steps++<20000){
   const next=s.obstacles.find(o=>!s.passed.has(o.i)&&P.obstacleX(o,s.clock)+o.w>=s.x);
   const x=next?P.obstacleX(next,s.clock):Infinity;
   let jump=s.ready===0&&s.grounded&&x-s.x>=0&&x-s.x<lead;
   P.step(s,1/120,{walk:true,jump});
  }
  if(s.state==='won'){wins++;min=Math.min(min,s.clock);max=Math.max(max,s.clock);assert.equal(s.x,P.finish);assert.equal(s.cleared,s.obstacles.length);assert(s.jumps>=s.obstacles.length)}
 }
 report.push({mode,wins,min:+min.toFixed(2),max:+max.toFixed(2)});assert(wins>0,mode+' must be beatable');
 const s=P.create(mode);P.start(s);for(let i=0;i<2000&&s.state==='playing';i++)P.step(s,1/120,{walk:true});assert.equal(s.state,'lost');assert.equal(s.reason,'Caiu no buraco!');
}
const s=P.create();P.start(s);for(let i=0;i<1000;i++)P.step(s,1/120,{});assert.equal(s.x,0);assert.equal(s.state,'playing');
const v=P.voiceController();v.calibrateSilence([.006,.007,.008,.009]);v.calibrateSpeech([.045,.05,.055,.06,.065]);let jumps=0;for(let i=0;i<120;i++){const k=v.update(.06,1/60);jumps+=Number(k.jump)}assert.equal(jumps,1);for(let i=0;i<60;i++)v.update(.007,1/60);let again=false;for(let i=0;i<60;i++)again=again||v.update(.06,1/60).jump;assert(again);v.reset();for(let i=0;i<60;i++){const k=v.update(.023,1/60);if(i===59){assert(k.walk);assert(!k.jump)}}console.table(report);console.log('Physics, difficulty, wins, loss, stop and comfortable-voice edge detection passed.');
