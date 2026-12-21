/* Chaos Recorder 0.6 — direct microphone, live level and test preview */
(()=>{
'use strict';
const canvas=document.querySelector('canvas'),btn=document.querySelector('#capture'),status=document.querySelector('#capture-status'),reset=document.querySelector('#start,#restart');
if(!canvas||!btn||!status||!reset)return;
const voice=document.createElement('button');voice.type='button';voice.textContent='🎙 Gravar com voz';btn.after(voice);
const test=document.createElement('button');test.type='button';test.textContent='Testar voz (5 s)';test.hidden=true;voice.after(test);
const settings=document.createElement('span');settings.style.display='inline-flex';settings.style.alignItems='center';settings.style.flexWrap='wrap';settings.style.gap='8px';
const quality=document.createElement('select');quality.setAttribute('aria-label','Resolução do vídeo');for(const [w,label] of [[405,'Leve • 405 × 720'],[720,'HD • 720 × 1280'],[1080,'Full HD • 1080 × 1920']]){const o=document.createElement('option');o.value=String(w);o.textContent=label;quality.append(o)}settings.append(quality);
const fx=document.createElement('input');fx.type='checkbox';fx.checked=false;const fxLabel=document.createElement('label');fxLabel.append(fx,document.createTextNode(' Misturar efeitos (experimental)'));settings.append(fxLabel);test.after(settings);
const meterBox=document.createElement('div');meterBox.hidden=true;const meter=document.createElement('meter');meter.min=0;meter.max=100;meter.value=0;meter.style.width='140px';const meterText=document.createElement('span');meterBox.append(document.createTextNode('🎙 Microfone: '),meter,meterText);settings.after(meterBox);
const nativeW=canvas.width,nativeH=canvas.height;let session=null,downloadURL=null;
const Audio=window.AudioContext||window.webkitAudioContext;
function resize(w){canvas.width=w;canvas.height=Math.round(w*nativeH/nativeW);canvas.getContext('2d').setTransform(w/nativeW,0,0,canvas.height/nativeH,0,0)}
const tracks=s=>s?.getTracks().forEach(t=>t.stop());
window.chaosRecorderTone=freq=>{const s=session;if(!s?.mix||!s.effects||s.recorder?.state!=='recording')return;try{const a=s.mix,o=a.createOscillator(),v=a.createGain();o.frequency.value=freq;v.gain.setValueAtTime(.07,a.currentTime);v.gain.exponentialRampToValueAtTime(.001,a.currentTime+.12);o.connect(v);v.connect(s.destination);o.start();o.stop(a.currentTime+.13)}catch(e){}};
window.chaosRecorderStadium=event=>{const s=session;if(!s?.mix||!s.effects||s.recorder?.state!=='recording')return;try{window.chaosStadiumSound?.(s.mix,s.destination,event)}catch(e){}};
function cleanup(s){clearInterval(s.timer);clearInterval(s.meterTimer);clearTimeout(s.expire);tracks(s.video);tracks(s.mic);tracks(s.destination?.stream);if(s.mix&&s.mix.state!=='closed')s.mix.close().catch(()=>{});if(s.resized)resize(nativeW);if(session!==s)return;session=null;quality.disabled=false;fx.disabled=false;btn.disabled=false;voice.disabled=false;reset.disabled=false;test.hidden=true;meterBox.hidden=true;btn.textContent='Gravar partida';voice.textContent='🎙 Gravar com voz'}
function stop(s){if(s.recorder?.state==='recording'){btn.disabled=true;voice.disabled=true;s.recorder.stop()}}
function fail(s,e){s.failed=true;cleanup(s);status.textContent=e.name==='NotAllowedError'?'Microfone não autorizado. Abra no Chrome e permita o microfone nas configurações do site.':e.name==='NotFoundError'?'Nenhum microfone encontrado.':'Não foi possível gravar: '+(e.message||e.name)}
function make(withVoice){const s={withVoice,effects:fx.checked,width:Number(quality.value)||nativeW,chunks:[],phase:'preparing',heard:false,failed:false};session=s;quality.disabled=true;fx.disabled=true;btn.disabled=true;voice.disabled=true;reset.disabled=true;return s}
function monitor(s){if(!s.analyser)return;const data=new Float32Array(s.analyser.fftSize);s.meterTimer=setInterval(()=>{if(session!==s)return;s.analyser.getFloatTimeDomainData(data);let rms=Math.sqrt(data.reduce((a,b)=>a+b*b,0)/data.length);const level=Math.min(100,Math.round(rms*650));meter.value=level;if(rms>.008)s.heard=true;meterText.textContent=s.mix.state!=='running'?' Áudio suspenso — toque em iniciar':s.heard?' Sinal detectado':' Fale normalmente para testar';},100)}
async function prepare(){if(session)return;if(!canvas.captureStream||!window.MediaRecorder){status.textContent='Gravação indisponível neste navegador.';return}if(!navigator.mediaDevices?.getUserMedia){status.textContent='Microfone indisponível. Abra este link no Chrome.';return}
const s=make(true);status.textContent='Aguardando autorização do microfone…';try{
if(Audio){s.mix=new Audio();await s.mix.resume().catch(()=>{})}
const mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:{ideal:true},noiseSuppression:{ideal:false},autoGainControl:{ideal:true}},video:false});if(session!==s){tracks(mic);return}s.mic=mic;if(!mic.getAudioTracks().some(t=>t.readyState==='live'))throw new Error('O microfone não forneceu uma trilha ativa.');
if(s.mix){s.source=s.mix.createMediaStreamSource(mic);s.analyser=s.mix.createAnalyser();s.analyser.fftSize=1024;s.source.connect(s.analyser);meterBox.hidden=false;monitor(s)}
s.phase='ready';voice.disabled=false;voice.textContent='Iniciar partida narrada';btn.disabled=false;btn.textContent='Cancelar';test.hidden=false;test.disabled=false;status.textContent='Microfone autorizado. Fale normalmente e veja o medidor; faça primeiro o teste de 5 segundos.';s.expire=setTimeout(()=>{if(session===s&&s.phase==='ready'){cleanup(s);status.textContent='Microfone desligado por inatividade. Ative novamente.'}},60000);
}catch(e){if(session===s)fail(s,e)}}
async function begin(s,testing=false){if(session!==s||s.phase==='recording'||s.phase==='starting')return;s.phase='starting';clearTimeout(s.expire);btn.disabled=true;voice.disabled=true;test.hidden=true;
try{
if(s.effects){if(!Audio)throw new Error('Mistura indisponível. Desmarque a opção de efeitos.');if(!s.mix)s.mix=new Audio();await s.mix.resume();s.destination=s.mix.createMediaStreamDestination();if(s.withVoice){const source=s.source||s.mix.createMediaStreamSource(s.mic);const gain=s.mix.createGain();gain.gain.value=1;source.connect(gain);gain.connect(s.destination)}}
else if(s.mix)await s.mix.resume().catch(()=>{});
if(s.width!==nativeW){resize(s.width);s.resized=true}
s.video=canvas.captureStream(30);
const audio=s.effects?s.destination.stream.getAudioTracks():s.withVoice?s.mic.getAudioTracks():[];
if(s.withVoice&&!audio.length)throw new Error('Não há trilha de voz.');
const stream=new MediaStream([...s.video.getVideoTracks(),...audio]);
const choices=audio.length?['video/webm;codecs=vp8,opus','video/webm;codecs=vp9,opus','video/webm','video/mp4']:['video/webm;codecs=vp8','video/webm;codecs=vp9','video/mp4','video/webm'];
const opts={videoBitsPerSecond:s.width>=1080?8000000:s.width>=720?5000000:3500000,...(audio.length?{audioBitsPerSecond:128000}:{})};
let r;for(const mime of [...choices.filter(x=>MediaRecorder.isTypeSupported(x)),null]){try{r=new MediaRecorder(stream,{...opts,...(mime?{mimeType:mime}:{})});break}catch(e){}}if(!r)throw new Error('Nenhum formato compatível.');
s.recorder=r;r.ondataavailable=e=>{if(e.data.size)s.chunks.push(e.data)};r.onerror=e=>{s.failed=true;status.textContent='Erro durante a gravação.';if(r.state==='recording')r.stop();else cleanup(s)};
r.onstop=()=>{cleanup(s);if(s.failed)return;if(!s.chunks.length){status.textContent='Nenhum vídeo capturado.';return}const type=r.mimeType||s.chunks[0].type||'video/webm',blob=new Blob(s.chunks,{type});if(downloadURL)URL.revokeObjectURL(downloadURL);downloadURL=URL.createObjectURL(blob);
const video=document.createElement('video');video.src=downloadURL;video.controls=true;video.playsInline=true;video.preload='metadata';video.style.cssText='display:block;width:min(100%,320px);margin:8px auto;';const a=document.createElement('a');a.href=downloadURL;a.download=document.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+(s.withVoice?'-narrado':'')+'-'+Date.now()+'.'+(type.includes('mp4')?'mp4':'webm');a.textContent='Salvar vídeo';a.style.color='#4ade80';const note=document.createElement('p');note.textContent=s.withVoice?(s.heard?'Sinal de voz detectado. Reproduza para confirmar o áudio.':'Não detectamos sinal de voz forte. Reproduza e confira a permissão e o microfone.'):'Confira o vídeo antes de salvar.';status.replaceChildren(note,video,a);};
r.start(250);s.phase='recording';reset.disabled=false;reset.click();reset.disabled=true;btn.disabled=false;voice.disabled=false;btn.textContent='Parar e salvar';voice.textContent='Parar e salvar';status.textContent=testing?'● Teste de 5 segundos: fale normalmente.':'● Gravando '+s.width+' × '+canvas.height+(s.withVoice?' • voz'+(s.effects?' (misturada)':' direta'):'')+(s.effects?' • efeitos':'');
let started=performance.now(),finished=0;s.timer=setInterval(()=>{let elapsed=performance.now()-started;const done=typeof finish!=='undefined'?finish.length===balls.length:typeof champ!=='undefined'&&!!champ;if(done&&!finished)finished=performance.now();if((testing&&elapsed>=5000)||(!testing&&((finished&&performance.now()-finished>=2500)||elapsed>=90000)))stop(s)},100)
}catch(e){if(session===s)fail(s,e)}}
btn.onclick=()=>{if(session){if(session.phase==='ready'){cleanup(session);status.textContent='Microfone desligado.'}else stop(session);return}if(!canvas.captureStream||!window.MediaRecorder){status.textContent='Gravação indisponível neste navegador.';return}begin(make(false))};
voice.onclick=()=>{if(session?.phase==='ready')begin(session);else if(session)stop(session);else prepare()};test.onclick=()=>{if(session?.phase==='ready')begin(session,true)};
window.addEventListener('pagehide',()=>{if(session){session.failed=true;cleanup(session)}if(downloadURL)URL.revokeObjectURL(downloadURL)});
})();
