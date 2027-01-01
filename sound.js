// NoiseKin sound phenotype v1. All processing happens on this device.
(function(root){
function rng(seed){
 let n=seed>>>0
 return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}
}
const clamp=x=>Math.max(0,Math.min(1,x))
function analyze(samples,rate){
 if(!rate||samples.length<rate*.12)throw Error('Choose a longer sound (at least 0.12 seconds).')
 const rms=[], waveform=new Array(48).fill(0)
 const len=Math.min(samples.length,Math.round(rate*3)), hop=Math.floor(rate*.025)
 let max=0,total=0,diff=0,cross=0,peaks=0
 for(let start=0;start<len;start+=hop){
  let e=0,delta=0,z=0,stop=Math.min(start+hop,len)
  for(let i=start;i<stop;i++){
   const x=samples[i],prev=samples[i-1]||0
   e+=x*x;delta+=(x-prev)**2
   if((prev<0)!==(x<0))z++
  }
  const v=Math.sqrt(e/(stop-start))
  max=Math.max(max,v);rms.push(v)
  total+=e;diff+=delta;cross+=z*v
 }
 if(max<.002||!Number.isFinite(max))throw Error('Too quiet to hatch. Try a closer tap, hum or clap.')
 let last=-6
 rms.forEach((e,i)=>{
  if(e>max*.16&&e>(rms[i-1]||0)*1.6&&i-last>=4){peaks++;last=i}
  const j=Math.floor(i*48/rms.length)
  waveform[j]=Math.max(waveform[j],Math.round(99*Math.sqrt(e/max)))
 })
 const sum=rms.reduce((a,b)=>a+b,0)
 // Continuous energy, onset density, weighted crossings and normalized sample differences.
 const traits=[sum/rms.length/max,peaks/(len/rate*4),Math.sqrt(cross/sum/hop*rate/6500),Math.sqrt(diff/total)*rate/34000].map(x=>Math.round(clamp(x)*99))
 return [...traits,...waveform]
}
function hash(d){return d.reduce((n,v)=>Math.imul(n^v,16777619)>>>0,2166136261)}
function encode(d){if(!Array.isArray(d)||d.length!==52||d.some(x=>!Number.isInteger(x)||x<0||x>99))throw Error('Invalid specimen');return d.map(x=>String(x).padStart(2,'0')).join('')}
function decode(s){if(!/^[0-9]{104}$/.test(s))throw Error('Invalid specimen link');return s.match(/../g).map(Number)}
function fuse(a,b){
 if(encode(a)===encode(b))throw Error('Choose two different creatures.')
 if(encode(a)>encode(b))[a,b]=[b,a]
 const r=rng(hash(a)^hash(b))
 return a.map((v,i)=>i<4?(i%2?b[i]:v):Math.round((r()<.5?2*v+b[i]:2*b[i]+v)/3))
}
function example(k){
 const r=rng(372+k),sr=24000
 let phase=0,last=0
 const samples=Float32Array.from({length:3*sr},(_,i)=>{
  const t=i/sr,n=r()*2-1
  if(k===0){phase+=2*Math.PI*(192+24*Math.sin(12*t))/sr;return (.38+.13*Math.sin(t*8))*(Math.sin(phase)+.18*Math.sin(phase*3))}
  if(k===1)return n*Math.exp(-35*(t%.36))
  if(k===2){last=.85*last+.15*n;return last*(.6+.35*Math.cos(t*5))}
  phase+=2*Math.PI*(1500+1700*(t%.55))/sr
  return Math.sin(phase)*Math.exp(-9*(t%.55))*.6
 })
 return analyze(samples,sr)
}
root.Kin={rng,analyze,hash,encode,decode,fuse,example}
})(globalThis)

