const assert=require('node:assert/strict'),P=require('../engine/chicken-panic.js'),fs=require('node:fs'),path=require('node:path');
let runs=0,wins=0;const table=[];
for(const stage of Object.keys(P.stages))for(const mode of Object.keys(P.settings)){
 let count=0,times=[];
 for(let lead=24;lead<=48;lead+=2){const s=P.create(mode,stage);P.start(s);for(let i=0;i<20000&&s.state==='playing';i++){const o=s.obstacles.find(o=>!s.passed.has(o.i)&&P.obstacleX(o,s.clock)+o.w>=s.x),d=o?P.obstacleX(o,s.clock)-s.x:Infinity;P.step(s,1/120,{walk:true,jump:s.ready===0&&s.grounded&&d>=0&&d<lead})}runs++;assert(['won','lost'].includes(s.state));if(s.state==='won'){count++;wins++;times.push(s.clock);assert.equal(s.cleared,s.obstacles.length);assert.equal(s.x,s.goal)}}
 assert(count>0,stage+mode);table.push({stage,mode,wins:count,time:+Math.min(...times).toFixed(2)});
}
const rec={easy:{distance:2550,wins:0}};assert.deepEqual(P.unlocked(rec),['classic','gold']);
let run={stage:'barn',difficulty:'easy',x:3850,goal:3850,state:'won',clock:30,cleared:13};P.updateRecord(rec,run);assert.equal(rec.easy.distance,2550);assert.equal(rec['barn:easy'].wins,1);assert(P.unlocked(rec).includes('ninja'));P.updateRecord(rec,run);P.updateRecord(rec,run);assert(P.unlocked(rec).includes('rebel'));
assert.equal(P.duelWinner([{won:false,distance:100,time:1},{won:false,distance:101,time:2}]),2);assert.equal(P.duelWinner([{won:true,distance:3850,time:30},{won:true,distance:3850,time:31}]),1);assert.equal(P.duelWinner([{won:false,distance:100},{won:false,distance:100}]),0);
const source=fs.readFileSync(path.join(__dirname,'../games/chicken-panic/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1],controls={'#c':{getContext:()=>({})},'#difficulty':{value:'easy'},'#stage':{value:'barn'},'#versus':{value:'duel'},'#sens':{value:'6'},'#skin':{value:'classic'}},store=new Map();
const w={ChickenPanic:P,addEventListener(){}};
new Function('document','window','requestAnimationFrame','localStorage','assert',source+`
assert.equal(duel.turn,1);reset(true);game.x=2300;game.state='lost';game.events=[{type:'lost'}];markEvents();assert.equal(duel.results.length,1);assert.equal(duel.turn,1);reset(true);assert.equal(duel.turn,2);assert.equal(game.stage,'barn');game.x=game.goal;game.state='won';game.clock=30;game.events=[{type:'won'}];markEvents();assert.equal(duel.results.length,2);assert.equal(P.duelWinner(duel.results),2);assert.equal(window.chaosProductionInfo().player,2);reset(true);assert.equal(duel.turn,1);assert.equal(duel.results.length,0);
const params=()=>({setValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t))},exponentialRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(t))}}),mock={currentTime:1,createOscillator:()=>({frequency:params(),connect(){},start(){},stop(){}}),createGain:()=>({gain:params(),connect(){}})};for(const e of ['kickoff','jump','clear','lost','won'])window.chaosStadiumSound(mock,{},e);
`)({querySelector:id=>controls[id]??={}},w,()=>{},{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},assert);
console.table(table);console.log(runs+' runs, '+wins+' winning strategies; old records, unlocks, duel progression and audio simulation passed.');
