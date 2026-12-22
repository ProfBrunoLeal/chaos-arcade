const assert=require('node:assert/strict'),P=require('../engine/chicken-panic.js'),fs=require('node:fs'),path=require('node:path');
let cases=0,attempts=0,totalBosses=0,maxActive=0;
for(const mode of Object.keys(P.settings)){
 for(let seed=1;seed<=12;seed++){
  let best=null;
  for(const lead of [30,34,36,38,40,42,44,46]){
   const s=P.create(mode,'endless',seed);P.start(s);let bosses=0,surprises=0;
   for(let i=0;i<30000&&s.state==='playing'&&s.x<15000;i++){
    const o=s.obstacles.find(o=>!s.passed.has(o.i)&&P.obstacleX(o,s.clock)+o.w>=s.x),d=o?P.obstacleX(o,s.clock)-s.x:Infinity;
    P.step(s,1/120,{walk:true,jump:s.ready===0&&s.grounded&&d>=0&&d<lead});
    maxActive=Math.max(maxActive,s.obstacles.length);
    for(const e of s.events.splice(0)){if(e.type==='boss-clear')bosses++;if(e.type==='surprise')surprises++}
   }
   attempts++;if(!best||s.x>best.s.x)best={s,bosses,surprises};if(s.x>=15000)break;
  }
  assert(best.s.x>=15000,mode+' seed '+seed);assert(best.bosses>=6&&best.surprises>0);assert.equal(best.s.bosses,best.bosses);assert.equal(best.s.goal,null);
  totalBosses+=best.bosses;cases++;P.stop(best.s);assert.equal(best.s.state,'stopped');const rec={};P.updateRecord(rec,best.s);assert.equal(rec['endless:'+mode].bosses,best.bosses);
 }
}
assert(maxActive<=12);
const a=P.create('normal','endless',23),b=P.create('normal','endless',23),c=P.create('normal','endless',24);
assert.deepEqual(a.obstacles,b.obstacles);assert.notDeepEqual(a.obstacles,c.obstacles);
const source=fs.readFileSync(path.join(__dirname,'../games/chicken-panic/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1],controls={'#c':{getContext:()=>({})},'#difficulty':{value:'easy'},'#stage':{value:'endless'},'#versus':{value:'duel'},'#sens':{value:'6'},'#skin':{value:'classic'}},store=new Map();
const w={ChickenPanic:P,addEventListener(){}};
new Function('document','window','requestAnimationFrame','localStorage','assert',source+`
reset(true);const initial=JSON.stringify(game.obstacles),seed=game.seed;game.x=2800;game.bosses=1;P.stop(game);markEvents();assert.equal(duel.results.length,1);assert(window.chaosRecorderDone());assert.equal(window.chaosProductionInfo().goal,null);reset(true);assert.equal(duel.turn,2);assert.equal(game.seed,seed);assert.equal(JSON.stringify(game.obstacles),initial);game.x=2900;P.stop(game);markEvents();assert.equal(P.duelWinner(duel.results),2);assert.equal(duel.results.length,2);
`)({querySelector:id=>controls[id]??={}},w,()=>{},{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},assert);
console.log(cases+' seeded cases passed 15000 units; '+attempts+' attempts; '+totalBosses+' bosses defeated, max '+maxActive+' active obstacles; same-seed duel, records and stop passed.');
