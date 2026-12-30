// A fixed-resolution software renderer. Forward is negative Z in the scene,
// positive distance along the road in the simulation.
const T=THREE;
// Relative height above local foothills. Used by both the playable surface
// and its distant continuation. Water levels and town foundations stay fixed.
const mountainRise=.5;
let world,cam,screenCanvas,ctx,W,H,F,pixels,depth,frame,sky,ground,trees=[],props=[],forestFog,baseLight,seed=43123;
const road=s=>3.8*Math.sin(s*.059)+1.9*Math.sin(s*.115);
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
function tex(c){let w=c.canvas.width,h=c.canvas.height;return {w,h,data:new Uint32Array(c.getImageData(0,0,w,h).data.buffer)}}
let portraitDetail=false;
// Size the drawing buffer in physical pixels. Limit total work for ultrawide
// and high-DPI displays without changing the camera or cropping portrait views.
function renderSize(width,height,dpr,quality,hardware,adaptive,portrait=false,resolution=0,physical=null){
 // The manual modes ignore automatic pixel budgets and DPR. Preserve
 // the screen shape, including portrait phones and wide displays.
 if([480,720,1080,2160].includes(resolution)){
  const short=Math.min(width,height),long=Math.max(width,height);
  const major=Math.min(4096,resolution===480&&Math.abs(long/short-16/9)<.001?854:Math.round(resolution*long/short));
  const minor=Math.max(1,Math.min(resolution,Math.round(4096*short/long)));
  return width>=height?[major,minor]:[minor,major]
 }
 // Use the compositor's rounded pixel extent on fractional desktop
 // scaling. It already includes the OS scale and browser zoom.
 if(physical&&physical.width>0&&physical.height>0&&dpr>=1){
  width=physical.width;height=physical.height;dpr=1
 }
 const q=Number.isInteger(quality)&&quality>=0&&quality<=3?quality:2;
 const short=Math.min(width,height),long=Math.max(width,height);
 const target=[540,900,1080,1440][q],edge=[1120,1920,2400,3200][q];
 const ratio=Math.max(1,Math.min(4,dpr||1));
 let k=Math.min(Math.max(ratio,Math.min(target,720)/short),target/short,edge/long,Math.sqrt(target*target*1.86/(width*height)));
 // Keep the CPU fallback usable if the browser refuses WebGL. Never
 // compound this limit with a frame-rate multiplier.
 if(!hardware&&adaptive&&!portrait){
  const fallback=[480,540,600,720][q];
  k=Math.min(k,fallback/short,2.1*fallback/long)
 }
 return [Math.max(1,Math.round(width*k)),Math.max(1,Math.round(height*k))]
}
// Screens saved by earlier releases keep their original auto sizing.
function sceneDetail(){
 if(typeof opts==='undefined')return 2;
 if(opts.detail===4)return autoTier;
 if(opts.detail===5)return 0;
 return Math.min(2,opts.detail??(opts.quality>=2?2:opts.quality??2))
}
// Runtime only. Never persist a temporary slowdown as a graphics preference.
let autoPixels=100;
let autoTier=(globalThis.navigator?.deviceMemory||8)<=4?1:2;
function sceneBudget(key){
 const selected=opts[key]??0;
 return selected?selected-1:(opts.detail===3||opts.detail===6)?3:sceneDetail()
}
let classicFrame=false,renderDpr=0,pixelExtent=null,displayObserver=null;
function watchDisplay(){
 if(displayObserver||typeof ResizeObserver==='undefined')return;
 // Monitor the viewport, never the backing store changed by resizeGame.
 // The resize and per-frame DPR paths also cover older WebViews.
 displayObserver=new ResizeObserver(entries=>{
  const entry=entries[0],box=entry?.devicePixelContentBoxSize?.[0];
  if(!box||!box.inlineSize||!box.blockSize)return;
  pixelExtent={width:box.inlineSize,height:box.blockSize,
   cssW:innerWidth,cssH:innerHeight,dpr:window.devicePixelRatio||1};
  resizeGame()
 });
 try{displayObserver.observe(screenCanvas.parentElement,{box:'device-pixel-content-box'})}
 catch{displayObserver.disconnect();displayObserver=null}
}
let resizePending=false;
function resizeGame(event){
 // Coalesce desktop resize bursts. Graphics changes, context switches
 // and monitor changes still apply before the next draw.
 if(event?.type==='resize'&&typeof requestAnimationFrame==='function'){
  if(!resizePending){
   resizePending=true;
   requestAnimationFrame(()=>{resizePending=false;resizeGame()})
  }
  return
 }
 if(!screenCanvas||innerWidth<1||innerHeight<1)return;
 const previousDpr=renderDpr;
 renderDpr=window.devicePixelRatio||1;
 if(pixelExtent&&(pixelExtent.cssW!==innerWidth||pixelExtent.cssH!==innerHeight||pixelExtent.dpr!==renderDpr))pixelExtent=null;
 const accelerated=typeof gpu!=='undefined'&&!!gpu;
 let [width,height]=renderSize(classicFrame?Math.min(innerWidth,innerHeight*4/3):innerWidth,innerHeight,renderDpr,opts.quality,accelerated,opts.adaptive,portraitDetail,opts.resolution,classicFrame?null:pixelExtent);
 const automatic=(accelerated||opts.adaptive)&&opts.detail===4&&!opts.resolution&&!opts.pixelScale;
 const percent=automatic?autoPixels:opts.pixelScale||(opts.detail===5&&!opts.resolution?75:100);
 if(percent<100){
  const factor=automatic?Math.min(1,Math.max(percent/100,(accelerated?540:320)/Math.min(width,height))):percent/100;
  width=Math.max(1,Math.round(width*factor));
  height=Math.max(1,Math.round(height*factor))
 }
 if(W===width&&H===height&&screenCanvas.width===width&&screenCanvas.height===height&&(accelerated?!frame:frame&&frame.width===width&&frame.height===height)){
  if(previousDpr!==renderDpr&&typeof updateRenderStatus==='function')updateRenderStatus();
  return
 }
 W=width;H=height;
 if(screenCanvas.width!==W)screenCanvas.width=W;
 if(screenCanvas.height!==H)screenCanvas.height=H;
 F=Math.min(H*1.03,W*1.18);
 if(accelerated){frame=pixels=depth=null}
 else{frame=ctx.createImageData(W,H);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(W*H)}
 if(typeof stillKey!=='undefined')stillKey='';
 if(typeof staticColor!=='undefined')staticColor=staticDepth=null;
 if(typeof updateRenderStatus==='function')updateRenderStatus()
}
window.addEventListener('resize',resizeGame)
window.addEventListener('fullscreenchange',resizeGame)
function group(parent,x=0,y=0,z=0){
 let g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g
}
const primitive={};
function solid(g,shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 let o=group(g,x,y,z);o.shape=shape;o.tint=c;
 if(shape===primitive.rock)o.map=mats.granite;
 if(shape===primitive.roof)o.map=mats.tiles;
 if(c===0x492a18||c===0x5d3620)o.map=mats.horse;
 if(c===0x321d13)o.map=mats.grip;
 if(c===0xd3975d){o.skin=1;o.shine=24}
 if([0x966736,0xd39b46,0xb9b9af,0x524631,0x494844,0x4a5152,0x383b46].includes(c))o.shine=115;
 o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);return o
}
function oval(g,c,x,y,z,w,h,d,...rot){return solid(g,primitive.sphere,c,x,y,z,w,h,d,...rot)}
function box(g,c,x,y,z,w,h,d,...rot){return solid(g,primitive.box,c,x,y,z,w,h,d,...rot)}
function tube(g,c,x,y,z,w,h,d,...rot){return solid(g,primitive.tube,c,x,y,z,w,h,d,...rot)}
function taper(g,c,x,y,z,w,h,d,...rot){return solid(g,primitive.taper,c,x,y,z,w,h,d,...rot)}
function cone(g,c,x,y,z,w,h,d,...rot){return solid(g,primitive.cone,c,x,y,z,w,h,d,...rot)}
function makeSky(){
 let c=canvas(1800,560),g=c.createLinearGradient(0,0,0,520);g.addColorStop(0,'#557382');g.addColorStop(.55,'#d6d6bc');g.addColorStop(.83,'#ffe4b0');g.addColorStop(1,'#eed8a6');c.fillStyle=g;c.fillRect(0,0,1800,560);
 for(let i=0;i<240;i++){let x=rng()*1800,y=rng()*370;c.fillStyle='rgba(255,246,219,.105)';c.beginPath();c.ellipse(x,y,10+rng()*160,3+rng()*14,-.08,0,7);c.fill()}
 for(let l=0;l<4;l++){
 let ridges=[],shade=['#b7b9b1','#9aa39d','#8d927e','#7c8261'][l];
 c.fillStyle=shade;c.beginPath();c.moveTo(-10,560);
 for(let x=-10;x<1810;x+=4){
 let y=454+l*16-(100-l*13)*(.68+.43*sin(x*.011+l*4)+.195*sin(x*.031-l)+.095*sin(x*.08)+.044*sin(x*.23))+rng()*6;
 c.lineTo(x,y);ridges.push([x,y])
 }
 c.lineTo(1810,560);c.fill();
 for(let i=1;i<ridges.length;i++){
 let [x,y]=ridges[i],prev=ridges[i-1][1],q=sin(i*833)*.5+.5;
 c.fillStyle=prev<y?'#4d637315':'#ffefd528';c.beginPath();c.moveTo(x-4,prev);c.lineTo(x,y);c.lineTo(x-8-q*26,y+22+q*29);c.fill();
 if(l<2&&y<396){c.fillStyle=l?'#e4dfcf9e':'#fff9e3c7';c.beginPath();c.moveTo(x-4,prev);c.lineTo(x,y);c.lineTo(x-4,y+3+(396-y)*q*.54);c.lineTo(x-7,prev+5);c.fill()}
 }
 }
 let mist=c.createLinearGradient(0,353,0,512);mist.addColorStop(0,'#ffefc800');mist.addColorStop(1,'#f8d9adbc');c.fillStyle=mist;c.fillRect(0,353,1800,180);
 g=c.createRadialGradient(1160,207,5,1160,207,265);g.addColorStop(0,'#fffbe2');g.addColorStop(.14,'#fff0b899');g.addColorStop(1,'#ffe4a000');c.fillStyle=g;c.fillRect(800,0,720,550);sky=c.canvas
}
function foliage(pine,bush=false){
 let w=bush?240:480,h=bush?156:720,c=canvas(w,h),brown=['#231f14','#403623','#5b5031','#756540'];
 function twig(x,y,u,v,r){c.lineWidth=r;c.strokeStyle=brown[1];c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.lineWidth=r*.32;c.strokeStyle=brown[2];c.beginPath();c.moveTo(x+r*.24,y);c.lineTo(u+r*.24,v);c.stroke()}
 let trunk=pine?16:33,tx=w*.5;
 if(!bush){for(let j=0;j<14;j++){let X=tx+(rng()-.5)*15,Y=h-j*49;twig(tx,Y+6,X,Y-50,trunk*(1-j*.065)*(j?1:1.4));tx=X}
 for(let j=0;j<18;j++)twig(w/2,h-45*rng(),w/2+(rng()-.5)*102,h,2+rng()*9)}
 function cluster(x,y,r,light){
 let palette=pine?['#1d271d','#28351e','#354529','#4d5b2d','#768044','#9c9e50']:['#202b15','#34441c','#4d5f21','#768135','#9a9f43','#c1b65b'];
 for(let j=0;j<70;j++){let a=rng()*6.283,q=Math.sqrt(rng()),u=cos(a)*q,v=sin(a)*q,s=r*(.13+rng()*.24);
 c.fillStyle=palette[clamp((light+u-v+rng()*2)|0,0,5)];c.beginPath();c.ellipse(x+u*r,y+v*r*.72,s,s*.53,a,0,7);c.fill();
 for(let k=0;k<5;k++){c.fillStyle=palette[clamp((light+u-v+rng()*3)|0,0,5)];c.fillRect(x+u*r+(rng()-.5)*s*3,y+v*r*.72+(rng()-.5)*s*2,s*.46,s*.38)}}
 }
 if(pine){for(let i=0;i<115;i++){let v=rng(),y=45+v*491,x=240+(rng()-.5)*(75+v*305);twig(240,y-34,x,y,4);for(let j=0;j<4;j++)cluster(x+(240-x)*j*.25,y-j*10,16+v*24,j?0:rng()*2)}}
 else if(!bush){for(let i=0;i<23;i++){let x=60+rng()*360,y=77+rng()*274,m=240+(x-240)*.35+30*sin(i*4),b=352+rng()*85;twig(240,453+rng()*68,m,b,9+rng()*11);twig(m,b,x,y,7+rng()*9);cluster(x,y,55,.3)}
 for(let j=0;j<85;j++){let a=rng()*6.28,q=Math.sqrt(rng());cluster(240+cos(a)*q*178,188+sin(a)*q*134,31+rng()*32,1.25+rng()*2-sin(a))}}
 else for(let j=0;j<27;j++){let x=35+rng()*170;cluster(x,72+rng()*57+Math.abs(x-120)*.24,25+rng()*16,rng()*3)}
 return tex(c)
}
function tuft(){
 let c=canvas(96,60);
 for(let j=0;j<65;j++){let x=12+rng()*72,y=5+rng()*40;c.fillStyle=['#3f4518','#b8ad62','#807e37','#5e6229','#9d9943'][j%5];c.beginPath();c.moveTo(x,60);c.lineTo(x+(rng()-.5)*38,y);c.lineTo(x+4,60);c.fill();if(j%27===1){c.fillStyle='#ffde88';c.fillRect(x,y,4,3)}}
 return tex(c)
}
const gw=1024,gh=8192,gs=24;
function landscape(){
 let c=canvas(gw,gh),pic=c.createImageData(gw,gh),data=pic.data,n=new Float32Array(65536);for(let i=0;i<n.length;i++)n[i]=rng()-.5
 function noise2(x,y){let u=x&255,v=y&255,a=x-(x|0),b=y-(y|0),k=v*256+u;return (n[k]*(1-a)+n[k+1&65535]*a)*(1-b)+(n[k+256&65535]*(1-a)+n[k+257&65535]*a)*b}
 for(let j=0;j<gh;j++){
 let s=j/gs-20,r=road(s),woods=clamp((106-s)/25,0,1);
 for(let i=0;i<gw;i++){
 let x=(i-512)/gs-r,m=noise2(i/25,j/25),l=noise2(i/6,j/6),p=noise2(i/95,j/95),d=Math.abs(x)+m*.75+l*.37+p*1.6;
 let path=clamp((3.22-d)*2.2,0,1),val=(m*39+l*28+p*44+(rng()-.5)*39)-woods*17;
 if(Math.abs(d-1.36)<.24)val-=17;
 if(s>231){let row=(j/9)|0,dx=(i+(row%2)*8)%17;val+=((j%9===0||dx===0)?-32:0)+13*sin(row*4+(i/17|0)*823)}
 let k=(j*gw+i)*4;
 data[k]=106+path*70+val;data[k+1]=106+path*33+val;data[k+2]=50+path*37+val*.82;data[k+3]=255
 }}
 c.putImageData(pic,0,0)
 for(let j=0;j<15500;j++){
 let s=rng()*132-12,x=512+(rng()-.5)*960,y=(s+20)*gs;
 c.fillStyle=rng()<.86?'rgba(18,26,11,.14)':'rgba(255,224,105,.14)';c.beginPath();c.ellipse(x,y,5+rng()*46,5+rng()*17,-.6,0,7);c.fill()}
 let shadow=(x,s,w,h)=>{c.fillStyle='#0c0c0573';c.beginPath();c.ellipse(512+x*gs,(s+20)*gs,w*gs,h*gs,-.31,0,7);c.fill()};
 let art=[foliage(false),foliage(false),foliage(true),foliage(true)],bush=foliage(false,true),grass=tuft();
 for(let i=0;i<1230;i++){
 let s=rng()*299-12,dx=8.5+rng()*36;if(s>88&&rng()<.82)continue;
 let x=road(s)+dx*(i%2?1:-1),h=(9+rng()*12)*(s>90?.67:1),pic=art[i%4];
 trees.push({x,s,w:h*(i%4>1?.45:.78),h,pic});shadow(x-1.5,s-1,3.7,1.1);
 }
 for(let i=0;i<6700;i++){
 let s=rng()*290-10,dx=3.1+rng()*14,x=road(s)+dx*(i%2?1:-1),h=.12+rng()*.34;
 if(i%12===0&&dx>6.3){h*=3;trees.push({x,s,w:h*2,h,pic:bush});shadow(x,s,h,.4)}
 else trees.push({x,s,w:h*(1.3+1.3*rng()),h,pic:grass})
 }
 for(let j=0;j<375;j++){
 let s=rng()*288,x=road(s)+(9.5+rng()*19)*(j%2?-1:1),r=.36+rng()**3*3.48;shadow(x-.6,s,r,.7*r);
 let rock=group(world,x,0,-s);solid(rock,primitive.rock,[0x746e55,0x635d4c,0x888064][j%3],0,0,0,r,r*.74,r*.7,rng(),rng(),rng());props.push(rock)
 }
 ground=tex(c).data;trees.sort((a,b)=>a.s-b.s)
}
function building(x,s,w,h,tower=false,castle=false){
 let g=group(world,x,0,-s);props.push(g);let stone=castle?0x918068:0xb29971,wood=0x52382b;
 let wall=box(g,stone,0,h*.5,0,w,h,w);wall.stone=1;
 box(g,0x72644a,0,.42,0,w+.26,.84,w+.26);
 for(let sign of [-1,1]){
 for(let j=1;j<h;j+=1.24)box(g,0x968467,sign*(w*.5-.225),j,w*.5,.55,.58,.13)
 }
 box(g,0x75634d,0,h-.65,0,w+.27,.26,w+.27);
 for(let j=0;j<4;j++){let side=group(g);side.rotation.y=j*pi/2;
 for(let k=-1;k<=1;k++){
 box(side,0x302414,k*w*.29,h-1.35,-w*.501,w*.087,.79,.05);
 if(tower)box(side,0x413324,k*w*.29,h*.51,-w*.501,w*.054,.63,.04)
 if(castle)box(side,stone,k*w*.39,h+.6,-w*.44,w*.19,1.25,.85)
 }}
 if(!castle)solid(g,primitive.roof,0x843e21,0,h+.58,0,w*1.12,1.35,w*1.12,0,pi/4)
 if(!tower)box(g,wood,0,1,w*.502,1.34,2,.1);
 if(castle)banner(g,0,h-2,w*.51,1.6,4.7);
}
function banner(g,x,y,z,w,h){
 box(g,0x841b0c,x,y-h*.5,z,w,h,.06);box(g,0xdfb86a,x,y-h*.43,z+.05,w*.14,h*.57,.04);box(g,0xedcb80,x,y-h*.36,z+.055,w*.77,w*.15,.05);
 for(let i of [-1,1])box(g,0xc49850,x+i*w*.48,y-h*.5,z+.05,.05,h,.04)
}
let gate,torches=[];
function architecture(){
 // The town comes into view as the portcullis rises.
 for(let side of [-1,1]){
 for(let i=0;i<6;i++){
 let x=road(251)+side*(7.5+sin(i*3.56)*1.5);
 building(x,274+i*7,6.2,4.6+(i%3)*1.6);
 building(x+side*7,281+i*7,6.5,i%3===0?16:9,i%3===0)
 }}
 building(road(251),309,9,17,true,true);
 building(road(251)+3,297,5.3,5);

 for(let i=0;i<42;i++){let s=103+rng()*146,x=road(s)+(i%2?-1:1)*(12+rng()*57);building(x,s,4+rng()*3,i%3?3+rng()*2:10+rng()*10,i%3===0)}
 for(let i of [-1,1]){
 building(road(251)+i*8.8,264,7,16,true,true);building(road(251)+i*22,265,18,8,true,true)
 for(let s of [54,119,185,243]){
 let g=group(world,road(s)+i*5.95,0,-s);props.push(g);tube(g,0x3e2415,0,2.1,0,.13,4.2,.13);box(g,0x957042,0,4,0,1.56,.11,.1);banner(g,0,3.95,0,1.25,2.17);
 let lamp=group(g,-i*.7,0,.3);tube(lamp,0x3c2614,0,.76,0,.21,1.53,.21);taper(lamp,0x291e13,0,1.47,0,.38,.46,.38,pi);
 let fire=cone(lamp,0xffae18,0,1.95,0,.34,.85,.34);fire.lit=true;torches.push(fire)
 }}
 let keep=group(world,road(251),0,-264);props.push(keep);box(keep,0x927e5b,0,9,0,12,6,5).stone=1;
 for(let i=-4;i<=4;i++)box(keep,0x927e5b,i*1.3,12.5,2, .72,1.25,.8);
 banner(keep,0,11.9,2.6,2.45,5.3);gate=group(keep);box(gate,0x462b17,0,3,1,11,6,.5).map=mats.wood;
 for(let i=-5;i<=5;i++)box(gate,0x231b12,i,3,1.29,.11,6,.15);
 for(let i of [1,3,5])box(gate,0x2b2419,0,i,1.33,11,.22,.15)
}
function initWorld(){
 screenCanvas=document.createElement('canvas');ctx=screenCanvas.getContext('2d',{alpha:false,willReadFrequently:true});$('stage').append(screenCanvas);resizeGame();
 world=new T.Scene();
 Object.assign(primitive,{sphere:new T.SphereGeometry(.5,14,10),small:new T.SphereGeometry(.5,8,5),head:new T.SphereGeometry(.5,26,19),body:new T.SphereGeometry(.5,22,17),tube:new T.CylinderGeometry(.5,.5,1,18),taper:new T.CylinderGeometry(.36,.5,1,16),box:new T.BoxGeometry(),rock:createCrag(),farRock:new T.IcosahedronGeometry(1,1),cone:new T.ConeGeometry(.5,1,9),roof:new T.ConeGeometry(.707,1,4)})
 makeMaterials();makeSky();landscape();architecture()
}
function fog(d){return Math.min(.98,1-Math.exp(-Math.max(0,d-5)*(.009+.027*forestFog)))}
function mixColor(c,t){return (((((c&0xff00ff)*(256-t)+(cam.fog&0xff00ff)*t)>>>8)&0xff00ff)|((((c&0xff00)*(256-t)+(cam.fog&0xff00)*t)>>>8)&0xff00)|0xff000000)}
function groundPlane(){
 let y0=clamp(Math.ceil(cam.hz+cam.y*F/122),0,H);
 ctx.drawImage(sky,0,0,1800,510,-W*.12-cam.x*3,y0-H*.735,W*1.24,H*.735+1);
 if(forestFog>0){ctx.fillStyle='rgba(125,141,100,'+forestFog*.6+')';ctx.fillRect(0,0,W,y0)}
 if(y0)frame.data.set(ctx.getImageData(0,0,W,y0).data);
 depth.fill(0);
 for(let y=y0;y<H;y++){
 let inv=(y-cam.hz)/(cam.y*F),d=1/inv,s=cam.s+d,u=d/F*gs,a=512+cam.x*gs-u*W*.5,row=clamp((s+20)*gs|0,0,gh-1)*gw,t=Math.floor(256*fog(d));
 for(let x=0,i=y*W;x<W;x++,i++,a+=u){
 let color=ground[row+(a&1023)];
 if(d<20){
 let micro=ground[((row*5)&8387584)+((a*5)&1023)];
 let v=(((micro>>8)&31)-15)*(.86-d*.036)|0;
 color=(Math.max(0,Math.min(255,(color&255)+v)))|(Math.max(0,Math.min(255,(color>>8&255)+v))<<8)|(Math.max(0,Math.min(255,(color>>16&255)+v))<<16);
 }
 pixels[i]=mixColor(color,t);depth[i]=inv
 }}
}
function billboard(o){
 let d=o.s-cam.s;if((d<9&&Math.abs(o.x-cam.x)<2.65&&o.h>1)||d<1||d>95||d>36&&o.h<.9)return;
 let k=F/d,x=W*.5+(o.x-cam.x)*k,y=cam.hz+cam.y*k,w=k*o.w,h=k*o.h;
 if(x+w*.5<0||x-w*.5>W||y-h>H||w<1.5)return;
 let l=x-w*.5,r=x+w*.5,u=y-h,x1=Math.max(0,l|0),x2=Math.min(W,r|0),y1=Math.max(0,u|0),y2=Math.min(H,y|0);
 let img=o.pic,dx=img.w/w,dy=img.h/h,inv=1/d,t=256*fog(d)|0;
 for(let j=y1;j<y2;j++){
 let offset=((j-u)*dy|0)*img.w;
 for(let i=x1,n=j*W+i;i<x2;i++,n++){
 if(depth[n]>inv)continue;let c=img.data[offset+((i-l)*dx|0)];
 if(c>>>31){depth[n]=inv;pixels[n]=mixColor(c,t)}
 }}
}
function shadow(x,s,w,l){
 let k=F/(s-cam.s);if(!Number.isFinite(k)||k<=0)return;
 let u=W/2+(x-cam.x)*k,v=cam.hz+cam.y*k,r=w*k,b=k*l*cam.y/(s-cam.s);
 for(let j=Math.max(0,v-b|0);j<Math.min(H,v+b);j++){let span=r*Math.sqrt(Math.max(0,1-((j-v)/b)**2));for(let i=Math.max(0,u-span|0);i<Math.min(W,u+span);i++){
 const n=j*W+i;
 // Depth is reciprocal camera distance. Keep contact behind foreground cover.
 if(!depth[n]||Math.abs(1/depth[n]-(s-cam.s))>l+.36)continue;
 const falloff=Math.max(0,1-(i-u)**2/(r*r)-(j-v)**2/(b*b));
 const q=256-Math.round(62*falloff*falloff),c=pixels[n];
 pixels[n]=0xff000000|((((c&0xff00ff)*q)>>>8)&0xff00ff)|((((c&0xff00)*q)>>>8)&0xff00)
 }}
}
const vx=new Float32Array(2048),vy=new Float32Array(2048),vz=new Float32Array(2048);
function triangle(a,b,c,col,map,fogLevel){
 let x=vx[a],y=vy[a],x1=vx[b],y1=vy[b],x2=vx[c],y2=vy[c],z=vz[a],z1=vz[b],z2=vz[c];
 if(z<=0||z1<=0||z2<=0)return;
 let i0=Math.max(0,Math.ceil(Math.min(x,x1,x2))),i1=Math.min(W-1,Math.max(x,x1,x2)|0),j0=Math.max(0,Math.ceil(Math.min(y,y1,y2))),j1=Math.min(H-1,Math.max(y,y1,y2)|0);
 if(i0>i1||j0>j1)return;
 let dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y,D=dx*ey-dy*ex;if(D>=-.0001)return;
 let tx=ey/D,ty=-ex/D,sx=-dy/D,sy=dx/D,zx=(z1-z)*tx+(z2-z)*sx,zy=(z1-z)*ty+(z2-z)*sy;
 let la=lum[a],lb=lum[b]-la,lc=lum[c]-la,ga=glint[a],gb=glint[b]-ga,gc=glint[c]-ga;
 let ua=tu[a],ub=tu[b]-ua,uc=tu[c]-ua,va=tv[a],vb=tv[b]-va,vc=tv[c]-va;
 for(let j=j0;j<=j1;j++){
 let t=(i0-x)*tx+(j-y)*ty,s=(i0-x)*sx+(j-y)*sy,q=z+(i0-x)*zx+(j-y)*zy;
 for(let i=i0,n=j*W+i0;i<=i1;i++,n++,t+=tx,s+=sx,q+=zx){
 if(t>=-.00005&&s>=-.00005&&s+t<=1.00005&&q>depth[n]){depth[n]=q;
 let light=la+lb*t+lc*s,sp=ga+gb*t+gc*s;
 let rgb=map?map[(((va+vb*t+vc*s)/q&255)<<8)|((ua+ub*t+uc*s)/q&255)]:col;
 let red=Math.min(255,(rgb&255)*light+sp),green=Math.min(255,(rgb>>8&255)*light*.97+sp*.89),blue=Math.min(255,(rgb>>16&255)*light*.92+sp*.68);
 pixels[n]=mixColor(red|green<<8|blue<<16,fogLevel)
 }
 }}
}
function render(){
 forestFog=clamp((112-player.s)/38,0,1);baseLight=.67-.1*forestFog;
 cam.fog=((184-39*forestFog)<<16)|((213-41*forestFog)<<8)|(224-65*forestFog);
 groundPlane();
 for(let i=-1;i<enemies.length;i++){
 const a=i<0?player:enemies[i];if(a.hp<=0)continue;
 shadow(a.x,a.s,a.mounted?1.13:.77,a.mounted?1.68:.81);
 shadow(a.x-.59,a.s-.28,a.mounted?1.5:1.12,a.mounted?1.15:.49)
 }
 for(let o of trees)billboard(o);
 for(let g of props){let d=-g.position.z-cam.s;g.visible=d>0&&d<123&&Math.abs(g.position.x-cam.x)<d*W/F*.5+12}
 for(let fire of torches)fire.scale.y=.62+.52*rand();
 world.updateMatrixWorld();world.traverseVisible(drawSurface);
 // Soft film grain, with the same tonal range over geometry and painted scenery.
 for(let i=0;i<pixels.length;i++){let k=(i*3571+i*i*13|0)>>>6&3;pixels[i]=0xff000000|((pixels[i]&0xfcfcfc)+k*65793)}
 ctx.putImageData(frame,0,0)
}

