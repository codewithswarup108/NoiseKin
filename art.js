const {hash,rng,example,encode,decode,analyze,fuse}=Kin
const TAU=Math.PI*2
function identity(d){
 const h=hash(d),r=rng(h)
 const pick=a=>a[Math.floor(r()*a.length)]
 const name=pick(['Pip','Roo','Bum','Plo','Zig','Whif','Moo','Foo','Wom','Nib','Fiz','Bo','Yip','Blu'])+pick(['ble','puff','bop','no','wick','bo','bit','zu','pip','nix','let','lo','boo','mple'])
 const hue=[264,15,163,313,211,40,345,225][(h%8+6)%8]
 return {name,hue,id:String(h%100000).padStart(5,'0'),kind:d[1]>60?'Rattle imp':d[2]>65?'Sky squeaker':d[0]>50?'Cloud grazer':'Echo sprite'}
}
function oval(c,x,y,w,h,color,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fill()
}
function line(c,path,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke(path)
}
// Project a seeded coat from back to front onto a curved body.
// The offscreen texture is reused while eyes, legs and antennae move.
function coat(d){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=840
 const c=canvas.getContext('2d'),r=rng(hash(d)),{hue}=identity(d)
 c.scale(2,2);c.translate(210,210)
 const width=110+d[0]*.41,height=124-d[1]*.27
 const lobes=3+Math.round(d[1]/21),bias=r()*TAU
 const shade=(l,h=0)=>'hsl('+(hue+h)+' 85% '+l+'%)'
 oval(c,0,0,width*.86,height*.86,shade(27))
 const count=18600
 for(let i=0;i<count;i++){
  const a=r()*TAU,z=i/count,R=Math.sqrt(1-z*z)
  const wobble=1+(0.053+d[1]*.001)*Math.cos(lobes*a+bias)+.02*Math.cos(9*a)
  const u=Math.cos(a),v=Math.sin(a),x=width*R*u*wobble,y=height*R*v*wobble
  const len=(9+r()*18+d[3]*.17)*(1.08-z*.58)
  const bend=Math.sin(a*8+z*10)*.35+(.5-r())*.85
  const dx=len*(u*R-v*bend+.12),dy=len*(v*R+u*bend+.36)
  const light=(-u*.36-v*.74)*R+.52*z
  const l=Math.max(14,Math.min(90,41+light*34+(r()-.5)*29))
  const p=new Path2D()
  p.moveTo(x,y);p.quadraticCurveTo(x+dx*.65+3,y+dy*.38,x+dx,y+dy)
  line(c,p,shade(l,(r()-.5)*22+v*8),r()*1.7+.5)
 }
 return canvas
}
function paint(c,d,skin,t,px=0,py=0,jump=0){
 const {hue}=identity(d),ink='#19152a',tint='hsl('+hue+' 85% 54%)'
 const bob=Math.sin(t*(1.8+d[1]/42))*5-jump*38
 c.save();c.translate(250,231)
 oval(c,0,174,117-jump*20,12,'#27223c18')
 oval(c,0,173,76,7,'#27223c22')
 c.translate(0,bob)
 const arms=105+d[0]*.41
 for(const s of [-1,1]){
  const leg=new Path2D();leg.moveTo(s*48,80);leg.lineTo(s*48,159-bob*.5)
  line(c,leg,ink,13)
  oval(c,s*57,163-bob*.5,22,12,ink,s*.13)
  const hand=new Path2D();hand.moveTo(s*(arms-22),0)
  const end=60+Math.sin(t*3+s)*12-jump*115
  hand.quadraticCurveTo(s*(arms+50),0,s*(arms+56),end)
  line(c,hand,ink,8);oval(c,s*(arms+56),end,11,14,ink)
  const a=new Path2D(),x=62*s+Math.sin(t*2+s)*12,y=-157-d[2]*.39
  a.moveTo(32*s,-78);a.quadraticCurveTo(29*s,-159,x,y)
  line(c,a,ink,6);oval(c,x,y,15,15,ink);oval(c,x,y,12,12,'#ff724c');oval(c,x-4,y-4,4,4,'#fff1d8')
 }
 c.drawImage(skin,-210,-210,420,420)
 c.translate(px*8,py*6)
 const blink=Math.sin(t*1.66)>.987&&!jump
 const eyes=d[1]>60?3:d[0]<30?1:2
 for(let i=0;i<eyes;i++){
  const x=(i-(eyes-1)/2)*(eyes===3?56:73),y=-9-(eyes===3&&i===1?22:0),w=eyes===3?29:eyes===1?52:38
  oval(c,x,y+4,w+3,w*1.17,'#170e383d')
  oval(c,x,y,w+2,w*1.16,ink)
  oval(c,x,y,w,w*1.16-2,'#fffff4')
  if(blink){oval(c,x,y,w+1,w*1.16,tint);oval(c,x,y,w*.8,2,ink);continue}
  const X=x+px*10-x*.09+2,Y=y+py*10+4
  oval(c,X,Y,w*.58,w*.78,'#141125')
  oval(c,X-w*.18,Y-w*.35,w*.17,w*.2,'white')
  oval(c,X+w*.24,Y+w*.1,w*.075,w*.08,'white')
 }
 for(const s of [-1,1])oval(c,82*s,33,16,7,'#ff909e',s*-.17)
 if(jump>.1){oval(c,0,54,14,19,ink);oval(c,0,63,9,6,'#fc7c90')}
 else{const mouth=new Path2D();mouth.moveTo(-15,44);mouth.quadraticCurveTo(0,63,15,44);line(c,mouth,ink,5)}
 c.restore()
}
function portrait(d,width=500){
 const out=document.createElement('canvas');out.width=width;out.height=Math.round(width*.88)
 const c=out.getContext('2d');c.scale(width/500,width/500);paint(c,d,coat(d),0)
 return out
}
