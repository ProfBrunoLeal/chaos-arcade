/* Chaos Recorder v0.2 — video + optional microphone, local export */
(()=>{
'use strict';
const canvas=document.querySelector('canvas'),btn=document.querySelector('#capture'),status=document.querySelector('#capture-status'),reset=document.querySelector('#start,#restart');
if(!canvas||!btn||!status||!reset)return;
const voice=document.createElement('button');voice.type='button';voice.textContent='🎙 Gravar com voz';btn.after(voice);
let session=null,downloadURL=null;
const tracks=s=>s?.getTracks().forEach(t=>t.stop());
function cleanup(s){clearInterval(s.timer);tracks(s.video);tracks(s.mic);if(session===s)session=null;btn.disabled=false;voice.disabled=false;reset.disabled=false;btn.textContent='Gravar partida';voice.textContent='🎙 Gravar com voz'}
function stop(s){if(s.recorder?.state==='recording'){btn.disabled=true;voice.disabled=true;s.recorder.stop()}}
function errorText(e){return e.name==='NotAllowedError'?'Microfone não autorizado. Permita o acesso nas configurações do navegador ou grave sem voz.':e.name==='NotFoundError'?'Nenhum microfone encontrado.':'Não foi possível gravar: '+(e.message||e.name)}
async function start(withVoice){
if(session){if(session.recorder?.state==='recording')stop(session);return}
if(!canvas.captureStream||!window.MediaRecorder){status.textContent='Gravação indisponível neste navegador.';return}
if(withVoice&&!navigator.mediaDevices?.getUserMedia){status.textContent='Microfone indisponível. Abra o jogo em HTTPS no Chrome.';return}
const s={video:null,mic:null,recorder:null,chunks:[],timer:null,failed:false};session=s;btn.disabled=true;voice.disabled=true;reset.disabled=true;
status.textContent=withVoice?'Aguardando autorização do microfone…':'Preparando gravação…';
try{
if(withVoice)s.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
s.video=canvas.captureStream(30);
const stream=new MediaStream([...s.video.getVideoTracks(),...(s.mic?.getAudioTracks()||[])]);
if(withVoice&&!stream.getAudioTracks().length)throw new Error('O microfone não forneceu áudio.');
const choices=withVoice?['video/webm;codecs=vp8,opus','video/webm;codecs=vp9,opus','video/mp4','video/webm']:['video/webm;codecs=vp8','video/webm;codecs=vp9','video/mp4','video/webm'];
const mime=choices.find(x=>MediaRecorder.isTypeSupported(x));s.recorder=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:3500000,...(withVoice?{audioBitsPerSecond:128000}:{})});
const r=s.recorder;
r.ondataavailable=e=>{if(e.data.size)s.chunks.push(e.data)};
r.onerror=e=>{s.failed=true;status.textContent='Erro durante a gravação.';if(r.state==='recording')r.stop();else cleanup(s)};
r.onstop=()=>{
 cleanup(s);
 if(s.failed)return;
 if(!s.chunks.length){status.textContent='Nenhum vídeo foi capturado. Tente novamente.';return}
 const type=r.mimeType||s.chunks[0].type||'video/webm',blob=new Blob(s.chunks,{type});
 if(downloadURL)URL.revokeObjectURL(downloadURL);downloadURL=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=downloadURL;a.download=document.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+(withVoice?'-narrado':'')+'-'+Date.now()+'.'+(type.includes('mp4')?'mp4':'webm');a.textContent='Salvar vídeo'+(withVoice?' narrado':'');a.style.color='#4ade80';status.replaceChildren(a);a.click()
};
r.start(250);reset.disabled=false;reset.click();reset.disabled=true;btn.disabled=false;voice.disabled=false;btn.textContent='Parar e salvar';voice.textContent='Parar e salvar';status.textContent=withVoice?'● Gravando partida e microfone':'● Gravando partida sem áudio';
let started=performance.now(),finished=0;s.timer=setInterval(()=>{const done=typeof finish!=='undefined'?finish.length===4:typeof champ!=='undefined'&&!!champ;if(done&&!finished)finished=performance.now();if((finished&&performance.now()-finished>=2500)||performance.now()-started>=90000)stop(s)},100)
}catch(e){s.failed=true;cleanup(s);status.textContent=errorText(e)}
}
btn.onclick=()=>start(false);voice.onclick=()=>start(true);
window.addEventListener('pagehide',()=>{if(session){clearInterval(session.timer);tracks(session.video);tracks(session.mic)}if(downloadURL)URL.revokeObjectURL(downloadURL)});
})();