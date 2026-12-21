const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../games/marble-wars/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const controls={'#c':{getContext:()=>({})},'#mode':{value:'fair'},'#course':{value:'gears'}},w={};
const report=new Function('document','window','requestAnimationFrame', 'assert',script+`
const out=[];
for(const kind of ['cup20','cup40']){
 const times=[],champions=new Set();
 for(let seed0=1;seed0<=12;seed0++){
  let seed=seed0;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  mode.value='fair';reset(false);delete savedCups[kind];mode.value=kind;courseChoice.value='random';reset(false);
  const t=tournament,total=kind==='cup40'?40:20,groupSize=total/4,q=total===40?4:2;
  assert.equal(t.heats.length,4);assert.equal(new Set(t.heats.flatMap(h=>h.roster.map(a=>a[0]))).size,total);
  assert(t.heats.every(h=>h.roster.length===groupSize));
  for(let i=0;i<7;i++){
   reset(true);assert.equal(t.index,i);assert.equal(tournament,t);assert(!script);
   const h=t.heats[i], expected=i<4?groupSize:q*2;
   assert.equal(balls.length,expected);assert.equal(new Set(balls.map(b=>b.a[0])).size,expected);
   const lineup=balls.map(b=>b.a[0]).sort().join();
   if(i===0){for(let f=0;f<800;f++)step(1/120);reset(true);assert.equal(t.index,0);assert.equal(lineup,balls.map(b=>b.a[0]).sort().join());assert.equal(clock,0)}
   for(let f=0;f<10000&&finish.length<balls.length;f++)step(1/120);
   assert.equal(finish.length,expected);assert.equal(h.result.length,expected);
   assert.deepEqual(h.result.map(a=>a[0]),finish.map(b=>b.a[0]));
   assert(clock<68&&finish[0].at>14);times.push(clock);
   const info=window.chaosProductionInfo();assert.equal(info.stage,h.label);assert.equal(info.winner.code,h.result[0][0]);assert.equal(info.kind,kind==='cup40'?'marbles':'clubs');
   const saved=h.result;step(1);reset(false);assert.equal(t.index,i);assert.equal(h.result,saved);
   if(i===3){assert.equal(t.heats.length,6);assert.deepEqual(t.heats.slice(4).flatMap(h=>h.roster.map(a=>a[0])).sort(),t.heats.slice(0,4).flatMap(h=>h.result.slice(0,q).map(a=>a[0])).sort())}
   if(i===5){assert.equal(t.heats.length,7);assert.deepEqual(t.heats[6].roster.map(a=>a[0]).sort(),t.heats.slice(4,6).flatMap(h=>h.result.slice(0,q).map(a=>a[0])).sort())}
  }
  assert.equal(t.champion[0],t.heats[6].result[0][0]);champions.add(t.champion[0]);
  reset(true);assert.notEqual(tournament,t);assert.equal(tournament.index,0);assert.equal(tournament.champion,null);
  mode.value='massive';reset(false);assert.equal(tournament,null);assert.equal(balls.length,40);
 }
 out.push({format:kind,championships:12,races:84,min:+Math.min(...times).toFixed(2),max:+Math.max(...times).toFixed(2),winners:champions.size});
}
return out;
`)({querySelector:s=>controls[s]??={}},w,()=>{},assert);
console.table(report);console.log('24 championships (168 heats) passed.');
