// Run with node tests/rivalries.cjs (no dependencies).
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../games/football-battle/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const data=new Map(),win={localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
function session(extra,w=win){const controls={'#c':{getContext:()=>({})},'#arena':{value:'classic'},'#count':{value:'4'},'#mode':{value:'battle'},'#history-filter':{value:'all'}};return new Function('document','window','requestAnimationFrame',script+'\n'+extra)({querySelector:s=>controls[s]??={}},w,()=>{});}
const simulation=`function play(){for(let i=0;i<7900&&!champ;i++)step(1/120);if(!champ||out.length!==n-1||t<45||t>60.02)throw Error('Invalid match');return t;}`;
const prior=session(simulation+`
if(teams.length!==teamByCode.size||teams.some(a=>!clubNames[a[0]]))throw Error('Invalid club catalog');
let presetsChecked=0;for(const count of [2,4,20])for(const [id] of Object.entries(presets[count])){const codes=presetCodes(count,id);if(!validCodesForCount(codes,count))throw Error('Invalid preset '+id);presetsChecked++}
const results=[];for(const kind of Object.keys(names)){
 const times=[];let ties=0;
 for(let seed=1;seed<=25;seed++){
 let state=seed;Math.random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 document.querySelector('#arena').value=kind;resetBattle(2,true,[teamByCode.get('BOT'),teamByCode.get('FLA')]);times.push(play());ties+=reason.startsWith('Desempate')?1:0;
 }
 results.push({arena:kind,min:+Math.min(...times).toFixed(2),max:+Math.max(...times).toFixed(2),ties});
}
document.querySelector('#mode').value='battle';document.querySelector('#count').value='2';resetFormat();document.querySelector('#preset').value='espanhol';changePreset();
if(balls.map(b=>b.a[0]).sort().join(',')!=='BAR,REA')throw Error('Duel preset mismatch');
document.querySelector('#mode').value='tournament';resetFormat();if(document.querySelector('#count').value!=='4'||!tournament)throw Error('Tournament cannot be two clubs');
const original=tournament.id;reset(true);play();
document.querySelector('#preset').value='custom';changePreset();
draft=new Set(['BOT','FLA','REA']);applyCustom();if(selectedRoster(4).length!==4||customRosters[4])throw Error('Invalid selection applied');
draft.add('BOC');applyCustom();const custom=tournament.id;
if(custom===original||selectedRoster(4).map(a=>a[0]).sort().join(',')!=='BOC,BOT,FLA,REA')throw Error('Custom selection mismatch');
while(!tournament.done){reset(true);play()}
if(!validHistory(archive.history[0])||!archive.history[0].clubs.includes('REA'))throw Error('International history invalid');
document.querySelector('#preset').value='auto';changePreset();if(tournament.id!==original||!champ)throw Error('Original tournament lost');
document.querySelector('#preset').value='custom';changePreset();if(tournament.id!==custom||!tournament.done)throw Error('Custom final lost');
document.querySelector('#count').value='20';resetFormat();document.querySelector('#preset').value='world';changePreset();
const world=tournament.id;while(!tournament.done){reset(true);play()}
if(archive.history.length!==2||!validHistory(archive.history[1]))throw Error('World tournament not archived');
return {original,custom,world,clubs:teams.length,presetsChecked,results};
`);
const restored=session(`
if(!tournament?.done||archive.history.length!==2||getLeaderboard().rows.length<20)throw Error('International archive reload failed');
const world=tournament.id;document.querySelector('#count').value='4';resetFormat();
const original=tournament.id;document.querySelector('#preset').value='custom';changePreset();
return{world,original,custom:tournament.id};
`);
for(const key of ['world','original','custom'])assert.equal(prior[key],restored[key]);
const legacy=JSON.parse([...data.values()][0]);
legacy.slots={'4':legacy.slots['4']};legacy.history=[];legacy.settings={mode:'tournament',count:'4',arena:'classic'};
const oldWindow={localStorage:{getItem:()=>JSON.stringify(legacy),setItem:()=>{}}};
assert.equal(session(`return tournament.id`,oldWindow),prior.original);
console.table(prior.results);console.log(prior.clubs+' clubs, '+prior.presetsChecked+' presets, 125 duels passed; custom and world tournaments and archive migration passed.');
