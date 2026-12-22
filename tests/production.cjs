// Run with node tests/production.cjs (no dependencies).
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),source=fs.readFileSync(path.join(root,'engine/production.js'),'utf8');
const w={addEventListener(){}},recordings=[];
class Recorder{
 static isTypeSupported(){return true}
 constructor(stream,opts){this.stream=stream;this.mimeType=opts?.mimeType||'video/webm';this.state='inactive';recordings.push(this)}
 start(){this.state='recording'}
 stop(){this.state='inactive';this.ondataavailable?.({data:new Blob(['fake video'],{type:this.mimeType})});this.onstop?.()}
}
w.MediaRecorder=Recorder;new Function('window','MediaRecorder',source)(w,Recorder);
const studio=w.chaosProductionStudio;
const marks=[{type:'kickoff',at:3},{type:'elimination',at:25},{type:'elimination',at:26},{type:'elimination',at:27},{type:'duel',at:48},{type:'champion',at:55}];
const clips=studio.highlights(57.5,marks);
assert.deepEqual(clips.map(c=>c.id),['final','action','intro']);assert.equal(clips[0].start,40);assert.equal(clips[0].end,57.5);assert.equal(clips[1].start,23);assert.equal(clips[1].end,41);assert.equal(studio.highlights(1,[]).length,0);
const info={clubs:[{code:'BOT',name:'Botafogo'},{code:'FLA',name:'Flamengo'}],winner:{code:'BOT',name:'Botafogo'},vice:{code:'FLA',name:'Flamengo'},arena:'Insanity',stage:'SEMIFINAL 1'};
assert(studio.publication(info).title.includes('Botafogo venceu'));assert(studio.publication({...info,stage:'GRANDE FINAL'}).title.includes('campeão'));assert(studio.publication(info).description.includes('Flamengo ficou em segundo'));
const raceInfo={gameName:'Marble Wars',kind:'marbles',clubs:Array.from({length:40},(_,i)=>({name:'Bolinha '+(i+1)})),winner:{name:'Bolinha 1'},vice:{name:'Bolinha 2'},arena:'Pinball'};
assert(studio.publication(raceInfo).title.includes('40 bolinhas'));assert(studio.publication(raceInfo).description.includes('#MarbleWars'));assert(studio.publication(raceInfo).description.includes('Pista: Pinball'));assert(studio.publication({...raceInfo,scripted:true}).title.includes('Humor roteirizado'));assert(studio.publication({...raceInfo,stage:'GRANDE FINAL'}).title.includes('campeão'));const worldInfo={...raceInfo,kind:'nations',clubs:raceInfo.clubs.slice(0,4),competition:'Copa do Mundo',stage:'GRANDE FINAL'};assert(studio.publication(worldInfo).title.includes('Copa do Mundo · 4 seleções'));assert(studio.publication(worldInfo).description.includes('Competição: Copa do Mundo'));assert(studio.publication({...raceInfo,stage:'SEMIFINAL 1'}).description.includes('Fase: SEMIFINAL 1'));
assert(studio.highlights(45,[{type:'finish',at:24},{type:'champion',at:24},{type:'finish',at:26},{type:'finish',at:27}]).some(c=>c.label==='Sequência de chegadas'));
const raceClips=studio.highlights(56,[{type:'overtake',at:9},{type:'overtake',at:13},{type:'close-race',at:26},{type:'champion',at:30},{type:'finish',at:30},{type:'finish',at:31},{type:'podium',at:53}]);assert(raceClips.some(c=>c.id==='lead'));assert(raceClips.some(c=>c.id==='close'));assert(raceClips.some(c=>c.id==='podium'&&c.end===56));assert(raceClips.every(c=>c.start>=0&&c.end<=56));
const chickenInfo={gameName:'Chicken Panic',distance:930,goal:4700,outcome:'lost',obstacles:3,difficulty:'Desafio'};assert(studio.publication(chickenInfo).title.includes('Pânico na fazenda'));assert(studio.publication(chickenInfo).description.includes('#ChickenPanic'));assert(studio.highlights(22,[{type:'clear',at:8},{type:'chicken-end',at:19}]).some(c=>c.id==='chicken-result'));
const endlessInfo={gameName:'Chicken Panic',distance:8200,goal:null,outcome:'stopped',obstacles:25,bosses:3,difficulty:'Caos',stage:'Fuga Infinita'};assert(studio.publication(endlessInfo).description.includes('Chefões: 3'));assert(!studio.publication(endlessInfo).description.includes('null'));const chickenBossClips=studio.highlights(50,[{type:'surprise',at:8},{type:'boss-clear',at:24},{type:'chicken-end',at:47}]);assert(chickenBossClips.some(c=>c.id==='boss'));assert(chickenBossClips.some(c=>c.id==='surprise'));
// A fake playback engine checks seek, stream audio preservation, recording, download type, and cleanup.
function videoFixture(withAudio){
 const listeners=new Map(),tracks=[{kind:'video',stopped:false,stop(){this.stopped=true}}];
 if(withAudio)tracks.push({kind:'audio',stopped:false,stop(){this.stopped=true}});
 let t=0,timer;
 return {controls:true,readyState:1,ended:false,get currentTime(){return t},set currentTime(v){t=v;queueMicrotask(()=>{const f=listeners.get('seeked');if(f){listeners.delete('seeked');f()}})},addEventListener(k,fn){listeners.set(k,fn)},removeEventListener(k){listeners.delete(k)},pause(){clearInterval(timer)},async play(){timer=setInterval(()=>{t+=.12},5)},captureStream(){return{getTracks:()=>tracks,getAudioTracks:()=>tracks.filter(x=>x.kind==='audio'),getVideoTracks:()=>tracks.filter(x=>x.kind==='video')}},tracks};
}
(async()=>{
 const video=videoFixture(true),blob=await studio.cut(video,{start:5,end:7},{type:'video/webm',audioCount:1},()=>{});
 assert(blob.size>0);assert.equal(recordings[0].stream.getAudioTracks().length,1);assert(video.tracks.every(t=>t.stopped));assert.equal(video.controls,true);assert.equal(video.currentTime,0);
 const finite=videoFixture(false);finite.duration=1.4;const short=await studio.cut(finite,{start:0,end:3},{type:'video/webm',audioCount:0},()=>{});assert(short.size>0);
 const silent=videoFixture(false);
 await assert.rejects(()=>studio.cut(silent,{start:2,end:4},{type:'video/webm',audioCount:1},()=>{}),/trilha de áudio/);assert(silent.tracks.every(t=>t.stopped));
 await assert.rejects(()=>studio.cut({},{start:0,end:2},{},()=>{}),/não permite recortar/);
 console.log('Highlights, social metadata, real-time clip routing, audio retention, fallback and cleanup passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
