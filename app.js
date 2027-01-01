const $=id=>document.getElementById(id),c=$('pet').getContext('2d')
let d,texture,source,list=[],x=0,y=0,jump=-1000,working=false,rec
const samples=['Hum','Clap','Rain','Chirp']
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
try{list=JSON.parse(localStorage.noisekin||'[]').slice(0,24).map(decode)}catch{}
const same=(a,b)=>encode(a)===encode(b)
function msg(s,error=false){$('msg').textContent=s;$('msg').className=error?'error':''}
function refresh(){
 $('count').textContent=list.length
 $('save').textContent=list.some(a=>same(a,d))?'♥ Saved':'♡ Save'
}
function persist(){
 try{localStorage.noisekin=JSON.stringify(list.map(encode))}catch{msg('Storage blocked. Saves last for this tab only.',true)}
 refresh()
}
function bars(w){$('trace').innerHTML=w.map(v=>'<i style="height:'+Math.max(6,v)+'%"></i>').join('')}
function hatch(a,label,note='Audio stays on this device. No sign-in needed.'){
 const p=identity(a)
 d=a;texture=coat(a);source=label
 $('serial').textContent='No. '+p.id+' / '+label
 $('species').textContent=p.name
 $('kind').textContent=p.kind+' · '+(d[1]>60?'Restless':d[0]>55?'Easygoing':'Curious')
 Array.from($('options').children).forEach((b,i)=>b.classList.toggle('chosen',label===samples[i]))
 bars(d.slice(4))
 $('facts').innerHTML=['Sustain','Onsets','Brightness','Roughness'].map((s,i)=>`<button onclick="explain()">${s}　${d[i]}<div class="gauge"><div style="width:${d[i]}%"></div></div><small>${['Body width','Eyes & bounce','Antenna length','Fur length'][i]}</small></button>`).join('')
 refresh();msg(note)
 if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
function draw(now){
 const amount=Math.sin(Math.min(1,(now-jump)/580)*Math.PI)
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,500,440)
 paint(c,d,texture,reduced?0:now/1000,x,y,reduced?0:amount)
 requestAnimationFrame(draw)
}
$('pet').onpointermove=e=>{
 const rect=e.target.getBoundingClientRect()
 x=(e.clientX-rect.left)/rect.width*2-1;y=(e.clientY-rect.top)/rect.height*2-1
}
$('pet').onpointerleave=()=>{x=0;y=0}
$('pet').onclick=()=>{jump=performance.now();if(reduced)explain()}
$('pet').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();$('pet').click()}}
function panel(title,body){
 $('inside').innerHTML='<div class="kicker">NoiseKin / Lab notes</div><h2>'+title+'</h2>'+body
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0
}
function explain(){
 panel('Why this creature?',`<p>Scores range from 0 to 99. Sound measurements shape imaginary traits.</p>
 <ul><li><b>Sustain · ${d[0]}</b> — Average loudness relative to the peak gives the body its width.</li>
 <li><b>Onsets · ${d[1]}</b> — Rapid bursts give quicker movement. Over 60 gives three eyes. Otherwise low sustain gives one eye and steady sounds get two.</li>
 <li><b>Brightness · ${d[2]}</b> — Frequent changes of sign in the waveform grow taller antennae.</li>
 <li><b>Roughness · ${d[3]}</b> — Larger changes between adjacent samples grow longer fur.</li></ul>
 <p>All four numbers and 48 loudness values determine the color and name. The personality is fictional.</p>`)
}
$('genes').onclick=$('inspect').onclick=explain
$('guide').onclick=()=>panel('Three seconds to life.',`<ol><li>Record a sound, import a clip or pick a synthetic sample. Try a hum, then a clap.</li><li>Tap the creature to make it hop. Select Sound DNA to see how each trait works.</li><li>Save a favorite, hatch another and choose Fuse. Share a link with a friend to combine yours on their device.</li></ol><p>Raw audio stays on this device. Shared links contain derived measurements. Your guide holds up to 24 creatures in this browser.</p>`)
$('save').onclick=()=>{
 if(list.some(a=>same(a,d)))return shelf()
 if(list.length>=24)return msg('Field guide full. Remove a specimen first.',true)
 list.unshift(d);persist()
}
function shelf(mix=false){
 const choices=mix?[...list,...samples.map((_,i)=>example(i))].filter((a,i,all)=>!same(a,d)&&all.findIndex(b=>same(a,b))===i):list
 panel(mix?'Fuse with '+identity(d).name:'Your field guide',`<p>${mix?'Choose a saved creature or sample. A hybrid inherits two traits from each parent and blends their loudness patterns.':'Saved in this browser · '+list.length+' / 24'}</p><div id="shelf" class="shelf"></div>`)
 if(!choices.length)$('inside').insertAdjacentHTML('beforeend','<p>Your guide is empty. Tap Save on a creature to keep it here.</p>')
 choices.forEach((a,i)=>{
  const item=document.createElement('article'),p=identity(a)
  item.innerHTML=`<button><b>${p.name}</b><small>${p.kind} · ${p.id}</small></button>`
  const choose=item.firstChild;choose.prepend(portrait(a,250))
  choose.onclick=()=>{
   $('modal').close()
   if(mix)hatch(fuse(d,a),'Hybrid',identity(d).name+' × '+p.name+' · New hybrid hatched!')
   else hatch(a,'Saved')
  }
  if(!mix){
   const remove=document.createElement('button');remove.textContent='Remove'
   remove.onclick=()=>{list.splice(i,1);persist();shelf()}
   item.append(remove)
  }
  $('shelf').append(item)
 })
}
$('collection').onclick=()=>shelf()
$('cross').onclick=()=>shelf(true)

