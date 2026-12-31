const viewRealm0={}, viewRealm1={}, viewRealm2={};
// Elevation bands in metres. Forest, ridge and floodplain share a continuous surface.
const pathX=s=>17*Math.sin(s*.023)+7*Math.sin(s*.047);
const riverX=s=>96+18*Math.sin(s*.027)+8*Math.sin(s*.045);
const western=s=>{let k=Math.max(0,Math.min(1,1.46-Math.abs(s-68)/57));return (-108+18*Math.sin(s*.029))*(1-k)+(-103.8)*k};
const eastern=s=>riverX(s)+32;
const fords=[109,310,603];
const originalCoast=s=>shoreX(s)+34+4*sin(s*.038);
const coastalRoad=s=>s>214&&s<302&&typeof tsikhisdziri!=='undefined'?tsikhisdziri.road(s,originalCoast(s)):originalCoast(s);
// Only the texture baker needs persistent row data. Point samples use
// one private result, consumed synchronously before the next terrain query.
const roadScratch={};
function roadInfo(s,out={}){
 out.main=pathX(s);out.west=western(s);out.east=eastern(s);out.coast=coastalRoad(s);
 out.ford=crossings(s);out.coastCross=Math.abs(s-344);out.ksaniCross=Math.abs(s-42);
 out.cross=Math.min(out.ford,out.coastCross,out.ksaniCross,Math.abs(s-430));
 return out
}
function roadDistance(x,s,r){
 if(s>812)return Math.min(highRoad(x,s),pilgrimDistance(x,s)*1.73);
 if(s>721&&x<60&&x> -228)return winterRoad(x,s);
 if(!r)r=roadInfo(s,roadScratch);
 let d=Math.min(Math.abs(x-r.main),Math.abs(x-r.west),Math.abs(x-r.east),Math.abs(x-r.coast));
 if(x<=r.west&&x>=-377)d=Math.min(d,Math.abs(s-108));
 if(s>682)d=Math.min(d,winterRoad(x,s));
 if(s>44&&s<116&&x<-119)d=Math.min(d,Math.abs(x+143));
 if(s>40&&s<48&&x>=-143&&x<=r.west)d=Math.min(d,Math.abs(s-43));
 if(s>=109&&s<121&&x>=-143&&x<=r.main)d=Math.min(d,Math.abs(s-115));
 if(x>Math.min(r.east,157)&&x<=Math.max(r.east,157))d=Math.min(d,Math.abs(s-408));
 if(x>152&&x<162&&s>=405&&s<=448)d=Math.min(d,Math.abs(x-157));
 if(x>=r.west&&x<=r.main)d=Math.min(d,r.cross);
 if(x>r.main&&x<=r.east)d=Math.min(d,r.ford);
 if(x>=r.coast&&x<=r.west)d=Math.min(d,r.coastCross);
 return Math.min(d,999)
}
// Keep quest/placement distances stable. Round the ends of the road cut
// for the surface and texture so their falloff never stops at a box edge.
function terrainRoad(x,s,r){
 if(s>812)return Math.min(highRoad(x,s),pilgrimDistance(x,s)*1.73);
 if(!r)r=roadInfo(s,roadScratch);
 if(s>670){
  const retreat=Math.max(0,s-799,Math.min(s-711,72-x,x+240));
  const valley=Math.min(Math.abs(x-r.main),Math.abs(x-r.west),Math.abs(x-r.east),Math.abs(x-r.coast));
  return Math.min(valley+retreat,winterRoad(x,s),s>770?highRoad(x,s):999)
 }
 if(s>30&&s<128&&x<r.main+12){
  if(x<r.west&&x>=-377&&Math.abs(s-108)<11)return Math.min(Math.abs(x-r.west),Math.abs(x-r.coast),Math.abs(s-108));
  return Math.min(Math.abs(x-r.west),Math.abs(x-r.main),Math.abs(x-r.coast),
   Math.hypot(x+143,Math.max(43-s,s-115,0)),
   Math.hypot(s-43,Math.max(-143-x,x-r.west,0)),
   Math.hypot(s-115,Math.max(-143-x,x-r.main,0)),
   x>=r.west&&x<=r.main?r.cross:999,x>r.main?r.ford:999,x>=r.coast&&x<=r.west?r.coastCross:999)
 }
 if(s>394&&s<460&&x>r.main){
  return Math.min(Math.abs(x-r.main),Math.abs(x-r.east),
   Math.hypot(s-408,Math.max(Math.min(r.east,157)-x,x-Math.max(r.east,157),0)),
   Math.hypot(x-157,Math.max(405-s,s-448,0)))
 }
 return roadDistance(x,s,r)
}
const site=(s,dx=0)=>({s,x:pathX(s)+dx});
const originalStages=[58,198,377,520,670].map(s=>site(s));
const stages=[...originalStages,{x:1872,s:616},{x:157,s:430},{x:-95,s:466},{x:-315,s:344},{x:-105,s:614},{x:-231,s:108},{x:15,s:680},{x:45,s:692},{x:45,s:692}];
const stones=[{x:western(123),s:123},{x:eastern(310),s:310},{x:western(526),s:526}];
function direct(s){
 let a={s:0,x:0};
 for(let b of originalStages){if(s<=b.s)return a.x+(s-a.s)*(b.x-a.x)/(b.s-a.s);a=b}
 return a.x
}
function crossings(s){return Math.min(Math.abs(s-109),Math.abs(s-310),Math.abs(s-603))}
function along(x,s){return roadDistance(x,s)}
function grade(s){return 3.6*Math.sin(s*.022)+1.55*Math.sin(s*.046)+.58*Math.cos(s*.082)+.092*Math.max(0,s-549)}
function waterLevel(s){return -8.2+.004*s}
// Leave the ford, landing and cave road open. The lots face the road,
// so facade width runs along s. Retain the two watchtowers and RNG order.
const martviliLots=[];
function terraceHeight(x,s,y){
 // Carry each terrace through the yard to the road. Soften the outer
 // edges, leaving the riverbed, bridge deck and cave mouth unchanged.
 const lane=eastern(s),bank=x-riverX(s);
 if(bank<7)return y;
 const bridge=seaSmooth((Math.abs(s-310)-3)/4+Math.max(0,Math.abs(x-riverX(310))-12)/4);
 const cave=seaSmooth((149-x)/6+Math.max(0,Math.abs(s-430)-18)/3);
 const street=s<389?
  1.5+5*seaSmooth((s-303)/13)+5.5*seaSmooth((s-331)/10):
  12-4.8*seaSmooth((s-445)/11)-4*seaSmooth((s-464)/10);
 let influence=0;
 for(const a of martviliLots){
  const dz=Math.max(0,Math.abs(s-a.s)-a.w/2-1.35);
  if(dz>10)continue;
  const dx=Math.max(0,Math.abs(x-a.x)-a.d/2-1.6);
  const alongStreet=Math.max(0,Math.abs(x-lane)-8.5);
  influence=Math.max(influence,1-seaSmooth(Math.max(Math.min(dx,alongStreet)/8,dz/10)))
 }
 if(!influence)return y;
 // On the house side of the garden, keep a flat apron extending past
 // the corners, even where a sloping street begins.
 let surface=street;
 for(const a of martviliLots){
  const dz=Math.abs(s-a.s)-a.w/2-1.35;
  if(dz>2.5)continue;
  const dx=Math.abs(x-a.x)-a.d/2-3;
  if(dx>3)continue;
  surface+=(a.y-surface)*(1-seaSmooth(Math.max(dx/3,dz/2.5)))
 }
 return y+(surface-y)*influence*cave*bridge*seaSmooth((bank-7)/3.6)
}
function altitude(x,s,ungraded=false){
 let y=localAltitude(x,s,ungraded);
 if(x>146&&x<266&&s>383&&s<492&&typeof caverns!=='undefined')return caverns.grade(x,s,y);
 if(x< -213&&x> -356&&s>212&&s<303&&typeof tsikhisdziri!=='undefined')return tsikhisdziri.grade(x,s,y);
 if(x>2221&&x<2860&&s<1040&&s> -48&&typeof emerald!=='undefined')y=emerald.grade(x,s,y);
 if(x>1360&&x<2050&&s>540&&s<1040&&typeof husbandry!=='undefined')y=husbandry.relief(x,s,y);
 if(x>2112&&s>798&&typeof blackthorn!=='undefined')y=blackthorn.grade(x,s,y);
 return x>1226&&x<2400&&s>217&&s<1666&&typeof highroad!=='undefined'?highroad.grade(x,s,y):y
}
function localAltitude(x,s,ungraded=false){
 const y=regionalHeight(x,s,ungraded);
 if(x>1626&&x<2118&&s>339&&s<814&&typeof kingPalace!=='undefined')return kingPalace.grade(x,s,y);
 if(x>943&&x<1582&&s>-48&&s<1040&&typeof riverfolk!=='undefined')return riverfolk.grade(x,s,y);
 if(x>320&&x<565&&s>932&&s<=2128&&typeof wildlands!=='undefined')return wildlands.meltGrade(x,s,y);
 return x>99&&x<602&&s>10&&s<780&&typeof wildlands!=='undefined'?wildlands.passGrade(x,s,y):y
}
function regionalHeight(x,s,ungraded=false){
 const y=originalAltitude(x,s,ungraded);
 if(typeof wildlands!=='undefined'){
  if(x>580&&x<838&&s>980&&s<1104){
   const base=s>1040&&typeof easternPass!=='undefined'?easternPass.grade(x,s,y):s<1040?wildlands.grade(x,s,y,false):y;
   return wildlands.runOff(x,s,base)
  }
  if(wildlands.inValley(x,s))return wildlands.grade(x,s,y,false);
  if(wildlands.inGold(x,s))return wildlands.grade(x,s,y,true)
 }
 if(x>304&&x<1582&&s>1040&&s<2128&&typeof easternPass!=='undefined')return easternPass.grade(x,s,y);
 const bed=s>961&&s<1112&&x>64&&x<162&&typeof headwaters!=='undefined'?headwaters.grade(x,s,y):y
 return s>=-52&&s<1018&&x>46&&x<152&&typeof riverTour!=='undefined'?riverTour.grade(x,s,bed):bed
}
function originalAltitude(x,s,ungraded=false){
 if(x< -448||x>304||s>1040)return newHeight(x,s);
 let dx=Math.abs(x-pathX(s)),bank=Math.abs(x-riverX(s));
 let a=Math.min(1,dx/58),flank=a*a*(3-2*a);
 let raw=grade(s)+1.13*sin(x*.052+s*.041)+.38*cos(x*.126-.09*s)+.14*sin(x*.193+s*.283);
 let hills=flank*(6.2+5.9*sin(.043*x+.023*s)+3.6*cos(x*.061-s*.056)+1.84*sin(s*.12+x*.091)+.56*sin(x*.35+s*.22));
 let road=terrainRoad(x,s),roadBlend=clamp(road/10,0,1);roadBlend=roadBlend*roadBlend*(3-2*roadBlend);
 let base=raw+hills*(.34+.66*roadBlend)+
  mountainRise*(.00115*Math.max(0,Math.abs(x)-131)**2+.0035*Math.max(0,-s-13,Math.min(70,s-668))**2);
 let t=clamp((bank-4.4)/48,0,1),f=t*t*(3-2*t);
 let ford=clamp(1-crossings(s)*.29,0,1);
 let land=revisedHeight(x,s,(1-f)*(waterLevel(s)+.067*bank-.21+ford*.43)+base*f);
 if(crossings(s)<6&&bank<23){
  let j=s<200?109:s<450?310:603,d=Math.abs(x-riverX(j));
  let t=clamp((d-8)/9,0,1),u=clamp((Math.abs(s-j)-2.6)/3.4,0,1);
  let blend=(1-t*t*(3-2*t))*(1-u*u*(3-2*u))*clamp((d-5)/2,0,1);
  land+=(waterLevel(j)+1.49-land)*blend
 }
 // A short high shelf above Svaneti. Blend back to the unchanged
 // road at the first checkpoint and to the old hills on either side.
 if(s<0&&s> -90&&dx<42){
  const w=seaSmooth((-s)/42)*seaSmooth((s+90)/40)*(1-seaSmooth((dx-5)/37));
  land+=(18.2-land)*w
 }
 if(x>85&&x<200&&s>264&&s<505&&martviliLots.length)land=terraceHeight(x,s,land);
 if(!ungraded&&x< -298&&x> -327&&s>302&&s<375)land=mosiniGrade(x,s,land);
 if(x< -110&&s>155&&s<693)land=mireBed(x,s,land);
 return s>812?highLand(x,s,land):s>693?snowHeight(x,s,land):land
}
function shadeForest(s){return clamp((s-170)/163,0,1)*clamp((667-s)/108,.23,1)}

