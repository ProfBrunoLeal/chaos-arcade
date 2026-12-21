// Run with node tests/football-battle.cjs (no dependencies).
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../games/football-battle/index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const controls={'#c':{getContext:()=>({})},'#arena':{value:'classic'},'#count':{value:'4'}};
const document={querySelector:s=>controls[s]??=( {} )};
const results=new Function('document','window','requestAnimationFrame',script+`

const results=[];
const savedRandom=Math.random;
for(const kind of Object.keys(names))for(const count of [4,20]){
 const times=[];let ties=0;
 for(let seed=1;seed<=25;seed++){
  let state=seed;Math.random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  document.querySelector('#arena').value=kind;resetBattle(count,true);
  for(let frame=0;frame<7900&&!champ;frame++)step(1/120);
  if(!champ||out.length!==count-1||balls.filter(b=>b.live).length!==1||!balls.every(b=>[b.x,b.y,b.vx,b.vy].every(Number.isFinite)))throw Error('Invalid match '+kind+' '+count+' '+seed);
  if(t<45||t>60.02)throw Error('Duration '+t);
  times.push(t);if(reason.startsWith('Desempate'))ties++;
 }
 results.push({arena:kind,clubs:count,min:+Math.min(...times).toFixed(2),max:+Math.max(...times).toFixed(2),mean:+(times.reduce((x,y)=>x+y,0)/times.length).toFixed(2),ties});
}
Math.random=savedRandom;
document.querySelector('#arena').value='random';
let selected=new Set();for(let i=0;i<100;i++){resetBattle(4,false);selected.add(arena)}
if(selected.size!==Object.keys(names).length)throw Error('Random selection did not reach all four arenas');
return results;
`)(document,{},()=>{});
assert.equal(results.length,10);console.table(results);console.log('250 matches passed; random selection passed.');
