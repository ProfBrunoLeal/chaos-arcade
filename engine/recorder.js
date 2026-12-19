/* Chaos Recorder v0.3 — high resolution + optional microphone and game audio, local export */
(()=>{
'use strict';
const canvas=document.querySelector('canvas'),btn=document.querySelector('#capture'),status=document.querySelector('#capture-status'),reset=document.querySelector('#start,#restart');
if(!canvas||!btn||!status||!reset)return;
const voice=document.createElement('button');voice.type='button';voice.textContent='🎙 Gravar com voz';btn.after(voice);
const settings=document.createElement('span');settings.style.display='inline-flex';settings.style.alignItems='center';settings.style.flexWrap='wrap';settings.style.gap='8px';
const quality=document.createElement('select');quality.setAttribute('aria-label','Resolução do vídeo');for(const [w,label] of [[405,'Leve • 405 × 720'],[720,'HD • 720 × 1280'],[1080,'Full HD • 1080 × 1920']]){const o=document.createElement('option');o.value=String(w);o.textContent=label;quality.append(o)}settings.append(quality);
const fx=document.createElement('input');fx.type='checkbox';fx.checked=true;const fxLabel=document.createElement('label');fxLabel.append(fx,document.createTextNode(' Efeitos do jogo'));settings.append(fxLabel);voice.after(settings);
const nativeW=canvas.width,nativeH=canvas.height;
function resize(w){canvas.width=w;canvas.height=Math.round(w*nativeH/nativeW);canvas.getContext('2d').setTransform(w/nativeW,0,0,canvas.height/nativeH,0,0)}
window.chaosRecorderTone=freq=>{const s=session;if(!s?.mix||!s.effects||s.recorder?.state!=='recording')return;try{const a=s.mix,o=a.createOscillator(),v=a.createGain();o.frequency.value=freq;v.gain.setValueAtTime(.07,a.currentTime);v.gain.exponentialRampToValueAtTime(.001,a.currentTime+.12);o.connect(v);v.connect(s.destination);o.start();o.stop(a.currentTime+.13)}catch(e){}};
let session=null,downloadURL=null;
const tracks=s=>s?.getTracks().forEach(t=>t.stop());
function cleanup(s){clearInterval(s.timer);tracks(s.video);tracks(s.mic);tracks(s.destination?.stream);if(s.mix&&s.mix.state!=='closed')s.mix.close().catch(()=>{});if(s.resized)resize(nativeW);quality.disabled=false;fx.disabled=false;if(session===s)session=null;btn.disabled=false;voice.disabled=false;reset.disabled=false;btn.textContent='Gravar partida';voice.textContent='🎙 Gravar com voz'}
function stop(s){if(s.recorder?.state==='recording'){btn.disabled=true;voice.disabled=true;s.recorder.stop()}}
function errorText(e){return e.name==='NotAllowedError'?'Microfone não autorizado. Permita o acesso nas configurações do navegador ou grave sem voz.':e.name==='NotFoundError'?'Nenhum microfone encontrado.':'Não foi possível gravar: '+(e.message||e.name)}
async function start(withVoice){
if(session){if(session.recorder?.state==='recording')stop(session);return}
if(!canvas.captureStream||!window.MediaRecorder){status.textContent='Gravação indisponível neste navegador.';return}
if(withVoice&&!navigator.mediaDevices?.getUserMedia){status.textContent='Microfone indisponível. Abra o jogo em HTTPS no Chrome.';return}
const s={video:null,mic:null,recorder:null,chunks:[],timer:null,failed:false,effects:fx.checked,width:Number(quality.value)||nativeW};session=s;quality.disabled=true;fx.disabled=true;btn.disabled=true;voice.disabled=true;reset.disabled=true;
status.textContent=withVoice?'Aguardando autorização do microfone…':'Preparando gravação…';
try{
if(s.effects){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw new Error('Áudio do jogo não disponível neste navegador. Desmarque Efeitos do jogo.');s.mix=new Audio();await s.mix.resume();s.destination=s.mix.createMediaStreamDestination()}
if(withVoice)s.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
if(s.effects&&withVoice){const source=s.mix.createMediaStreamSource(s.mic);const gain=s.mix.createGain();gain.gain.value=.95;source.connect(gain);gain.connect(s.destination);s.source=source;s.gain=gain}
if(withVoice&&!s.mic?.getAudioTracks().length)throw new Error('O microfone não forneceu áudio.');
if(s.width!==nativeW){resize(s.width);s.resized=true}
s.video=canvas.captureStream(30);
const stream=new MediaStream([...s.video.getVideoTracks(),...(s.destination?.stream.getAudioTracks()||s.mic?.getAudioTracks()||[])]);
if(withVoice&&!stream.getAudioTracks().length)throw new Error('O microfone não forneceu áudio.');
const hasAudio=withVoice||s.effects;const choices=hasAudio?['video/webm;codecs=vp8,opus','video/webm;codecs=vp9,opus','video/mp4','video/webm']:['video/webm;codecs=vp8','video/webm;codecs=vp9','video/mp4','video/webm'];
const mime=choices.find(x=>MediaRecorder.isTypeSupported(x));s.recorder=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:s.width>=1080?8000000:s.width>=720?5000000:3500000,...(hasAudio?{audioBitsPerSecond:128000}:{})});
const r=s.recorder;
r.ondataavailable=e=>{if(e.data.size)s.chunks.push(e.data)};
r.onerror=e=>{s.failed=true;status.textContent='Erro durante a gravação.';if(r.state==='recording')r.stop();else cleanup(s)};
r.onstop=()=>{
 cleanup(s);
 if(s.failed)return;
 if(!s.chunks.length){status.textContent='Nenhum vídeo foi capturado. Tente novamente.';return}
 const type=r.mimeType||s.chunks[0].type||'video/webm',blob=new Blob(s.chunks,{type});
 if(downloadURL)URL.revokeObjectURL(downloadURL);downloadURL=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=downloadURL;a.download=document.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+(withVoice?'-narrado':'')+'-'+s.width+'w-'+Date.now()+'.'+(type.includes('mp4')?'mp4':'webm');a.textContent='Salvar vídeo'+(withVoice?' narrado':'');a.style.color='#4ade80';status.replaceChildren(a);a.click()
};
r.start(250);reset.disabled=false;reset.click();reset.disabled=true;btn.disabled=false;voice.disabled=false;btn.textContent='Parar e salvar';voice.textContent='Parar e salvar';status.textContent='● Gravando '+s.width+' × '+canvas.height+(withVoice?' • voz':'')+(s.effects?' • efeitos':'')+(!hasAudio?' • sem áudio':'');
let started=performance.now(),finished=0;s.timer=setInterval(()=>{const done=typeof finish!=='undefined'?finish.length===4:typeof champ!=='undefined'&&!!champ;if(done&&!finished)finished=performance.now();if((finished&&performance.now()-finished>=2500)||performance.now()-started>=90000)stop(s)},100)
}catch(e){s.failed=true;cleanup(s);status.textContent=errorText(e)}
}
btn.onclick=()=>start(false);voice.onclick=()=>start(true);
window.addEventListener('pagehide',()=>{if(session){clearInterval(session.timer);tracks(session.video);tracks(session.mic);tracks(session.destination?.stream);if(session.mix&&session.mix.state!=='closed')session.mix.close().catch(()=>{})}if(downloadURL)URL.revokeObjectURL(downloadURL)});
})();