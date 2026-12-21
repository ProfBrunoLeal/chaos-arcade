// Run with node tests/tournament.cjs (no dependencies).
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../games/football-battle/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const controls={'#c':{getContext:()=>({})},'#arena':{value:'random'},'#count':{value:'4'},'#mode':{value:'battle'}};
const document={querySelector:s=>controls[s]??={}};
const results=new Function('document','window','requestAnimationFrame',script+`
const all=[];
for (const count of [4,20]) {
 let min=Infinity,max=0,ties=0,matches=0;
 for(let seed=1;seed<=10;seed++){
  let state=seed;Math.random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  document.querySelector('#mode').value='tournament';document.querySelector('#count').value=String(count);resetFormat();
  if(tournament.groups.flat().length!==count||new Set(tournament.groups.flat().map(x=>x.team[0])).size!==count)throw Error('Group draw invalid');
  // A restart during an unfinished heat must not advance the bracket.
  const first=currentMatch();reset(true);reset(true);if(first!==currentMatch())throw Error('Restart skipped a match');
  let played=0;
  while(!tournament.done){
   let match=currentMatch(),roster=match.roster.map(a=>a[0]);
   let expected=tournament.index;
   for(let frame=0;frame<7900&&!champ;frame++)step(1/120);
   if(!champ||!match.result||!roster.includes(champ.a[0])||new Set(match.result.ranking.map(a=>a[0])).size!==roster.length||out.length!==roster.length-1)throw Error('Invalid tournament match');
   if(t<45||t>60.02)throw Error('Duration '+t);
   const before=JSON.stringify(tournament.groups);step(.2);if(before!==JSON.stringify(tournament.groups))throw Error('Duplicate scoring');
   min=Math.min(min,t);max=Math.max(max,t);ties+=reason.startsWith('Desempate')?1:0;matches++;played++;
   if(tournament.done)break;
   reset(true);if(tournament.index!==expected+1)throw Error('Bracket progression');
   if(played>11)throw Error('Runaway tournament');
  }
  if(played!==(count===4?6:11)||tournament.champion[0]===tournament.runnerUp[0])throw Error('Bad final');
  const semis=tournament.matches.filter(m=>m.stage==='semi'),final=tournament.matches.at(-1);
  if(final.roster.some((a,i)=>a[0]!==semis[i].result.ranking[0][0]))throw Error('Final qualification error');
  if(count===20){
   const qualifiers=tournament.groups.flatMap(g=>standings(g).slice(0,2).map(x=>x.team[0])).sort().join(',');
   const q=tournament.matches.filter(m=>m.stage==='quarter').flatMap(m=>m.roster.map(a=>a[0])).sort().join(',');
   if(q!==qualifiers)throw Error('Quarterfinal qualification error');
  }else{
   const s=standings(tournament.groups[0]);if(semis[0].roster[0][0]!==s[0].team[0]||semis[0].roster[1][0]!==s[3].team[0])throw Error('Semifinal seeds invalid');
  }
  reset(true);if(tournament.done||tournament.index!==0)throw Error('New tournament failed');
 }
 all.push({clubs:count,championships:10,matches,min:+min.toFixed(2),max:+max.toFixed(2),ties});
}
document.querySelector('#mode').value='battle';resetFormat();if(tournament||n!==20)throw Error('Free battle regression');
return all;
`)(document,{},()=>{});
assert.equal(results.length,2);console.table(results);console.log('20 tournaments passed, 170 matches.');
