// Run with node tests/spectacle.cjs (no dependencies).
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),script=fs.readFileSync(path.join(root,'games/football-battle/index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const controls={'#c':{getContext:()=>({})},'#arena':{value:'insanity'},'#count':{value:'4'},'#mode':{value:'battle'}};
const events=[],tones=[],win={chaosRecorderStadium:e=>events.push(e),chaosRecorderTone:f=>tones.push(f)};
const audio={currentTime:0,sampleRate:8000,generated:[],started:[],destination:{}};
const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
const node=()=>({connect(){},start(t){audio.started.push(t)},stop(t){assert(Number.isFinite(t))}});
audio.createBuffer=(n,len)=>{const arr=new Float32Array(len);audio.generated.push(arr);return{getChannelData:()=>arr}};
audio.createBufferSource=()=>node();audio.createBiquadFilter=()=>({...node(),frequency:param(),Q:param()});audio.createGain=()=>({...node(),gain:param()});audio.createOscillator=()=>({...node(),frequency:param()});
const check=new Function('document','window','requestAnimationFrame','audio','events','tones',script+`
let seed=41;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
function play(){for(let i=0;i<7900&&!champ;i++)step(1/120);if(!champ)throw Error('No champion')}
document.querySelector('#count').value='2';resetFormat();reset(true);play();
if(events[0]!=='kickoff'||events.at(-1)!=='champion'||events.filter(e=>e==='duel').length!==1||!events.includes('elimination'))throw Error('Wrong event sequence');
const result={time:t,events:events.slice()};
const before=events.length;for(let i=0;i<500;i++)step(1/120);if(events.length!==before)throw Error('Duplicate final sounds');
const oldRandom=Math.random;Math.random=()=>{throw Error('Audio consumed physics RNG')};
for(const e of ['kickoff','elimination','duel','champion'])stadiumSound(audio,audio.destination,e);
Math.random=oldRandom;
document.querySelector('#spectacle').onclick();if(spectacle)throw Error('Toggle failed');
reset(true);play();if(events.length!==before||!tones.includes(235)||!tones.includes(880))throw Error('Classic audio not preserved');
return result;
`)({querySelector:s=>controls[s]??={}},win,()=>{},audio,events,tones);
assert.equal(audio.generated.length,4);for(const samples of audio.generated){assert(samples.some(x=>x!==0));assert(samples.every(Number.isFinite))}
assert(audio.started.length>=12);
console.log('Game stadium cue sequence and synthesis passed:',check);

// Recorder integration using a simulated browser media stack.
async function recorderCheck(){
 const made=[],recorded=[],routes=[];const el=()=>({style:{},append(){},after(){},setAttribute(){},replaceChildren(){},click(){this.onclick?.()}});
 const stream=tracks=>({getTracks:()=>tracks,getVideoTracks:()=>tracks.filter(t=>t.kind==='video'),getAudioTracks:()=>tracks.filter(t=>t.kind==='audio')});
 const track=kind=>({kind,stop(){},readyState:'live'});
 const canvas={...el(),width:405,height:720,captureStream:()=>stream([track('video')])};
 const btn=el(),status=el(),reset=el();
 const doc={title:'Football Battle',querySelector:s=>({'canvas':canvas,'#capture':btn,'#capture-status':status,'#start,#restart':reset}[s]),createElement:tag=>{const x=el();made.push({tag,x});return x},createTextNode:s=>s};
 class Audio{constructor(){this.state='running';this.target={stream:stream([track('audio')])}}resume(){return Promise.resolve()}close(){this.state='closed';return Promise.resolve()}createMediaStreamDestination(){return this.target}}
 class Recorder{static isTypeSupported(){return true}constructor(s){this.stream=s;recorded.push(s);this.state='inactive'}start(){this.state='recording'}stop(){this.state='inactive';this.onstop?.()}}
 const w={AudioContext:Audio,MediaRecorder:Recorder,addEventListener(){},chaosStadiumSound:(a,d,e)=>routes.push({a,d,e})};
 new Function('document','window','MediaRecorder','MediaStream','setInterval','clearInterval','clearTimeout',fs.readFileSync(path.join(root,'engine/recorder.js'),'utf8'))(doc,w,Recorder,function MediaStream(tracks){return stream(tracks)},()=>0,()=>{},()=>{});
 const fx=made.find(x=>x.tag==='input').x;w.chaosRecorderStadium('kickoff');assert.equal(routes.length,0);
 fx.checked=true;btn.click();await Promise.resolve();await Promise.resolve();assert.equal(recorded.length,1);assert.equal(recorded[0].getAudioTracks().length,1);
 w.chaosRecorderStadium('kickoff');assert.equal(routes.length,1);assert.equal(routes[0].d,routes[0].a.target);
 btn.click();w.chaosRecorderStadium('champion');assert.equal(routes.length,1);
 fx.checked=false;btn.click();assert.equal(recorded.length,2);assert.equal(recorded[1].getAudioTracks().length,0);
 w.chaosRecorderStadium('duel');assert.equal(routes.length,1);btn.click();
 console.log('Recorder effect mixing opt-in, audio routing, cleanup and silent recording passed.');
}
recorderCheck().catch(e=>{console.error(e);process.exitCode=1});
