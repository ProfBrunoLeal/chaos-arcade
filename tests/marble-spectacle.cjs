const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../games/marble-wars/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const controls={'#c':{getContext:()=>({})},'#mode':{value:'fair'},'#course':{value:'factory'}},marks=[],audio=[];
const w={chaosRecorderMark:(type,data)=>marks.push({type,data}),chaosRecorderStadium:e=>audio.push(e),chaosRecorderTone:f=>audio.push(f)};
new Function('document','window','requestAnimationFrame','assert','marks','audio',script+`
let seed=1;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
function run(on){seed=14;spectacle=on;mode.value='massive';reset(true);marks.length=0;audio.length=0;while(finish.length<balls.length&&clock<68)step(1/120);assert.equal(finish.length,40);assert.equal(marks.filter(m=>m.type==='podium').length,1);assert.equal(marks.filter(m=>m.type==='finish').length,40);assert.equal(marks.filter(m=>m.type==='kickoff').length,1);assert.equal(marks.filter(m=>m.type==='champion').length,1);assert(marks.some(m=>m.type==='overtake'));assert(marks.some(m=>m.type==='sector'));assert(audio.includes(on?'launch':740));return finish.map(b=>[b.a[0],b.at])}
assert.deepEqual(run(true),run(false));assert.equal(audio.filter(x=>typeof x==='string').length,0);
const changes=[];const param=()=>({setValueAtTime:(v,t)=>{assert(Number.isFinite(v)&&Number.isFinite(t));changes.push(v)},exponentialRampToValueAtTime:(v,t)=>{assert(v>0&&Number.isFinite(t));changes.push(v)}});
const mock={currentTime:1,createOscillator:()=>({frequency:param(),connect(){},start(t){assert(Number.isFinite(t))},stop(t){assert(Number.isFinite(t))}}),createGain:()=>({gain:param(),connect(){}})};
for(const ev of ['launch','lead','close','winner','arrival','podium']){const n=changes.length;window.chaosStadiumSound(mock,{},ev);assert(changes.length>n)}
console.log('Spectacle preserves exact race results, emits real events, routes original sound and supports classic mode.');
`)({querySelector:s=>controls[s]??={}},w,()=>{},assert,marks,audio);
