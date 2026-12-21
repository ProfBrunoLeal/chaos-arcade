const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../games/marble-wars/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const records=new Map(),storage={getItem:k=>records.get(k)||null,setItem:(k,v)=>records.set(k,v)},key='chaos-marble-legends-v1';
function page(store=storage){
 const controls={'#c':{getContext:()=>({})},'#mode':{value:'fair'},'#course':{value:'factory'},'#rank-mode':{value:'cup20'}};
 return new Function('document','window','requestAnimationFrame','assert',script+`
 let seed=44;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 return (code)=>eval(code);
 `)({querySelector:s=>controls[s]??={}}, {localStorage:store,confirm:()=>true},()=>{},assert);
}
let p=page();
p("mode.value='cup20';reset(false);reset(true);for(let i=0;i<1500;i++)step(1/120);assert(clock>0&&finish.length===0)");
let before=JSON.parse(records.get(key)),id20=before.cups.cup20.id;
p=page();p("assert.equal(mode.value,'cup20');assert.equal(tournament.index,0);assert.equal(clock,0);assert(!active);assert.equal(tournament.heats[0].result,null)");
p("reset(true);while(finish.length<balls.length)step(1/120);assert(tournament.heats[0].result);assert.equal(tournament.index,0)");
let result=JSON.parse(records.get(key)).cups.cup20.heats[0].result;
p=page();p("assert.equal(tournament.index,0);assert.equal(finish.length,5);assert.equal(finish[0].a[0],tournament.heats[0].result[0][0]);assert.equal(clock,tournament.heats[0].times.at(-1));assert.equal(window.chaosProductionInfo().stage,'BATERIA A')");
p("mode.value='cup40';reset(false);assert.equal(balls.length,10);reset(true);while(finish.length<balls.length)step(1/120);mode.value='massive';reset(false);assert.equal(tournament,null);mode.value='cup20';reset(false);assert.equal(finish.length,5)");
assert.deepEqual(JSON.parse(records.get(key)).cups.cup20.heats[0].result,result);
const id40=JSON.parse(records.get(key)).cups.cup40.id;assert.notEqual(id20,id40);
p("for(let i=1;i<7;i++){reset(true);assert.equal(tournament.index,i);while(finish.length<balls.length)step(1/120)}assert(tournament.champion);assert.equal(cupHistory.length,1);assert.equal(ranking('cup20')[0].titles,1);assert.equal(ranking('cup20').reduce((n,r)=>n+r.wins,0),7);assert.equal(ranking('cup20').reduce((n,r)=>n+r.finals,0),4);assert.equal(ranking('cup40').reduce((n,r)=>n+r.titles,0),0)");
const champ=JSON.parse(records.get(key)).history[0].heats[6].result[0];p=page();
p("assert(tournament.champion);assert.equal(finish.length,4);assert.equal(cupHistory.length,1);assert.equal(ranking('cup20')[0].a[0],tournament.champion[0]);recordCup(tournament);assert.equal(cupHistory.length,1);reset(true);assert.equal(tournament.index,0);assert.equal(cupHistory.length,1);assert(!tournament.champion)");
assert.equal(JSON.parse(records.get(key)).history[0].heats[6].result[0],champ);
p("mode.value='cup40';reset(false);assert.equal(tournament.index,0);assert.equal(finish.length,10);for(let i=1;i<7;i++){reset(true);while(finish.length<balls.length)step(1/120)}assert.equal(cupHistory.length,2);assert.equal(ranking('cup40')[0].titles,1);assert.equal(ranking('cup40').reduce((n,r)=>n+r.finals,0),8)");
p=page();p("assert.equal(mode.value,'cup40');assert.equal(tournament.index,6);assert(tournament.champion);assert.equal(cupHistory.length,2);document.querySelector('#cup-new').onclick();assert.equal(tournament.index,0);assert(!tournament.champion);assert.equal(cupHistory.length,2)");
const saved=records.get(key);records.set(key,'{oops');
p=page();p("assert(storageIssue);mode.value='cup20';reset(false);assert(tournament);assert.equal(cupHistory.length,0)");assert.equal(records.get(key),'{oops');records.set(key,saved);
const corrupt=JSON.parse(saved);corrupt.cups.cup40.heats[0].roster[0]='INVALID';records.set(key,JSON.stringify(corrupt));const bad=records.get(key);
p=page();p("assert(storageIssue);mode.value='cup40';reset(false);assert(tournament)");assert.equal(records.get(key),bad);records.set(key,saved);
p=page({getItem:()=>null,setItem:()=>{throw Error('quota')}});p("assert(storageIssue);mode.value='cup20';reset(true);assert(tournament)");
p=page({getItem:()=>{throw Error('blocked')},setItem:()=>{throw Error('blocked')}});p("assert(storageIssue);mode.value='massive';reset(false);assert.equal(balls.length,40)");
console.log('Reload, partial restart, independent cups, restored podium, chronological history, unique titles, ranking, reset, invalid and blocked storage passed.');
