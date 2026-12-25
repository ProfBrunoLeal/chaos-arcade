/* Chaos Production Studio 1.0 – local highlight planning and optional real-time clip export */
(()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const stamp=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const round=s=>Math.round(s*10)/10;
function highlights(duration,marks,info){
 const d=Math.max(0,Number(duration)||0);if(d<2)return [];
 const result=[],push=(id,label,start,end)=>{start=round(clamp(start,0,d));end=round(clamp(end,0,d));if(end-start>=1.5&&!result.some(x=>x.id===id||(Math.abs(x.start-start)<.3&&Math.abs(x.end-end)<.3)))result.push({id,label,start,end})};
 if(info?.edition==='creator'){
  const picks=marks.slice().reverse();
  const manual=picks.find(m=>m.type==='creator-manual');
  const boss=picks.find(m=>m.type==='boss-clear');
  const power=picks.find(m=>m.type==='creator-power');
  const ending=picks.find(m=>m.type==='chicken-end');
  if(manual)push('manual','Momento marcado',manual.at-7,manual.at+7);
  if(boss)push('boss','Chefão superado',boss.at-9,boss.at+6);
  if(power)push('power',power.data?.label||'Poder ativado',power.at-4,power.at+9);
  if(ending)push('chicken-result','Desfecho da galinha',ending.at-12,ending.at+3);
 }
 const final=marks.slice().reverse().find(m=>m.type==='champion');
 if(final)push('final','Final e campeão',Math.max(0,final.at-15),Math.min(d,final.at+2.5));
 else push('ending','Trecho final',d-18,d);
 const eliminations=marks.filter(m=>m.type==='elimination'||m.type==='finish');
 if(eliminations.length){
  let best=null;for(const e of eliminations){const count=eliminations.filter(m=>m.at>=e.at&&m.at<=e.at+12).length;if(!best||count>best.count)best={at:e.at,count}}
  push('action',eliminations.some(m=>m.type==='finish')?'Sequência de chegadas':'Sequência de eliminações',best.at-2,best.at+16);
 }
 const close=marks.slice().reverse().find(m=>m.type==='close-race'),lead=marks.filter(m=>m.type==='overtake'),podium=marks.slice().reverse().find(m=>m.type==='podium');
 if(close)push('close','Disputa acirrada',close.at-7,close.at+9);
 if(lead.length){const best=lead.reduce((a,b)=>lead.filter(m=>Math.abs(m.at-b.at)<=6).length>lead.filter(m=>Math.abs(m.at-a.at)<=6).length?b:a,lead[0]);push('lead','Trocas de liderança',best.at-6,best.at+10)}
 if(podium)push('podium','Pódio e resultado',podium.at-5,podium.at+3);
 const boss=marks.slice().reverse().find(m=>m.type==='boss-clear');if(boss)push('boss','Chefão superado',boss.at-9,boss.at+6);
 const surprise=marks.find(m=>m.type==='surprise');if(surprise)push('surprise','Obstáculo surpresa',surprise.at-3,surprise.at+11);
 const chickenEnd=marks.slice().reverse().find(m=>m.type==='chicken-end');
 if(chickenEnd)push('chicken-result','Desfecho da galinha',chickenEnd.at-12,chickenEnd.at+3);
 const clears=marks.filter(m=>m.type==='clear');if(clears.length){const best=clears.reduce((a,b)=>clears.filter(m=>Math.abs(m.at-b.at)<8).length>clears.filter(m=>Math.abs(m.at-a.at)<8).length?b:a,clears[0]);push('chicken-action','Obstáculos superados',best.at-5,best.at+11)}
 push('intro','Abertura',0,Math.min(8,d));
 return result;
}
function publication(info){
 if(info?.gameName==='Chicken Panic'){
  const won=info.outcome==='won',lost=info.outcome==='lost',distance=Number(info.distance)||0;
  return {title:'Chicken Panic | '+(won?'A galinha escapou!':lost?'Pânico na fazenda!':'Até onde a galinha chega?')+' · '+distance+' pts',description:'Desafio Chicken Panic · '+(info.difficulty||'Corrida')+(info.stage?' · '+info.stage:'')+(info.player?' · Jogador '+info.player:'')+'\nDistância: '+distance+(info.goal==null?' pts':' / '+info.goal)+' · Obstáculos superados: '+info.obstacles+(info.edition==='creator'?' · Moedas: '+(Number(info.coins)||0):'')+(info.goal==null?' · Chefões: '+(info.bosses||0):'')+'\nVocê conseguiria chegar mais longe?\n#ChickenPanic #ChaosArcade #Shorts'};
 }

 const roster=(info?.clubs||[]).map(c=>c.name||c.code),game=info?.gameName||'Football Battle',marble=game==='Marble Wars',duel=roster.length===2?roster.join(' × '):roster.length+(info?.kind==='marbles'?' bolinhas':info?.kind==='nations'?' seleções':' clubes');
 const title=(info?.scripted?'Humor roteirizado · ':'')+(info?.competition?info.competition+' · ':'')+(info?.winner?duel+' | '+info.winner.name+(marble?(info.stage==='GRANDE FINAL'?' campeão!':' venceu!'):info.stage&&info.stage!=='GRANDE FINAL'?' venceu! ⚽':' campeão! ⚽'):duel+' | '+game+(marble?'':' ⚽'));
 const lines=[info?.winner?info.winner.name+(marble?' venceu a corrida':' venceu a disputa')+(info.vice?' e '+info.vice.name+' ficou em segundo lugar.':'.'):(marble?'Confira a corrida e descubra o vencedor.':'Confira a batalha e descubra o vencedor.'),info?.arena?(marble?'Pista: ':'Arena: ')+info.arena+'.':null,info?.competition?'Competição: '+info.competition+'.':null,info?.stage?'Fase: '+info.stage+'.':null,info?.scripted?'Simulação humorística com resultado roteirizado.':null,marble?'Qual participante você escolhe para a próxima corrida?':'Qual clube você colocaria na próxima batalha?',marble?'#MarbleWars #ChaosArcade #MarbleRace #Shorts':'#FootballBattle #ChaosArcade #Futebol #Shorts'].filter(Boolean);
 return{title,description:lines.join('\n')};
}
function waitEvent(target,type,timeout=6000){return new Promise((resolve,reject)=>{let timer;const clean=()=>{clearTimeout(timer);target.removeEventListener(type,ok);target.removeEventListener('error',bad)};const ok=()=>{clean();resolve()};const bad=()=>{clean();reject(Error('Não foi possível ler o vídeo.'))};target.addEventListener(type,ok,{once:true});target.addEventListener('error',bad,{once:true});timer=setTimeout(()=>{clean();reject(Error('O navegador não conseguiu acessar esse trecho.'))},timeout)})}
function recorderFor(stream,type){
 if(!window.MediaRecorder)throw Error('Exportação indisponível neste navegador.');
 const candidates=[type,'video/webm;codecs=vp8,opus','video/webm','video/mp4',null];
 for(const mime of [...new Set(candidates)]){try{if(mime&&!MediaRecorder.isTypeSupported(mime))continue;return new MediaRecorder(stream,mime?{mimeType:mime}:{})}catch(e){}}
 throw Error('Não há formato de exportação disponível.');
}
async function cut(video,clip,source,report){
 const capture=video.captureStream||video.mozCaptureStream;if(!capture)throw Error('Este navegador não permite recortar por reprodução. Use o vídeo completo e os tempos sugeridos.');
 const previous=video.currentTime;let stream,rec,clock,timeout,stop,oldControls=video.controls;
 try{
  video.pause();video.controls=false;if(video.readyState!==undefined&&video.readyState<1)await waitEvent(video,'loadedmetadata');
  // MediaRecorder WebM may report Infinity until playback ends. When a finite media
  // duration is available, prefer it to the wall-clock duration of the recording.
  if(Number.isFinite(video.duration)&&video.duration>0)clip={...clip,start:Math.min(clip.start,Math.max(0,video.duration-.25)),end:Math.min(clip.end,video.duration)};
  if(clip.end<=clip.start)throw Error('O trecho não está disponível neste vídeo.');
  if(Math.abs(video.currentTime-clip.start)>.05){const seek=waitEvent(video,'seeked');video.currentTime=clip.start;await seek}
  // Playback must start from the user's click; capture the actual media tracks, including narration.
  stream=capture.call(video);
  const videoTracks=stream.getVideoTracks(),audio=stream.getAudioTracks();
  if(!videoTracks.length)throw Error('Nenhuma trilha de vídeo disponível para recorte.');
  if(source.audioCount&&!audio.length)throw Error('O navegador não disponibilizou a trilha de áudio. O vídeo original foi preservado.');
  rec=recorderFor(stream,source.type);const chunks=[];
  const result=new Promise((resolve,reject)=>{
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   rec.onerror=()=>reject(Error('Falha na exportação do trecho.'));
   rec.onstop=()=>{if(!chunks.length)reject(Error('Nenhum trecho foi capturado.'));else resolve(new Blob(chunks,{type:rec.mimeType||chunks[0].type||source.type}))};
  });
  stop=()=>{if(rec.state==='recording')rec.stop()};
  result.catch(()=>{});rec.start(250);
  await video.play();
  clock=setInterval(()=>{report(Math.max(0,Math.min(100,Math.round((video.currentTime-clip.start)/(clip.end-clip.start)*100))));if(video.currentTime>=clip.end||video.ended)stop()},70);
  timeout=setTimeout(()=>{stop()},Math.max(5000,(clip.end-clip.start+8)*1000));
  const blob=await result;
  if(video.currentTime<clip.end-.4&&!(video.ended&&video.currentTime>clip.start+.25))throw Error('O vídeo não avançou até o final do trecho. Tente novamente ou use o arquivo original.');
  return blob;
 }finally{clearInterval(clock);clearTimeout(timeout);if(rec?.state==='recording')rec.stop();video.pause();stream?.getTracks().forEach(t=>t.stop());video.controls=oldControls;try{video.currentTime=previous}catch(e){}}
}
let clipURL=null,busy=false;
const tag=(name,text)=>{const el=document.createElement(name);if(text!==undefined)el.textContent=text;return el};
function dispose(){if(clipURL){URL.revokeObjectURL(clipURL);clipURL=null}}
function render(container,video,source){
 dispose();const info=source.info||{},clips=highlights(source.duration,source.marks||[],info),meta=publication(info);
 const panel=tag('section');panel.style.cssText='max-width:540px;margin:12px auto;padding:12px;text-align:left;border:1px solid #475569;border-radius:10px;background:#172338';
 panel.append(tag('h3','Production Studio'));
 const note=tag('p','Melhores momentos sugeridos a partir dos eventos da partida. O vídeo completo fica disponível acima.');note.style.fontSize='13px';panel.append(note);
 if(clips.length){
  const select=tag('select');select.setAttribute('aria-label','Melhor momento');for(const c of clips){const o=tag('option',c.label+' · '+stamp(c.start)+'–'+stamp(c.end));o.value=c.id;select.append(o)}select.value=clips[0].id;
  const preview=tag('button','Ir ao trecho'),exportBtn=tag('button','Exportar clipe'),state=tag('p'),link=tag('a','Salvar clipe');link.hidden=true;state.setAttribute('role','status');
  const get=()=>clips.find(x=>x.id===select.value)||clips[0];
  preview.onclick=()=>{if(busy)return;try{video.currentTime=get().start;video.play().catch(()=>{});state.textContent='Início do trecho: '+stamp(get().start)}catch(e){state.textContent='Não foi possível avançar até esse ponto.'}};
  exportBtn.onclick=async()=>{
   if(busy)return;busy=true;const clip=get(),locks=source.controls||[];const old=locks.map(x=>x.disabled);locks.forEach(x=>x.disabled=true);select.disabled=true;preview.disabled=true;exportBtn.disabled=true;link.hidden=true;dispose();
   state.textContent='Exportando em tempo real… mantenha a página aberta.';
   try{const blob=await cut(video,clip,source,p=>state.textContent='Exportando clipe: '+p+'%');clipURL=URL.createObjectURL(blob);link.href=clipURL;link.download=source.filename.replace(/\.[^.]+$/,'')+'-'+clip.id+(blob.type.includes('mp4')?'.mp4':'.webm');link.hidden=false;state.textContent='Clipe disponível ('+(blob.type.includes('mp4')?'MP4':'WebM')+'). Confira antes de publicar.'}
   catch(e){state.textContent=e.message||'Não foi possível exportar. Use o vídeo completo.'}
   finally{busy=false;select.disabled=false;preview.disabled=false;exportBtn.disabled=false;locks.forEach((x,i)=>x.disabled=old[i])}
  };
  if(!(video.captureStream||video.mozCaptureStream)){exportBtn.disabled=true;state.textContent='Recorte automático indisponível neste navegador; use os tempos sugeridos.'}
  panel.append(select,preview,exportBtn,state,link);
 }
 const header=tag('h3','Preparar publicação');panel.append(header);
 for(const [label,value] of [['Título',meta.title],['Descrição',meta.description]]){
  const l=tag('label',label),area=tag('textarea'),copy=tag('button','Copiar '+label.toLowerCase());area.value=value;area.rows=label==='Título'?2:5;area.readOnly=true;area.style.cssText='box-sizing:border-box;display:block;width:100%;padding:8px;margin:4px 0;background:#0b1727;color:#fff;border:1px solid #475569;border-radius:6px';copy.onclick=async()=>{try{await navigator.clipboard.writeText(area.value);copy.textContent='Copiado'}catch(e){area.focus();area.select();copy.textContent='Selecione e copie'}};panel.append(l,area,copy)
 }
 container.append(panel);
}
window.chaosProductionStudio={highlights,publication,cut,render,dispose,get busy(){return busy}};
window.addEventListener?.('pagehide',dispose);
})();