const textures={},scenery=[],blocks=[],lamps=[],particles=[],art={},terrain=new Uint32Array(2048*4096);
let ready=false,viewX,viewS,U,V,darkness,heading=0;
const assets=Promise.all(['feline-0.webp','feline-1.webp','feline-2.webp','feline-3.webp','feline-4.webp','feline-5.webp','feline-6.webp','feline-7.webp','liza.webp','dachi.webp','court-art.webp','colchis-stone.webp','mosini.webp','ksani-cast.webp','kinship.webp','knuckles.webp','tkashmafa.webp','kaji.webp','karst.webp','king-turnaround.webp','colchis.webp','soils.webp','hero.png','mantle.png','profile.png','land.webp','grove.png','guards.webp','riders.webp','monster.webp','emerald-materials.webp','tsikhisdziri.webp','night-stone.webp','storm-drift.webp','outdoors.webp'].map(name=>new Promise((ok,err)=>{
 let img=new Image();art[name.split('.')[0]]=img;img.onload=()=>ok();img.onerror=err;img.src=name
})));
function sample(img,x,y,w,h,size=256,ht=size){let c=canvas(size,ht);c.drawImage(img,x,y,w,h,0,0,size,ht);
 const result=tex(c);c.canvas.width=c.canvas.height=1;return result}
function locationOf(o,out={}){const a=o.x-viewX,b=o.s-viewS;out.x=a*U-b*V;out.s=b*U+a*V;return out}
function project(o,h=0,out={}){
 const a=o.x-viewX,b=o.s-viewS,d=b*U+a*V,f=F/d;
 out.x=W*.5+(a*U-b*V)*f;out.y=cam.hz+(cam.y-floorLevel(o.x,o.s)-h)*f;out.d=d;out.f=f;return out
}
// Retain painted colours and selectively lift fine detail in the original atlas.
// The skin, beard and lamellar crops need different local contrast.
function finishHeroAtlas(im){
 const data=im.data,w=im.w,src=data.slice();
 for(const [l,t,r,b,amount] of [[249,36,318,93,.21],[243,93,322,159,.33],[214,182,352,310,.47],[161,217,196,244,.31]]){
  for(let y=t;y<b;y++)for(let x=l;x<r;x++){
   let k=x+w*y,p=src[k],next=p&0xff000000;
   for(let n=0;n<24;n+=8){
    const c=p>>>n&255,avg=((src[k-1]>>>n&255)+(src[k+1]>>>n&255)+(src[k-w]>>>n&255)+(src[k+w]>>>n&255))*.25;
    next|=Math.round(clamp(c+clamp((c-avg)*amount,-11,11),0,255))<<n
   }
   data[k]=next
  }
 }
}
async function initRealm(){
 if(ready)return;

 if(typeof prepareSurfaces==='function'){prepareSurfaces(art.outdoors);delete art.outdoors}
 if(typeof blackthorn!=='undefined')blackthorn.loadMaps(art);
 for(let name in art){
  if(name==='emerald-materials')continue;
  const image=art[name];textures[name]=sample(image,0,0,image.width,image.height,image.width,image.height);
  if(name!=='soils'&&name!=='colchis'&&name!=='land')delete art[name]
 }
 finishHeroAtlas(textures.hero);
 textures.ediseuSkin=ediseuSkin(textures.hero);
 textures.ediseuBeard=beardAtlas(textures.hero);
 // Remove the image border under each crown where it joins the 3D trunk.
 let canopy=textures.grove;
 for(let [x0,x1,y0] of [[66,343,341],[420,831,284],[841,1253,298]]){
 for(let i=x0;i<=x1;i++){
 let edge=y0+13*sin(i*.094)+6*sin(i*.247)+5*cos(i*1.624)+3*sin(i*3.1);
 for(let j=Math.round(edge);j<=377;j++)canopy.data[canopy.w*j+i]=0
 }}
 textures.solid={w:1,h:1,data:new Uint32Array([0xffffffff])};
 for(let i=0;i<9;i++)textures[i]={w:1,h:1};
 const yieldStage=async pct=>{
  if(typeof ringVisit!=='undefined'&&(ringVisit||parkourVisit)&&$('courtLoading'))
   $('courtLoading').textContent=(ringVisit?L('Chidaoba','ჭიდაობა'):L('Enguri','ენგური'))+'  ·  '+Math.min(99,pct)+'%';
  if(typeof wildlifeVisit!=='undefined'&&wildlifeVisit&&$('courtLoading'))$('courtLoading').textContent=L(...wildlifeVisit.title)+'  ·  '+Math.min(99,pct)+'%';
  if(typeof nightVisit!=='undefined'&&nightVisit&&$('courtLoading'))$('courtLoading').textContent=L('Entering Colchis','კოლხეთში შესვლა')+'  ·  '+Math.min(99,pct)+'%';
  if(typeof fieldsVisit!=='undefined'&&fieldsVisit&&$('courtLoading'))$('courtLoading').textContent=L('Farming Hamlet','მიწათმოქმედთა სოფელი')+'  ·  '+Math.min(99,pct)+'%';
  if(typeof valleyVisit!=='undefined'&&valleyVisit&&$('courtLoading'))$('courtLoading').textContent=L('Entering Emerald Valley','ზურმუხტის ხეობაში შესვლა')+'  ·  '+Math.min(99,pct)+'%';
  if(mode==='story'&&sceneID===0)$('next').textContent=L('Entering Svaneti','სვანეთში შესვლა')+'  '+pct+'%';
  await new Promise(ok=>setTimeout(ok,0))
 };
 await yieldStage(15);makeLand();for(let key of Object.keys(art))if(key!=='emerald-materials')delete art[key];await yieldStage(35);
 // Retain the previous release’s placement seed independently of texture resolution.
 seed=2141995312;createScenery();pubBoard();addRegions();snowVillage.build();
 if(typeof kingPalace!=='undefined')kingPalace.build();
 if(typeof buildEnvironment==='function')buildEnvironment();
 if(typeof riverfolk!=='undefined')riverfolk.build();
 if(typeof highroad!=='undefined')highroad.build();
 if(typeof husbandry!=='undefined')husbandry.build();
 if(typeof chidaoba!=='undefined')chidaoba.build();
 if(typeof emerald!=='undefined'){await yieldStage(40);emerald.build()}
 if(typeof blackthorn!=='undefined'){await yieldStage(41);blackthorn.build()}
 if(typeof villageCats!=='undefined'){
  villageCats.build();
  // Prepare one reusable rig of each type during loading. Further cats
  // of that type can reuse the same vertex, index and weight buffers.
  for(let id=0;id<villageCats.designs.length;id++){
   villageCats.model(id,false);villageCats.model(id,true);
   if(id%2===1)await yieldStage(41+id)
  }
 }
 await yieldStage(50);landscape3();
 // Reuse these same trees for the first walk through the woods.
 for(const j of [0,1,2,10]){
  await yieldStage(55+Math.round(j*.6));
  for(let v=0;v<3;v++){libraryMesh(j,1,v);libraryMesh(j,0,v)}
 }
 for(let [i,a] of islands.entries()){await yieldStage(62+i*4);meadowTexture(a)}await yieldStage(75);await loadMountainRows(yieldStage);initSky();
 // Choose a renderer before allocating pixel, depth and overlay surfaces.
 screenCanvas=document.createElement('canvas');ctx=screenCanvas.getContext('2d',{alpha:true});$('stage').append(screenCanvas);
 initGPU();if(!gpu&&opts.adaptive)scale3=.63;resizeGame();watchDisplay()
 if(typeof prepareLakes==='function')await prepareLakes(yieldStage);
 if(typeof castModels!=='undefined'){
  let pct=79;
  if(castModels.stranger)castTier(castModels.stranger,0);
  for(const tier of (gpu?[2,0]:[2,1]))for(const model of Object.values(castModels)){
   if(model.key==='stranger'||model.key==='Amirani')continue;
   await yieldStage(pct+=3);castTier(model,tier)
  }
 }
 ready=true
 // Defer the middle tier until idle, before the first distant appearance.
 if(gpu&&typeof requestIdleCallback==='function')for(const model of Object.values(castModels)){
  if(model.key!=='stranger'&&model.key!=='Amirani')requestIdleCallback(()=>castTier(model,1))
 }
}

