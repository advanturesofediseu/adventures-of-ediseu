// Generate the UV atlas used by the coastal houses. Run from the repo root.
const {execFileSync}=require('node:child_process');
let seed=41983;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const noise=Float32Array.from({length:65536},()=>rand()-.5),out=Buffer.alloc(1024*1024*3);
function n(x,y){
 const i=Math.floor(x),j=Math.floor(y),k=i+j*256,u=x-i,v=y-j;
 return (noise[k&65535]*(1-u)+noise[k+1&65535]*u)*(1-v)+(noise[k+256&65535]*(1-u)+noise[k+257&65535]*u)*v
}
const {sin,cos,abs,hypot,exp}=Math;
function point(x,y,r,g,b){
 const i=(y*1024+x)*3;
 for(let [j,v] of [r,g,b].entries())out[i+j]=Math.max(0,Math.min(255,v))
}
for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
 let q=rand()-.5,f=n(x/38,y/31),grain=n(x/3,y/3),c;
 if(y<384){ // horizontal split chestnut, knots and checks
  let t=y+5*n(x/140,y/50)+1.8*sin(x/45+y/64)+.7*n(x/36,y/12);
  let dx=(x+Math.floor(y/96)*59)%260-112,dy=y%96-44;
  let r=hypot(dx*.38,dy);
  t+=Math.sign(dy)*Math.min(1,abs(dy)/7)*11*exp(-r*r/180);
  c=139+53*n(x/280,t/21)+42*n(x/77,t/5)+42*n(x/37,t)+17*q+21*grain+8*sin(t*2)-38*(n(x/105,t*1.2)>.32)-62*exp(-r*r/33);
  point(x,y,c,c*.742+f*15,c*.499+12+f*23)
 }else if(y<768){ // long straw, overlapping lengths in three courses
  let v=(y-384)/128,t=x+3*n(x/60,y/85)+1.6*sin(y/64+x/71);
  let u=v+.052*n(t/19,3)+.06*n(t/3,2),k=Math.floor(u);u-=k;
  t+=k*64;
  c=176+69*n(t/24,y/118)+74*n(t/3,y/87)+59*n(t,y/36)+24*q+14*grain+11*sin(t*2.2);
  c*=.74+.35*Math.sqrt(u)-.28*exp(-u*17);
  point(x,y,c,c*.798+9,c*.51+12)
 }else if(x<256){
  let a=(x-128)/123,b=(y-896)/123,t=Math.atan2(a,b),r=hypot(a,b)+.027*sin(t*3)+.009*grain;
  c=180+24*q+15*f+14*sin(r*88)+11*sin(r*157)-61*(r>.895)-58*(r>.44&&sin(t*5+.09*sin(r*12))>.996);
  point(x,y,c,c*.74,c*.5)
 }else if(x<512){
  c=183+39*f+19*n(x/7,y/7)+21*grain+20*q+18*n(x/15,y/72);
  point(x,y,c,c*.85+4,c*.64+7)
 }else{
  let t=(y-768)/16,u=t-Math.floor(t);
  c=(138+51*n(x/133,Math.floor(t)*9)+31*f+20*q+21*n(x/53,y))*(.48+.59*sin(Math.PI*u)+.14*sin(6.28*u));
  point(x,y,c,c*.731,c*.52)
 }
}
execFileSync('convert',['-size','1024x1024','-depth','8','rgb:-','-quality','93','dist/mosini.webp'],{input:out})
