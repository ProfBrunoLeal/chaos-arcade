const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../games/marble-wars/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const records=new Map(),storage={getItem:k=>records.get(k)||null,setItem:(k,v)=>records.set(k,v)},key='chaos-marble-legends-v1';
function page(){
 const controls={'#c':{getContext:()=>({})},'#mode':{value:'fair'},'#course':{value:'gears'},'#rank-mode':{value:'cup20'}};
 return new Function('document','window','requestAnimationFrame','assert',script+`return code=>eval(code)`)({querySelector:s=>controls[s]??={}}, {localStorage:storage,confirm:()=>true},()=>{},assert);
}
let p=page();
const report=p(`
(()=>{
let seed=0,sets=[];
for(const m of ['worldclubs','nations']){
 const times=[],winners=new Set();
 for(const kind of Object.keys(courseNames))for(let i=1;i<=10;i++){
  seed=i;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  mode.value=m;courseChoice.value=kind;reset(true);assert.equal(balls.length,32);assert.equal(new Set(balls.map(b=>b.a[0])).size,32);
  while(finish.length<balls.length&&clock<68)step(1/120);assert.equal(finish.length,32);assert(finish[0].at>14);times.push(clock);winners.add(finish[0].a[0]);
  assert.equal(window.chaosProductionInfo().kind,m==='nations'?'nations':'clubs');
 }
 sets.push({format:m,races:times.length,min:+Math.min(...times).toFixed(2),max:+Math.max(...times).toFixed(2),winners:winners.size});
}
for(const m of ['clubworld','worldcup']){
 const times=[],winners=new Set();
 for(let i=1;i<=8;i++){
  seed=i;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  mode.value='fair';reset(false);delete savedCups[m];mode.value=m;courseChoice.value='random';reset(false);
  const t=tournament;assert.equal(t.heats.length,8);
  assert.equal(new Set(t.heats.flatMap(h=>h.roster.map(a=>a[0]))).size,32);
  for(let j=0;j<15;j++){
   reset(true);assert.equal(t.index,j);assert.equal(balls.length,4);assert.equal(new Set(balls.map(b=>b.a[0])).size,4);
   while(finish.length<4&&clock<68)step(1/120);
   assert.equal(finish.length,4);assert(finish[0].at>14);times.push(clock);
   const info=window.chaosProductionInfo();assert.equal(info.stage,t.heats[j].label);assert.equal(info.competition,modeLabels[m]);
   assert.equal(t.heats[j].result[0][0],finish[0].a[0]);assert.equal(info.kind,m==='worldcup'?'nations':'clubs');
   const compare=(a,b)=>assert.deepEqual(a.map(x=>x[0]).sort(),b.map(x=>x[0]).sort());
   if(j===7){assert.equal(t.heats.length,12);compare(t.heats.slice(0,8).flatMap(h=>h.result.slice(0,2)),t.heats.slice(8).flatMap(h=>h.roster))}
   if(j===11){assert.equal(t.heats.length,14);compare(t.heats.slice(8,12).flatMap(h=>h.result.slice(0,2)),t.heats.slice(12).flatMap(h=>h.roster))}
   if(j===13){assert.equal(t.heats.length,15);compare(t.heats.slice(12,14).flatMap(h=>h.result.slice(0,2)),t.heats[14].roster)}
  }
  assert.equal(t.champion[0],t.heats[14].result[0][0]);winners.add(t.champion[0]);assert.equal(unpackCup(packCup(t),m).champion[0],t.champion[0]);
 }
 sets.push({format:m,races:times.length,min:+Math.min(...times).toFixed(2),max:+Math.max(...times).toFixed(2),winners:winners.size});
}
assert.equal(cupHistory.length,16);assert.equal(ranking('worldcup').reduce((n,r)=>n+r.titles,0),8);assert.equal(ranking('clubworld').reduce((n,r)=>n+r.titles,0),8);assert.equal(ranking('worldcup').reduce((n,r)=>n+r.wins,0),120);
return sets;
})()
`);
console.table(report);
p=page();p("assert(!storageIssue);assert.equal(mode.value,'worldcup');assert.equal(tournament.index,14);assert(tournament.champion);assert.equal(finish.length,4);assert.equal(cupHistory.length,16);mode.value='clubworld';reset(false);assert.equal(tournament.index,14);assert(tournament.champion);mode.value='cup20';reset(false);assert.equal(tournament.heats.length,4);assert.equal(cupHistory.length,16)");
const raw=JSON.parse(records.get(key));assert(raw.cups.worldcup&&raw.cups.clubworld&&raw.cups.cup20);
console.log('80 free races + 16 world tournaments (240 heats), independent history and reload passed.');