// Only retain the camera pose. All samples come from the current frame,
// so stopping, skipping a scene or walking behind cover cannot leave trails.
const cameraShutter=(()=>{
 let prev=null;
 function reset(){prev=null}
 function sample(scene,t){
  const strength=typeof opts==='undefined'?0:opts.motionBlur;
  if(!strength||typeof mode==='undefined'||(mode!=='play'&&mode!=='story')){
   reset();return
  }
  const a=prev;
  prev={t,mode,scene,W,H,F,U,V,x:viewX,s:viewS,y:cam.y,h:cam.hz};
  if(!a||mode!==a.mode||scene!==a.scene||W!==a.W||H!==a.H||F!==a.F)return;
  const dt=(t-a.t)*.001;
  if(dt<=0||dt>.12)return;
  const yaw=Math.atan2(V*a.U-U*a.V,U*a.U+V*a.V);
  const dx=viewX-a.x,ds=viewS-a.s,dy=cam.y-a.y,dh=cam.hz-a.h;
  if(Math.abs(yaw)>.36||dx*dx+ds*ds+dy*dy>9||Math.abs(dh)>.2*H)return;
  // Estimate parallax at trail distance. Normalize to shutter time rather
  // than frame count, limiting exposure at low FPS and on fast displays.
  const level=Math.min(3,Math.max(1,strength|0));
  const exposure=Math.min(.95,[0,.0045,.008,.012][level]/dt)*(mode==='story'?.68:1);
  const side=(dx*U-ds*V)/11,forward=(dx*V+ds*U)/11;
  const x=-(yaw+side)*F*exposure,y=(dh+dy*F/11)*exposure;
  const zoom=forward*exposure,turn=yaw*exposure;
  const limit=Math.max(1.5,Math.min(12,H*[0,.004,.008,.013][level]));
  if(!(Math.abs(x)+Math.abs(y)+Math.abs(zoom)*W*.5+Math.abs(turn)*W*.25>Math.max(.52,H*.0008)))return;
  return {x,y,zoom,turn,limit,level}
 }
 return {sample,reset}
})();
function presentWorld(scene){
 const hw=typeof gpu!=='undefined'&&gpu;
 if(hw)hw.flush();else ctx.putImageData(frame,0,0);
 if(typeof opts==='undefined'||!opts.motionBlur){cameraShutter.reset();return}
 const m=cameraShutter.sample(scene,performance.now());
 if(!m)return;
 if(hw){hw.motionBlur?.(m);return}
 // One bounded, translucent resample for the software renderer. The
 // scene's original ImageData, static scenery and UI are never modified.
 if(!ctx.canvas||!ctx.drawImage)return;
 const k=Math.min(.65,2/(Math.hypot(m.x,m.y)+Math.abs(m.zoom)*W*.5));
 const z=m.zoom*k;
 ctx.save();ctx.globalAlpha=.3;ctx.imageSmoothingEnabled=true;
 ctx.drawImage(ctx.canvas,m.x*k-W*.5*z,m.y*k-cam.hz*z,W*(1+z),H*(1+z));ctx.restore()
}