function makeLand(){
 // The coarse map stores trail coverage, material, light and slope. Detail is sampled at full resolution.
 for(let [k,img,x,y] of [['mud',art.soils,6,6],['leaves',art.colchis,635,6],['slate',art.soils,6,635],['grass',art.land,635,635]]){
 textures[k]=sample(img,x,y,608,608,512).data
 }
 if(typeof fuseSoil==='function'){
  fuseSoil('slate','quarry',.74,[138,127,113]);
  fuseSoil('grass','bladeBed',.7,[91,106,40])
 }
 let n=0;
 const wave=Float32Array.from({length:8192},(_,i)=>.22*sin(i*.064)+.106*cos(i*.19)+.05*sin(i*.7));
 for(let j=0;j<4096;j++){
 let s=j/3.25-168,road=pathX(s),west=western(s),east=eastern(s),ford=crossings(s),river=riverX(s),grove=shadeForest(s),ri=roadInfo(s),coastEdge=shoreX(s),canyon=canyonWeight(s),width=strandWidth(s);
 for(let i=0;i<2048;i++){
 let x=(i-1024)/2,w=wave[i+j]+wave[(i*2-j)&8191],bank=Math.abs(x-river);
 let u=terrainRoad(x,s,ri)+w;
 const petra=s>213&&s<303&&x> -355&&x< -215&&typeof tsikhisdziri!=='undefined';
 if(petra)u=tsikhisdziri.surface(x,s,u,w);
 let path=clamp((3.25-u)*1.15,0,1),leaves=clamp(grove*.91+w*.5+wave[(i+2*j>>2)&8191],0,1);
 let light=clamp(.78+w*.215+.18*wave[(i*3+j>>3)&8191]-.163*grove+.09*rng()-(Math.abs(u-1.14)<.18?.19:0),.29,1);
 let sea=x-coastEdge,fort=fortWeight(x,s);
 let type=sea<2.8?4:sea<10?2:bank<5.75+w&&ford>2.55?3:canyon>.5&&bank<18?2:bank<10+w?2:0;
 if(fort>.8&&Math.abs(x+332)<45&&Math.abs(s-108)<60){path=.84;leaves=0;type=2}
 if(sea>10&&sea<76){leaves=Math.max(leaves,.84)}
 if(petra&&tsikhisdziri.inside(x,s)){leaves*=.06;light=Math.min(1,light+.14)}
 // Reserve coastal slate texels for sand. Red holds the feathered
 // forest margin, green the distance through the wet intertidal strip.
 if(s>=-48&&s<649&&sea>=-3&&sea<width+5&&fort===0&&!(petra&&tsikhisdziri.inside(x,s))){
  type=2;
  path=seaSmooth((width+3-sea+2*w)/7);
  leaves=clamp((sea+3)/10,0,1);
  light+=(.736+.05*w-light)*path
 }
 if(canyon>.6&&bank<8)type=3;
 if(type===3&&s>=-52&&s<=984&&typeof riverTour!=='undefined')type=2;
 // The raised snow shelf and vertical cliff have their own water surfaces.
 if(s>984&&s<1076&&x>65&&x<161&&(type===3||type===2))type=0;
 if(s>605&&!type){
  let coverage=clamp(winterMix(x,s)+.24*w-.05,0,1);
  if(coverage>.03){type=1;leaves=coverage;light=clamp(.85+.105*w+.036*(s>684?rng():.5)-(Math.abs(u-1.14)<.18?.1:0),.48,.97)}
 }
 if(x>304||s>1040){let k=seaSmooth(Math.max(x-304,s-1040)/36);path*=1-k;if(type!==1)leaves*=1-k;if(k>.48&&sea>9&&type!==1)type=0}
 if(x>100&&x<368&&s>65&&s<688&&typeof wildlands!=='undefined')path=Math.max(path,clamp((3.5-wildlands.track(x,s)-w)*1.13,0,1));
 if(x>149&&x<264&&s>386&&s<488&&typeof caverns!=='undefined'&&caverns.at(x,s)){
  type=2;leaves=0;path=.08;light=clamp(.79+w*.2,.5,1)
 }
 terrain[n++]=(path*255)|((leaves*255)<<8)|((light*255)<<16)|(type<<24)
 }}
}
const buckets=new Map();
function bin(x,s){return Math.floor(x/24)+64*Math.floor(s/24)}
function nearby(x,s,r,cb){
 for(let v=Math.floor((s-r)/24);v<=Math.floor((s+r)/24);v++)for(let u=Math.floor((x-r)/24);u<=Math.floor((x+r)/24);u++){
 const b=buckets.get(u+v*64);if(b)for(let o of b)cb(o)
 }}
function createScenery(){
 martviliLots.length=0;
 const hamlets=[[294,1,1.5],[367,-1,12],[292,-1,1.5],[347,-1,12],[325,-1,6.5],[432,-1,12],[456,1,7.2],[459,-1,7.2],[476,1,3.2],[478,-1,3.2]];
 // Consume the original placement calls, replacing just the ten cottages.
 const canyonHomes=new Set([304,316,322,328,334,440,452,458,464,470]);
 function place(j,x,s,h,hit=0,winter=false){
 // Filter after the candidate was rolled, keeping other sectors' seeds stable.
 if(x< -210&&s>=-48&&s<649&&(j<=2||j>=6)&&x<shoreX(s)+strandWidth(s)+1.2+hit)return;
 if(x< -216&&s>208&&s<303&&typeof tsikhisdziri!=='undefined'&&tsikhisdziri.reserve(x,s))return;
 if(x< -237&&s>20&&s<196||s>366&&s<404&&Math.hypot(x-pathX(388),s-388)<17)return;
 if(j===4&&canyonHomes.has(s)&&x>95){
  const i=martviliLots.length,[z,dir,y]=hamlets[i];
  const verge=Math.max(...[-1,0,1].map(k=>-dir*eastern(z+k*h*1.19)));
  const X=-dir*(verge+h*1.03+(i===6?2.28:i===0?3.45:4.15));
  const H=2*h;
  martviliLots.push({x:X,s:z,y,dir,h:H,w:H*1.19,d:H*1.03,i});
  return
 }
 if((j<=2||j>=6)&&x>80&&x<201&&s>260&&s<507&&martviliLots.some(a=>Math.abs(s-a.s)<a.w/2+1.35&&Math.abs(x-a.x)<a.d/2+3.15))return;
 if((j<=2||j>=6)&&x>99&&typeof wildlands!=='undefined'&&wildlands.track(x,s)<6.7)return;
 if(!winter&&s>689&&(winterRoad(x,s)<5.3||s>717&&j!==3&&j!==4))return;
 if(typeof caverns!=='undefined'&&caverns.reserve(x,s))return;
 if(j<=2&&(Math.abs(x-157)<12&&Math.abs(s-430)<23||Math.abs(s-338)<40&&x<shoreX(s)+39)||j>=6&&j<=8&&(x<shoreX(s)+8||Math.abs(x-157)<8&&Math.abs(s-430)<20))return;
 // Open water, a narrow walking route and a clearing under the sun wheels.
 if(x< -113&&s>172&&s<694&&mireDepth(x,s)>1){
  const trail=Math.abs(x+207+8*sin((s-498)*.079))<3.7;
  const clearing=Math.hypot(x+207,s-501)<10;
  if(clearing||trail||j<=2&&sin(x*14.2+s*23.1)<.31||j>=6&&altitude(x,s)<marshLevel)return
 }
 // Leave the former inland road open to riders.
 const court=false;
 if(court){if(s===102){s=138;x=western(s)-10.5}h=8.35;hit=0}
 let o={x,s,h,court,w:j===4?h*1.29:j===3?h*.42:h,j,hit};
 if(j<=2){
  let t=Math.abs(sin(x*137.13+s*31.58));
  o.species=j===2?(t<.21?0:t<.36?10:t<.49?1:2):j===0&&t<.45?10:j;
  o.hit=h*(o.species===2?.085:o.species===1?.054:.043);
 }
 scenery.push(o);if(hit)blocks.push(o);
 let k=bin(x,s);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);return o
 }
 for(let [s,x,h,j] of [[22,13,15,3],[35,-12,6,4],[44,13,6,4],[31,-19,13,3],[63,-22,14,3],[57,-14,16,3],[61,10,7,4],[72,-9,6,4],[85,17,13,3],[100,-22,5,4],[17,-41,11,3],[134,-15,15,3],[193,12,17,3],[204,6,15,3],[211,-14,6,4],[221,-12,12,3],[671,-13,14,3],[682,12,18,3],[662,12,8,4]]){
 place(j,pathX(s)+x,s,h,j===3?h*.17:h*.58);lamps.push(site(s-3,x-1.8))
 }
 for(let [s,route] of [[114,western],[316,eastern],[524,western],[608,eastern],[240,western],[452,eastern],[696,western]]){
 for(let i=0;i<6;i++){let z=s+6*(i-2),dx=(i%2?1:-1)*(9+3*rng());place(i===1?3:4,route(z)+dx,z,i===1?14:5+rng()*1.7,2.72)}
 }
 for(let s=12;s<700;s+=24)for(let sign of [-1,1])lamps.push(site(s,sign*3.65))
 stones.forEach(o=>{place(5,o.x,o.s,3.46,.6);lamps.push({...o,x:o.x+1.65})})
 for(let s of [301,355,382,488,513,547,625])place(5,pathX(s)-4,s,2.6,.45);
 for(let i=0;i<16000;i++){
 let s=rng()*830-83,x=rng()*700-410,d=s>214&&s<302?roadDistance(x,s,{...roadInfo(s),coast:originalCoast(s)}):along(x,s),woods=Math.max(shadeForest(s),x<shoreX(s)+85?.65:0);
 if(x<shoreX(s)+13||fortWeight(x,s)>.2||canyonWeight(s)>.5&&Math.abs(x-riverX(s))<35||d<5.2||Math.abs(x-riverX(s))<8||s<80&&Math.abs(x)<32||Math.abs(x-direct(s))<3.5||originalStages.some(o=>distance(o,{x,s})<13)||rng()>.31+.66*woods)continue;
 let large=woods>.7;let h=large?16+12*rng():10+11*rng();place(large?2:rng()<.58?0:1,x,s,h,large?h*.072:h*.038)
 }
 for(let i=0;i<49000;i++){
 let s=rng()*800-56,x=i%4?rng()*409-204:pathX(s)+(i%8===0?-1:1)*(2.63+rng()*27);
 let trail=along(x,s),bank=Math.abs(x-riverX(s));
 if(trail<2.67||bank<5.9||fortWeight(x,s)>.4||canyonWeight(s)>.5&&bank<18)continue;
 let j=bank<9||i%14===0?6:i%7===0?7:8;
 let h=j===6?.25+rng()**3*(trail>13?3.5:1.07):j===7?.35+rng()*.98:.14+rng()**2*.47;
 let hit=j===6&&h>1&&Math.abs(x-direct(s))>4?h*.51:0;
 place(j,x,s,h,hit)
 }
 for(let i=0;i<4700;i++){
 let s=rng()*762-40,x=pathX(s)+((i%2)?-1:1)*(2.68+rng()**2*2.3);
 place(i%9?8:6,x,s,.066+rng()*.24)
 }
 // Ferns gather under the trees and on the banks, away from the travel corridors.
 for(let i=0;i<1650;i++){
 let s=225+rng()*397,x=pathX(s)+(i%2?1:-1)*(4.1+rng()**2*41);
 if(along(x,s)<4||originalStages.some(o=>distance(o,{x,s})<9))continue;
 let h=.4+rng()*.7;
 place(7,x,s,h);
 for(let n=0;n<3;n++)place(n%2?8:7,x+1.3*cos(n*2+i),s+sin(n*2+i),h*(.25+.55*rng()))
 }
 winterTrees((j,x,s,h,hit)=>place(j,x,s,h,hit,true));
 highTrees((j,x,s,h,hit)=>place(j,x,s,h,hit,true));
 // Landmark rows along the footpath: huge arching mossy trees in Colchis.
 for(let s=295;s<625;s+=10.4){
 if(originalStages.some(o=>Math.abs(o.s-s)<14))continue;
 for(let sign of [-1,1]){
 let x=pathX(s)+sign*(5.1+2.1*rng()),h=18+9*rng();
 place(2,x,s+3*rng(),h,h*.066)
 }}
 for(let i=0;i<120;i++){
 let s=252+i*3.1,x=pathX(s)+(i%2?-1:1)*(6+4*sin(i*2)**2);
 if(along(x,s)>4.8&&!originalStages.some(o=>distance(o,{x,s})<14))place(12,x,s,1.72+sin(i*17)**2)
 }
 // Append the new groves after all original plants to preserve tree variants.
 if(typeof plantRoosts==='function')plantRoosts(place);
 for(let i=0;i<100;i++)particles.push({x:rng(),y:rng(),r:rng(),p:rng()*6.28});
}