$('share').onclick=()=>{
 const base=location.protocol==='file:'?'':location.origin+location.pathname
 const code=base+'#kin='+encode(d)
 panel('Send '+identity(d).name,`<p>${base?'Share the link with a friend to fuse your creatures.':'Offline mode. Paste this code into another NoiseKin lab.'} Only sound traits and the loudness pattern are included.</p><input id="link" readonly aria-label="Specimen link" value="${code}"><button class="primary" id="copy">Copy ${base?'link':'code'}</button><button id="receive">Load a code</button>`)
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(code);$('copy').textContent='Copied!'}catch{$('link').select();$('copy').textContent='Copy selected text'}
 }
 $('receive').onclick=()=>{
  panel('Meet a visitor','<p>Paste a NoiseKin link or specimen code below.</p><input id="link" aria-label="Specimen code"><button id="load" class="primary">Hatch visitor</button><p id="issue"></p>')
  $('load').onclick=()=>{try{const a=decode($('link').value.trim().split('#kin=').pop());$('modal').close();hatch(a,'Visitor')}catch{$('issue').textContent='Invalid code. Try copying the full link.'}}
 }
}
$('card').onclick=()=>{
 const a=document.createElement('canvas');a.width=1080;a.height=1350
 const g=a.getContext('2d'),p=identity(d)
 g.fillStyle='#d9f59d';g.fillRect(0,0,1080,1350)
 g.strokeStyle='#1112';for(let i=0;i<1350;i+=60){g.strokeRect(i,0,1,1350);g.strokeRect(0,i,1080,1)}
 g.fillStyle='#171620';g.font='900 66px Arial';g.fillText('NoiseKin',58,106)
 g.font='bold 32px monospace';g.fillText('NO. '+p.id,820,97)
 g.drawImage(portrait(d,1000),40,100)
 g.fillStyle='#171620';g.fillRect(0,980,1080,370);g.fillStyle='#f7f5eb'
 g.font='900 102px Arial';g.fillText(p.name,55,1102)
 g.font='38px Arial';g.fillText(p.kind+'   /   '+source,60,1168)
 g.font='bold 27px monospace';['SUSTAIN','ONSETS','BRIGHTNESS','ROUGHNESS'].forEach((s,i)=>g.fillText(s+' '+d[i],60+i*250,1282))
 const link=document.createElement('a');link.href=a.toDataURL();link.download=p.name+'-NoiseKin.png';link.click()
}
function busy(flag){
 working=flag
 for(const b of document.querySelectorAll('button'))b.disabled=flag
 if(!flag){document.body.classList.remove('recording');$('micLabel').textContent='Record sound';bars(d.slice(4))}
}
async function readClip(blob){
 if(blob.size>12000000)throw Error('Choose an audio file under 12 MB.')
 const ctx=new AudioContext()
 try{
  const data=await ctx.decodeAudioData(await blob.arrayBuffer())
  hatch(analyze(data.getChannelData(0),data.sampleRate),'Original','Hatched locally. Tap the creature to say hello.')
 }finally{await ctx.close()}
}
$('browse').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 busy(true);msg('Measuring the first three seconds…')
 try{await readClip(file)}catch(err){msg(err.message||'Try a WAV or MP3 clip.',true)}finally{e.target.value='';busy(false)}
}
$('mic').onclick=async()=>{
 if(working){if(rec?.state==='recording')rec.stop();return}
 let stream,timer,meter,ctx
 busy(true);msg('Allow microphone access to begin.')
 try{
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Open over HTTPS or use Import audio.')
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})
  const parts=[];rec=new MediaRecorder(stream)
  ctx=new AudioContext();const analyser=ctx.createAnalyser()
  ctx.createMediaStreamSource(stream).connect(analyser)
  const frame=new Float32Array(analyser.fftSize),levels=Array(48).fill(0)
  const ready=new Promise((resolve,reject)=>{
   rec.ondataavailable=e=>parts.push(e.data)
   rec.onstop=()=>resolve(new Blob(parts,{type:rec.mimeType}))
   rec.onerror=()=>reject(Error('Recording interrupted. Try a short audio file.'))
  })
  rec.start();const start=performance.now()
  $('mic').disabled=false;document.body.classList.add('recording')
  msg('Listening now. Clap, hum or crinkle some paper!')
  $('micLabel').textContent='Stop · 3.0s'
  meter=setInterval(()=>{
   analyser.getFloatTimeDomainData(frame)
   levels.shift();levels.push(Math.min(99,Math.sqrt(frame.reduce((n,v)=>n+v*v,0)/frame.length)*800))
   bars(levels)
   $('micLabel').textContent='Stop · '+Math.max(0,3-(performance.now()-start)/1000).toFixed(1)+'s'
  },60)
  timer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},3000)
  const audio=await ready
  stream.getTracks().forEach(t=>t.stop());clearInterval(meter);$('mic').disabled=true
  msg('Growing fur…');await readClip(audio)
 }catch(e){msg(e.name==='NotAllowedError'?'Microphone blocked. Try importing audio or choosing a sample.':e.message,true)}
 finally{
  clearTimeout(timer);clearInterval(meter);stream?.getTracks().forEach(t=>t.stop());ctx?.close();rec=null;busy(false)
 }
}
samples.forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name
 b.onclick=()=>hatch(example(i),name,'Synthetic '+name.toLowerCase()+' sample · Tap the creature to make it hop.')
 $('options').append(b)
})
function boot(){
 if(location.hash.startsWith('#kin=')){
  try{hatch(decode(location.hash.slice(5)),'Visitor','A visitor arrived! Save it or fuse it with another sound.');return}
  catch{hatch(example(0),'Hum','Invalid link. Showing the hum sample.');return}
 }
 hatch(example(0),'Hum')
}
window.addEventListener('hashchange',boot);boot();requestAnimationFrame(draw)
