// Run with node tests/recorder-production.cjs (no dependencies).
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const engine=fs.readFileSync(path.join(__dirname,'../engine/recorder.js'),'utf8');
const made=[],outputs=[],instances=[];let resets=0;
const el=()=>({style:{},append(){},after(){},setAttribute(k,v){this[k]=v},replaceChildren(){},click(){this.onclick?.()}});
const stream=tracks=>({getTracks:()=>tracks,getVideoTracks:()=>tracks.filter(t=>t.kind==='video'),getAudioTracks:()=>tracks.filter(t=>t.kind==='audio')});
const track=kind=>({kind,stop(){this.stopped=true},readyState:'live'});
const canvas={...el(),width:405,height:720,captureStream:()=>stream([track('video')])},btn=el(),status=el(),reset={...el(),click(){resets++}};
const doc={title:'Football Battle',querySelector:s=>({'canvas':canvas,'#capture':btn,'#capture-status':status,'#start,#restart':reset}[s]),createElement:tag=>{const x=el();made.push({tag,x});return x},createTextNode:s=>s};
class Recorder{static isTypeSupported(t){return !t.includes('mp4')}constructor(s,o){this.stream=s;this.mimeType=o.mimeType||'video/webm';instances.push(this);this.state='inactive'}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable?.({data:new Blob(['sample'],{type:this.mimeType})});this.onstop?.()}}
const w={MediaRecorder:Recorder,addEventListener(){},chaosProductionInfo:()=>({clubs:[{name:'Botafogo'}],winner:{name:'Botafogo'}}),chaosProductionStudio:{dispose(){},render(c,v,s){outputs.push(s)}}};
const nav={mediaDevices:{getUserMedia:async()=>stream([track('audio')])}};
new Function('document','window','navigator','MediaRecorder','MediaStream','setInterval','clearInterval','setTimeout','clearTimeout',engine)(doc,w,nav,Recorder,function MediaStream(t){return stream(t)},()=>0,()=>{},()=>0,()=>{});
const voice=made.find(x=>x.tag==='button').x,test=made.filter(x=>x.tag==='button')[1].x,format=made.find(x=>x.x['aria-label']==='Formato da exportação').x;
(async()=>{
 format.value='mp4';btn.click();assert.equal(resets,1);assert(instances[0].mimeType.includes('webm'));
 w.chaosRecorderMark('kickoff');w.chaosRecorderMark('elimination',{club:'FLA'});btn.click();
 assert.equal(outputs.length,1);assert.equal(outputs[0].marks.length,2);assert.equal(outputs[0].audioCount,0);assert(outputs[0].filename.endsWith('.webm'));
 voice.click();await Promise.resolve();await Promise.resolve();assert.equal(test.hidden,false);
 test.click();assert.equal(resets,1,'Mic test must not advance/reset gameplay');assert.equal(instances.at(-1).stream.getAudioTracks().length,1);
 w.chaosRecorderMark('champion');btn.click();assert.equal(outputs.length,1,'Mic test must not create publication panel');
 voice.click();await Promise.resolve();await Promise.resolve();voice.click();assert.equal(resets,2);assert.equal(instances.at(-1).stream.getAudioTracks().length,1);
 w.chaosRecorderMark('champion');btn.click();assert.equal(outputs.length,2);assert.equal(outputs[1].audioCount,1);assert.equal(outputs[1].marks[0].type,'champion');
 console.log('Recorder format fallback, event metadata, direct voice, and non-destructive mic test passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
