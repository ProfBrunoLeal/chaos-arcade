const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../games/marble-wars/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const controls={'#c':{getContext:()=>({})},'#mode':{value:'fair'},'#course':{value:'gears'}};const events=[];
const results=new Function('document','window','requestAnimationFrame',script+`
const results=[];
const mechanisms=buildMachines('factory');
if(!['ramp','piston','trap','rotor'].every(type=>mechanisms.some(m=>m.type===type)))throw Error('missing mechanism');
for(const m of mechanisms){updateMachine(m,0,1,0);const x=m.x2,y=m.y2;updateMachine(m,.5,1,.5);if(![m.x1,m.x2,m.y1,m.y2,m.vx1,m.vx2,m.vy1,m.vy2].every(Number.isFinite)||Math.hypot(m.x2-x,m.y2-y)<.001)throw Error('mechanism not moving');const b={x:(m.x1+m.x2)/2,y:(m.y1+m.y2)/2-1,vx:0,vy:120};machineBounce(b,m);if(![b.x,b.y,b.vx,b.vy].every(Number.isFinite)||Math.hypot(b.x-(m.x1+m.x2)/2,b.y-((m.y1+m.y2)/2-1))<.01)throw Error('no physical contact')}
for(const kind of Object.keys(courseNames))for(const m of ['fair','national','massive']){
 const times=[],firsts=[],winners=new Set();let seed;
 for(let i=1;i<=15;i++){
  seed=i;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  mode.value=m;courseChoice.value=kind;reset(true);
  for(let frame=0;frame<9000&&finish.length<balls.length;frame++)step(1/120);
  if(finish.length!==balls.length||new Set(finish.map(b=>b.a[0])).size!==balls.length||!balls.every(b=>[b.x,b.y,b.vx,b.vy,b.at].every(Number.isFinite)))throw Error('Incomplete '+kind+' '+m+' '+i+' '+clock+' '+finish.length);
  if(clock>68||finish[0].at<14)throw Error('Bad duration '+clock+' '+finish[0].at);
  times.push(clock);firsts.push(finish[0].at);winners.add(finish[0].a[0]);
 }
 results.push({course:kind,mode:m,firstMin:+Math.min(...firsts).toFixed(1),firstMax:+Math.max(...firsts).toFixed(1),raceMin:+Math.min(...times).toFixed(1),raceMax:+Math.max(...times).toFixed(1),winners:winners.size});
}
mode.value='script';courseChoice.value='gears';reset(true);for(let i=0;i<9000&&finish.length<balls.length;i++)step(1/120);
if(finish[0].a[0]!=='BOT'||finish[1].a[0]!=='FLA'||!script)throw Error('Humor mode mismatch');
mode.value='massive';reset(false);step(1);if(clock!==0||active||balls.length!==40)throw Error('Ready state mismatch');
return results;
`)({querySelector:s=>controls[s]??={}}, {chaosRecorderMark:(e,d)=>events.push({e,d})},()=>{});
assert.equal(results.length,12);assert(events.some(e=>e.e==='champion'));console.table(results);console.log('180 races plus scripted race passed.');