function halo(x,y,r,color,a=1){
 if(r<1||x+r<0||x-r>W||y+r<0||y-r>H)return;
 ctx.globalAlpha=clamp(a,0,1);let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=1
}
// The software renderer stores 1/z. Clip all layers of each light with
// one set of visible spans, including at a moving silhouette's edges.
function fireLayer(p,r,draw){
 const x0=Math.max(0,Math.floor(p.x-r)),x1=Math.min(W,Math.ceil(p.x+r));
 const y0=Math.max(0,Math.floor(p.y-r)),y1=Math.min(H,Math.ceil(p.y+r));
 if(x0>=x1||y0>=y1||p.d<.15)return;
 const d=p.d-.01; // centimetre bias at the coals
 if(typeof gpu!=='undefined'&&gpu){
  if(gpu.fireSprite)draw(d,gpu.fireSprite);
  return
 }
 if(!depth)return;
 const z=1/d;
 let visible=false,blocked=false,full=-1;
 ctx.save();ctx.beginPath();
 for(let y=y0;y<y1;y++){
  const base=y*W;
  let x=x0;
  while(x<x1&&depth[base+x]<=z)x++;
  if(x===x1){if(full<0)full=y;continue}
  blocked=true;
  if(full>=0){ctx.rect(x0,full,x1-x0,y-full);full=-1;visible=true}
  if(x>x0){ctx.rect(x0,y,x-x0,1);visible=true}
  while(x<x1){
   while(x<x1&&!(depth[base+x]<=z))x++;
   const start=x;
   while(x<x1&&depth[base+x]<=z)x++;
   if(x>start){ctx.rect(start,y,x-start,1);visible=true}
  }
 }
 if(full>=0){ctx.rect(x0,full,x1-x0,y1-full);visible=true}
 if(visible){if(blocked)ctx.clip();draw(d,null)}
 ctx.restore()
}
function fireGlow(sprite,d,x,y,r,color,a){
 if(sprite)sprite(x,y,r,r,d,color,a);
 else halo(x,y,r,'#'+color.toString(16).padStart(6,'0'),a)
}
function weather(){
 atmosphere();mireLights();
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let i=0;i<(nightMix>.45&&!roomMix&&!caveMix?5:0);i++){
 let x=((i*.397+now*(.009+i*.0008))%1)*W*1.6-W*.3,y=cam.hz+H*(.015+.105*sin(now*.27+i*19));
 ctx.save();ctx.translate(x,y);ctx.scale(1,.21);halo(0,0,W*.39,'#afdaf5',.02+.105*darkness);ctx.restore()
 }
 if(typeof drawEnvironmentLights==='function')drawEnvironmentLights();
 ctx.restore();
 if(!roomMix&&Math.abs(viewS-370)<38&&Math.abs(viewX-riverX(370))<39){
  ctx.save();ctx.globalCompositeOperation='screen';
  for(let k=0;k<15;k++){
   let p=project({x:riverX(370)+10+.95*sin(k*7+now),s:369+2*sin(k*9+now*.3)},-14+2*sin(k+now));
   if(p.d>3&&p.d<42)halo(p.x,p.y,p.f*1.6,'#bcf2ec',.077)
  }ctx.restore()
 }
 if(coastMix>.1&&opts.cinema){
  ctx.save();ctx.globalCompositeOperation='screen';ctx.translate(W*.5,cam.hz+H*.02);ctx.scale(1,.086);
  halo(0,0,W*.68,'#8fbac7',coastMix*.18);ctx.restore()
 }
 if(typeof snowVillage==='undefined'||!snowVillage.inside(player))winterWeather();crownWeather();
 if(mode==='play'&&player?.eagle?.phoenix)phoenix.effects(player);
 if(typeof gpu!=='undefined'&&gpu)gpu.flushFire?.();
 if(typeof drawLocalWeather==='function')drawLocalWeather();
}
let fieldZoom=1,fieldHeight=0,inspectYaw=-.49,inspectZoom=1,inspectTilt=0;
let storyRoyal={...actor('King'),atHighCourt:true,royal:true,civilian:true,variant:3,role:'King of Georgia',scale:1.02};
let studioHero=actor('ediseu'),storyFriend=actor('saba'),storyOgre=actor('devi'),stranger=actor('stranger');
let studioTime=0,studioSpin=true,studioAction=0;
let cloudLayer,skyClock=0,dayLight=.9;
function initSky(){
 let c=canvas(512,192),img=c.createImageData(512,192);
 let r=img.data;
 for(let y=0;y<192;y++)for(let x=0;x<512;x++){
 let u=x/512*pi*2,v=y/192*pi*2;
 let f=.45*sin(3*u+1.7*sin(v))+.24*cos(7*u-2*v)+.17*sin(13*u+5*v)+.095*cos(27*u+11*v)+.045*sin(53*u-17*v);
 let a=clamp((f+.08)*1.5,0,.78)*sin(y/192*pi)**.55,i=(y*512+x)*4;
 r[i]=r[i+1]=r[i+2]=210+30*f;r[i+3]=a*255
 }
 c.putImageData(img,0,0);cloudLayer=c.canvas
}
// Sun and moon sit on opposite sides of a tilted orbit in world space.
 // Project with the same camera basis, focal length and horizon as the ridges.
