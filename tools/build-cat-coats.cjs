// Run once with Node and ImageMagick. All eight atlases ship with the game.
// The layouts correspond to the anatomical UV charts in feline.js.
'use strict'
const {sin,cos,exp,sqrt,abs,hypot,pow,floor,atan2,PI,acos}=Math
const {spawnSync}=require('node:child_process')
const path=require('node:path')
const clamp=n=>Math.min(1,Math.max(0,n))
function smooth(x){const u=clamp(x);return u*u*(3-2*u)}
const fade=(a,b,n)=>smooth((n-a)/(b-a))
function mix(a,b,t){
 t=clamp(t)
 return (Math.round((a>>16)*(1-t)+(b>>16)*t)<<16)|
 (Math.round((a>>8&255)*(1-t)+(b>>8&255)*t)<<8)|Math.round((a&255)*(1-t)+(b&255)*t)
}
function shade(c,t){return mix(c,t<0?0x120907:0xfff9e1,Math.abs(t))}
const coats=[
 [0xd09450,0x311d15,0xffefd0,0x87bb59],
 [0xe1a760,0x402216,0xffebcd,0x84be62],
 [0x99816a,0x31261d,0xf7ecd9,0xb2ad51],
 [0xb28960,0x3f281a,0xffeed5,0xcbb558],
 [0x80828c,0x39343c,0xb2afaf,0xef9d32],
 [0xf4dfc3,0x553427,0xfff6e5,0x46adf9],
 [0xecc193,0x9b6945,0xffe9d1,0xffb733],
 [0xbe9286,0x504145,0xd5aca5,0xdba843]
]
for(const [id,[base,ink,bib,iris]] of coats.entries()){
 const S=768,buf=Buffer.alloc(S*S*3),hairless=id===7,tabby=id<4||id===6,fluff=[2,3,5].includes(id)
 let seed=73839+id*601
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tex=Float32Array.from({length:65536},()=>rnd()-.5)
 const noise=(x,y)=>tex[(floor(x)&255)+((floor(y)&255)<<8)]
 const spots=[]
 for(let j=0;j<5;j++)for(let i=0;i<10;i++)spots.push([.115*(i-.5+j%2*.49)+rnd()*.04,.145*j+.067+rnd()*.05,.041+.023*rnd(),.047+.034*rnd(),rnd()*6])
 function section(left,top,w,h,draw,axis=1){
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let u=(i+.5)/w,v=(j+.5)/h
   const a=axis===2?(u-.5)*3.2:axis===3?1.18:axis===4?.66:.19
   const x=cos(a)*i+sin(a)*j,y=cos(a)*j-sin(a)*i
   const fine=(rnd()-.5)*.09
   const fibre=.69*noise(x*.79,y*.18)+.29*noise(x*.34+10,y*.09)+.46*noise(x*.61,y*.25)
   const fuzz=axis?(hairless?.003:fluff?.024:.012)*fibre:0
   const c=draw(u+fuzz,v+fuzz*.7)
   const grit=axis?(hairless?.04:.19)*fibre+fine:0
   const offset=3*((top+j)*S+left+i)
   for(let k=0;k<3;k++)buf[offset+k]=Math.min(255,Math.max(0,(c>>(16-8*k)&255)*(1+grit)+grit*31))
  }
 }
 // Head. The chart wraps around the skull from the nape to the nose.
 section(0,0,384,332,(u,v)=>{
  const a=abs(u-.5)*2*PI,x=sin(Math.min(a,1.57)),y=1-2*v
  const face=fade(1.92,.97,a)
  let c=shade(base,.15*face-.16*(1-face)-.12*y)
  if(id===5)c=mix(c,ink,face*fade(1.12,.48,hypot(x,y+.09))*.96)
  if(hairless){
   c=mix(c,ink,.57*fade(.78,.24,x+.09*sin(12*y))+.22*sin(4*a-4*v))
   const fold=sin(61*v+2.3*sin(5*x+4*v))
   c=shade(c,face*fade(.4,.28,v)*(.095*fold-.13*fade(.7,1,fold)))
  }
  if(tabby){
   const wave=x+.046*sin(6*y)+.014*sin(21*y)
   const width=fade(.21,.74,y)
   let k=0
   for(let n=0;n<3;n++){
    const line=.056+.207*n+(.1-.14*n)*y
    const tip=.14+.12*n+.085*sin(10*x)
    k=Math.max(k,fade(.081+.01*n,.014,abs(line-wave))*fade(tip,tip+.21,y))
   }
   const cheek=fade(.45,.77,a)*fade(2.6,1.45,a)
   for(let n=0;n<3;n++)k=Math.max(k,cheek*fade(.085,.027,abs(y+.22+n*.21-.36*(a-.65)+.044*sin(7*a+n))))
   c=mix(c,ink,Math.max(k,fade(1.35,2.3,a)*(.24+.22*sin(a*16+v*10)))*.93)
   c=mix(c,bib,.32*width*fade(.16,.37,x)*face*(1-k))
  }
  // Pale brows, tear ducts and dark lids frame the separate corneas.
  const eye=hypot((x-.488)*3.24,(y-.045-.21*(x-.48))*4.17)
  c=mix(c,bib,face*fade(1.74,1.06,eye)*(id===5||hairless?.27:.78))
  c=mix(c,0x241815,face*.66*fade(.96,.46,eye))
  c=mix(c,bib,face*fade(-.27,-.84,y+.28*x)*(hairless?.29:1))
  c=shade(c,-.23*fade(-.52,-1,y)+.09*face*fade(.19,0,x))
  return c
 },2)
 section(384,0,384,332,(u,v)=>{
  const a=u+.033*cos(6*v+u*8)+.013*sin(v*15+3*u),b=v+.04*sin(9*u)+.021*sin(22*u)
  let c=mix(base,bib,fade(.47,.94,v)*.93)
  if(id<2){
   let k=0,rust=0
   for(const [x,y,rx,ry,o] of spots){
    if(abs(a-x)>.105||abs(b-y)>.11)continue
    const dx=(a-x)/rx,dy=(b-y)/ry,phi=atan2(dy,dx)
    const r=hypot(dx,dy+.21*dx)+.115*cos(phi*3+o)+.072*sin(phi*4+o)
    const solid=fade(1,.8,r)
    rust=Math.max(rust,solid)
    k=Math.max(k,solid*fade(.25,.54,r+.29*sin(phi*2+o))*(.87+.13*cos(phi*4+o)))
   }
   c=mix(mix(c,0x8c502b,rust*.76),ink,k)
  }
  if(id===2||id===3||id===6){
   const stripe=sin(52*a+.66*sin(17*v+a*8)+.7*cos(18*u+v*3))+.34*sin(99*a+v*6)
   c=mix(c,ink,fade(.17,.89,stripe)*fade(.85,.31,b)*(id===6?.46:.95))
  }
  if(hairless)c=mix(c,ink,.39+.19*sin(8*u+6*b)+.13*cos(14*a-16*b)+.13*sin(19*a+14*b))
  if(id===5)c=mix(c,ink,.22*fade(.83,.02,u)*fade(.85,.25,v))
  return shade(c,-.21*fade(.22,0,v)-.23*fade(.77,1,v)+.045*sin(14*u+6*v))
 },4)
 section(0,332,400,96,(u,v)=>{
  const a=u+.012*cos(6.28*v)
  const k=tabby?fade(.03,.48,cos(a*39-2)):id===5?.92:hairless?.3:.02
  return shade(mix(base,ink,Math.max(k,fade(.87,.97,u)*(id===4?.23:1))),-.11+.1*cos(v*6.28))
 },3)
 section(400,332,176,262,(u,v)=>{
  const ring=cos(37*v+1.24*sin(6.28*u)+.64*sin(17*v+14*u))
  let k=tabby?.83*fade(.18,.83,ring)*fade(.91,.54,v)*(.71+.29*cos(8*u-v*5)):id===5?fade(.28,.76,v):hairless?.37:.02
  const socks=fade(.78,.91,v)*(id===3||id===5?1:.23)
  return shade(mix(mix(base,ink,k),bib,socks),-.12-.07*cos(u*6.28))
 })
 section(576,332,192,262,(u,v)=>{
  const light=fade(.32,.12,abs(u-.5))*(.55+.4*v)
  return shade(mix(base,bib,light),-.23+.16*sin(v*PI)+.065*cos(22*u+14*v)*sin(31*u-6*v))
 })
 section(0,428,136,166,(u,v)=>{
  const f=abs(u-.5)*2
  return mix(mix(0x713f38,0xecad98,clamp(v-.23+f*.64)),id===5?ink:base,fade(.64,.94,f)+fade(.77,.96,v))
 })
 section(136,428,168,166,(u,v)=>{
  const x=u*2-1,y=v*2-1,r=hypot(x,y),a=atan2(x,y)
  let c=shade(iris,.14*y-.34*fade(.61,.93,r)+.083*sin(94*a+6*r)+.07*sin(71*a)+.11*(rnd()-.5))
  c=mix(c,0x17130d,fade(.79,.945,r))
  c=mix(c,0x080809,fade(1.05,.92,hypot(x/(id===4?.57:.37),y/.81)))
  c=mix(c,0xbad8ff,.21*fade(-.16,-.57,y))
  c=mix(c,0xfcfff3,fade(.188,.081,hypot(x+.29,y+.37))+.8*fade(.077,.02,hypot(x+.05,y+.55)))
  return c
 },0)
 section(304,428,96,166,(u,v)=>{
  const dots=cos(7*PI*u+2*sin(v*13))*cos(8*PI*v)
  const color=hairless?0xba877b:id===5?0xdcb998:bib
  return shade(color,-.24*v-.59*fade(.78,.98,dots)*fade(.44,.29,abs(v-.5)))
 })
 // Swatches for small patches, brass, linen and saddle leather.
 const patches=[base,ink,bib,0x291b15,0xa05e55,0xe7ab9a,0x62422a,0x97633b,0xd39e4d,0xfee1a0,0x214e55,0x853035,
  0x172423,0x42cac6,0xefd9ae,0x473224,0x100e0b,0xfff7d9,0xc89067,0x715545,0x563121,0xcdb587,0x295053,0x829281,
  mix(base,ink,.45),mix(base,bib,.4),shade(bib,-.22),0x96624c,0x663e34,shade(base,-.25),0x7995a1,0x315961]
 patches.forEach((c,i)=>section(i%12*64,594+floor(i/12)*58,64,58,(u,v)=>shade(c,.094*sin(PI*u)-.19*v+.035*sin(26*u+4*v)),1))
 const r=spawnSync('convert',['-size','768x768','-depth','8','rgb:-','-quality','83',path.join(__dirname,'../dist/feline-'+id+'.webp')],{input:buf})
 if(r.status)throw Error(r.stderr||r.error)
}
