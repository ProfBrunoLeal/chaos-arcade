const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../games/marble-wars/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const controls={'#c':{getContext:()=>({})},'#mode':{value:'fair'},'#course':{value:'gears'}};const events=[];
const results=new Function('document','window','requestAnimationFrame',script+`
const results=[];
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
assert.equal(results.length,9);assert(events.some(e=>e.e==='champion'));console.table(results);console.log('135 races plus scripted race passed.');