function projectSkyBody(clock,yaw,out={}){
 if(globalThis.weatherManager){
  const w=weatherManager,l=w.light,d=-l[2]*cos(yaw)+l[0]*sin(yaw);if(d<.025)return null;
  out.x=W*.5+F*(l[0]*cos(yaw)+l[2]*sin(yaw))/d;out.y=cam.hz-F*l[1]/d;
  out.radius=.022*F/d;out.moon=w.moon;out.opacity=clamp(l[1]*22,0,1)*(1-w.cloud);
  return out
 }
 const phase=clock*.0046,day=cos(phase),moon=day<0,sign=moon?-1:1;
 const along=Math.abs(day)*cos(.254),across=sign*sin(phase),delta=.42-yaw;
 const forward=along*cos(delta)-across*sin(delta);
 if(forward<=.02)return null;
 const lateral=along*sin(delta)+across*cos(delta);
 const x=W*.5+F*lateral/forward,y=cam.hz-F*Math.abs(day)*sin(.254)/forward;
 const radius=.019*F/forward,margin=radius*7;
 if(x< -margin||x>W+margin||y< -margin||y>H+margin)return null;
 out.x=x;out.y=y;out.radius=radius;out.moon=moon;out.opacity=clamp(Math.abs(day)*13,0,1);return out
}
// Meteors travel along fixed celestial bearings. The view only selects
// the direction of the shower at its onset, never its subsequent motion.
let meteorWait=600+300*Math.random(),shower=null;
function meteorTick(elapsed){
 if(shower&&(shower.age+=elapsed)>7.8)shower=null;
 meteorWait-=elapsed;
 if(meteorWait>0||roomMix>.4||caveMix>.4||player.tavern)return;
 meteorWait=600+300*Math.random();
 const direction=Math.random()<.5?-1:1;
 shower={age:0,yaw:null,paths:Array.from({length:8},(_,i)=>({
  start:i*.87+(i?Math.random()*.44:0),duration:1.05+Math.random()*.56,
  h:.158+.062*Math.random(),bearing:Math.random()*.65-.325-direction*.24,
  span:direction*(.39+Math.random()*.28)
 }))}
}
const noMeteors=Object.freeze([]),trailLists=[[],[]];
const trailPools=trailLists.map(()=>Array.from({length:8},()=>({head:[0,0],tail:[0,0],light:0})));
let trailBuffer=0;
function streakPoint(out,angle,path,u){
 const a=angle+u*path.span,depth=cos(a);
 if(depth<.25)return false;
 out[0]=W*.5+F*Math.tan(a);out[1]=cam.hz-F*(path.h-.132*u)/depth;
 return true
}
function meteors(yaw){
 if(!shower||mode!=='play')return noMeteors;
 shower.yaw??=yaw;
 trailBuffer^=1;
 const streaks=trailLists[trailBuffer],pool=trailPools[trailBuffer];
 let count=0;
 for(let j=0;j<shower.paths.length;j++){
  const path=shower.paths[j],t=(shower.age-path.start)/path.duration;
  if(t<0||t>=1)continue;
  const angle=shower.yaw-yaw+path.bearing,o=pool[count];
  if(!streakPoint(o.head,angle,path,t)||!streakPoint(o.tail,angle,path,Math.max(0,t-.39)))continue;
  o.light=Math.min(1,t*7,(1-t)*4);streaks[count++]=o
 }
 streaks.length=count;
 return streaks
}
function drawMeteors(yaw){
 if(!shower)return;
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const {head,tail,light} of meteors(yaw)){
  const g=ctx.createLinearGradient(...tail,...head);
  g.addColorStop(0,'#67afff00');g.addColorStop(.72,'#8ad6ffc0');g.addColorStop(1,'#fffad7');
  ctx.strokeStyle=g;ctx.beginPath();ctx.moveTo(...tail);ctx.lineTo(...head);
  const scale=Math.max(.65,W/1150);
  for(const w of [5,1.25]){ctx.globalAlpha=light*(w>2?.17:1);ctx.lineWidth=w*scale;ctx.stroke()}
  halo(...head,10*scale,'#8dd7ff',light*.73);halo(...head,3*scale,'#fffddf',light)
 }
 ctx.restore()
}
// Local to the polar plateau. Both renderers use world bearings so the
// curtains stay fixed against the mountains as the camera turns.
function auroraStrength(){
 if(mode!=='play'||!player||nightMix<=.06||typeof sector!=='function'||sector(player.x,player.s)!==5)return 0;
 return seaSmooth((nightMix-.06)/.85)*seaSmooth(Math.min(player.s-1040,304-player.x,player.x-shoreX(player.s))/28)
}
// Two narrow color ramps replace hundreds of gradient paints per frame.
let curtains;
function polarSky(yaw){
 const power=auroraStrength();
 if(!power||cam.hz<=0)return;
 const w=Math.ceil(W/2),height=Math.ceil(H*.27);
 if(!curtains||curtains.w!==w||curtains.h!==H){
  const layer=canvas(w,H);
  curtains={w,h:H,layer,image:layer.createImageData(w,H),colors:[]};
  for(let i=0;i<2;i++){
  const ramp=canvas(1,height),gr=ramp.createLinearGradient(0,0,0,height);
  gr.addColorStop(0,'rgba(26,169,104,0)');
  gr.addColorStop(.075,i?'#1e969d':'#32efa4');
  gr.addColorStop(.26,'rgba(24,183,148,.56)');
  gr.addColorStop(.56,'rgba(110,92,218,.33)');
  gr.addColorStop(1,'rgba(78,56,158,0)');
  ramp.fillStyle=gr;ramp.fillRect(0,0,1,height);
  curtains.colors.push(ramp.getImageData(0,0,1,height).data)
  }
 }
 const {layer,image,colors}=curtains,data=image.data;
 data.fill(0);
 for(let i=0;i<2;i++){
  const ramp=colors[i];
  for(let x=0;x<W;x+=2){
   const a=yaw+Math.atan((x-W*.5)/F)+i*1.8;
   const u=a+.028*sin(7*a+now*.18);
   const h=.10+.102*i+.049*sin(4*u+now*.12)+.026*sin(10*u-now*.11);
   const intensity=power*(.62+.23*sin(6*u+now*.21))*(.78+.14*sin(u*133+now*.4)+.08*sin(u*241-now*.7));
   const base=Math.round(cam.hz-H*(h-.02));
   for(let j=Math.max(0,base-H+1),k=((base-j)*w+x/2)*4;j<height&&j<=base;j++,k-=w*4){
    const n=j*4,a=intensity*ramp[n+3]/255;
    data[k]+=ramp[n]*a;data[k+1]+=ramp[n+1]*a;data[k+2]+=ramp[n+2]*a;data[k+3]=255
   }
  }
 }
 layer.putImageData(image,0,0);
 ctx.save();ctx.globalCompositeOperation='lighter';
 ctx.drawImage(layer.canvas,0,0,w*2,H);ctx.restore()
}
function horizon(yaw){
 depth.fill(0);
 let forest=clamp((darkness-.35)*1.45,0,1),night=1-dayLight;
 let gr;
 if(cam.hz>0){
  gr=ctx.createLinearGradient(0,0,0,cam.hz);
  if(globalThis.weatherManager){
   const k=typeof kingPalace==='undefined'?0:kingPalace.weather(viewX,viewS);
   const bank=(i,m)=>'rgb('+[0,1,2].map(j=>Math.round(weatherManager.sky[i+j]*255*(1-k)+(cam.fog>>8*j&255)*k*m)).join(',')+')';
   gr.addColorStop(0,k?bank(9,.79):skyHex(9));gr.addColorStop(.77,k?bank(12,1.02):skyHex(12))
  }
  else gr.addColorStop(0,'rgb('+[Math.round(20+dayLight*48),Math.round(34+dayLight*66),Math.round(54+dayLight*75)].join(',')+')');
  gr.addColorStop(1,'rgb('+[cam.fog&255,cam.fog>>8&255,cam.fog>>16&255].join(',')+')')
 }
 ctx.fillStyle=cam.hz>0?gr:'rgb('+[cam.fog&255,cam.fog>>8&255,cam.fog>>16&255].join(',')+')';ctx.fillRect(0,0,W,H);
 const hollow=globalThis.weatherManager?.weights?.[9]||0;
 polarSky(yaw);drawMeteors(yaw);
 const orb=projectSkyBody(skyClock,yaw);
 if(orb&&hollow<.5){
  const {x,y,radius,moon,opacity}=orb;
  halo(x,y,radius*6,moon?'#bde0ff':'#ffdfac',.48*opacity);
  ctx.globalAlpha=opacity;ctx.fillStyle=moon?'#e0edfa':'#fff0cc';
  ctx.beginPath();ctx.arc(x,y,radius,0,2*pi);ctx.fill();ctx.globalAlpha=1
 }
 for(let i=0;i<2;i++){
 let w=pi*F,h=H*(i?.32:.48),offset=((skyClock*(i?1.5:3.5)-yaw*F)%w+w)%w;
 ctx.globalAlpha=(.12+.5*(globalThis.weatherManager?.cloud||0)+i*.1)*(1-forest*.35);for(let j=-1;j*w+offset<W;j++)ctx.drawImage(cloudLayer,offset+j*w,cam.hz-h*.95-i*H*.12,w,h)
 }
 ctx.globalAlpha=1;
 if(forest){ctx.fillStyle='rgba(7,28,32,'+forest*.19+')';ctx.fillRect(0,0,W,H)}
 if(typeof blackthorn!=='undefined'&&globalThis.weatherManager&&viewX<110&&viewS>784)blackthorn.winterSky(yaw,blackthorn.crownMix(viewX,viewS));
 if(hollow>0&&typeof blackthorn!=='undefined')blackthorn.paintSky(yaw,hollow);
 frame.data.set(ctx.getImageData(0,0,W,H).data);
}
let stillKey='',staticColor,staticDepth;
// Render outside the software terrain cache so the river and animals keep
// moving even while the player holds the camera still.
function drawMovingScenery(indoor){
 if(indoor)return;
 if(typeof riverTour!=='undefined')riverTour.water();
 if(typeof wildlands!=='undefined')wildlands.water();
 if(typeof husbandry!=='undefined')husbandry.water();
 if(typeof riverfolk!=='undefined')riverfolk.actors();
 if(typeof villageCats!=='undefined'&&!globalThis.guardianChapter?.busy)villageCats.draw()
}
function frameWorld(x,s,yaw,zoom,shoulder,height,horizonY,dusk){
 U=cos(yaw);V=sin(yaw);
 viewX=x-zoom*V+shoulder*U;viewS=s-zoom*U-shoulder*V;
 if(x<shoreX(s)+65)dusk*=.51;
 skyClock=now;dayLight=globalThis.timeManager?.daylight??(.5+.5*cos(now*.0046));exposure(x,s);darkness=roomMix?.12:clamp(.009+.14*woodsMix+.06*rainMix+.42*caveMix+nightMix*(.65+.09*woodsMix),0,.86);forestFog=nightMix*.65;
 let baseline=height+floorLevel(x,s);
 const nearGround=player?.wildlifeView?.33:.81;
 let rise=voyage?.tour&&Math.abs(viewS-603)<3.1?0:Math.max(0,floorLevel(viewX,viewS)+nearGround-baseline);
 cam??={};cam.x=cam.s=0;cam.y=baseline+rise;cam.hz=H*horizonY-rise*F/zoom;cam.fog=(146-darkness*112)|((167-darkness*100)<<8)|((181-darkness*93)<<16);
 let indoor=!player?.eagle&&inRoyalHall(x,s);
 if(indoor)cam.fog=0x293d54;
 else if(woodsMix>.01){
  let w=woodsMix*(.4+.48*nightMix);
  cam.fog=(((cam.fog&255)*(1-w)+30*w)|0)|(((cam.fog>>8&255)*(1-w)+66*w)<<8)|(((cam.fog>>16&255)*(1-w)+76*w)<<16);
 }
 const frostAir=winterMix(x,s);
 if(frostAir&&!indoor){
  const k=1-frostAir;
  cam.fog=((cam.fog&255)*k+(186-darkness*155)*frostAir)|(((cam.fog>>8&255)*k+(206-darkness*155)*frostAir)<<8)|(((cam.fog>>16&255)*k+(223-darkness*130)*frostAir)<<16)
 }
 if(globalThis.weatherManager&&!indoor&&!caveMix)cam.fog=weatherManager.fog;
 if(typeof blackthorn!=='undefined'&&globalThis.weatherManager){
  const crown=blackthorn.crownMix(x,s);
  const well=1-seaSmooth((Math.min(Math.hypot(x-2520,s-1808),Math.hypot(x-2684,s-1740))-10)/70);
  if(crown>0||well>0){
   const k=well||crown*.81,set=well?[19,115,111]:[68,109,131];
   cam.fog=set.reduce((rgb,v,j)=>rgb|(Math.round((cam.fog>>(8*j)&255)*(1-k)+v*k)<<8*j),0)
  }
 }
 if(typeof kingPalace!=='undefined'&&x>1680&&x<2070&&!roomMix){
  const mist=kingPalace.weather(x,s)*.91,light=1-darkness;
  cam.fog=[191,201,212].reduce((rgb,v,k)=>rgb|(Math.round(((cam.fog>>8*k)&255)*(1-mist)+v*light*mist)<<8*k),0)
 }
 if(mireMix){
  const v=1-mireMix;
  cam.fog=(((cam.fog&255)*v+(154-90*nightMix)*mireMix)|0)|
   (((cam.fog>>8&255)*v+(200-82*nightMix)*mireMix)<<8)|
   (((cam.fog>>16&255)*v+(153-58*nightMix)*mireMix)<<16)
 }
 // Inside the north-facing hall, only the chamber and its enclosing shell can be seen.
 const hallOnly=typeof kingPalace!=='undefined'&&kingPalace.enclosed();
 if(typeof caverns!=='undefined'&&caverns.deep()){
  cam.fog=0x191711;
  if(gpu)gpu.begin(yaw);else{pixels.fill(0xff1a1911);depth.fill(0);setHaze()}
  caverns.draw();if(!gpu)setHaze(true);return
 }
 if(hallOnly&&typeof gpu!=='undefined'&&gpu){gpu.begin(yaw);kingPalace.draw();return}
 if(typeof gpu!=='undefined'&&gpu){gpu.begin(yaw);if(typeof caverns!=='undefined')caverns.draw();if(!indoor||U<-.2&&viewS<=140&&Math.abs(viewX+332)<8&&x< -322&&x> -342){drawMountains();drawVillage(zoom,shoulder)}renderStructures(indoor);drawMovingScenery(indoor);drawMartviliResidents();return}
 // Reuse the static valley between curtain updates on software rendering.
 const flash=globalThis.weatherManager?.bolt||0;
 const skyRate=auroraStrength()?8:flash>.012?12:.45;
 let cacheable=mode==='play'?(!shower&&!player.speed&&!combat):!(typeof descent!=='undefined'&&descent);
 let view=cacheable?[W,H,paletteKey,flash>.012?Math.round(flash*32):0,opts.ao,viewX,viewS,yaw,cam.hz.toFixed(2),cam.y.toFixed(4),Math.round(darkness*100),zoom,(indoor?0:Math.floor(now*skyRate))].join():'';
 if(cacheable&&view===stillKey){pixels.set(staticColor);depth.set(staticDepth)}
 else{
 horizon(yaw);setHaze();
 // Fill depth with nearby walls before projecting hidden terrain and foliage.
 if(hallOnly)kingPalace.draw();
 else{
  if(typeof caverns!=='undefined')caverns.draw();
  renderStructures(indoor);
  if(!indoor||U<-.2&&viewS<=140&&Math.abs(viewX+332)<8&&x< -322&&x> -342)drawVillage(zoom,shoulder)
 }
 if(cacheable){
 if(!staticColor||staticColor.length!==pixels.length){staticColor=new Uint32Array(pixels.length);staticDepth=new Float32Array(pixels.length)}
 staticColor.set(pixels);staticDepth.set(depth)
 }
 stillKey=view
 }
 setHaze(true);drawMovingScenery(indoor);drawMartviliResidents()
}
function characterPass(cast,dt,show=null){
 if(globalThis.guardianChapter?.active||player?.guardian?.river)guardianChapter.draw(dt);
 const cameraHeight=cam.y;
 if(mode==='play'&&!gpu&&viewS>1100&&typeof polarBears!=='undefined'){
  for(const b of polarBears){
   const q=locationOf(b,viewRealm0);
   if(q.s<1||q.s>39||Math.abs(q.x)>q.s*W/(2*F)+2)continue;
   cam.y=cameraHeight-floorLevel(b.x,b.s);
   if(cam.y>0)shadow(q.x,q.s,.91,.95)
  }
  cam.y=cameraHeight
 }
 if(typeof gpu==='undefined'||!gpu)for(let a of cast)if(!a.hound&&a.root.visible){
 let q=locationOf(a,viewRealm1);cam.y=cameraHeight-floorLevel(a.x,a.s);
 if(q.s>.32&&cam.y>.02){
 if(a.roof||a.traverse||a.eagle||a.swimming||a.dive)continue;
 shadow(q.x,q.s,a.boss?1.62:a.mounted?.716:.552,a.mounted?1.7:.667);
 }}
 cam.y=cameraHeight;
 if(saba?.eagle)saba.eagle.poseReady=false;
 for(let a of cast)if(!a.hound&&a.root.visible&&(a!==player||locationOf(a,viewRealm2).s>1.18)){
  if(a.eagle?.phoenix&&phoenix.visible(a.eagle))continue;
  if(show)stageFade=a.campFade||0;
  if(a.nightBoss&&a.kind!=='devi'){blackthorn.pose(a,dt);continue}
  if(typeof headwaters!=='undefined'&&headwaters.drawActor(a))continue;
  animateFigure(a,dt)
 }
 if(mode==='play'&&typeof easternPass!=='undefined')easternPass.draw();
 if(show){stageFade=0;drawCampProps(show)}
 if(mode==='play'&&player.eagle){
  drawEagle(player);
  if(saba?.eagle)drawEagle(saba)
 }
 if(mode==='story'&&!player.mounted&&(
  typeof descent!=='undefined'&&descent||
  (typeof encounter!=='undefined'&&encounter?.tower||typeof film!=='undefined'&&film?.id===6)&&distance(horseState,player)<25&&locationOf(horseState,viewRealm2).s>.4
 ))drawParkedHorse(horseState);
 if(mode==='play'&&typeof chidaoba!=='undefined')chidaoba.animateCrowd();
 if(mode==='play'&&!player.bout&&!(typeof caverns!=='undefined'&&caverns.deep())){drawFleet();if(typeof satchel!=='undefined')satchel?.draw();drawLife(dt);if(typeof blackthorn!=='undefined')blackthorn.draw(dt);if(player?.spirit)drawThorns(player.spirit)}presentWorld('field');
 if(typeof caverns!=='undefined')caverns.overlay();
 if(mode==='play'&&typeof treasure!=='undefined'&&!concert&&!player.tavern&&!offshore&&!player.eagle)treasure.glow();
 if(mode==='play'&&typeof household!=='undefined')household.overlay();
 weather()
}
const frameCast=[],sparkProjection={};
function speakingNearby(p){
 for(let i=0;i<3;i++){
  const group=i===0?folk:i===1?visitors:crownPeople;
  for(let j=0;j<group.length;j++)if(group[j].talking>0&&distance(group[j],p)<4.5)return true
 }
 return false
}
// Follow the hoof clock between 60 Hz gait samples. Two beats per
// trot become a longer lift and a short landing kick at full gallop.
const saddleView={rise:0,sway:0,pitch:0};
function ridingCamera(p){
 const v=saddleView;
 v.rise=v.sway=v.pitch=0;
 if(!p.mounted||p.flight||p.launch||p.rear||p.speed<.45)return v;
 const speed=p.saddleSpeed??p.speed;
 const t=(p.ridePhase||0)+2*pi*p.speed*ambientDebt/horseStride(speed);
 const weight=seaSmooth((p.speed-.45)/5.85),fast=gallopBlend(speed);
 const trot=.72*weight*(1-fast),run=.72*weight*fast,g=t-2*pi*leadStart;
 v.rise=-.036*trot*cos(2*t-.32)+run*(.091*sin(g-.32)-.026*cos(3*g));
 v.sway=.022*trot*sin(t)+run*(.059*sin(g+.48)+.012*sin(2*g));
 v.pitch=.002*trot*sin(2*t)+run*(.004*cos(g)-.002*sin(3*g));
 return v
}
function paintWorld(dt){
 let p=player,z=combat?1:fieldZoom;
 let inside=inRoyalHall(p.x,p.s),zoom=(inside?3.1:p.mounted?5.58:4.28)*z+surge*(camp===3?3.12:1.8),shoulder=.404*z+surge*.48;
 let focus=!combat&&(fallenDriver(p)||nearbyElder(p)?.talk>0||
  speakingNearby(p));
 p.dialoguePan=(p.dialoguePan||0)+((focus?1:0)-(p.dialoguePan||0))*(1-Math.exp(-dt*5));
 if(Math.abs(p.dialoguePan-(focus?1:0))<.002)p.dialoguePan=focus?1:0;
 shoulder+=1.06*p.dialoguePan;
 let riding=p.launch?p.launch.riding:p.mountBlend??+p.mounted;
 let height=(inside?2.29:2.04+.64*riding)+surge*1.28+fieldHeight;
 height-=(1-z)*(1.03+.16*riding);
 if(!inside)zoom=(4.28+1.3*riding)*z+surge*(camp===3?3.12:1.8);
 if(p.roof?.kind==='mosini'||p.traverse?.kind==='ladder'){
  // Stay below the eaves, including when looking back out toward the sea.
  height=Math.min(height,1.84)
 }
 // Keep the smith's face above the subtitles while keeping free look.
 const smithTalking=focus&&!p.mounted&&folk.some(a=>a.gonioId===1&&a.talking>0&&distance(a,p)<4.5);
 p.smithPan=(p.smithPan||0)+(+smithTalking-(p.smithPan||0))*(1-Math.exp(-dt*5));
 height-=.49*p.smithPan;
 let cameraYaw=heading;
 p.anglingPan=(p.anglingPan||0)+((p.fishing||p.reeling?1:0)-(p.anglingPan||0))*(1-Math.exp(-dt*6));
 if(p.anglingPan<.001)p.anglingPan=0;
 shoulder+=.95*p.anglingPan;height+=.45*p.anglingPan;
 if(p.petPenguin||p.petCat){
  // Look past the cloak at hand height, without changing the player's heading.
  const w=strokeMix((p.petCat||p.petPenguin).stroke),a=-p.angle-heading-.98;
  cameraYaw+=Math.atan2(sin(a),cos(a))*w;
  shoulder+=(.39-shoulder)*w;
  height+=(1.32-height)*w;zoom+=(3.18-zoom)*w
 }
 // Widen over one shoulder while Saba feeds the cat. Leave mouse look
 // live and release the framing as soon as Ediseu walks away.
 const visit=typeof villageCats!=='undefined'?villageCats.active:null;
 const wanted=visit?.pan&&!visit.moved&&visit.phase!=='trail'?visit.pan:0;
 if(wanted||p.catPan){
  p.catPan=(p.catPan||0)+(wanted-(p.catPan||0))*(1-Math.exp(-dt*5));
  if(Math.abs(p.catPan)<.002)p.catPan=0;
  const w=Math.abs(p.catPan);
  shoulder+=1.1*p.catPan-shoulder*w;
  cameraYaw-=.53*p.catPan;
  height+=(1.87-height)*w;zoom+=(3.36-zoom)*w
 }
 if(p.bearView&&!p.eagle){
  const {w,side}=p.bearView;
  cameraYaw-=side*.49*w;shoulder+=(side*1.32-shoulder)*w;
  height+=.39*w;zoom+=.64*w;
  const pet=w*(p.bearView.pet||0);
  cameraYaw-=side*.72*pet;
  shoulder+=(side*.96-shoulder)*pet;
  height+=(1.63-height)*pet;zoom+=(3.65-zoom)*pet
 }
 if(p.launch){
  const f=p.launch.pan;
  cameraYaw+=p.launch.side*.68*f;zoom+=Math.max(5.25,8.64*F/H-5)*f;height+=.21*f;shoulder*=1-f
 }
 if(p.traverse?.kind==='hop')height-=.74*p.traverse.arc;
 if(p.launch?.y!=null)height-=.57*(p.launch.y-floorLevel(p.x,p.s));
 const cottage=inCottage(p,.38),igloo=typeof snowVillage!=='undefined'&&snowVillage.inside(p,.31);
 if(igloo||typeof highroad!=='undefined'&&highroad.inside(p.x,p.s,.5)){zoom=Math.min(zoom,2.45);shoulder=.29;height=1.61}
 if(cottage){
  const depth=cottage.d/2-(p.x-cottage.x)*cottage.dir;
  zoom=Math.min(zoom,4.24);
  shoulder=.25+.96*seaSmooth((depth-3.35)/1.6);
  height=clamp(height+.1,1.56,2.28)
 }
 const emeraldView=p.x>2221&&p.s<1040&&!p.eagle?seaSmooth((p.x-2221)/130)*seaSmooth((1040-p.s)/85):0;
 if(emeraldView&&!combat){zoom+=.84*emeraldView;shoulder+=.35*emeraldView}
 // Ease the gate roof into frame on the uphill approach. Looking away
 // or entering the arch restores the regular field camera.
 const gateView=typeof tsikhisdziri!=='undefined'&&!combat&&!p.eagle&&p.s>215&&p.s<238?
  seaSmooth((p.s-215)/8)*seaSmooth((238-p.s)/11)*seaSmooth((10-Math.abs(p.x+304))/6)*seaSmooth((cos(cameraYaw)-.66)/.31):0;
 zoom+=2.65*gateView;
 const nightView=!combat&&!p.eagle&&p.x>2221&&p.s>1040?
  seaSmooth((p.x-2221)/67)*seaSmooth((p.s-1040)/67):0;
 const winterView=typeof blackthorn==='undefined'||combat||p.eagle?0:blackthorn.crownMix(p.x,p.s)*seaSmooth((916-p.s)/33);
 zoom+=nightView*1.02+winterView*1.79;
 const ferryView=typeof kajiPass!=='undefined'&&kajiPass.hall(p)?seaSmooth((p.s-398)/7)*seaSmooth((414-p.s)/5)*seaSmooth((7-Math.abs(p.x-181))/4):0;
 zoom+=ferryView*1.72;shoulder+=ferryView*.87;height+=ferryView*.64;
 const rideView=ridingCamera(p);
 if(p.dive){
  const side=seaSmooth(p.dive.time/.85)*(1-seaSmooth((p.dive.u-.66)/.34));
  zoom+=(7.4-zoom)*side;shoulder*=1-side;
  height+=.94*side+.58*seaSmooth((p.dive.u-.84)/.16)
 }else [zoom,shoulder]=cameraBoom(p,cameraYaw,zoom,shoulder+rideView.sway,dt);
 let near=clamp((2.5-zoom)/1.5,0,1);
 // Let the player see the skyline on approach without taking over yaw.
 const courtView=typeof kingPalace!=='undefined'&&Math.abs(p.x-kingPalace.X)<52?
  seaSmooth((kingPalace.S-p.s-8)/22)*seaSmooth((p.s-kingPalace.S+147)/54)*seaSmooth((cos(cameraYaw)-.43)/.5):0;
 let hz=.36+(.108*nightView+.182*winterView)*(1-near)+.161*gateView+.059*emeraldView+.205*courtView-surge*.067+shake*(rand()-.5)-(fieldHeight+.22*near)*F/(zoom*H);
 height+=(1.6+.58*riding-height)*near+rideView.rise*(1-near);
 hz+=(rideView.pitch+.07*ferryView)*(1-near);
 if(p.dive)hz-=.025*seaSmooth((p.dive.u-.84)/.16);
 if(igloo)hz=clamp(.41-fieldHeight*F/(Math.max(zoom,1)*H),.16,.68);
 if(cottage)hz=clamp(hz,.19,.61);
 if(p.eagle)return paintFlight(p,dt,zoom,shoulder,height,hz);
 if(p.song!=null)return paintCampfire(p,concert,dt,zoom,shoulder,height,hz);
 if(p.freshWater&&!p.flight&&!p.mounted){
  const w=p.freshWater; height+=(w.level-floorLevel(p.x,p.s)-.51)*w.depth;hz-=.025*w.depth
 }
 if(p.bathing){
  const u=seaSmooth(p.bathing.time/1.3);height+=1.04*u;zoom+=.59*u;hz-=.25*u;shoulder*=1-u;cameraYaw+=1.17*u
 }
 if(p.farmView){
  if(p.speed>.03||p.mounted||Math.abs(cameraYaw-husbandry.visit.heading)>.04||fieldHeight||z!==1)p.farmLeaving=true;
  if(p.farmLeaving)p.farmView=Math.max(0,p.farmView-dt*1.36);
  const k=seaSmooth(p.farmView);
  height+=5.25*k;hz+=.06*k;zoom+=7.25*k
 }
 if(p.wildlifeView){
  const f=fieldWildlife.view(p,dt),bird=wildlifeVisit===fieldWildlife.visits.pheasants;
  zoom+=(.2-zoom)*f;shoulder*=1-f;height+=((bird?.46:1.08)-height)*f;
  hz+=((bird?.395:wildlifeVisit===fieldWildlife.visits.tur?.744:.396)-hz)*f
 }
 if(combat&&enemies[0]?.hound){zoom+=1.35;height+=.62;shoulder*=.62}
 frameWorld(p.x,p.s,cameraYaw,zoom,shoulder,height+ediseuHeight(p)-floorLevel(p.x,p.s),hz,.132+.868*shadeForest(p.s));
 const cast=frameCast;cast.length=0;cast.push(p);
 for(let i=0;i<enemies.length;i++)cast.push(enemies[i]);
 if(saba)cast.push(saba);
 if(typeof chidaoba!=='undefined')chidaoba.cast(cast);
 if(p.spirit)cast.push(p.spirit);
 const locals=nearbyFolk();
 for(let i=0;i<locals.length;i++)cast.push(locals[i]);
 if(inside){
  let n=1;
  for(let i=1;i<cast.length;i++)if(inRoyalHall(cast[i].x,cast[i].s))cast[n++]=cast[i];
  cast.length=n
 }
 characterPass(cast,dt);
 if(p.spirit)queenGlow(p.spirit);
 for(let o of burst){
 const pt=project(o,o.y,sparkProjection);if(pt.d<=0)continue;
 ctx.strokeStyle='#ffce62';ctx.beginPath();ctx.moveTo(pt.x,pt.y);ctx.lineTo(pt.x+o.vx*3,pt.y-o.v*3);ctx.stroke()
 }
 if(saba&&shot&&shot.life>0){
 let a=project(saba,saba.mounted?2.29:1.46,arrowStart),b=project(shot.target,2.7,arrowEnd);
 if(a.d>0&&b.d>0){let t=clamp(1-shot.life/.26,0,1);ctx.strokeStyle='#fff6b7';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a.x+(b.x-a.x)*t*.8,a.y+(b.y-a.y)*t*.8);ctx.lineTo(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);ctx.stroke()}
 }}
