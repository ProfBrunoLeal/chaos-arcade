// Run with node tests/legends.cjs (no dependencies).
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../games/football-battle/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const data=new Map(),win={localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
function session(extra,w=win){const controls={'#c':{getContext:()=>({})},'#arena':{value:'classic'},'#count':{value:'4'},'#mode':{value:'battle'},'#history-filter':{value:'all'}};return new Function('document','window','requestAnimationFrame',script+'\n'+extra)({querySelector:s=>controls[s]??={}},w,()=>{});}
const simulate=`function play(){for(let i=0;i<7900&&!champ;i++)step(1/120);if(!champ)throw Error('No champion')}`;
const prior=session(simulate+`
document.querySelector('#mode').value='tournament';resetFormat();reset(true);play();
if(!storageOK||!currentMatch().result)throw Error('Checkpoint not saved');
return {id:tournament.id,points:tournament.groups[0].map(x=>x.points),winner:champ.a[0],index:tournament.index};
`);
const restored=session(simulate+`
if(!tournament||tournament.index!==0||!champ)throw Error('Round not restored');
const restored={id:tournament.id,points:tournament.groups[0].map(x=>x.points),winner:champ.a[0],index:tournament.index};
document.querySelector('#mode').value='battle';resetFormat();if(tournament)throw Error('Battle not selected');
document.querySelector('#mode').value='tournament';document.querySelector('#count').value='20';resetFormat();const other=tournament.id;
document.querySelector('#count').value='4';resetFormat();if(tournament.id!==restored.id||!champ||champ.a[0]!==restored.winner)throw Error('Saved format not resumed');
while(!tournament.done){reset(true);play()}
if(archive.history.length!==1||!validHistory(archive.history[0]))throw Error('History missing');
const stats=getLeaderboard('4').rows;
if(stats.reduce((s,x)=>s+x.titles,0)!==1||stats.reduce((s,x)=>s+x.vice,0)!==1||stats.reduce((s,x)=>s+x.wins,0)!==6||stats.reduce((s,x)=>s+x.matches,0)!==18)throw Error('Bad aggregate');
if(getLeaderboard('20').rows.length)throw Error('Wrong filter');
if(!document.querySelector('#champions-list').innerHTML.includes(tournament.champion[0]))throw Error('Gallery missing');
return {restored,other,champion:tournament.champion[0]};
`);
assert.deepEqual(prior,restored.restored);
const done=session(`
if(!tournament?.done||!champ||archive.history.length!==1)throw Error('Final not restored');
saveArchive();saveArchive();if(archive.history.length!==1)throw Error('Duplicate title');
const winner=champ.a[0];reset(true);if(tournament.done||archive.history.length!==1)throw Error('New championship lost history');
document.querySelector('#count').value='20';resetFormat();return{winner,other:tournament.id,at:tournament.index};
`);
assert.equal(done.winner,restored.champion);assert.equal(done.other,restored.other);assert.equal(done.at,0);
const interrupted=session(`reset(true);step(1/120);return tournament.id;`);
const resume=session(`if(active||champ||tournament.index!==0)throw Error('Interrupted match should restart at beginning');return tournament.id;`);
assert.equal(interrupted,resume);
// Complete the separately saved 20-club format and check the combined archive.
session(simulate+`
reset(true);play();while(!tournament.done){reset(true);play()}
if(archive.history.length!==2||!validHistory(archive.history[1]))throw Error('20-club history missing');
if(getLeaderboard('20').rows.length!==20||getLeaderboard('4').rows.length!==4||getLeaderboard().rows.reduce((a,r)=>a+r.titles,0)!==2)throw Error('Combined ranking error');
return true;
`);
assert.equal(session(`return tournament.done&&archive.history.length===2&&!!champ`),true);
// Corrupt or blocked storage must not crash or overwrite unreadable records.
let writes=0;
assert.equal(session(`return storageOK`,{localStorage:{getItem:()=>'{bad',setItem:()=>{writes++}}}),false);assert.equal(writes,0);
assert.equal(session(`return storageOK`,{get localStorage(){throw Error('denied')}}),false);
console.log('Checkpoint reload, format switching, interrupted match restart, final reload, unique title, ranking, gallery and invalid/blocked storage passed.');