const arrowStart={},arrowEnd={},cinemaCast=[],sceneStops=[4,55,195,374,374,374,516,518,666];
const castIndex={25:0,28:1,29:2},inspectSpeeds=[0,1.91,0,6.1,5.21,12.3,0];
function cinema(dt){
 const cast=cinemaCast;cast.length=1;
 let inspect=mode==='inspect',intro=mode==='title',scene=mode==='story'?sceneID:0;
 let d=studioTime+=dt,hero=studioHero,x=0,s=4,yaw=.08,face=.54,zoom=2.45,side=-.211*W/F*zoom,eye=1.31,sky=.417;
 if(inspect){
 if(studioSpin)inspectYaw+=dt*.38;
 inspectYaw+=((keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0))*dt*1.9;
 face=inspectYaw;zoom=2.63*inspectZoom*Math.min(1,F/H);side=0;
 eye=1.18+inspectTilt+.77*(1-Math.min(1,inspectZoom))/.64;
 sky=.477-(.17+inspectTilt)*F/(H*zoom);yaw=.02
 }else if(intro){
 zoom=W/H<.97?2.22:1.81;side=W/H<.97?-.09:-.232*W/F*zoom;eye=1.455;sky=.463;face=-.486+.162*sin(d*.51);
 }else{
 if(scene>10){s=player?.s??66;x=player?.x??-103}else{s=sceneStops[scene]??4;x=pathX(s)}
 side=0;eye=1.48;sky=.415;zoom=2.39;face=-.39;
 if(scene>=20){
  let spot=scene>=25?frostGoals[scene-25]:winterGoals[scene-20];x=spot.x;s=spot.s;
  hero=(scene===20||scene===22||scene===24)?storyFriend:studioHero;
  face=.18;eye=1.43;sky=.406;zoom=1.74;yaw=scene===24?-.97:-.34;face=-yaw+.09;
  if(scene>=25){
   let npc=crownPeople[castIndex[scene]];
   if(npc)streamVisitor(npc);
   hero=npc&&citizenReady(npc)?(npc.studio??={...npc,root:{visible:true},arrival:now-5}):((scene===26||scene===30||scene===32)?storyFriend:studioHero);
   zoom=2.05;eye=1.53
  }
 }
 if(scene===3||scene===4||scene===5||scene===8){
 let close=scene===5?1:scene===4?-1:0;
 zoom=close?1.93:3.34;eye=1.4;side=close*.75;
 cast[1]=storyFriend;storyFriend.x=x+.77;storyFriend.s=s+.11;storyFriend.angle=pi-.61;x-=.75;face=.62
 }
 if(scene===12||scene===17){hero=storyFriend;}
 if(scene===11||scene===16){hero=storyRoyal;x=royalSeat.x;s=royalSeat.s;zoom=3.35;eye=1.12;face=0;yaw=scene===11?.115:-.115;side=0;sky=.483}
 if(scene===6||scene===7){hero=storyOgre;face=.21;zoom=5.57;sky=.47;eye=2.052}
 }
 cast[0]=hero;
 hero.x=x;hero.s=s;hero.angle=face-pi;hero.mounted=inspect&&(studioAction===3||studioAction===5);
 hero.attack=0;hero.speed=inspect?inspectSpeeds[studioAction]:0;
 if(hero===studioHero){
  const sword=inspect&&studioAction===2;
  hero.unarmed=inspect&&studioAction===6;hero.fistReady=hero.unarmed?1:0;
  hero.stow=.64;
  if(sword||hero.unarmed){
   const moves=sword?swordMoves:fistMoves,slot=sword?.86:.63,elapsed=d%slot;
   hero.combo=Math.floor(d/slot)%moves.length;
   hero.cutDuration=moves[hero.combo][0];hero.attack=Math.max(0,hero.cutDuration-elapsed);
   if(sword)hero.stow=d<.165?drawBlade(d):0;
   zoom*=sword?1.37:1.12
  }
 }
 if(inspect&&(studioAction===3||studioAction===5)){zoom*=1.81;eye+=.418}

 frameWorld(cast.length===2?x+.75:x,s,yaw,zoom,side,eye,sky,intro?.39:inspect?.26:.19+.797*shadeForest(s));
 characterPass(cast,dt)
}

const cameraObstacles=[],boomResult=[0,0];
let scanX=0,scanS=0,scanRange=-1,scanWalls=-1,scanScenery=-1;
// Reuse a padded set of nearby candidates. Recheck current position,
// dimensions, open doors and roof exclusions every frame.
function cameraCandidates(x,s,reach){
 if(Math.max(Math.abs(x-scanX),Math.abs(s-scanS))+reach>scanRange||
    barriers.length!==scanWalls||scenery.length!==scanScenery){
  scanX=x;scanS=s;scanRange=reach+2;scanWalls=barriers.length;scanScenery=scenery.length;
  obstaclesNear(x,s,scanRange,cameraObstacles)
 }
 return cameraObstacles
}
let cameraBounds=new Float64Array(4*128);
const riverCameraWalls=[];
function cameraBlocked(x,s,count){
 if(x>worldEdge.maxX||s<worldEdge.minS||s>worldEdge.maxS||
   canyonWeight(s)>.7&&Math.abs(x-riverX(s))<19.2)return true;
 // A rotated cottage's broad-phase box also encloses the open porch.
 for(const o of riverCameraWalls){
  const dx=x-o.x,ds=s-o.s;
  if(Math.abs(o.c*dx+o.v*ds)<o.halfW+.23&&Math.abs(o.v*dx-o.c*ds)<o.halfD+.23)return true
 }
 const b=cameraBounds;
 for(let j=0;j<count;j+=4){
  const dx=x-b[j],ds=s-b[j+1];
  if(b[j+3]<0?dx*dx+ds*ds<b[j+2]:Math.abs(dx)<b[j+2]&&Math.abs(ds)<b[j+3])return true
 }
 return false
}
function cameraBoom(p,heading,zoom,side,dt){
 let x=side*cos(heading)-zoom*sin(heading),s=-zoom*cos(heading)-side*sin(heading),n=Math.ceil(zoom/.105);
 const baseY=ediseuHeight(p),reach=zoom+1,obs=cameraCandidates(p.x,p.s,reach);
 if(obs.length*4>cameraBounds.length)cameraBounds=new Float64Array(obs.length*8);
 let kept=0;
 riverCameraWalls.length=0;
 for(let k=0;k<obs.length;k++){
  const o=obs[k],part=o.part;
  if(part&&part!=='wall'&&part!=='jamb'&&part!=='leaf'&&part!=='hearth')continue;
  if(o.hit&&!(o.h>1.5))continue;
  if(Math.abs(o.x-p.x)>=reach+(o.hit||o.w*.5)||Math.abs(o.s-p.s)>=reach+(o.hit||o.d*.5))continue;
  if(o.roof&&(!(o.roof.top>baseY+1.23)||o.roof===p.traverse?.to||o.roof===p.traverse?.deck))continue;
  if(o.riverhouse||(o.emerald||o.tsikhisdziri)&&o.obb){if(o.h>1.2)riverCameraWalls.push(o);continue}
  cameraBounds[kept++]=o.x;cameraBounds[kept++]=o.s;
  cameraBounds[kept++]=o.hit?(.29+o.hit)**2:o.w*.5+.29;
  cameraBounds[kept++]=o.hit?-1:o.d*.5+.29
 }
 // At a cottage wall the old minimum boom put the lens beyond the plaster.
 const minimum=(typeof highroad!=="undefined"&&highroad.inside(p.x,p.s,.46)||inCottage(p,.45)||typeof snowVillage!=="undefined"&&snowVillage.inside(p,.4))?.145/Math.hypot(zoom,side):.16;
 const mountain=p.s>810&&p.s<1040&&p.x<65&&p.x> -280;
 let stop=1;
 for(let i=1;i<=n;i++){
  let u=i/n,X=p.x+u*x,S=p.s+u*s;
  if(cameraBlocked(X,S,kept)||floorLevel(X,S)>baseY+1.47){
   let lo=(i-1)/n,hi=u;
   if(mountain)for(let j=0;j<4;j++){
    const t=(lo+hi)*.5,A=p.x+x*t,B=p.s+s*t;
    if(cameraBlocked(A,B,kept)||floorLevel(A,B)>baseY+1.47)hi=t;else lo=t
   }
   stop=Math.max(minimum,lo);break
  }
 }
 let ratio=p.cameraRatio=Math.min(stop,clamp((p.cameraRatio??1)+Math.max(.001,dt)*(mountain?1.23:1.95),minimum,1));
 boomResult[0]=zoom*ratio;boomResult[1]=side*ratio;return boomResult
}

let mireMix=0,cpuExposure=1,paletteKey='',nightMix=0,woodsMix=0,roomMix=0,rainMix=0,caveMix=0,coastMix=0;
function exposure(x,s){
 let indoor=!player?.eagle&&(inRoyalHall(x,s)||typeof kingPalace!=='undefined'&&kingPalace.inside(x,s)||typeof highroad!=="undefined"&&highroad.inside(x,s)||inCottage(player)||typeof snowVillage!=="undefined"&&snowVillage.inside(player));
 nightMix=clamp((.54-dayLight)/.43,0,1);
 mireMix=player?.eagle?0:seaSmooth((mireDepth(x,s)+5)/14);
 woodsMix=Math.max(.94*mireMix,indoor?0:shadeForest(s)*clamp(1-Math.abs(x-pathX(s))/193,0,1));
 coastMix=clamp(1-(x-shoreX(s))/65,0,1);
 roomMix=indoor?1:0;
 caveMix=player?.eagle?0:typeof caverns!=='undefined'?caverns.mix(x,s):clamp((17-Math.abs(s-430))/5,0,1)*clamp((6-Math.abs(x-157))/2,0,1);
 rainMix=(indoor?0:1-caveMix)*(globalThis.weatherManager?.rain||0);
 let light=[.84,1,1.17,1.32][opts.brightness]*(combat?1+.11*nightMix:1);
 let cinema=opts.cinema;
 let key=[light.toFixed(2),cinema,roomMix,...[mireMix,woodsMix,caveMix,coastMix,nightMix,rainMix].map(a=>Math.round(a*18))].join('/');
 if(key===paletteKey)return;paletteKey=key;
 let b=cinema?light*(1.075-.125*woodsMix+.125*nightMix-.07*rainMix-.23*caveMix+.044*roomMix):light;
 if(!gpu){cpuExposure=b; $('stage').style.filter='none';return}
 cpuExposure=1;
 $('stage').style.filter='brightness('+b.toFixed(2)+')'+(cinema?' contrast('+(1.076-.035*nightMix).toFixed(2)+') saturate('+(1.02+.11*coastMix-.11*woodsMix).toFixed(2)+')':'')
}
function atmosphere(){
 if(!opts.cinema)return;
 let k=woodsMix*(1-rainMix),moon=nightMix;
 ctx.save();
 if(roomMix){ctx.fillStyle='rgba(220,122,43,.053)';ctx.fillRect(0,0,W,H)}
 else{
  ctx.fillStyle='rgba(9,40,50,'+(.105*woodsMix+.11*caveMix+.036*moon)+')';ctx.fillRect(0,0,W,H);
  if(k>.19&&caveMix<.2){
   ctx.globalCompositeOperation='screen';
   for(let i=0;i<5;i++){
    let x=(.32+.124*i+.123*sin(now*.043-heading+i*.62))*W;
    let g=ctx.createLinearGradient(x,0,x-.28*H,.78*H);
    g.addColorStop(0,moon>.46?'#82bbcd':'#eee9c2');g.addColorStop(1,'transparent');
    ctx.globalAlpha=(i===2?.08:.041)*k;ctx.fillStyle=g;ctx.beginPath();
    ctx.moveTo(x,0);ctx.lineTo(x+.016*W,0);ctx.lineTo(x-.28*H+.11*W,.81*H);ctx.lineTo(x-.34*H,.81*H);ctx.fill()
   }
  }
 }
 ctx.restore()
}
