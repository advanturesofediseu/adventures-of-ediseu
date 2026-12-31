const viewRegions0={}, viewRegions1={}, viewRegions2={}, viewRegions3={}, viewRegions4={}, viewRegions5={}, viewRegions6={}, viewRegions7={}, viewRegions8={};
// Expansion regions preserve all existing campaign coordinates and checkpoint keys.
const LIMITS={minX:-416,maxX:304,minS:-48,maxS:1040};
const landmarks=[
 {id:'marsh',x:-207,s:498,en:'Tkashmafa’s Mire',ka:'ტყაშმაფას ჭაობი'},
 {id:'crown',x:-65,s:939,en:'Highland Crown',ka:'მთის გვირგვინი'},
 {id:'frozen',x:-130,s:849,en:'White Pass',ka:'თეთრი უღელტეხილი'},
 {id:'shrine',x:32,s:950,en:'Chain shrine',ka:'ჯაჭვის სალოცავი'},
 {id:'enguri',x:-187,s:783,en:'Kingdom of Enguri',ka:'ენგურის სამეფო'},
 {id:'ushguli',x:-31,s:769,en:'Ushguli Road',ka:'უშგულის გზა'},
 {id:'hall',x:1872,s:616,en:'Throne Hall · Sector 3',ka:'ტახტის დარბაზი · სექტორი 3'},
 {id:'ram',x:-346.1,s:99,en:"McLaren’s Pub",ka:"მაკლარენის პაბი"},
 {id:'gonio',x:-288,s:108,en:'Gonio Fortress',ka:'გონიოს ციხე'},
 {id:'martvili',x:99,s:390,en:'Martvili Canyon',ka:'მარტვილის კანიონი'},
 {id:'cave',x:157,s:430,en:'Whispering Cave',ka:'ჩურჩულის მღვიმე'},
 {id:'coast',x:-307,s:341,en:'Black Sea',ka:'შავი ზღვა'}
];
// The protected eastern inlet widens into the sea at both ends of the fort.
const shoreX=s=>{
 const k=seaSmooth((132-Math.abs(s-108))/46);
 return (-335+15*Math.sin(s*.019)+8*Math.sin(s*.047))*(1-k)+(-253+1.5*Math.sin((s-108)*.056))*k
};
// Reach inland from the existing swim line. Leave the inlet crossings,
// the hillfort foundations and the fishing village room to meet the shore.
function strandWidth(s){
 const open=21+2.7*sin(.071*s)+1.4*sin(.177*s+.7);
 const cove=1-seaSmooth((Math.abs(s-108)-6)/17);
 const village=seaSmooth((s-296)/13)*seaSmooth((381-s)/12);
 return (open-(open-14)*village)*(1-.78*cove)
}
function gonioDeck(x,s){
 if(s<46||s>170||x< -400||x> -244)return false;
 return Math.abs(x+332)<=47&&Math.abs(s-108)<=62||Math.abs(s-108)<4.55&&x>=-286||Math.abs(s-108)<3.01&&x<=-377
}
function gonioHeight(x,s,h){
 if(x> -179||s<8||s>208)return h;
 const edge=Math.max(Math.abs(x+332)-44,Math.abs(s-108)-59);
 if(edge<4)return 1.4-6*seaSmooth(edge/4);
 const coast=seaSmooth((x+254)/6)*seaSmooth((-179-x)/48)*seaSmooth((50-Math.abs(s-108))/41);
 // Only the bridge needs a raised landing at the water. Blend the
 // rest of the apron back into the beach before reaching the surf.
 const apron=1-seaSmooth((Math.abs(s-108)-6)/17)*seaSmooth((21-(x-shoreX(s)))/11);
 return h+(1.4-h)*coast*apron
}
function canyonWeight(s){return clamp((s-320)/26,0,1)*clamp((474-s)/28,0,1)}
function fortWeight(x,s){return clamp(1-Math.max(Math.abs(x+332)-44,Math.abs(s-108)-59,0)/9,0,1)}
function revisedHeight(x,s,base){
 // Terraced limestone gorge cuts through the east bank; footpath stays on the east rim.
 let k=canyonWeight(s),b=Math.abs(x-riverX(s)),ledge=clamp((b-8)/10,0,1);
 let gorge=-7.7+ledge*21+clamp((b-20)/22,0,1)*4+2.3*sin(s*.063+x*.08)*ledge;
 base=base*(1-k*clamp(1-(b-23)/48,0,1))+gorge*k*clamp(1-(b-23)/48,0,1);

 let cave=clamp(1-Math.max(Math.abs(x-157)-6,Math.abs(s-430)-18,0)/8,0,1);base=base*(1-cave)+15.1*cave;
 let sea=x-shoreX(s),blend=clamp((sea-4)/80,0,1);if(sea<104)base-=Math.max(0,base-15-5*sin(s*.04)-Math.max(0,sea-60)*.7)*(1-seaSmooth((sea-65)/39));
 // The sea is a horizontal mesh; the walkable beach slopes up into forest.
 let beach=-2.2+sea*.19+.35*sin(s*.1+x*.14)*clamp(sea/7,0,1);
 if(sea<0)beach=-2.2+Math.max(-1.95,sea*.51);
 let y=base*blend+beach*(1-blend);
 if(sea>0&&sea<46&&s>-48&&s<649){
  // Broad shallow foreshore, then a rolling bank beneath the first trees.
  // Blend back gradually and leave room under the Gonio bridge landing.
  const width=strandWidth(s),ramp=seaSmooth((sea-width*.64)/20);
  const strength=(1-ramp)*seaSmooth((Math.abs(s-108)-6)/17)*seaSmooth((649-s)/22)
    *seaSmooth((s+48)/14);
  const berm=.125*sin(.54*sea+.083*s)+.071*sin(.31*s+.26*sea);
  const sand=seaY+.088*sea+berm*seaSmooth(sea/6);
  y+=(sand-y)*strength
 }
 return gonioHeight(x,s,y);
}
// LIMITS remains the original campaign grid. Additional land is nine
// average mainland widths, independent of the new western sea boundary.
const worldEdge={minX:-1136,minS:-48,maxX:2860,maxS:2128};
const islands=[
 {x:-663,s:121,r:111,seed:2.8,en:'Sunbird Isle',ka:'მზის ჩიტის კუნძული'},
 {x:-924,s:569,r:113,seed:.4,en:'Amber Cay',ka:'ქარვის კუნძული'},
 {x:-625,s:905,r:110,seed:1.71,en:'Palm Isle',ka:'პალმების კუნძული'}
];
function sector(x,s){
 if(x<shoreX(s))return 0;
 return (s>1040?5:0)+(x<=304?0:Math.min(4,Math.ceil((x-304)/639)))
}
function isleAt(x,s){
 if(x> -460)return null;
 for(const a of islands)if(Math.abs(a.x-x)<158&&Math.abs(a.s-s)<158)return a;
 return null
}
function reef(a,x,s){
 const theta=Math.atan2(s-a.s,x-a.x);
 return a.r+8*sin(3*theta+a.seed)+5*cos(5*theta-2*a.seed)+2*sin(9*theta)-Math.hypot(x-a.x,s-a.s)
}
function dryDistance(x,s){
 if(gonioDeck(x,s))return 9;
 const a=isleAt(x,s);return a?reef(a,x,s):x-shoreX(s)
}
function isSea(x,s){return dryDistance(x,s)<2}
// Sector 5. Shoreline, rendered surface, fish and map share one footprint.
// Ellipse radii in metres. The last value selects the bear's home bank.
const polarLakes=[
 [139,1316,32,23,3.5],[-171,1344,30,39,2.3],[23,1452,37,26,3.3],
 [195,1577,33,42,4.35],[-212,1642,34,24,2.8],[-43,1779,45,31,3.7],
 [154,1924,40,28,4.2],[-152,2016,38,36,2.5]
].map(([x,s,w,h,bank],i)=>({x,s,w,h,bank,i,y:12+3*Math.sin(i*4.3)}));
function polarMix(x,s){
 if(s<=991||x>=371||x< -418)return 0;
 const drift=sin(.048*s+.025*x)*5+cos(.115*x-.067*s)*2;
 return seaSmooth((s-997+drift)/36)*seaSmooth((364-x+drift)/53)*seaSmooth((x-shoreX(s)+42)/39)
}
function iceRim(l,a){
 return 1+.09*sin(3*a+l.i)+.056*cos(5*a-l.i)+.03*sin(8*a+l.i*2)
}
function lakeRadius(l,x,s){
 const u=(x-l.x)/l.w,v=(s-l.s)/l.h;
 return Math.sqrt(u*u+v*v)/iceRim(l,Math.atan2(u,v))
}
function polarPool(x,s){
 if(s<1220||s>2075||x< -266||x>245)return null;
 return polarLakes.find(l=>Math.abs(l.s-s)<55&&Math.abs(l.x-x)<56&&lakeRadius(l,x,s)<1.04&&floorLevel(x,s)<l.y)
}
function polarBed(x,s,base,bank){
 // Low wind-carved shelves and two broken mountain chains around the
 // fishing grounds. Blend back into the original pass and coastal shelf.
 const mix=polarMix(x,s)*seaSmooth((s-1136)/106)*bank;
 if(!mix)return base;
 const edge=seaSmooth((Math.abs(x+12+29*sin(s*.017))-164)/132);
 const ridge=1-Math.abs(sin(.022*s+.014*x+.61*sin(.031*x+.012*s)));
 const fold=1-Math.abs(sin(.034*x-.023*s+sin(.021*x+.033*s)));
 const drift=1.38*sin(.082*x+.036*s+1.2*sin(.031*s))+.35*cos(.116*x+.146*s);
 let y=base+drift+mountainRise*(fold*fold*(8+10*ridge)+edge*(14+61*ridge**2+16*fold));
 for(const l of polarLakes){
  if(Math.abs(s-l.s)>122||Math.abs(x-l.x)>122)continue;
  const r=lakeRadius(l,x,s);
  if(r>2.23)continue;
  // The shallow shelves are traversable. Keep the lake bed continuous
  // with the four-metre terrain samples used for footprints and hooves.
  const bed=l.y-.58+1.26*seaSmooth((r-.79)/.39)+.12*drift*seaSmooth((r-1)/.35);
  y=bed+(y-bed)*seaSmooth((r-1.24)/.99)
 }
 // Level compact banks beneath the new homes, easing out before the water.
 if(s>1766&&s<1791&&x>3&&x<27){
  y+=(polarLakes[5].y+.65-y)*seaSmooth((11.8-Math.hypot(x-14.81,s-1778.67))/5)
 }else if(s>1954&&s<1973&&x>154&&x<187){
  y+=(polarLakes[6].y+.96-y)*seaSmooth((10-Math.hypot(Math.abs(x-170.5)-5.9,s-1962.05))/4.5)*seaSmooth((s-1954)/3)
 }
 return base+(y-base)*mix
}
function newHeight(x,s){
 if(x< -448){
  const a=isleAt(x,s);
  if(!a)return seaY-2;
  const d=reef(a,x,s);
  return seaY+clamp(d*.21,-2,2.7)+seaSmooth((d-7)/86)*(13+3.1*sin(.096*x+.3*a.seed)+1.9*cos(.113*s)+sin(.176*x+.13*s))
 }
 const east=Math.max(0,x-304),north=Math.max(0,s-1040),edge=Math.hypot(east,north);
 const base=12+3.1*sin(.022*x+.013*s)+2*cos(.043*s-.012*x)+.56*sin(.076*x+.094*s)+.19*sin(.23*s-.16*x);
 const sea=x-shoreX(s);
 const bank=seaSmooth((sea-6)/72);
 const lowland=(seaY+clamp(sea*.19,-2,4))*(1-bank)+base*bank;
 const plains=s>1136&&x<371?polarBed(x,s,lowland,bank):lowland;
 if(edge>=254)return plains;
 // Bend the spurs away from the passes. Blend their directions through the
 // northeast corner instead of changing the ridge axis on a single row.
 const k=seaSmooth(edge/254),rise=seaSmooth(edge/100);
 const X=Math.min(304,x+rise*17*sin(s*.027+x*.021)*seaSmooth(north/80));
 const S=Math.min(1040,s+rise*13*cos(x*.029+s*.02)*seaSmooth(east/80));
 let inherited=altitude(X,S);
 // Let the narrow crags open into a broad saddle rather than stretching
 // the last cross-section of the pass for a quarter kilometre.
 if(north>0&&X<100){
  const crest=seaSmooth((X+302)/86)*seaSmooth((105-X)/89);
  const relief=1-Math.abs(sin(.035*X+.018*north+.57*sin(X*.051-.021*north)));
  const spur=60+mountainRise*crest*(43+49*relief+9*sin(.051*X+.039*north)+5*cos(.118*X-.074*north));
  inherited+=(spur-inherited)*seaSmooth(north/67)*seaSmooth((100-X)/64)*bank
 }
 const n=(north/edge)**2;
 const folds=a=>13+36*sin(.013*a+.004*edge)**2+10*cos(.053*a+.018*edge)+5*sin(.089*a+.049*edge);
 const ridge=mountainRise*sin(pi*edge/254)**2*(n*folds(x)+(1-n)*folds(s));
 return plains+(inherited-plains)*(1-k)*(1-seaSmooth(north/28)*(1-bank))+ridge*bank
}
function upperGonio(x,s){
 x+=228;s-=41;
 return x> -125.1&&x< -95.5&&s<107.92&&(s>=102.65||x< -121.68&&s>101)
}
function closedGonio(x,s){return inRoyalHall(x,s)||Math.abs(x+332)<9.5&&s>121.7&&s<=130.45}
function inRoyalHall(x,s){return Math.abs(x+332)<23.45&&s>130.45&&s<143.65||upperGonio(x,s)}
// Bound the bog by the two old roads. The raised east-west causeway
// splits the pools and provides a safe crossing even on the coast quest.
const marshLevel=4.4;
function mireDepth(x,s){
 if(x< -342||x> -77||s<146||s>733)return -60;
 // Keep the two pools and their raised crossing. Allow for road clipping
 // when sizing the ellipse to five percent of the world.
 const dx=(x+202+7*sin(.036*s))/79.1,ds=(s-453)/165;
 const edge=80*(1-Math.sqrt(dx*dx+ds*ds))+4.7*sin(x*.098+s*.064)+3.2*sin(x*.153-s*.107);
 return Math.min(edge,x-coastalRoad(s)-8,western(s)-x-10,Math.abs(s-344)-6.2,-113-x,692-s)
}
function mireBed(x,s,h){
 const depth=mireDepth(x,s);
 if(depth<=0)return h;
 const bank=.23*sin(.16*x+.09*s)+.19*sin(.27*s-.08*x)+.13*cos(.38*x+.32*s)+.09*sin(.78*s+.53*x);
 const bed=marshLevel-.074+bank+.085*cos(.94*x-.28*s)+.56*(1-seaSmooth((depth-13)/9));
 return h+(bed-h)*seaSmooth(depth/16)
}
const mireRows=[];
function markMire(c,full,p){
 if(!full&&(p.x> -15||p.x< -390||p.s<180||p.s>720))return;
 if(!mireRows.length)for(let s=170;s<698;s+=2){
  let start=null;
  for(let x=-336;x<=-100;x+=2){
   if(mireDepth(x,s)>0){if(start===null)start=x}
   else if(start!==null){mireRows.push([start,s,x-start]);start=null}
  }
 }
 c.beginPath();
 for(let [x,s,w] of mireRows)if(full||Math.abs(p.s-s)<61)c.rect(x-1,s-1,w,2.1);
 c.fillStyle='#73aa78a1';c.fill()
}
function regionName(x,s){
 if(typeof caverns!=='undefined'&&caverns.at(x,s))return caverns.label(x,s);
 const a=isleAt(x,s);
 if(a&&reef(a,x,s)>=0)return L(a.en,a.ka);
 const n=sector(x,s);
 if((n===1||n===8)&&typeof wildlands!=='undefined'){
  for(const site of wildlands.names){
   const radius=site.id==='twins'?51:site.id==='oasis'?52:site.id==='sunscorch'?82:38;
   if((site.x-x)**2+(site.s-s)**2<radius*radius)return L(site.en,site.ka)
  }
 }
 if(n===9&&typeof blackthorn!=='undefined'){
  for(const a of blackthorn.pins)if(Math.hypot(a.x-x,a.s-s)<40)return L(a.en,a.ka);
  return L('Sector 9 · Blackthorn Hollow','სექტორი 9 · ეკლიანი ხეობა')
 }
 if(n===4&&typeof emerald!=='undefined'){
  for(const a of emerald.pins.slice(1))if(Math.hypot(a.x-x,a.s-s)<(a.id==='walnut'?16:38))return L(a.en,a.ka);
  return L('Sector 4 · Emerald Valley','სექტორი 4 · ზურმუხტის ხეობა')
 }
 if(n===6&&Math.hypot((x-724)/181,(s-1580)/411)<1)return L('Sector 6 · Grand Bazaar','სექტორი 6 · დიდი ბაზარი');
 if(n===3&&typeof highroad!=='undefined'){
  for(const t of highroad.towns)if(Math.hypot(x-t.x,s-t.s)<t.span+4)return L(t.en,t.ka)
 }
 if(n===3&&typeof kingPalace!=='undefined'&&Math.hypot(x-kingPalace.X,s-kingPalace.S)<115)return L(kingPalace.pin.en,kingPalace.pin.ka);
 if(n===2&&typeof riverfolk!=='undefined'&&Math.hypot(x-riverfolk.X,s-riverfolk.S)<116)return L(riverfolk.pin.en,riverfolk.pin.ka);
 if(n===1)return Math.hypot(x-748,s-812)<54?L('Salkhino Keep','სალხინოს ციხე'):L('Elderspire Valleys','ელდერსპაირის ხეობები');
 if(n===8)return L('Sector 8 · Two Rivers','სექტორი 8 · ორი მდინარე');
 if(n===5)return L('Sector 5 · Arctic Lakes','სექტორი 5 · არქტიკული ტბები');if(n)return L('Sector ','სექტორი ')+n;
 if(mireDepth(x,s)>0)return L('Tkashmafa’s Mire','ტყაშმაფას ჭაობი');
 if(inRoyalHall(x,s))return royalZone(x,s);
 if(typeof tsikhisdziri!=='undefined'&&tsikhisdziri.inside(x,s))return L(tsikhisdziri.pin.en,tsikhisdziri.pin.ka);
 if(gonioDeck(x,s))return L('Gonio Fortress','გონიოს ციხე');
 if(x<shoreX(s)+8)return L('Black Sea Coast','შავი ზღვის სანაპირო');
 if(s>841&&s<906&&x> -79&&x< -24)return L('Highland Crown','მთის გვირგვინი');
 if(s>817)return s<862?L('White Pass','თეთრი უღელტეხილი'):s<905?L('Lake of the Tur','ჯიხვების ტბა'):x< -32?L('Highland Crown','მთის გვირგვინი'):L('Amirani’s vault','ამირანის მღვიმე');
 if(s>=751&&s<=815&&x< -137&&x> -224)return L('Kingdom of Enguri','ენგურის სამეფო');
 if(winterMix(x,s)>.6)return L('Upper Svaneti','ზემო სვანეთი');
 if(inRoyalHall(x,s))return royalZone(x,s);
 if(x<shoreX(s)+48)return L('Black Sea Coast','შავი ზღვის სანაპირო');
 if(fortWeight(x,s)>.65)return L('Gonio Fortress','გონიოს ციხე');
 if(s>410&&s<451&&Math.abs(x-157)<9)return L('Whispering Cave','ჩურჩულის მღვიმე');
 if(canyonWeight(s)>.45&&Math.abs(x-riverX(s))<53)return L('Martvili Canyon','მარტვილის კანიონი');
 return null
}
const structures=[],barriers=[],folk=[],wild=[],distant=[],seaTiles=[];
const mossBark=ink('colchis',12,12,610,612,0,0x798c65);
const limestone=ink('colchis',15,648,610,1233,.025,0xb7b5a3);
const masonry=ink('rubbleWall',-.5,-.5,511.5,511.5,.018,0xd7d0c2);
const roofDark=ink('grove',556,514,685,541,0,0x857c76);
function regionSolid(g,n,mat,x,y,z,w,h,d){
 return block3(g,n,mat,x,y,z,w,h,d)
}
function putStructure(g,x,s,rot=0,y=null,r=16){
 g.position.set(x,y??altitude(x,s),-s);g.rotation.y=rot;g.updateMatrixWorld();
 structures.push({g,x,s,r})
}
function boundary(x,s,w,d,h){barriers.push({x,s,w,d,h})}
// Gonio. All three levels share the world collision grid. Keep the royal
// axis and the previous wing landings stable for saved games and followers.
atlasSize['colchis-stone']=[1254,1254];
const ashlar=ink('rubbleWall',-.5,-.5,511.5,511.5,.036,0xdee4ea),
 stagSilk=ink('colchis-stone',632,6,1247,622,.14),
 ramStone=ink('colchis-stone',631,631,1248,1248,.31),
 oakGate=ink('colchis-stone',5,633,622,1248,.16),
 coping=ink('colchis-stone',158,98,318,171,.05,0xd2c8bb),
 grape=ink('colchis-stone',645,13,710,606,.22),
 darkTile=ink('colchis-stone',8,5,616,613,.06,0x655f65);
oakGate.coat=1;ramStone.coat=1;coping.cutStone=limestone.cutStone=darkTile.cutStone=true;
// Tile stone at a roughly consistent scale even on the long curtain walls.
function courses(g,n,x,y,z,w,h,d,taper=1,mat=ashlar){
 const root=joint(g,n,x,y,z),rows=Math.max(1,Math.round(h/4));
 for(let k=0;k<4;k++){
  const face=joint(root,n);face.rotation.y=k*pi/2;
  const a=k%2?d:w,b=k%2?w:d,cols=Math.max(1,Math.round(a/4.3));
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   grid(face,n,mat,1,1,(u,v)=>{
    const f=(j+v)/rows,t=taper+(1-taper)*f;
    return [a*((i+u)/cols-.5)*t,h*(.5-f),b*.5*t,(i+j)%2?1-u:u,v]
   })
  }
 }
 grid(root,n,coping,1,1,(u,v)=>[(u-.5)*w*taper,h*.5,(v-.5)*d*taper]);
 return root
}
function stagStandard(g,x,top,z,w,h){
 const p=joint(g,'Stag standard',x,top,z);
 block3(p,'Bronze rail',bronze,0,.05,0,w+.44,.105,.14);
 for(let side of [-1,1])button3(p,'Finial',gold,side*(w*.5+.2),.05,0,.115);
 grid(p,'Woven stag',stagSilk,14,7,(u,v)=>[(u-.5)*w,-h*v-.1*sin(pi*u)*v,.056*sin(6*pi*u)+.045*v,u,v]);
}
function fireBowl(g,x,z,worldX,worldS,y=0){
 const p=joint(g,'Royal brazier',x,y,z);
 block3(p,'Stone foot',coping,0,.1,0,1.03,.2,1.03,.84);
 form(p,'Cast bronze',bronze,[[1.19,.59,.59],[1.1,.59,.59],[.78,.38,.38],[.7,.21,.21],[.35,.21,.21],[.2,.45,.45]],14);
 form(p,'Oxidised rim',blackIron,[[1.09,.597,.597],[.93,.49,.49]],14);
 oval3(p,'Coals',paint(0xff9327,1),0,1.18,0,.55,.09,.55,12,4);
 for(let k=-2;k<=2;k++)form(p,'Fire',paint(k%2?0xff8419:0xffdc78,1),[[1.65+.19*cos(4*k),.01,.01,.09,k*.175+.09],[1.32,.14,.14,0,k*.175],[1.19,.17,.14,0,k*.175]],6);
 lamps.push({x:worldX,s:worldS,bowl:true});
 boundary(worldX,worldS,1,1)
}
const pubDoor=landmarks.find(o=>o.id==='ram');
function atInn(p){return Math.abs(p.s-pubDoor.s)<2.3&&p.x>=-348&&p.x< -343.65}
function cottage(x,s,h=5,rot=0,width=1){
 let g=build3(4);g.scale.set(h*width,h,h);putStructure(g,x,s,rot,null,h*width);structures.at(-1).outline=[h*width*1.19,h,h*1.03,6,rot];boundary(x,s,h*.9,h*.83*width)
}
// In world metres, two occupied floors with a 2.4 m entrance and a 3.2 m gallery.
function gonioHome(x,s,side,pub=false){
 const w=pub?11.4:s===71?8.45:8.9,d=6.65,h=pub?6.85:6.38;
 const z=d/2,g=joint(null,pub?'McLaren’s Pub':'Gonio courtyard home');
 const box=(name,mat,X,Y,Z,W,H,D,top=1)=>block3(g,name,mat,X,Y,Z,W,H,D,top);
 const brick=ink('colchis',649,648,1230,1230,0,s===71?0xd8c3a2:0xc4b4a5);
 box('Coursed stone',brick,0,h/2-.32,0,w,h+.64,d);
 box('Footing',masonry,0,-.18,0,w+.24,1,d+.24);
 for(const sign of [-1,1]){
  box('Stone corner',masonry,sign*(w*.5-.14),h*.48,z,.32,h,.25);
  box('Cornice',wood3,0,3.1,sign*z,w+.2,.22,.18)
 }
 box('Eave beam',wood3,0,h,0,w+.36,.29,d+.36);
 box('Hipped slate',roof3,0,h+1.04,0,w+1.06,1.9,d+1.07,.21);
 box('Chimney',stone3,w*.31,h+1.06,-1,.77,3,.8);
 box('Flue cap',roof3,w*.31,h+2.6,-1,.93,.2,.96);
 // The inn has a boarded sleeping loft over the taproom, facing the market.
 if(pub){
  const plank=ink('mosini',8,23,1006,191,.06,0xccad88);
  for(let i=0;i<11;i++)box('Loft siding',plank,0,3.4+i*.292,z+.027,w-.31,.287,.074);
  for(const side of [-1,1]){
   box('Tie beam',wood3,side*2.01,4.97,z+.138,.18,3.41,.18);
   box('Gable brace',wood3,side*1.47,6.03,z+.14,.15,1.66,.16).rotation.z=-side*.765;
   box('Shutter',plank,side*2.65,4.89,z+.19,.61,1.35,.084);
  }
  box('Loft lintel',wood3,0,6.34,z+.2,4.49,.176,.16);
  box('Sleeping loft window',paint(0xe29c4a),0,4.9,z+.115,2.09,1.38,.1);
  for(const k of [-1,0,1])box('Mullion',wood3,k*1.034,4.9,z+.202,.103,1.59,.109);
  box('Sill',wood3,0,4.16,z+.239,2.32,.134,.41)
 }
 box('Gallery',wood3,0,3.17,z+.54,w-.32,.2,1.32);
 box('Handrail',wood3,0,4.13,z+1.12,w-.38,.115,.14);
 for(let k=-12;k<=12;k++)box('Spindle',wood3,(w-.58)*k/24,3.68,z+1.12,.073,.85,.073);
 box('Balcony awning',roof3,0,h-.12,z+.55,w+.48,.28,1.85).rotation.x=.13;
 for(const sign of [-1,1]){
  for(const k of [.24,.46])box('Balcony post',wood3,sign*k*w,(h+3.2)/2,z+1.12,.145,h-3.2,.145);
  box('Bracket',wood3,sign*.411*w,2.79,z+.51,.16,.18,1.3).rotation.x=-.55;
 }
 const pane=paint(0x382921);
 for(const face of [0,pi/2,pi,-pi/2]){
  const f=joint(g,'Timber casements');f.rotation.y=face;
  const wide=face===0||face===pi,reach=(wide?d:w)/2;
  for(const sign of [-1,1])for(const y of [1.72,4.88]){
   let X=sign*(wide?w*.316:1.45);
   block3(f,'Carved frame',wood3,X,y,reach+.04,1.21,1.59,.14);
   block3(f,'Recess',pane,X,y,reach+.118,.97,1.36,.046);
   block3(f,'Mullion',wood3,X,y,reach+.158,.075,1.38,.07);
   block3(f,'Crossbar',wood3,X,y+.23,reach+.16,1.06,.08,.08);
   block3(f,'Sill',stone3,X,y-.81,reach+.08,1.42,.15,.32)
  }
 }
 if(!pub){
  box('Lintel',stone3,0,2.52,z+.13,1.96,.26,.3);
  box('Door',wood3,0,1.21,z+.15,1.58,2.42,.17);
  for(const y of [.39,1.94])box('Iron hinge',blackIron,0,y,z+.252,1.55,.09,.044);
  button3(g,'Latch',bronze,.56,1.17,z+.29,.069)
 }
 const X=pub?-347.59-z:x;
 putStructure(g,X,s,side*pi/2,null,12);
 structures.at(-1).outline=[w,h+2,d,6,side*pi/2];
 barriers.push({x:X,s,w:d+.16,d:w+.15,home:true})
}
function arch(g,width,height,depth=3){
 // Open arch with radial voussoirs and two masonry piers.
 let r=width/2,base=height-r;
 for(const k of [-1,1]){
  grid(g,'Stone spandrel',ashlar,24,1,(u,v)=>[(r+.53)*cos(pi*u),height+1.24-v*(r+1.24-(r+.45)*sin(pi*u)),k*.47*depth]);
  block3(g,'Vine carving',grape,k*(r+.42),base/2,.5*depth+.021,.41,base,.04)
 }
 for(let sign of [-1,1])regionSolid(g,'Gate pier',ashlar,sign*(r+.72),base*.5,0,1.45,base,depth);
 for(let i=0;i<13;i++){
 let a=(i+.5)*pi/13,ob=regionSolid(g,'Arch stone',coping,cos(a)*(r+.55),base+sin(a)*(r+.55),0,(r+.65)*pi/13+.045,1.1,depth);
 ob.rotation.z=a-pi/2
 }
}
function highChambers(){
 // The stair runs north inside the old rear wall. At the top, turn east.
 const g=joint(null,'Royal archive and king’s chamber');
 const oak=ink('soils',645,670,1210,1210,.13,0x975c3c),wool=ink('mantle',180,301,380,501,.04,0xe07c82);
 const linen=paint(0xe3cdaa),seal=paint(0x8f2414);
 function wall(x,s,w,d,top=10.3){
  courses(g,'Rear curtain',x,(top-2)/2,-s,w,top+2,d);
  boundary(x,s,w,d)
 }
 function furnishing(n,m,x,s,y,w,h,d,solid=false){
  block3(g,n,m,x,2.48+y,-s,w,h,d);
  if(solid)boundary(x,s,w,d,y+h/2)
 }
 wall(-126,105.4,1.8,5.9);
 wall(-95,105.4,1,5.9);
 wall(-110.5,108.25,32,.79);
 wall(-121.45,103.65,.46,2.7,7.5);
 wall(-110,103.59,.52,2.14,7.5);
 wall(-110,107.58,.52,1.43,7.5);
 furnishing('Overdoor',ashlar,-110,105.77,4.25,.52,2.6,2.29);
 for(let j=0;j<5;j++)furnishing('Tower floor',marbleCourt,-118.596+j*5.248,105.43,-.17,5.25,.34,5.48);
 furnishing('Top landing',darkTile,-123.16,106.94,-.17,3.96,.34,2.05);
 for(let i=0;i<16;i++){
  const y=.08+(i+1)*.15;
  block3(g,'Stair tread',coping,-123.16,y/2,-101.15-.30*i,3.8,y,.303)
 }
 grid(g,'Chestnut soffit',wood3,1,1,(u,v)=>[-126.5+32*u,7.15,-108.4+6*v],true);
 for(let i=0;i<10;i++)furnishing('Chestnut joist',oak,-124.4+i*3.11,105.47,4.51,.28,.42,5.5);
 furnishing('Ceiling',oak,-110.5,105.36,4.86,32,.35,5.99);
 // The ground-floor divider stops below the gallery ceiling.
 for(let i=0;i<3;i++){
  const x=-119.78+i*2.36;
  furnishing('Pigeonholes',oak,x,103.48,1.44,2.27,2.88,.68,true);
  for(let j=0;j<5;j++){
   furnishing('Shelf',bronze,x,103.91,.35+.49*j,2.28,.065,.19);
   for(let k=-3;k<=3;k++){
    const u=x+k*.29,y=3+.49*j;
    rod(g,'Scroll',linen,[u,y,-103.74],[u,y,-104.04-.09*sin(i+j+k)],.105,.107,7)
   }
  }
 }
 furnishing('Scribe’s desk',oak,-115.18,107.13,.88,3.72,.17,1.13,true);
 for(let x of [-116.72,-113.65])furnishing('Trestle',oak,x,107.13,.4,.19,.8,.96);
 furnishing('Unrolled parchment',linen,-115.3,107.13,.98,1.13,.025,.74);
 oval3(g,'Wax seal',seal,-115.65,3.49,-107,.09,.025,.09);
 royalLamp(g,-104.4,5.41,-105.43,.71,7.18,8);
 furnishing('Head carving',vineGold,-98.29,106.39,1.84,.26,1.94,2.6);
 furnishing('Royal tapestry',fleeceMural,-103,103.16,2.39,3.46,3.21,.12);
 furnishing('Carved bed',vineGold,-100,106.39,.43,3.45,.84,2.31,true);
 furnishing('Embroidered cover',stagSilk,-100,106.39,.91,3.54,.22,2.33);
 furnishing('Headboard',vineGold,-98.3,106.39,1,.23,2,2.52);
 for(const k of [-1,1])oval3(g,'Pillow',linen,-98.83,3.55,-106.4+k*.53,.41,.19,.49);
 furnishing('Chest',vineGold,-104.53,107,.43,1.71,.86,1,true);
 for(let k of [-1,1])furnishing('Binding',bronze,-104.53+k*.54,107,.44,.13,.88,1.02);
 form(g,'Circlet',gold,[[3.53,.25,.25,-107,-104.53],[3.37,.24,.24,-107,-104.53]],18);
 furnishing('Woven rug',royalRug,-105.1,104.69,.019,6.34,.032,2.65);
 for(let x of [-114.9,-104.45,-99.87]){
  block3(g,'Deep reveal',blackIron,x,4.93,-107.81,2.19,2.94,.1);
  block3(g,'Mountain view',ink('land',472+Math.floor((x+115)*15),30,811+Math.floor((x+115)*15),510,.21,0xb0c7e2),x,4.93,-107.74,1.65,2.55,.08);
  for(let i=0;i<11;i++){
   let a=pi*(i+.5)/11;
   block3(g,'Window arch',coping,x+.94*cos(a),5.4+.94*sin(a),-107.56,.31,.29,.31).rotation.z=a-pi/2
  }
  block3(g,'Mullion',oak,x,4.93,-107.64,.12,2.55,.14);
  block3(g,'Sill',coping,x,3.57,-107.64,2.25,.16,.46)
 }
 for(let x of [-120.4,-111.2,-96.36])fireBowl(g,x,-107.1,x,107.1,2.48);
 putStructure(bakeScenery(g),0,0,0,13.4,24);
 Object.assign(structures.at(-1),{x:-110.5,s:105.5,palace:true,outline:[32,10.3,6,9]})
}
// The covered south approach is continuous with the hall. The horse stop
// stays at the carpet so mounted saves and the old escort route still work.
atlasSize['court-art']=[1254,1254];
const royalRug=ink('court-art',4,4,621,621,.04),
 vineGold=ink('court-art',633,6,1248,621,.32),
 fleeceMural=ink('court-art',4,630,621,1247,.05),
 marbleCourt=ink('court-art',632,632,1247,1247,.27,0xcdced6),
 plum=ink('mantle',184,316,365,513,.09,0x972938);
vineGold.coat=2;marbleCourt.coat=1;
const royalSeat={x:1872,s:618.72,top:.8};
function royalRise(x,s){
 if(s<97.66)return 0;
 const n=Math.min(4,1+Math.floor((s-97.66)/.44));
 return .18*Math.max(0,Math.min(n,1+Math.floor((4.3-Math.abs(x+104))/.32)))
}
function royalLamp(g,x,y,z,r,ceiling,count=10){
 const p=joint(g,'Bronze oil lamps',x,y,z);
 form(p,'Repoussé ring',bronze,[[.18,r,r],[.13,r+.038,r+.038],[-.09,r,r],[-.18,.83*r,.83*r],[-.13,.81*r,.81*r],[.18,r-.065,r-.065]],24);
 rod(p,'Suspension',bronze,[0,.92,0],[0,ceiling-y,0],.028,.027,6);
 for(let i=0;i<count;i++){
  const a=i*2*pi/count,X=r*sin(a),Z=r*cos(a);
  if(i%2===0)rod(p,'Chain',bronze,[X,.15,Z],[0,1.15,0],.017,.017,5);
  form(p,'Oil dish',gold,[[.33,.115,.115,Z,X],[.17,.065,.065,Z,X]],7);
  form(p,'Lamp flame',paint(0xffdc8a,1),[[.61,.002,.002,Z,X+.03],[.38,.067,.067,Z,X],[.32,.036,.036,Z,X]],7);
  if(i%2===1)form(p,'Pendant',gold,[[-.12,.014,.014,Z*.89,X*.89],[-.31,.073,.073,Z*.89,X*.89],[-.5,.003,.003,Z*.89,X*.89]],6)
 }
}
function kingsThrone(keep,seat=royalSeat){
 const root=joint(keep,'King’s throne',0,royalSeat.top,-4.72);
 const b=(name,m,x,y,z,w,h,d,t=1)=>block3(root,name,m,x,y,z,w,h,d,t);
 for(let i=0;i<4;i++){
  const length=4.31-i*.44,width=8.6-i*.64,front=-1.66-i*.44;
  block3(keep,'Marble dais',marbleCourt,0,.17+i*.18,front-length/2,width,.18,length);
  block3(keep,'Brass nosing',bronze,0,.23+i*.18,front,width,.037,.05);
  block3(keep,'Stair runner',royalRug,0,.183+i*.18,front-.235,2.81,.179,.49)
 }
 b('Footstool',vineGold,0,.045,.614,.95,.09,.55);
 b('Footstool rim',bronze,0,.095,.61,.971,.028,.563);
 b('Walnut seat',vineGold,0,.39,0,1.43,.24,.94);
 b('Velvet cushion',plum,0,.54,.05,1.19,.105,.79);
 b('Throne back',vineGold,0,1.63,-.42,1.74,2.97,.24);
 b('High velvet panel',plum,0,1.54,-.264,1.19,2.09,.116);
 b('Pediment',vineGold,0,3.22,-.41,2.19,.55,.43,.47);
 b('Crown rail',bronze,0,2.985,-.39,2.3,.099,.47);
 royalCrest(root,0,2.43,-.17,.412);
 for(const k of [-1,1]){
  b('Fluted stile',bronze,k*.825,1.62,-.29,.111,3.22,.17);
  b('Armrest support',vineGold,k*.63,.43,.36,.218,.86,.25);
  b('Armrest',vineGold,k*.59,.871,.021,.32,.18,1.03);
  b('Inner arm shelf',wood3,k*.376,.78,.093,.284,.07,.691);
  b('Arm cushion',plum,k*.376,.835,.093,.284,.061,.691);
  b('Padded armrest',plum,k*.56,.978,.038,.225,.06,.69);
  for(const h of [.13,.71,1.94,2.81])b('Stud',gold,k*.82,h,-.186,.168,.137,.14);
  // Paired ram heads at the ends of the arms.
  const f=joint(root,'Ram terminal',k*.61,.918,.524);
  oval3(f,'Head',gold,0,0,.04,.137,.16,.16,10,6);
  oval3(f,'Snout',bronze,0,-.095,.16,.085,.1,.101,9,5);
  for(let j of [-1,1]){
   oval3(f,'Eye',blackIron,j*.08,.027,.17,.026,.022,.023,6,4);
   const horn=[],width=[];
   for(let i=0;i<=11;i++){
    const a=.48*i,t=.151-.009*i;
    horn.push([j*(.126+.005*i),.036+t*cos(a),.037+t*sin(a)]);width.push(.04-i*.0027)
   }
   sweepTree(f,'Horn',bronze,horn,width,6)
  }
  // A freestanding carved canopy frames the ruler and the crown.
  const x=k*2.29;
  b('Canopy post',vineGold,x,2.43,.75,.31,4.86,.31);
  for(let y of [.18,.58,4.21,4.65])b('Capital',bronze,x,y,.75,.49,.134,.49);
  b('Gathered drape',plum,x,2.52,-.81,.77,4.91,.23);
  b('Tie',gold,x,2.07,-.8,.85,.13,.28);
  b('Gilt prow',gold,k*.85,3.24,-.4,.135,.51,.16,.2);
  stagStandard(keep,k*3.89,9.36,-5.73,2.18,7.68);
  boundary(seat.x+x,seat.s-.75,.46,.46)
 }
 b('Canopy',vineGold,0,4.95,.02,5.54,.53,2.53);
 b('Velvet valance',plum,0,4.6,1.25,5.3,.25,.14);
 for(let i=-7;i<=7;i++)b('Fringe',bronze,.35*i,4.41,1.25,.32,.14,.104,1.08);
 block3(keep,'Golden ram tympanum',ramStone,0,8.14,-5.8,5.06,5.06,.23);
 boundary(seat.x,seat.s+.35,2.05,1.76)
}
function grandHall(keep){
 const b=(...args)=>block3(keep,...args);
 const z0=14.3;
 courses(keep,'Royal north wall',0,6.5,-6.5,19,13,1.1);
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)
  b('Marble paving',marbleCourt,(i-2)*3.8,-.023,-4.42+4.15*j,3.8,.2,4.15);
 for(let j=0;j<4;j++)b('Woven processional carpet',royalRug,0,.102,.34+4*j,3.35,.045,4.005);
 for(const k of [-1,1]){
  const X=k*9.5;
  courses(keep,'Hall extension',X,6.5,10.39,1.1,13,7.8);
  boundary(-104+X,85.61,1.1,7.8);
  courses(keep,'Upper gallery',X,11,0,1.1,4,13);
  courses(keep,'Portal wing',k*6.75,6.5,z0,5.82,13,1.15);
  boundary(-104+k*6.35,81.7,6.7,1.15);
  stagStandard(keep,k*6.28,10.86,15.01,2.74,7.42);
  b('Frieze',vineGold,k*6.86,11.47,14.97,5.64,.63,.22);
  for(let z of [-4.39,3.37,10.05]){
   const x=6.74*k;
   courses(keep,'Carved pier',x,6.4,z,1.11,12.8,1.11);
   for(let y of [.34,1.03,6.5,9.89,11.42]){
    b('Vine capital',vineGold,x,y,z,1.47,.55,1.47);
    b('Pier collar',bronze,x,y+.31,z,1.53,.09,1.53)
   }
   b('Column inlay',grape,x,3.89,z+.574,.47,4.91,.05);
   boundary(-104+x,96-z,1.46,1.46)
  }
  for(let z of [3.97,10.12]){
   const panel=joint(keep,'Legend of the Fleece',k*8.83,4.46,z);panel.rotation.y=-k*pi/2;
   block3(panel,'Carved frame',vineGold,0,0,0,5.05,5.31,.21);
   block3(panel,'Mural',fleeceMural,0,0,.131,4.55,4.79,.078)
  }
  for(let j=0;j<5;j++){
   const f=joint(keep,'Clerestory',k*8.79,9.54,-4+j*3.91);f.rotation.y=-k*pi/2;
   block3(f,'Reveal',coping,0,0,0,2.08,3.62,.26);
   block3(f,'Mountain light',ink('land',125+j*164,6,337+j*164,428,.29,0xcedcf1),0,0,.149,1.74,3.26,.081);
   block3(f,'Stone mullion',coping,0,0,.231,.103,3.37,.12)
  }
  for(let z of [-4.12,4.67,9])fireBowl(keep,k*4.63,z,-104+k*4.63,96-z,.08);
  for(let z of [-2.3,2.21,7.16]){
   b('Carved bench',vineGold,k*7.99,.54,z,1.05,.23,2.19);
   b('Bench cushion',plum,k*7.99,.71,z,1.03,.14,2.14);
   for(let j of [-1,1])b('Bench foot',wood3,k*7.99,.28,z+j*.86,.94,.5,.21);
   boundary(-104+k*7.99,96-z,1.05,2.19)
  }
  b('Gallery rail',vineGold,k*8.55,7.04,3.95,1,.44,20.86)
 }
 arch(joint(keep,'Grand portal',0,0,z0),6.1,8.14,1.37);
 courses(keep,'Portal lintel',0,11.03,z0,7.79,3.96,1.15);
 b('Fleece of Colchis',ramStone,0,10.47,15.03,3.16,3.16,.31);
 for(let i=-2;i<=2;i++)b('Walnut spine',wood3,i*3.29,12.23,4,.32,.76,21.1);
 for(let j=0;j<6;j++){
  const z=-5.25+j*3.71;
  b('Oak tie beam',wood3,0,12.1,z,18.6,.69,.47);
  b('Carved fascia',vineGold,0,11.89,z+.24,18.5,.34,.07)
 }
 for(let z of [-.28,7.66])royalLamp(keep,0,6.27,z,1.67,12.5,14);
 grid(keep,'Ceiling',vineGold,1,1,(u,v)=>[(u-.5)*19,12.58,-6.51+21*v],true);
 b('Roof slab',roofDark,0,12.94,4,20.32,.69,21.9);
 // Shut the old palace, leaving the fortress and its public courtyard open.
 boundary(-104,81.7,6.35,1.15);
 for(const k of [-1,1]){
  b('Gonio • fixed oak leaf',oakGate,k*1.54,4.32,z0,3.1,8.7,.36);
  for(let i=0;i<6;i++)b('Walnut board',wood3,k*(.28+.51*i),3.84,z0+.2,.483,7.7,.07);
  for(const y of [.49,2.6,5.2,6.95]){
   b('Forged strap',blackIron,k*1.54,y,z0+.26,3.02,.205,.086);
   for(let i=0;i<6;i++)oval3(keep,'Bronze stud',bronze,k*(.28+i*.51),y,z0+.315,.053,.054,.045,7,4)
  }
  b('Door edge',bronze,k*.1,3.89,z0+.27,.098,7.78,.084);
  b('Latch plate',bronze,k*.48,1.87,z0+.3,.35,.54,.084);
  oval3(keep,'Boss',gold,k*.48,1.87,z0+.4,.126,.126,.115,9,6);
  b('Beam bracket',blackIron,k*2.15,1.24,z0+.38,.25,.65,.4)
 }
 b('Locking beam',vineGold,0,1.24,z0+.383,5.68,.32,.277);
 b('Seal of Gonio',ramStone,0,4,z0+.34,1.98,1.98,.155)
}
function makeKingdom(){
 if(typeof buildGonio==='function')buildGonio(-332,108,1.4,seaY,35);
 // The hall kit is authored in its own coordinate system. Place each room,
 // collision shape, flame and hinge together on the northern court.
 const first=structures.length,wall=barriers.length,light=lamps.length;
 highChambers();
 const keep=joint(null,'Gonio Royal Palace · interior');
 grandHall(keep);atlasSize.ocean=[128,128];palaceExpansion(keep);
 putStructure(bakeScenery(keep),-104,96,0,13.4,23);
 structures.at(-1).outline=[19,13,21,9];
 boundary(-104,102.5,19,1.1);
 const relocate=o=>{o.x-=228;o.s+=41};
 for(const o of structures.slice(first)){
  relocate(o);o.g.position.x-=228;o.g.position.z-=41;
  o.g.position.y=o.g.name==='Bronze gallery door'?1.44:1.4;
  o.g.updateMatrixWorld(true)
 }
 barriers.slice(wall).forEach(relocate);lamps.slice(light).forEach(relocate);
 for(const d of palaceDoors)d.X-=228;
 gonioHome(-350,99,1,true);
 if(typeof ramSign==='function')ramSign();
 for(const x of [-365,-300])for(const s of [67,80,92,124,137,149])gonioHome(x,s,x<-330?1:-1);
 for(const x of [-349,-315])for(const s of [64,77])gonioHome(x,s,x<-330?1:-1);
 // The covered stalls face the tavern across an open market lane.
 for(const x of [-335,-324,-313])for(const s of [91,100]){
  let stall=joint(null,'Fish market');
  for(let a of [-1,1])for(let b of [-1,1])rod(stall,'Oak post',wood3,[a*2,0,b*1.4],[a*2,2.55,b*1.4],.085,.085,7);
  for(let i=-4;i<=4;i++)block3(stall,'Awning',i%2?paint(0x803e30):paint(0xeac380),i*.54,2.55,0,.54,.13,3.61).rotation.x=.12;
  block3(stall,'Counter',wood3,0,.55,0,4,1.1,1.5);
  for(let i=0;i<7;i++)oval3(stall,'Catch',paint(i%2?0x96a7ac:0x697b82),-1.57+i*.51,1.19,0,.14,.09,.49,8,4);
  putStructure(stall,x,s,0,null,5);boundary(x,s,4.25,3)
 }
 const pier=joint(null,'Sea gate landing');
 for(let j=0;j<42;j++)block3(pier,'Salted boards',wood3,-j*.47,-.17,0,.462,.34,6);
 for(let j=0;j<6;j++)for(let k of [-1,1])rod(pier,'Oak pile',wood3,[-3.73*j,-6,k*2.9],[-3.73*j,.56,k*2.9],.22,.17,9);
 putStructure(pier,-380,108,0,1.4,24);
 for(let k of [-1,1])boundary(-391,108+k*2.94,18,.15);
 boundary(-399.5,108,.2,6);
 for(const x of [-369,-344,-319,-295])for(const s of [103.9,112.1])lamps.push({x,s});
 const gate=joint(null,'Captain’s orders');
 block3(gate,'Board',wood3,0,1.53,0,2.2,1.7,.18);
 for(let k of [-1,1])block3(gate,'Post',oakGate,k*.85,1,0,.15,2,.25);
 block3(gate,'Order',paint(0xf0d093),0,1.6,.108,.93,1.29,.03);
 for(let j=0;j<8;j++)block3(gate,'Ink',blackIron,0,2.07-.09*j,.13,.62+.1*sin(j),.018,.01);
 oval3(gate,'Royal wax',paint(0xa12016),.24,1.16,.15,.13,.13,.04);
 putStructure(gate,-294,111.15,0,null,4);boundary(-294,111.15,2.2,.3);
}
function gorgeWall(side,s0,s1){
 let g=joint(null,'Layered limestone escarpment');
 let m=grid(g,'Limestone face',limestone,32,14,(u,v)=>{
 let s=s0+(s1-s0)*u,bank=riverX(s),b=9+2.1*sin(s*.14)+1.3*sin(s*.37);
 let y=-7.85+v*23,z=-s,x=bank+side*(b+v*4.3+1.12*sin(v*38+s*.14)+.5*sin(v*79+s*.03));
 return [x,y,z,.03+.94*u,.03+.94*v]
 });
 // World coordinates already baked into mesh.
 putStructure(g,0,0,0,0,0);structures.at(-1).x=riverX((s0+s1)/2)+side*10;structures.at(-1).s=(s0+s1)/2;structures.at(-1).r=45;
 for(let i=0;i<8;i++){
 let s=s0+(s1-s0)*(i+.5)/8,x=riverX(s)+side*(12+sin(i)*2),v=joint(null,'Hanging ivy');
 for(let j=0;j<5;j++){
 let t=j/4,x0=.54*sin(i+j),z0=.67*cos(j*3+i);
 rod(v,'Trailing vine',paint(0x33522c),[x0,0,z0],[x0+.31*sin(j),-3.5-t*4.4,z0+.34],.055,.023,5);
 }
 putStructure(v,x,s,0,9+2*sin(i),7)
 }
}
function makeCanyon(){
 atlasSize.falling=[128,128];
 let falls=joint(null,'Canyon waterfall');
 let water=ink('falling',0,0,127,127,0,0xaad8d3);
 for(let i=0;i<3;i++)grid(falls,'Cascading water',water,10,22,(u,v)=>{
 let y=13-v*20.7,s=369+i*1.1+(u-.5)*1.45,x=riverX(s)+9+(1-v)*4.5+.14*sin(u*24+v*13);
 return [x,y,-s,u,v]
 });
 putStructure(falls,0,0,0,0,0);structures.at(-1).x=riverX(370)+10;structures.at(-1).s=370;structures.at(-1).r=25;

 for(let side of [-1,1])for(let s=344;s<450;s+=27)gorgeWall(side,s,s+27);
 if(typeof caverns!=='undefined'){caverns.build();return}
 // Walkable cave along the eastern rim. Fully modeled roof, sidewalls and formations.
 let g=joint(null,'Whispering limestone cave');
 let base=altitude(157,430);
 grid(g,'Cave shell',limestone,26,24,(u,v)=>{
 let a=pi*u,z=(v-.5)*34,w=6.25+.65*sin(v*14),h=5.8+.6*sin(v*24+u*5);
 return [cos(a)*w,h*sin(a)+.2+.48*sin(v*31+u*11)*sin(a),z,.04+.9*u,.05+.9*v]
 });
 for(let i=0;i<19;i++){
 let z=-15+30*(i+.5)/19,x=(i%2?1:-1)*(3.7+1.3*sin(i*7));
 form(g,'Stalactite',limestone,[[5.1,.37,.32,z,x],[3.6+.75*sin(i),.19,.16,z+.12,x+.12],[2.8+.75*sin(i),.015,.015,z+.22,x+.17]],9);
 form(g,'Stalagmite',limestone,[[1.1+.47*cos(i),.025,.03,z,x],[.24,.29,.33,z,x],[-.18,.39,.38,z,x]],8);
 }
 putStructure(g,157,430,0,base-1.1,24);boundary(150.9,430,1,33);boundary(163.1,430,1,33);
 for(let s of [417,430,443])lamps.push({x:152.8,s});
}
// Coastal log houses. The defensive profiles follow the supplied Mosini plates.
// The lower dwelling follows Chikovani (1966), Kintrishi kushtura, pp. 211–222.
// Metres and playable gallery heights are design choices, not surveyed dimensions.
const mosiniSites=[
 {x:-314,s:312,type:'refuge',w:5.25},
 {x:-314,s:323,type:'hearth',w:5.65},
 {x:-307.5,s:337,type:'watch',w:4.6},
 {x:-314,s:353,type:'batter',w:5.55},
 {x:-305.5,s:365,type:'watch',w:4.6},
 {x:-318,s:367,type:'hearth',w:5.65}
];
const mosiniPin={id:'mosini',x:-307.5,s:332.6,en:'Mosini Lookouts',ka:'მოსინების კოშკები'};
landmarks.push(mosiniPin);
atlasSize.mosini=[1024,1024];
function coastalHouse(site,far){
 const {x,s,type,w}=site,watch=type==='watch',refuge=type==='refuge',hut=type==='hearth',lean=type==='batter';
 const g=joint(null,'Mosini · '+type),half=w/2;
 const material=(...args)=>ink('mosini',...args);
 const wood=material(10,48,1012,162),reed=material(7,394,1015,756),clay=material(264,777,502,1017);
 const end=material(4,772,252,1020),distant=material(516,770,1018,1021),dark=paint(0x261b15);
 const bindings=paint(0x9a3821),cord=paint(0xcca46c);
 const base=.5,pitch=.31,rows=hut?8:lean?21:watch?22:25,high=base+pitch*rows;
 const radiusAt=t=>half-(lean?1.19:refuge?.89:0)*t;
 const box=(parent,m,X,Y,Z,W,H,D,top=1)=>block3(parent,'Timberwork',m,X,Y,Z,W,H,D,top);
 const beam=(parent,a,b,r,m=wood)=>rod(parent,'Beam',m,a,b,r,r*.96,far?5:8);
 function face(parent,k){let f=joint(parent,'Bay');f.rotation.y=k*pi/2;return f}
 // One continuous bark strip with cut end grain on both projecting tenons.
 function log(parent,y,z,l,r,i,offset=0){
  const v0=6+(i*71+Math.floor(z*53)+400)%258,skin=material(6,v0,1018,v0+106);
  const offsetU=.05+.17*(.5+.5*sin(i*26+z)),span=Math.min(.76,l*.159);
  grid(parent,'Chestnut course',skin,8,1,(u,v)=>{
   const a=2*pi*u;
   return [offset+l*(.5-v),y+r*cos(a),z+r*1.05*sin(a),offsetU+span*v,u]
  },false,true);
  for(const side of [-1,1])grid(parent,'End grain',end,8,1,(u,v)=>{
   const a=-2*pi*u*side,c=cos(a)*(1-v),b=sin(a)*(1-v);
   return [offset+side*l*.5,y+r*c,z+r*1.05*b,.5+.49*c,.5+.49*b]
  })
 }
 function plinth(parent,W,D,h){
  box(parent,masonry,0,(h-2.15)/2,0,W,h+2.15,D);
  if(far)return;
  for(let k=0;k<4;k++){
   const f=face(parent,k),width=k%2?D:W,depth=k%2?W:D;
   for(let i=0;i<3;i++){
    const count=Math.round(width/.95)+i%2,len=width/count;
    for(let j=0;j<count;j++)box(f,(i+j)%3?limestone:rockFace,(j+.5)*len-width/2,h-.145-.283*i,depth/2-.085,len-.019,.28,.285+.045*sin(i*8+j),.968)
   }
  }
 }
 function door(parent,z,y){
  box(parent,dark,0,y+1.05,z,1.46,2.1,.17);
  if(far){
   box(parent,wood,0,y+1,z+.096,1.19,1.93,.068);
   return
  }
  for(let j=-3;j<=3;j++)box(parent,wood,.169*j,y+1,z+.094,.157,1.94,.06);
  for(const side of [-1,1]){
   beam(parent,[side*.702,y,z+.109],[side*.702,y+2.2,z+.109],.108);
   box(parent,wood,0,y+1+side*.69,z+.14,1.16,.135,.079);
   for(const l of [-1,1])box(parent,blackIron,l*.451,y+1+side*.69,z+.193,.064,.061,.036)
  }
  log(parent,y+2.166,z+.13,1.81,.127,4);
  box(parent,blackIron,.32,y+1,z+.177,.065,.263,.064);
  for(let j=0;j<3;j++)box(parent,limestone,0,y-.108-j*.172,z+.25+j*.29,1.83+j*.12,.25+j*.08,.53)
 }
 function gable(parent,h,r,d,rise){
  // The purlins sit behind the overhang. Build both slopes with a rough skirt.
  for(let side of [-1,1]){
   const point=(u,t,y=0)=>[side*r*t,h+rise*(1-t)+.125*sin(t*pi)+y,d*(2*u-1),u,t];
   const count=far?1:50;
   grid(parent,'Reed bundles',reed,count,far?1:5,(u,t,i)=>point(u,t===1&&!far?1+.018*sin(i*42)+.009*sin(i*11):t),side>0);
   grid(parent,'Eaves',reed,count,1,(u,v,i)=>point(u,far?1:1+.018*sin(i*42)+.009*sin(i*11),-.22*v).slice(0,3).concat(u,.7+v*.24),side<0);
   if(far)continue;
   for(let z of [-d,d]){
    beam(parent,[0,h+rise-.095,z],[side*r,h-.107,z],.109);
    beam(parent,[0,h+rise-.19,z*.77],[side*r,h-.19,z*.77],.104)
   }
   for(let j=0;j<26;j++){
    let u=(j+.23)/26,v=.955+.035*sin(j*56);
    const a=point(u,v,.025),b=point(u,1.023+.031*sin(j*13),-.032);
    beam(parent,a.slice(0,3),b.slice(0,3),.026,reed)
   }
  }
  beam(parent,[0,h+rise,-d-.09],[0,h+rise,d+.09],.154,reed);
  if(far)return;
  for(let side of [-1,1]){
   const z=side*d*.77;
   beam(parent,[-r*.88,h-.055,z],[r*.88,h-.055,z],.127);
   beam(parent,[0,h,z],[0,h+rise,z],.086)
  }
 }
 plinth(g,w+.69,w+.69,base);
 const top=radiusAt(1);
 for(let k=0;k<4;k++){
  const f=face(g,k),offset=(k%2)*pitch*.45;
  if(far||refuge){
   grid(f,'Battered wall',refuge?clay:distant,1,1,(u,v)=>{
    let a=radiusAt(1-v)+.08;
    return [(2*u-1)*a,high-(high-base)*v,a]
   })
  }
  if(far){
   // Keep the loopholes and corner seams at a distance.
   if(refuge)beam(f,[half,base,half],[top,high,top],.18);
   for(const j of hut?(k===0?[5]:[]):watch?[13]:[13,19]){
    const y=base+j*pitch;
    box(f,dark,0,y,radiusAt(j/rows)+.13,.46,.6,.125)
   }
  }else{
   for(let i=0;i<rows;i++){
    const y=base+(i+.48)*pitch+offset,z=radiusAt((y-base)/(high-base)),L=z*2+.665+.088*sin(i*78+k);
    const slit=!hut&&(i===12||i===13||!watch&&(i===18||i===19))||hut&&k===0&&(i===4||i===5);
    if(!refuge){
     if(slit){
      const gap=.26;
      for(let sign of [-1,1])log(f,y,z,L/2-gap,.17,i,sign*(L/4+gap/2));
      box(f,dark,0,y,z-.121,1,.341,.06)
     }else log(f,y,z,L,.17,i)
    }else{
     // Clay face between the projecting timber ends.
     for(let side of [-1,1])log(f,y,z,.64,.17,i,side*z);
     if(slit)box(f,dark,0,y,z+.102,.46,.374,.107)
    }
    if(slit&&(i===12||i===18||i===4)){
     for(let a of [-1,1])box(f,wood,.288*a,y+.15,z+.08,.081,.729,.145);
     log(f,y-.155,z+.165,.81,.064,i);
     box(f,paint(0xc07e38),-.105,y+.106,z+(refuge?.16:-.078),.07,.385,.03)
    }
   }
  }
 }
 if(watch||lean){
  const deck=high+.125,r=top-.15,h=deck+2.55;
  box(g,wood,0,deck-.109,0,2*top+.38,.218,2*top+.38);
  for(let k=0;k<4;k++){
   let f=face(g,k);
   beam(f,[r,deck,r],[r,h+.21,r],.129);
   if(!far){
    beam(f,[r,deck+1.54,r],[r-.8,h-.09,r],.075);
    beam(f,[-r,deck+1.54,r],[-r+.8,h-.09,r],.075);
    for(let z of [.16,1.85,2.29])beam(f,[r,deck+z,r],[r,deck+z+.085,r],.145,cord);
    for(let j=0;j<3;j++){
     const y=deck+.178+.303*j;
     if(k||lean)log(f,y,r,2*r+.41,.155,j);
     else for(let side of [-1,1])log(f,y,r,r-.38,.155,j,side*(r+.79)/2)
    }
   }else if(k||lean)box(f,distant,0,deck+.43,r,2*r,.86,.22);
   beam(f,[-r-.23,h-.05,r],[r+.23,h-.05,r],.123)
  }
  gable(g,h,top+.62,top+.66,top*.64+.42);
  if(watch){
   const z=half+.38,foot=z+.87,dy=floorLevel(x,s-foot)-site.y;
   for(let sign of [-1,1]){
    const X=sign*.421;
    beam(g,[X,dy-.21,foot],[X,deck+.83,z-.12],.066);
    for(let j=0;j<3;j++)beam(g,[X,deck+.18+j*.16,z-.072],[X,deck+.29+j*.16,z-.079],.077,bindings)
   }
   const n=Math.round((deck-dy)/.335);
   for(let i=1;i<=n;i++){
    let t=i/n,y=dy+(deck-dy)*t,Z=foot-.87*t;
    if(far)box(g,wood,0,y,Z,1.06,.089,.089);
    else beam(g,[-.54,y,Z],[.54,y,Z],.048);
    if(!far&&i%3===0)for(let sign of [-1,1])beam(g,[sign*.41,y-.07,Z],[sign*.41,y+.07,Z],.082,cord)
   }
   box(g,wood,0,deck-.064,half+.193,1.37,.124,.62);
   if(!far)for(let k of [1,2,3]){
    const f=face(g,k);
    for(let i=0;i<3;i++)log(f,base+.18+i*.31,half+.245,2*half+.82,.16,i)
   }
  }else door(g,half+.206,base)
 }else if(hut){
  // Stepped, four-sided roof with a true central smoke and light opening.
  for(let k=0;k<4;k++){
   const f=face(g,k);
   for(let i=0;i<8&&!far;i++){
    const r=half-.3*i;log(f,high+.145+i*.31+.13*(k%2),r,r*2+.63,.174,i)
   }
   for(let j=0;j<3;j++){
    const a=1.42+j*.995,b=a-1.064;
    grid(f,'Reed mantle',reed,far?1:24,1,(u,v,i)=>{
     const r=b+(a-b)*v;
     return [(u*2-1)*r,high+3.075-(j+v)*.964-.042*j+(!far&&v?.047*sin(i*3.8):0),r,u,.1+.86*v]
    })
   }
   beam(f,[-.52,high+3.12,.409],[.52,high+3.12,.409],.086)
  }
  door(face(g,1),half+.193,base)
 }else{
  // Rounded clay cap and the low, front-gabled entry in the paired drawing.
  for(let k=0;k<4;k++){
   let f=face(g,k);
   grid(f,'Crown',clay,4,7,(u,v)=>{
    let r=(top+.08)*sin(v*pi/2);
    return [(2*u-1)*r,high+1.66*cos(v*pi/2),r]
   });
   for(let j=0;j<6;j++){
    let a=j*pi/12,b=(j+1)*pi/12;
    beam(f,[top*cos(a),high+1.64*sin(a),top*cos(a)],[top*cos(b),high+1.64*sin(b),top*cos(b)],.103)
   }
  }
  let porch=joint(g,'Entry hall',0,0,half+1.47);
  plinth(porch,4.14,3.87,base);
  for(let k=0;k<4;k++){
   let f=face(porch,k);
   if(far)box(f,distant,0,1.85,1.73,3.6,2.7,.18);
   else for(let i=0;i<9;i++)log(f,base+.15+i*.31+.1*(k%2),1.74,3.99,.17,i)
  }
  if(far)box(porch,wood,0,4,0,3.65,1.5,3.48,.085);
  else for(let i=0;i<5;i++)log(porch,3.4+i*.29,1.74,3.66-.65*i,.158,i);
  door(porch,1.92,base);gable(porch,3.36,2.36,2.23,1.58)
 }
 // The crop is baked into the UVs. Merge all wood, plaster and thatch
 // into one atlas draw, without grouping each individual log by its crop.
 g.traverse(m=>{if(m.isMesh&&m.userData.ink.source==='mosini')m.userData.ink=wood});
 return g
}
// Ease each site into the bank without changing either the coast road or the surf.
function mosiniGrade(x,s,land){
 for(const b of mosiniSites){
  let ds=s-b.s,dx=x-b.x;
  if(b.type==='refuge'&&ds<0)ds=Math.min(0,ds+3.55);
  let edge=Math.max(Math.abs(dx),Math.abs(ds))-b.w*.5;
  if(edge>=3.2)continue;
  b.y??=altitude(b.x,b.s,true);
  land+=(b.y-land)*seaSmooth(clamp((3.2-edge)/3.38,0,1))
 }
 return land
}
function buildMosini(){
 for(const b of mosiniSites){
  const {x,s,w,type}=b,watch=type==='watch',hut=type==='hearth',porch=type==='refuge';
  b.y=altitude(x,s,true);
  putStructure(coastalHouse(b,false),x,s,0,b.y,15);
  const o=structures.at(-1),far=coastalHouse(b,true);
  far.position.copy(o.g.position);
  o.far=bakeScenery(far);o.far.updateMatrixWorld();
  o.outline=[w,hut?5.9:watch?12:porch?9.9:11,w,hut?6:7];
  o.mosini=type;
  // Contact shadows in the terrain light channel. Preserve trail and surface IDs.
  for(let j=Math.floor((s+159)*3.25);j<=(s+174)*3.25;j++)for(let i=1024+2*x-12;i<=1024+2*x+12;i++){
   const dx=i/2-512-x,ds=j/3.25-168-s;
   let edge=Math.max(Math.abs(dx-.32),Math.abs(ds-.12))-w/2;
   if(porch)edge=Math.min(edge,Math.max(Math.abs(dx-.32),Math.abs(ds+4.31))-2.1);
   if(edge>2)continue;
   const n=j*2048+i,c=terrain[n],shade=1-.51*seaSmooth(1-edge/2);
   terrain[n]=(c&0xff00ffff)|(((c>>16&255)*shade)<<16)
  }
  const wall={x,s,w:w+.78,d:w+.78,home:true};
  barriers.push(wall);
  if(porch)barriers.push({x,s:s-4.31,w:4.37,d:3.74,home:true});
  if(watch){
   const deck={id:'Mosini '+s,kind:'mosini',x,s,w:3.86,d:3.86,top:b.y+.5+22*.31+.125};
   wall.roof=deck;roofs.push(deck);
   barriers.push({x,s:s-3.07,w:1.04,d:1,home:true,roof:deck})
  }
 }
}
function mosiniLadder(p){
 if(p.roof?.kind==='mosini')return p.roof;
 if(p.x< -300&&p.x> -315&&p.s>330&&p.s<364)
  return roofs.find(b=>b.kind==='mosini'&&Math.abs(p.x-b.x)<1.22&&p.s<b.s-3.62&&p.s>b.s-5.48)
}
function useMosiniLadder(p){
 const b=mosiniLadder(p);
 if(!b)return false;
 if(p.mounted||p.attack>.08||p.dodge||rideTransition||['coming','aligning'].includes(horseState.state))return true;
 const down=!!p.roof,foot=b.s-4.28,ground=floorLevel(b.x,foot);
 p.traverse={kind:'ladder',deck:b,down,x:p.x,s:p.s,t:0,time:4.55,y:ediseuHeight(p),ground,
  tx:b.x,ts:down?foot:b.s-1.29,to:down?null:b};
 p.angle=0;p.speed=0;p.guard=false;p.dodge=0;
 return true
}
function ladderTick(p,q,dt){
 const b=q.deck;
 q.t=Math.min(1,q.t+dt/q.time);
 const t=q.down?1-q.t:q.t;
 const f=seaSmooth(clamp((t-.13)/.71,0,1)),onto=seaSmooth(clamp((t-.84)/.16,0,1));
 const u=seaSmooth(clamp(q.t/(q.down?.16:.13),0,1));
 const z=b.s-4.01+.88*f+1.84*onto;
 // Face the wall during the ascent and descent, then release the camera.
 heading+=Math.atan2(-sin(heading),cos(heading))*(1-Math.exp(-7*dt));
 p.x=q.x+(b.x-q.x)*u;p.s=q.s+(z-q.s)*u;
 q.y=q.ground+(b.top-q.ground)*f;
 if(q.t===1){
  p.x=q.tx;p.s=q.ts;p.traverse=null;p.roof=q.to;p.land=.22;
  bootStep(p,1);checkpoint()
 }
}
// Group small strand details by reach. These share the same beach mask
// as the forest margin, with no blockers inside the rideable sand.
function buildStrand(){
 const shell=paint(0xe4d6ba),sedge=fieldMaterial('bladeBed',0xccbd79);
 for(const S of [-13,12,182,207,393,421,444,481,515,563,601,624]){
  const x=shoreX(S),g=joint(null,'Strand line');
  for(let i=0;i<22;i++){
   const s=S+7*sin(i*3.41+S),X=shoreX(s)+3.4+2.1*sin(i*7.67);
   const h=altitude(X,s),r=.041+.053*sin(i*19)**2;
   oval3(g,'Shell',i%3?shell:rockFace,X-x,h+.014,S-s,1.4*r,.47*r,r,6,3)
  }
  const log=11+2*cos(S);
  const root=[log,altitude(x+log,S)+.08,0];
  for(const [dx,dz,r] of [[.81,2,.17],[-.52,-1.42,.14],[1.11,1,.071],[-.29,.38,.05]]){
   rod(g,'Driftwood',bark3,root,[log+dx,altitude(x+log+dx,S-dz)+.15,dz],r,r*.55,6)
  }
  for(let j=-3;j<=3;j++){
   const s=S+j*2.35,X=shoreX(s)+strandWidth(s)-2.3+1.8*cos(3*j+S),y=altitude(X,s);
   for(let i=0;i<7;i++){
    const a=i*2.4,h=.37+.19*cos(2*i);
    grid(g,'Sea oats',sedge,1,2,(u,v)=>[X-x+(.045*u+.34*v*v)*cos(a),y-.07+h*v,S-s+.31*v*v*sin(a)+u*.034])
   }
  }
  putStructure(g,x,S,0,0,31);structures.at(-1).smallDetail=true;
 }
}
function makeCoast(){
 buildStrand();
 if(typeof woodYard!=='undefined')woodYard.build();
 buildMosini();
 let s=343,x=shoreX(s)+4,g=joint(null,'Fishing jetty');
 regionSolid(g,'Timber deck',wood3,-4,0,0,14,.4,3);
 for(let a of [-9,-5,-1])for(let b of [-1,1])rod(g,'Pilings',wood3,[a,-3,b],[a,.2,b],.18,.18,8);
 putStructure(g,x,s,0,-1.57,15);
 dockFleet()
}
function bridgeHeight(s){return waterLevel(s)+(s===603&&typeof riverTour!=='undefined'?3.7:1.52)}
function buildCrossings(){
 for(let s of fords){
  const x=riverX(s),stone=s===109,mat=stone?masonry:wood3,g=joint(null,stone?'King’s crossing':'Timber crossing');
  for(let i=0;i<32;i++)regionSolid(g,'Deck',mat,-7.75+i*.5,-.14,0,.497,.28,5.5);
  for(let side of [-1,1]){
   let z=side*2.59;
   regionSolid(g,'Bearing beam',mat,0,-.38,z*.84,16,.34,.36);
   regionSolid(g,'Handrail',mat,0,.89,z,16,.16,.21);
   for(let i=-8;i<=8;i+=2){
    regionSolid(g,'Upright',mat,i,.45,z,.23,1.07,.23);
    if(i%4===0&&i){
     const lift=bridgeHeight(s)-waterLevel(s)-1.52;
     regionSolid(g,'Pier',mat,i,-1.45-lift/2,z*.84,.59,2.7+lift,.61)
    }
   }
   if(stone){
    regionSolid(g,'Parapet',mat,0,.38,z,16,.76,.27);
    for(let center of [-6,-2,2,6])for(let n=0;n<13;n++){
     const a=(n+.5)*pi/13;
     const block=regionSolid(g,'Arch stone',mat,center+1.94*cos(a),-1.97+1.43*sin(a),z*.88,.52,.42,.59);
     block.rotation.z=Math.atan2(-1.43*cos(a),1.94*sin(a))
    }
   }
   else for(let i=-8;i<8;i+=2)rod(g,'Brace',mat,[i,.05,z],[i+2,.83,z],.064,.064,6);
   boundary(x,s+z,16,.26,.99)
  }
  putStructure(g,x,s,0,bridgeHeight(s),12)
 }
}
function addRegions(){
 if(typeof indexIce==='function')indexIce();
 buildCrossings();
 makeKingdom();if(typeof tsikhisdziri!=='undefined')tsikhisdziri.build();makeCanyon();buildMartviliHomes();makeCoast();riverDetails();riverMarkers();buildWinter();buildCrown();buildPastures();buildMire();plantIsles();
 if(typeof wildlands!=='undefined')wildlands.build();
 // Bake static architectural materials once, keeping local transforms and
 // separate articulated doors. Avoid a draw call for every stone or candle.
 for(let o of structures){
 if(o.citadel||o.palace||o.g.name==='Gonio Royal Palace · interior'||o.g.children.length<5)continue;
 o.g=bakeScenery(o.g);o.g.updateMatrixWorld();
 // Only these meshes have all transforms baked into world-space vertices.
 // The door, furniture, interiors and distance substitutes remain independent.
 for(const child of o.g.children)child.userData.staticArchitecture=child.userData.cullRigid=true
 }
}
// Static walls are indexed once. References retain the original barrier order
// so corners and walk routes resolve exactly as they do in the full list.
const wallCells=new Map(),emptyWalls=[];
let wallCount=-1;
function localWalls(x,s){
 if(wallCount!==barriers.length){
  wallCells.clear();wallCount=barriers.length;
  for(const o of barriers){
   const w=o.w*.5+12,d=o.d*.5+12;
   for(let j=Math.floor((o.s-d)/24);j<=Math.floor((o.s+d)/24);j++)
   for(let i=Math.floor((o.x-w)/24);i<=Math.floor((o.x+w)/24);i++){
    let k=i+j*64;if(!wallCells.has(k))wallCells.set(k,[]);wallCells.get(k).push(o)
   }
  }
 }
 return wallCells.get(bin(x,s))||emptyWalls
}
function resolveBarriers(p,ox,os){
 for(let b of localWalls(p.x,p.s)){
 const large=p.mounted||p===horseState||p===companionMount;
 let r=large?(b.part==='jamb'?.77:.61):.39,dx=p.x-b.x,dz=p.s-b.s;
 if(Math.abs(dx)>b.w/2+r||Math.abs(dz)>b.d/2+r)continue;
 if(b.obb){
  if(b.terrace){
   const t=b.terrace;
   if(floorLevel(ox,os)>=t.base+t.scale*3.04&&floorLevel(p.x,p.s)>t.base+t.scale*2.88)continue
  }
  const u=b.c*dx+b.v*dz,v=b.v*dx-b.c*dz;
  const du=b.halfW+r-Math.abs(u),dv=b.halfD+r-Math.abs(v);
  if(du>0&&dv>0){
   const a=du<dv?Math.sign(u||1)*(du+.001):0,k=du>=dv?Math.sign(v||1)*(dv+.001):0;
   p.x+=b.c*a+b.v*k;p.s+=b.v*a-b.c*k
  }
  continue
 }
 if(Math.abs(ox-b.x)>b.w/2+r)p.x=ox;
 else if(Math.abs(os-b.s)>b.d/2+r)p.s=os;
 else if(b.w/2+r-Math.abs(dx)<b.d/2+r-Math.abs(dz))p.x=b.x+(dx>=0?1:-1)*(b.w/2+r+.01);
 else p.s=b.s+(dz>=0?1:-1)*(b.d/2+r+.01)
 }
 // Avoid walking under the deep sea or over the steep canyon edge.
 p.x=Math.max(p.x,beachEdge(p));
 if(canyonWeight(p.s)>.7&&Math.abs(p.x-riverX(p.s))<19){
 let old=ox-riverX(os),sgn=old<0?-1:1;p.x=riverX(p.s)+sgn*19.2;
 }
}
// Screen-door coverage is evaluated on the full segment, including the
// lens itself. A trunk can occlude the whole screen without touching Ediseu.
function palmOcclusion(o,eyeX,eyeS,p){
 const dx=p.x-eyeX,ds=p.s-eyeS,x=o.x-eyeX,s=o.s-eyeS;
 const t=clamp((x*dx+s*ds)/Math.max(.001,dx*dx+ds*ds),0,1);
 const clearance=Math.hypot(x-t*dx,s-t*ds)-o.g.userData.trunkRadius;
 return 1-seaSmooth((clearance-.34)/.78)
}
// A long sight line should cost a few roof and wall batches, not a full
// market. Radius is measured from the camera even when turning in place.
function desertRange(o,soft){
 if(o.skyline)return soft?236:420;
 if(o.r>=10||o.far)return soft?87:168;
 return soft?65:133
}
function renderStructures(indoor=false){
 if(!indoor)drawMire();
 if(!indoor&&typeof kingPalace!=='undefined')kingPalace.draw();
 if(!indoor&&typeof husbandry!=='undefined')husbandry.draw();
 if(!indoor&&typeof highroad!=='undefined')highroad.draw();
 if(!indoor&&typeof chidaoba!=='undefined')chidaoba.draw();
 if(!indoor&&typeof emerald!=='undefined')emerald.draw();
 if(!indoor&&typeof blackthorn!=='undefined')blackthorn.scenery();
 if(!indoor&&typeof wildlands!=='undefined')wildlands.draw();
 if(!indoor&&typeof riverfolk!=='undefined')riverfolk.draw();
 const soft=typeof gpu==='undefined'||!gpu;
 const spread=W/(2*F),corner=Math.sqrt(1+spread*spread);
 for(let o of structures){
 const range=o.desert?desertRange(o,soft):soft?185:341;
 const distance2=(o.x-viewX)**2+(o.s-viewS)**2;
 // Conservative outer corner of the existing view wedge. Skip camera
 // transforms entirely for the other sectors, even on ultrawide screens.
 if(o.smallDetail&&distance2>(soft?44:75)**2)continue;
 if(distance2>(o.desert?o.r+range:corner*(o.r+range)+o.r)**2)continue;
 if(indoor&&!o.palace&&o.g.name!=='Gonio Royal Palace · interior'&&(U>-.2||viewS>140||Math.abs(viewX+332)>8))continue;
 if(!indoor&&o.outline&&(viewX-o.x)**2+(viewS-o.s)**2>=buildingRange(soft)**2)continue;
 let q=locationOf(o,viewRegions0);if(q.s< -o.r||q.s>range+o.r||Math.abs(q.x)>Math.max(0,q.s)*W/(2*F)+o.r)continue;
 if(o.skyline&&distance2>(soft?56:117)**2){
  drawTree(o.skyline);continue
 }
 const low=o.lod?distance2>o.lod[soft?0:1]**2:o.mosini?(viewX-o.x)**2+(viewS-o.s)**2>(soft?18:72)**2:q.s>(soft&&opts.adaptive&&typeof scale3!=="undefined"&&scale3<.56?25:soft?38:99);
 if(o.desert&&o.g.userData.trunkRadius&&player&&!player.eagle&&q.s<11&&Math.abs(q.x)<3){
  const previous=stageFade;
  stageFade=palmOcclusion(o,viewX,viewS,player);
  if(stageFade<1)drawTree(o.g);
  stageFade=previous;continue
 }
 drawTree(o.far&&low&&(o.citadel||o.r<35)?o.far:o.g);
 if(o.chamber&&!low&&q.s<16){drawTree(o.step);drawTree(o.chamber)}
 if(o.room&&!low&&(o.x-viewX)**2+(o.s-viewS)**2<(soft?18:28)**2)drawCottage(o.room)

 }
}
// Continuous ridges with several octave ridged relief, independent of the playable ground.
function massif(x,s){
 // Fold two intersecting chains along different axes. Narrow ribs die
 // away in saddles so that neighboring summits read as separate spurs.
 const a=x*.0068+s*.0033+.42*sin(.011*s-.007*x);
 const b=s*.0078-x*.0041+.24*cos(.013*x+.009*s);
 const round=t=>1.23*(Math.sqrt(1.058)-Math.sqrt(.058+t*t));
 const crest=round(sin(a)),cross=round(cos(b));
 const shelf=Math.max(crest*(.44+.56*cross),cross*(.38+.36*crest));
 const spine=round(sin(3.78*a+1.64*b+.54*sin(5*b)));
 const rib=1-Math.abs(sin(8.3*a-3.68*b+1.7*spine));
 const horn=round(cos(3.3*b-1.37*a));
 return 13+mountainRise*(49+298*shelf+79*horn*shelf+spine*spine*(17+52*shelf)+rib*(7+23*shelf))
}
// The backdrop samples the same clamped border for many entire columns.
// Cache only during the initial bake. Never retain terrain from an old save.
let borderBake=null;
function borderSample(x,s){
 const key=x===2928?s+5000:s===2192?x+12000:x;
 let h=borderBake.get(key);
 if(h===undefined){h=altitude(x,s);borderBake.set(key,h)}
 return h
}
// Only the unplayable perimeter may rise into the background range. The
// land between the passes and the ocean has a single surface at every LOD.
function terrainHeight(x,s){
 const X=Math.min(x,2928),S=clamp(s,-96,2192);
 const edge=Math.hypot(x-X,s-S);
 // Beyond the map, carve the channel *after* applying backdrop relief.
 // Sampling a clamped river here would extrude a second dry trench.
 const source=x>320&&x<565&&s>2128&&typeof wildlands!=='undefined';
 const h=edge>=365?0:source?regionalHeight(X,S):edge&&borderBake?borderSample(X,S):altitude(X,S);
 if(!edge)return source?wildlands.meltGrade(x,s,h):h;
 const shelf=seaSmooth((x-shoreX(s))/132);
 // The dry horizon is a second mesh beyond the walkable northern edge.
 const basin=seaSmooth((x-185)/310)*seaSmooth((1805-x)/365)*seaSmooth((s-2180)/185);
 const mesa=73+27*cos(x*.012+s*.007)+14*sin(.021*x-.015*s)+7*cos(.035*s+.025*x);
 const peak=seaY-3+((basin===1?mesa:massif(x,s)*(1-basin)+mesa*basin)-seaY+3)*shelf;
 const height=edge>=365?peak:h+(peak-h)*seaSmooth(edge/365);
 return source&&s<2532?wildlands.meltGrade(x,s,height):height
}
const landReach=1500;
const ridgeInk=ink('mountain',0,0,255,255);
function groundUV(x,s){
 return [((x*2+1024)*2047/2048+.5)/2048,((s+168)*3.25*4095/4096+.5)/4096]
}
// Local horizon occlusion. Reuse the normal stencil so all LODs sample
// the same terrain. Opposite slopes cancel on flat and tilted planes.
function terrainOcclusion(y,xp,xm,sp,sm,inv){
 const blocked=(Math.max(0,xp+xm-2*y)+Math.max(0,sp+sm-2*y))*.375*inv;
 return .23*blocked/(.55+blocked)
}
// At the perimeter of each coarse cell, fan out to the exact samples
// shared with the adjoining finer blocks.
function terrainPatch(x,s,w,h,pitch,core=false){
 const pos=[],uv=[],norm=[],ao=[],tri=[],lookup=new Map();
 function point(u,v){
  const id=Math.round(v*3)*512+Math.round(u*3);
  if(lookup.has(id))return lookup.get(id);
  const index=pos.length/3;lookup.set(id,index);
  const X=x+u,S=s+v;
  let y,dx,dz,xp,xm,sp,sm;
  if(core){
   const k=(Math.round((S+96)*.75)+1)*615+Math.round((X+448)*.75)+1,H=rootHeights;
   y=H[k];xp=H[k+1];xm=H[k-1];sp=H[k+615];sm=H[k-615];
   dx=(xp-xm)*.375;dz=(sp-sm)*.375;
   uv.push(...groundUV(X,S))
  }else{
   const d=4/3;
   y=terrainHeight(X,S);
   xp=terrainHeight(X+d,S);xm=terrainHeight(X-d,S);sp=terrainHeight(X,S+d);sm=terrainHeight(X,S-d);
   dx=(xp-xm)*.375;dz=(sp-sm)*.375;
   const [ice,stone]=alpine(X,S,y,Math.hypot(dx,dz));
   uv.push((ice*255+.5)/256,(stone*255+.5)/256)
  }
  const inv=1/Math.hypot(dx,1,dz);
  pos.push(X,y,-S);norm.push(-dx*inv,inv,dz*inv);
  ao.push(terrainOcclusion(y,xp,xm,sp,sm,inv));
  return index
 }
 const across=x>=-448&&x+w<=368,along=s>=-96&&s+h<=1088;
 const stride=[core||across&&s===1088,core||along&&x+w===-448,core||across&&s+h===-96,core||along&&x===368].map(f=>f?4/3:4);
 // Once both neighbors are beyond the possible detail radius, a
 // 16 m common edge is sufficient even for adjacent 32 m interiors.
 if(!core&&pitch>=16){
  if(s<=-480||s>=2576||x>=3312)stride[0]=16;
  if(s+h<=-480||s>=2576||x+w>=3312)stride[1]=16;
  if(s+h<=-480||s+h>=2576||x>=3312)stride[2]=16;
  if(s+h<=-480||s>=2576||x>=3312)stride[3]=16;
 }
 for(let j=0;j<h;j+=pitch)for(let i=0;i<w;i+=pitch){
  const border=[j===0,i+pitch===w,j+pitch===h,i===0];
  const a=point(i,j),b=point(i+pitch,j),c=point(i+pitch,j+pitch),d=point(i,j+pitch);
  if(!border.some((v,k)=>v&&stride[k]<pitch)){tri.push(a,b,c,a,c,d);continue}
  const centre=point(i+pitch/2,j+pitch/2);
  const loop=[a,b,c,d,a];
  for(let k=0;k<4;k++){
   const count=border[k]?pitch/stride[k]:1;
   let prev=loop[k];
   for(let m=1;m<=count;m++){
    const z=m*stride[k];
    const next=m===count?loop[k+1]:point(i+[z,pitch,pitch-z,0][k],j+[0,z,pitch,pitch-z][k]);
    tri.push(centre,prev,next);prev=next
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 geo.setAttribute('occlusion',new T.Float32BufferAttribute(ao,1));
 geo.setIndex(tri);
 const mesh=new T.Mesh(geo);
 mesh.name='Terrain';mesh.userData.ink=core?ink('ground',0,0,2047,4095):ridgeInk;
 return mesh
}
// Retain synchronous generation for the offline tools. During load, yield
// between rows so progress, input and the opening video clock keep moving.
function makeMountains(){
 for(const row of mountainBake()){}
}
async function loadMountainRows(progress){
 let last=performance.now();
 for(const amount of mountainBake()){
  if(performance.now()-last<38)continue;
  await progress(75+Math.floor(3*amount));
  last=performance.now()
 }
}
function* mountainBake(){
 atlasSize.ocean=[128,128];
 textures.ocean={w:128,h:128,data:new Uint32Array(128*128).fill(0xff876b3c)};
 textures.falling={w:128,h:128,data:new Uint32Array(128*128).fill(0xffdcd6a2)};
 let wet=ink('ocean',0,0,127,127);
 // One continuous surface. Even the far frustum corners stay inside the
 // western and lateral edges at sea level. Near shore the beach occludes it.
 const water=joint(null,'Black Sea horizon');
 const sheet=grid(water,'Open water',wet,24,48,(u,v)=>[-6396+6156*u,seaY,6144-12288*v,u,v]);
 water.updateMatrixWorld();seaTiles.push({mesh:sheet});
 // UVs interpolate climate weights. They never sample a picture of other peaks.
 const data=new Uint32Array(256*256);
 for(let i=0;i<65536;i++)data[i]=0xff000000|i;
 textures.mountain={w:256,h:256,data};
 borderBake=new Map();
 const xs=[-448,-400],ss=[-96,-64];
 while(xs.at(-1)<worldEdge.maxX+landReach)xs.push(xs.at(-1)+128);
 while(ss.at(-1)<worldEdge.maxS+landReach)ss.push(ss.at(-1)+128);
 while(ss[0]>worldEdge.minS-landReach)ss.unshift(ss[0]-128);
 mountainRows.length=0;
 for(let j=1;j<ss.length;j++){
  for(let i=1;i<xs.length;i++){
   const x=xs[i-1],s=ss[j-1],w=xs[i]-x,h=ss[j]-s;
   if(x<368&&s>=-96&&s<1088)continue;
   const rolling=x<624&&s<1344&&s>=-96;
   const riverTile=x<1332&&x+w>1105&&s<990&&s+h>32&&typeof riverfolk!=='undefined'||typeof wildlands!=='undefined'&&wildlands.riverTile(x,s,w,h);
   const palaceTile=x<2020&&x+w>1720&&s<716&&s+h>363&&typeof kingPalace!=='undefined';
   const valleyTile=typeof emerald!=='undefined'&&x<2860&&x+w>2221&&s<1040&&s+h> -48;
   const nightTile=typeof blackthorn!=='undefined'&&x+w>2112&&s+h>796;
   const beyond=Math.max(x-2928,s-2192,-96-s-h);
   const pitch=beyond>=0?(beyond>=600&&w===128&&h===128?32:16):nightTile||valleyTile||riverTile||palaceTile||typeof husbandry!=='undefined'&&husbandry.detailed(x,s,w,h)?4:rolling||x>230&&x<1600&&s>985&&s<2240?8:16;
   const row=mountainRows[j]??={s:s+h/2,start:distant.length,end:0};
   row.end=distant.length+1;
   distant.push({x:x+w/2,s:s+h/2,r:Math.hypot(w,h)/2,w,h,
    mesh:terrainPatch(x,s,w,h,pitch),near:null,
    detail(){if(pitch===4||beyond>300)return this.mesh;return this.near??=terrainPatch(x,s,w,h,4)}})
  }
  yield j/(ss.length-1)
 }
 borderBake=null
}
const visibleLand=[],mountainRows=[],mountainRanges=[106,144,180,212];
function drawMountains(){
 const f=W/(2*F),corner=Math.hypot(1,f);
 visibleLand.length=0;
 for(let j=1;j<mountainRows.length;j++){
  const row=mountainRows[j];
  if(Math.abs(row.s-viewS)>landReach+96)continue;
  for(let index=row.start;index<row.end;index++){
   const o=distant[index];
   const dx=o.x-viewX,ds=o.s-viewS,d=ds*U+dx*V;
   if(d< -o.r||Math.abs(dx*U-ds*V)>d*f+o.r*corner+1)continue;
   const r2=dx*dx+ds*ds;
   if(r2>(landReach+o.r)**2)continue;
   o.range2=r2;visibleLand.push(o)
  }
 }
 // Draw near ridges first so hidden triangles skip the material pass.
 visibleLand.sort((a,b)=>a.range2-b.range2);
 const software=typeof gpu==='undefined'||!gpu;
 const highRange=software&&opts.adaptive&&typeof scale3!=='undefined'&&scale3<.56?96:
  typeof sceneBudget==='function'?mountainRanges[sceneBudget('viewLevel')]??180:180;
 for(const o of visibleLand)drawGeometry(o.range2<(highRange+o.r)**2?o.detail():o.mesh,false,0);
 if(viewX< -252||V<Math.abs(U)*f)for(let o of seaTiles)drawGeometry(o.mesh,false,0);
}

// Shared by path planning, camera sweeps and combat occlusion. Work in the
// existing world bins, testing only potentially blocking objects.
function obstaclesNear(x,s,r,obs=[]){
 obs.length=0;
 const reach=r+6;
 for(let j=Math.floor((s-reach)/24);j<=Math.floor((s+reach)/24);j++)
 for(let i=Math.floor((x-reach)/24);i<=Math.floor((x+reach)/24);i++){
  const group=buckets.get(i+j*64);
  if(!group)continue;
  for(let k=0;k<group.length;k++){
   const b=group[k];
   if(b.hit&&Math.abs(b.x-x)<r+b.hit&&Math.abs(b.s-s)<r+b.hit)obs.push(b)
  }
 }
 const walls=r<=12?localWalls(x,s):barriers;
 for(let k=0;k<walls.length;k++){
  const b=walls[k];
  if(Math.abs(b.x-x)<r+b.w/2&&Math.abs(b.s-s)<r+b.d/2)obs.push(b)
 }
 return obs
}
const sightObstacles=[],pointObstacles=[];
function pointOpen(x,s,r,reach=2){
 return clearPoint(x,s,r,obstaclesNear(x,s,reach,pointObstacles))
}
function clearPoint(x,s,r,obs,overWater=false){
 if((!overWater&&dryDistance(x,s)<(x< -448?.45:3.25))||x>worldEdge.maxX||s<worldEdge.minS||s>worldEdge.maxS||canyonWeight(s)>.7&&Math.abs(x-riverX(s))<19.2)return false;
 for(let k=0;k<obs.length;k++){
  const b=obs[k];
  let dx=x-b.x,dz=s-b.s;
  if(b.obb){
   if(Math.abs(dx*b.c+dz*b.v)<b.halfW+r&&Math.abs(dx*b.v-dz*b.c)<b.halfD+r)return false;
   continue
  }
  if(b.hit?dx*dx+dz*dz<(r+b.hit)**2:Math.abs(dx)<b.w/2+r&&Math.abs(dz)<b.d/2+r)return false
 }
 return true
}
function freeLine(a,b,r,obs=obstaclesNear(a.x,a.s,distance(a,b)+1,sightObstacles)){
 if((a.levy||b.levy)&&globalThis.guardianChapter?.river?.inFight())return true;
 let n=Math.ceil(distance(a,b)/.27);
 for(let j=1;j<=n;j++)if(!clearPoint(a.x+(b.x-a.x)*j/n,a.s+(b.s-a.s)*j/n,r,obs))return false;
 return true
}
function safeSpot(a,r=.46,range=6){
 let obs=obstaclesNear(a.x,a.s,range+1);
 for(let j=0;j<=range*4;j++)for(let k=0;k<Math.max(1,j*3);k++){
 let x=a.x+j*.25*cos(k*2.4),s=a.s+j*.25*sin(k*2.4);
 if(clearPoint(x,s,r,obs))return {x,s}
 }
 return null
}
// Bounded local search with a direct-path fast path. Compress the route
// into visible corners to avoid zig-zags and keep turns away from walls.
const pathMoves=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const routeQueue=[],routeSeen=new Set(),routeObstacles=[];
const routeNodes=Array.from({length:128},()=>({x:0,s:0,i:0,j:0,g:0,f:0,parent:null}));
function walkRoute(a,b,r=.46){
 let length=distance(a,b),step=length>18?1:.59,obs=obstaclesNear(a.x,a.s,length+9,routeObstacles);
 if(!clearPoint(b.x,b.s,r,obs))return null;
 if(freeLine(a,b,r,obs))return [b];
 const queue=routeQueue,seen=routeSeen,start=routeNodes[0];
 queue.length=0;seen.clear();start.x=a.x;start.s=a.s;start.f=length;
 let used=1;
 queue.push(start);
 for(let count=0;queue.length&&count<950;count++){
  let best=0;for(let i=1;i<queue.length;i++)if(queue[i].f<queue[best].f)best=i;
  let p=queue[best];queue[best]=queue.at(-1);queue.pop();
  if(distance(p,b)<step*4&&freeLine(p,b,r,obs)){
   const route=[b];let nextCorner=p;
   while(p){
    if(!freeLine(p,route[0],r,obs))route.unshift({x:nextCorner.x,s:nextCorner.s});
    nextCorner=p;p=p.parent
   }
   return route
  }
  for(let [dx,ds] of pathMoves){
   let i=p.i+dx,j=p.j+ds,id=i*2048+j;if(seen.has(id))continue;
   const q=routeNodes[used]??={};
   q.x=a.x+i*step;q.s=a.s+j*step;q.i=i;q.j=j;q.g=p.g+step*(dx*ds?1.4142:1);q.parent=p;
   if(q.g>length+22||Math.hypot(i,j)*step>length+8||!freeLine(p,q,r,obs))continue;
   used++;q.f=q.g+distance(q,b)*1.14;seen.add(id);queue.push(q)
  }
 }
 return null
}
function steerYaw(a,angle,limit){
 const e=Math.atan2(sin(angle-a.angle),cos(angle-a.angle));
 a.angle+=clamp(e,-limit,limit);return e
}

// Side wings are continuous with the original throne room. The right
// passage descends below the courtyard, so figures and cameras sample
// its tread height independently of the outside ground mesh.
const palaceDoors=[];
function floorLevel(x,s){
 if(x>1960&&x<1966&&s>872&&s<916&&typeof husbandry!=='undefined'){
  const h=husbandry.deck(x,s);if(h!=null)return h
 }
 if(gonioDeck(x,s)){
  const h=typeof gonioWalkHeight==='function'?gonioWalkHeight(x,s):null;
  if(h!=null)return h;
  if(Math.abs(x+332)>42)return 1.4
 }
 const ground=terrainLevel(x,s);
 return s>1419&&s<1969&&typeof snowVillage!=='undefined'?snowVillage.level(x,s,ground):ground
}
function terrainLevel(x,s){
 if(rootHeights&&x>147&&x<264&&s>384&&s<490&&typeof caverns!=='undefined'&&caverns.reserve(x,s))return rootLevel(x,s);
 if(x> -198&&x< -194&&s>=860&&s<=900){
  const deck=pilgrimDeck(x,s);if(deck!=null)return deck
 }
 if(x< -213&&x> -356&&s>212&&s<303&&typeof tsikhisdziri!=='undefined'){
  const y=tsikhisdziri.deck(x,s);if(y!=null)return y;
  if(rootHeights)return rootLevel(x,s)
 }
 if(x>2480&&x<2580&&s>300&&s<735&&typeof emerald!=='undefined'){
  const y=emerald.deck(x,s);if(y!=null)return y
 }
 if(typeof highroad!=='undefined'&&(x>=1216&&x<=1234&&s>495&&s<501||x>=1980&&x<=2004&&s>336&&s<344)){
  const y=highroad.deck(x,s);if(y!=null)return y
 }
 if(x>1847&&x<1897&&s>=510&&s<=626&&typeof kingPalace!=='undefined'){
  const y=kingPalace.deck(x,s);if(y!=null)return y
 }
 if(x>1166&&x<1244&&s>466&&s<567&&typeof riverfolk!=='undefined'){
  const h=riverfolk.deck(x,s);if(h!=null)return h
 }
 if(x>490&&x<955&&s>1120&&s<2030&&globalThis.desertVillage){const h=desertVillage.deck(x,s);if(h!=null)return h}
 if(typeof wildlands!=='undefined'&&x>1811&&x<1817&&s>1362&&s<1368){
  const h=wildlands.stairs(x,s);if(h!=null)return h
 }
 if(typeof wildlands!=='undefined'&&(x>304&&x<943||x>2000&&x<2040)){
  const h=wildlands.deck(x,s);if(h!=null)return h
 }
 if(typeof riverTour!=='undefined'&&x>104&&x<131){
  const y=riverTour.deck(x,s);if(y!=null)return y
 }
 if(onJetty(x,s))return Math.max(-1.37,altitude(x,s));
 if(crossings(s)<2.75){
  let j=s<200?109:s<450?310:603;
  if(Math.abs(x-riverX(j))<=8)return bridgeHeight(j)
 }
 // The upper passes are steep enough for the analytical crest to sit
 // above a triangle. Place both the walker and camera on the visible face.
 if(x>=-448&&(s>=1088||x>=368)){
  const X=4*Math.floor(x/4),S=4*Math.floor(s/4),u=(x-X)/4,v=(s-S)/4;
  const west=X===368&&S<1088,south=S===1088&&X<368;
  if(west||south){
   // First band touches the finer valley edge. Match the same fan as terrainPatch.
   const a=west?v:u,b=west?u:v;
   const at=(i,j)=>altitude(X+4*(west?j:i),S+4*(west?i:j));
   const d=Math.min(a,b,1-a,1-b),r=1-2*d;
   if(!r)return at(.5,.5);
   const side=(b===d||1-b===d),t=((side?a:b)-d)/r;
   const n=b===d?3:1,k=Math.min(n-1,Math.floor(n*t));
   const end=q=>side?at(q,b<.5?0:1):at(a<.5?0:1,q);
   return 2*d*at(.5,.5)+r*((k+1-n*t)*end(k/n)+(n*t-k)*end((k+1)/n))
  }
  return altitude(X,S)*(1-Math.max(u,v))+altitude(X+4,S+4)*Math.min(u,v)+
   (u>v?altitude(X+4,S)*(u-v):altitude(X,S+4)*(v-u))
 }
 if(s>830&&x>=-448&&!inAudience(x,s)&&rootHeights)return rootLevel(x,s);
 if(!inRoyalHall(x,s))return Math.abs(x+332)<9&&s>122.7&&s<=130.45?1.48+(Math.abs(x+332)<1.67?.044:0):altitude(x,s);
 const upper=upperGonio(x,s);
 x+=228;s-=41;
 if(upper)return 1.48+2.4*(x< -121.68?clamp((s-101)/4.8,0,1):1);
 if(x>-93.5)return 1.47-2.4*clamp((x+93.5)/4,0,1);
 return 1.48+royalRise(x,s)+(Math.abs(x+104)<1.67&&s<97.66?.044:0)
}
function royalZone(x,s){
 const upper=upperGonio(x,s);x+=228;s-=41;
 if(upper)return x< -121.68?L('Royal stair','სამეფო კიბე'):x< -110?L('Royal archive','სამეფო არქივი'):L('King’s chamber','მეფის საძინებელი');
 if(x< -114)return s<94.35?L('Feast hall','სანადიმო დარბაზი'):s>97.65?L('War council','სამხედრო საბჭო'):L('West gallery','დასავლეთის გალერეა');
 if(x> -94)return s<94.35?L('Armoury','საჭურველი'):s>97.65?L('Marani','მარანი'):L('Vault stairs','სარდაფის კიბე');
 return L('Hall of the Golden Ram','ოქროს ვერძის დარბაზი')
}
function ram(g,x,y,z,scale=1,angle=0){
 let r=joint(g,'Golden ram of Colchis',x,y,z);r.scale.setScalar(scale);r.rotation.y=angle;
 oval3(r,'Fleece',gold,0,.82,0,.36,.46,.66);
 oval3(r,'Head',gold,0,1.21,.57,.25,.29,.28);
 oval3(r,'Muzzle',bronze,0,1.09,.81,.145,.13,.17);
 for(let k of [-1,1]){
  oval3(r,'Onyx',blackIron,.17*k,1.27,.757,.042,.041,.036,7,4);
  let pts=[],rs=[];
  for(let i=0;i<=16;i++){
   let a=i*.39,t=.32-i*.015;pts.push([k*(.29+i*.009),1.2+t*cos(a),.55+t*sin(a)]);rs.push(.096-.0047*i)
  }
  sweepTree(r,'Spiral horn',bronze,pts,rs,7);
  for(let s of [-1,1])rod(r,'Hoof',gold,[k*.18,0,s*.39],[k*.18,.76,s*.37],.073,.128,8)
 }
}
function royalCrest(g,x,y,z,r){
 let seal=joint(g,'Royal sun seal',x,y,z);
 button3(seal,'Bronze relief',bronze,0,0,0,r);
 button3(seal,'Enamel',paint(0x164338,.35),0,0,r*.18,r*.85);
 for(let i=0;i<7;i++){
  let a=i*2*pi/7;
  let ray=oval3(seal,'Spinning sun',gold,r*.408*sin(a),r*.408*cos(a),r*.34,r*.092,r*.37,r*.043,8,5);ray.rotation.z=.46-a
 }
 button3(seal,'Garnet',paint(0xaf2117,.83),0,0,r*.36,r*.17)
}
function palaceExpansion(keep){
 const oak=ink('soils',642,673,1234,1174,.18,0x905f47),ivory=paint(0xd6bf92,.09);
 const flame=paint(0xffda7a,.94);
 for(let side of [-1,1]){
  let X=-104+side*9.5;
  boundary(X,96,1.1,3.1);
  for(let k of [-1,1]){
   courses(keep,'Door jamb',side*9.5,4.5,k*4,1.1,9,5);
   boundary(X,96-k*4,1.1,5);
   block3(keep,'Gilded frame',gold,side*8.905,2,k*1.48,.12,4,.13);
   let hinge=joint(null,'Bronze gallery door');
   block3(hinge,'Cedar',oakGate,0,2,-k*.75,.115,4,1.5);
   for(let h of [.34,1.83,3.65])block3(hinge,'Hinge',bronze,0,h,-k*.75,.155,.085,1.45);
   oval3(hinge,'Knob',gold,0,1.47,-k*1.23,.17,.085,.086,9,6);
   hinge=bakeScenery(hinge);putStructure(hinge,X,96-k*1.5,0,13.44,4);
   palaceDoors.push({hinge,X,sign:-k*side,f:0});structures.at(-1).palace=true
  }
  block3(keep,'Gilded lintel',gold,side*9.5,4.14,0,1.23,.26,3.34);
  block3(keep,'Overdoor',masonry,side*9.5,6.64,0,1.1,4.76,3);
  let wing=joint(null,side<0?'Royal west wing':'Vaults of Gonio'),east=side>0;
  // Room coordinates measure metres outwards from the royal axis.
  function item(name,mat,x,y,z,w,h,d,solid=false){
   if(solid)boundary(-104+side*x,96-z,w,d,y+h/2-(east?2.4:0));
   if(mat===masonry&&h>2)return courses(wing,name,side*x,y-(east?2.4:0),z,w,h,d);
   return block3(wing,name,mat,side*x,y-(east?2.4:0),z,w,h,d)
  }
  item('Outer wall',masonry,23.5,4,0,1,8,13,true);
  item('End wall',masonry,16.8,4,6.5,13.9,8,1,true);
  if(east)for(const k of [-1,1])item('Vault foundation',ashlar,9.68,1.26,k*4,1.01,2.56,5);
  if(east)item('End wall',masonry,16.8,4,-6.5,13.9,8,1,true);
  else{
   item('Stair jamb',masonry,13.73,4,-6.5,7.46,8,1,true);
   item('Stair jamb',masonry,22.14,4,-6.5,2.28,8,1,true);
   item('Overdoor',masonry,19.23,6,-6.5,3.56,4,1);
   item('Stair rail',masonry,17.51,1.01,-5.18,.29,2.02,1.7,true)
  }
  grid(wing,'Soffit',oak,1,1,(u,v)=>[side*16.65+(u-.5)*14,east?4.85:7.25,(v-.5)*13],true);
  for(let j=0;j<5;j++)item('Roof beam',oak,11+j*2.74,6.98,0,.28,.54,13);
  item('Timbered ceiling',oak,16.65,7.44,0,14,.3,13);
  item('Slate roof',roofDark,16.65,7.79,0,14.4,.4,13.7);
  for(let i=0;i<3;i++)for(let j=-1;j<=1;j++)item('Inlaid floor',marbleCourt,12.07+4.4*i,-.075,j*4.33,4.41,.29,4.34);
  if(!east){
   royalLamp(wing,-14.98,3.83,3.85,1.05,7.36,10);
   royalLamp(wing,-13.95,4.44,-4.05,.78,7.36,8);
   item('Hearth cornice',vineGold,22.21,2.64,4.17,1.64,.33,3.69);
   item('Fleece relief',ramStone,22.02,4.11,4.17,.91,2.62,2.62);
   item('Board runner',royalRug,15,1,3.99,5.39,.021,1.31);
   for(let j=0;j<3;j++){
    const x=-13.32-1.63*j;
    form(wing,'Wine ewer',bronze,[[1.63,.12,.12,4,x],[1.52,.074,.074,4,x],[1.27,.179,.179,4,x],[1.01,.109,.109,4,x]],12);
    for(let i=0;i<8;i++)oval3(wing,'Grapes',paint(0x653148,.4),x-.39+.103*cos(i*2),1.068+.055*(i%3),4+.092*sin(i*2),.064,.066,.065,6,4)
   }
  }
  for(let k of [-1,1]){
   if(!east&&k===1){
    // Open the feast hall into the long gallery. The centre aisle stays clear.
    for(const x of [10.48,17.19,22.57]){
     item('Feast pier',masonry,x,3.57,1.73,.57,7.14,.57,true);
     for(const y of [.55,4.61,6.52])item('Feast capital',vineGold,x,y,1.73,.75,.47,.75)
    }
    item('Gallery beam',vineGold,16.5,6.99,1.73,13.5,.52,.74);
    continue
   }
   item('Gallery partition',masonry,22.04,3.5,k*1.73,2,7,.38,true);
   item('Gallery partition',masonry,14.02,3.5,k*1.73,8.07,7,.38,true);
   item('Gallery architrave',vineGold,19.53,5.24,k*1.73,3.09,3.5,.43);
   item('Gallery border',gold,20,.09,k*1.26,5.7,.032,.06)
  }
  item('Runner',royalRug,19.48,.084,0,6.53,.032,2.49);
  if(east){
   for(let i=0;i<16;i++)item('Stair',masonry,10.63+i*.25,2.36-i*.15,0,.255,.19,3.07);
   item('Landing',masonry,10.06,2.37,0,1.08,.21,3.07);
   for(let j=0;j<5;j++){
    const x=11.32+1.25*j;
    button3(wing,'Bronze shield',bronze,x,-.61,5.82,.59);
    button3(wing,'Boss',gold,x,-.61,5.64,.19);
    rod(wing,'Spear',oak,[x, -2.35,2.12],[x,.45,2.12],.037,.037,7);
    rod(wing,'Leaf point',silver,[x,.45,2.12],[x,.91,2.12],.112,.005,7)
   }
   item('Spear rack',oak,13.78,.75,2.15,5.48,1.39,.23,true);
   item('Weapons rack',oak,17,.7,5.3,3.4,1.44,.46,true);
   for(let i=0;i<6;i++){
    let x=15.8+i*.48;
    item('Blade',silver,x,1.95,5.03,.106,1.55,.061);
    item('Crossguard',gold,x,1.26,5,.37,.06,.1);
    item('Grip',strap,x,1.08,5,.06,.28,.08)
   }
   // Sunken jars leave the central aisle clear.
   for(let i=0;i<5;i++)for(const k of [-1,1]){
    const x=11.49+i*1.46,z=-4+k*1.26;
    form(wing,'Qvevri',paint(0xab5b32),[[-2.14,.52,.52,z,x],[-2.32,.62,.62,z,x],[-2.68,.67,.67,z,x]],14);
    const open=i===4&&k===1;
    oval3(wing,'Jar lid',open?paint(0x581628,.87):coping,x,open?-2.213:-2.126,z,.51,.068,.51,14,5)
   }
   for(let j=0;j<3;j++){
    const x=11.5+4.52*j;
    grid(wing,'Stone wine vault',ashlar,1,14,(u,v)=>[x+4.55*(u-.5),.14+1.99*sin(pi*v),-3.96+2.05*cos(pi*v)]);
    for(let k=0;k<13;k++){
     const a=(k+.5)*pi/13;
     block3(wing,'Vault rib',coping,x,.16+1.9*sin(a),-3.96+1.92*cos(a),.39,.51,.22).rotation.x=-a
    }
   }
   item('Press',oak,22.01,1.17,-4,1.41,2.21,2.6,true);
   for(let z of [-3.31,-4.67])form(wing,'Wine pitcher',paint(0x9c5438),[[.61,.13,.13,z,21.9],[.49,.1,.1,z,21.9],[.17,.31,.31,z,21.9],[-.08,.2,.2,z,21.9]],12)
  }else{
   item('Council table',oak,13.95,.82,-4.09,5.19,.25,1.98,true);
   for(let x of [11.82,16.08])item('Trestle',oak,x,.43,-4.09,.26,.86,1.61);
   item('Sea',paint(0x335063),13.95,.953,-4.09,5.06,.05,1.89);
   grid(wing,'Carved mountain map',limestone,32,16,(u,v)=>{
    const h=Math.max(0,.68*v+.19*sin(u*18)+.14*sin(v*32+u*17)-.12);
    return [-16.42+4.94*u,.945+h,-3.17-1.83*v]
   });
   for(let i=0;i<5;i++)item('Fort marker',bronze,12.26+i*.83,1.22,-3.9,.16,.49,.16);
   for(const x of [12.4,15.67])for(const z of [-2.54,-5.57]){
    item('Stool',oak,x,.29,z,.52,.57,.49,true);
    item('Seat',royalRug,x,.62,z,.59,.11,.55)
   }
   stagStandard(wing,-14.12,6.12,-5.77,2.66,3.68);
   item('Banquet table',oak,15,.864,3.99,5.32,.26,1.34,true);
   for(let k of [-1,1]){
    for(let j of [-1,1])item('Leg',oak,15+2.23*k,.44,3.99+j*.47,.2,.84,.21);
    item('Bench',oak,15,.43,3.99+k*1.07,4.71,.33,.35,true);
    for(let i=0;i<5;i++){
     let x=13+i,z=3.99+k*.36;
     oval3(wing,'Plate',ivory,-x,1.024,z,.236,.029,.223,10,4);
     oval3(wing,'Bread',paint(0xcc8748),-x,1.083,z,.166,.067,.095,9,5);
     item('Cup',gold,x+.32,1.117,z,.134,.22,.126)
    }
   }
   item('Kitchen hearth',masonry,22.3,1.28,4.17,1.24,2.54,3.29,true);
   item('Hearth',blackIron,21.63,1.02,4.17,.15,1.55,2.45);
   for(let i=0;i<9;i++)oval3(wing,'Fire',flame,-21.49,.62,3.31+i*.21,.17,.32+.14*sin(i*4),.14,7,5);
   form(wing,'Cauldron',blackIron,[[1.62,.41,.41,4.17,-21.31],[1.29,.58,.58,4.17,-21.31],[.99,.21,.21,4.17,-21.31]],14)
  }
  if(!east){
   for(let i=0;i<3;i++){
    const x=13.05+i*3.06;
    item('Mountain view',ink('land',115+236*i,65,446+236*i,504,.22,0xccdaff),x,3.1,5.94,2.16,3.14,.09);
    for(const k of [-1,1])item('Reveal',coping,x+1.16*k,2.48,5.75,.23,2.1,.44);
    item('Sill',coping,x,1.46,5.71,2.63,.2,.58);
    for(let j=0;j<11;j++){
     const a=(j+.5)*pi/11;
     item('Arch',coping,x+1.16*cos(a),3.52+1.16*sin(a),5.75,.37,.33,.47).rotation.z=pi/2-a
    }
   }
  }
  for(let z of [-2.66,2.66])fireBowl(wing,side*21.87,z,-104+side*21.87,96-z,east?-2.32:.08);
  wing=bakeScenery(wing);putStructure(wing,-104,96,0,13.4,27);
  Object.assign(structures.at(-1),{x:-104+side*16.5,palace:true,r:12,outline:[14,8.8,13,9]});

 }
 let fountain=joint(null,'Fountain of the Fleece');
 form(fountain,'Marble bowl',masonry,[[.83,2.3,2.3],[.66,2.34,2.34],[.09,1.94,1.94]],24);
 oval3(fountain,'Pool',ink('ocean',0,0,127,127),0,.72,0,2.22,.063,2.22,24,4);
 rod(fountain,'Pedestal',bronze,[0,.12,0],[0,1.69,0],.76,.43);
 ram(fountain,0,1.69,0,1.14);
 putStructure(bakeScenery(fountain),-111,75,0,null,5);boundary(-111,75,4.3,4.3);
 for(let side of [-1,1]){
  let g=joint(null,'Herb garden');
  block3(g,'Raised bed',masonry,0,.33,0,2.4,.69,6.2);
  for(let j=0;j<12;j++){
   let x=.65*(j%2?1:-1),z=j*.49-2.7;
   oval3(g,'Boxwood',paint(0x486337),x,.81,z,.66,.51,.77,7,4);
   for(let k=-1;k<=1;k++)oval3(g,'Rose',paint(j%3?0xb04837:0xdea667),x+.28*k,1.29-.08*Math.abs(k),z,.105,.11,.12,6,4)
  }
  let x=-104+side*14.27;putStructure(bakeScenery(g),x,80);boundary(x,80,2.4,6.2)
 }
}
function swingDoors(){/* Gonio’s gallery doors stay bolted. */}
function riverDetails(){
 // Flowing water is a separate surface in the deep channel. The collision
 // boundary remains on the safe ledge, above the animated waterline.
 if(typeof riverTour!=='undefined')riverTour.build();
 else for(let i=0;i<5;i++){
  let base=346+21*i,g=joint(null,'Turquoise channel');
  grid(g,'Current',ink('ocean',0,0,127,127,0,0xafffdf),12,25,(u,v)=>{
   let s=base+v*21;return [riverX(s)+19*(u-.5),-7.18+.065*sin(s+u*9),-s,u,v]
  });
  putStructure(g,0,0,0,0,20);Object.assign(structures.at(-1),{x:riverX(base+10),s:base+10})
 }
 if(!(typeof caverns!=='undefined'))for(let k of [-1,1]){
  let g=joint(null,'Cave pool');
  oval3(g,'Spring',ink('ocean',0,0,127,127),0,0,0,1.51,.048,2.64,24,5);
  for(let i=0;i<16;i++){
   let t=i*pi/8;
   oval3(g,'Wet cobble',ink('soils',22,661,427,1161,.67,0x968e80),1.55*sin(t),.06,2.53*cos(t),.28,.21+.078*sin(7*i),.37,7,5)
  }
  putStructure(bakeScenery(g),157+2.87*k,430+6*k,0,15.15,4);
  boundary(157+2.87*k,430+6*k,2.46,4.34)
 }
 for(let i=0;i<6;i++){
  let s=301+14*i,g=joint(null,'Pebble strand');
  for(let j=0;j<64;j++){
   let z=j*14/64,x=shoreX(s+z)+4.1+3.34*(1+sin(i+j*13.59)),r=.06+.14*sin(j*10)**2;
   oval3(g,'Shingle',paint([0x706965,0x868884,0x8e7b70,0x988e7c][j%4],.28),x,altitude(x,s+z),-s-z,r,.56*r,.79*r,6,3)
  }
  putStructure(bakeScenery(g),0,0,0,0,11);Object.assign(structures.at(-1),{x:shoreX(s+7)+8,s:s+7})
 }
 for(let i=0;i<5;i++){
  let s=296+i*65,x=pathX(s)+(i%2?10:-11);
  if(originalStages.some(a=>distance(a,{x,s})<16))continue;
  let g=joint(null,'Ruined wayside shrine');
  for(let k of [-1,1]){
   let h=k<0?2.83:2.24;block3(g,'Weathered pier',masonry,k*1.52,h*.5,0,1.04,h,.92,.88);
   block3(g,'Moss',mossBark,k*1.52,h,0,1.15,.2,.98);
   boundary(x+k*1.52,s,1.04,.92)
  }
  let fallen=block3(g,'Lintel',masonry,0,.36,-1.18,3.73,.71,.84);fallen.rotation.z=-.14;
  royalCrest(g,-1.52,1.89,.48,.37);putStructure(bakeScenery(g),x,s,0,null,6)
 }
}

// Boat exchanges take place above the gorge. Land simulation and saves stay
// on the trail while the camera and skiff follow the river below.
let voyage=null,skiff=null;
const landings=[{get x(){return riverX(351)+31},s:351},landmarks.find(a=>a.id==='martvili')];
function riverLanding(p){
 return landings.findIndex(a=>distance(p,a)<5.8)
}
function makeRiverBoat(){
 let hull=joint(null,'Martvili skiff'),oak=ink('soils',70,154,404,528,0,0xbb7c48),trim=paint(0xa57037);
 const point=(u,v)=>{
  let t=u*2-1,r=2*v-1;
  return [r*(.83-.81*t**4),-.14+.68*r*r+.26*t**4,-3.1*t]
 };
 grid(hull,'Hollowed oak hull',oak,32,12,(u,v)=>[...point(u,v),u,v]);
 for(let side of [0,1])for(let i=0;i<20;i++){
  let a=point(i/20,side),b=point((i+1)/20,side);
  rod(hull,'Gunwale',wood3,a,b,.059,.06,7);
  if(!(i%3))oval3(hull,'Bronze pin',trim,a[0],a[1]+.05,a[2],.028,.023,.028,6,3)
 }
 for(let z of [-2.4,-1.45,-.65,.26,1.2,2.4])regionSolid(hull,'Oak thwart',wood3,0,.38,z,Math.abs(z)>2?1.02:1.44,.093,.26);
 rod(hull,'Stem',wood3,[0,.38,-2.99],[0,.98,-3.2],.083,.077,9);
 oval3(hull,'Bronze sun',trim,0,.93,-3.11,.105,.105,.045,12,7);
 let g=joint(null,'Rowboat'),oars=[];g.add(bakeScenery(hull));
 for(let sign of [-1,1]){
  let o=joint(g,'Oar');o.position.set(.83*sign,.61,-.66);
  rod(o,'Shaft',wood3,[-sign*.52,.14,0],[sign*1.34,-.47,0],.039,.057,8);
  oval3(o,'Paddle',oak,sign*1.52,-.54,0,.34,.13,.056,10,5).rotation.z=-.32*sign;
  oars.push(o)
 }
 return {g,oars}
}
function riverMarkers(){
 for(let p of landings){
  let g=joint(null,'Boat trail marker');
  for(let j of [-1,1])rod(g,'Post',wood3,[.88*j,-1,0],[.88*j,2.44,0],.079,.072,8);
  regionSolid(g,'Hanging sign',wood3,0,1.87,0,2.15,.94,.16);
  let ivory=paint(0xffe8ac);
  for(let z of [-.11,.11])for(let j of [-1,1]){
   rod(g,'Skiff',ivory,[0,1.66,z],[.47*j,1.68,z],.04,.04,8);
   rod(g,'Skiff',ivory,[.47*j,1.68,z],[.71*j,1.92,z],.04,.04,8);
   rod(g,'Oar',ivory,[0,1.74,z],[.41*j,2.16,z],.03,.03,6)
  }
  putStructure(g,p.x-2.65,p.s,pi/2,altitude(p.x-2.65,p.s),4);
  boundary(p.x-2.65,p.s,.28,2.1)
 }
}
function embark(i){
 if(combat||rideTransition||voyage||i<0)return;
 if(player.mounted){announce(L('Dismount to board the boat','ნავში ჩასასხდომად ჩამოქვეითდი'));return}
 // A cancelled whistle must not resume when leaving the boat.
 haltCall(horseState);player.whistle=0;
 if(companionMount&&!saba?.mounted&&!companionMount.transition)haltCall(companionMount);
 skiff??=makeRiverBoat();
 voyage={i,dir:i?-1:1,s:landings[i].s,side:0,speed:0,pull:0,stroke:0,look:0};
 keys={};player.speed=0;checkpoint();$('hud').classList.toggle('boating',true);
 $('bark').hidden=true;$('toast').textContent='';$('damage').style.opacity=0;
 $('leaveBoat').textContent=touch?L('Return to shore','ნაპირზე დაბრუნება'):L('T · Return to shore','T · ნაპირზე დაბრუნება')
}
function landBoat(finish){
 if(voyage?.tour){riverTour.interact();return}
 if(!voyage)return;
 let q=finish&&safeSpot(landings[1-voyage.i],.54,3);
 voyage=null;keys={};$('hud').classList.toggle('boating',false);
 if(q){
  Object.assign(player,q);saba=null;syncCompanion();
  heading=0;resetLife();checkpoint();
 }
 lastHud=-100;lastDraw=now;stillKey='';
 announce(L('Martvili landing','მარტვილის ნავმისადგომი'))
}
// Both blades share a stroke. Start the wooden lock just before the
// splash at the waterline (roughly 0.8 radians into the downstroke).
// Use the animation clock, including when the oars run in reverse.
const oarSamples=['oar0','oar1','oar2'];
function oarSound(boat,previous,crew){
 const phase=boat.stroke;
 if(boat.pull<.22||phase===previous||boat.turtle)return;
 const entry=phase>previous?.46:pi-.46;
 if(Math.floor((previous-entry)/(2*pi))===Math.floor((phase-entry)/(2*pi)))return;
 if(!opts.sound||!begun||mode!=='play'||now<boat.nextSplash)return;
 boat.nextSplash=now+.32;
 const n=boat.oarTake=((boat.oarTake??-1)+1+(Math.random()<.5?1:0))%oarSamples.length;
 const pace=clamp(Math.abs(boat.speed)/fastRowSpeed,0,1);
 const weight=(.32+.18*pace)*boat.pull*(crew?1.08:1);
 effect(oarSamples[n],weight,.91+.19*pace+.045*(Math.random()-.5))
}
function paddle(v,dt,forward,steer){
 let target=forward<0?forward*2.7:.77+4.9*forward;
 v.speed+=(target-v.speed)*(1-Math.exp(-2.6*dt));
 v.s=clamp(v.s+v.dir*dt*v.speed,351,390);
 v.side=clamp(v.side+dt*(steer*2.7-.13*v.side+.22*sin(v.s*1.2)),-3.35,3.35);
 // The current can carry the skiff while the oars rest.
 const effort=Math.min(1,Math.abs(forward)+.62*Math.abs(steer));
 v.pull+=(effort-v.pull)*(1-Math.exp(-6*dt));
 v.stroke+=dt*(1.1+.87*Math.abs(v.speed))*v.pull*(forward<0?-1:1);
 v.x=riverX(v.s)+v.dir*v.side;
 v.yaw=(v.dir<0?pi:0)+Math.atan((riverX(v.s+1)-riverX(v.s-1))*.5)+steer*.108;
 return v.dir>0?v.s>=390:v.s<=351
}
function riverTick(dt,draw){
 let v=voyage,forward=clamp(+(keys.KeyW||keys.ArrowUp||0)-+(keys.KeyS||keys.ArrowDown||0)+stickY,-1,1),
 steer=clamp(+(keys.KeyD||keys.ArrowRight||0)-+(keys.KeyA||keys.ArrowLeft||0)+stickX,-1,1);
 const before=v.stroke;
 if(paddle(v,dt,forward,steer)){landBoat(true);return}
 if(forward||steer)oarSound(v,before,false);
 if(!draw)return;
 updateAmbient();
 const {g,oars}=skiff,bob=.041*sin(now*2.1);
 const surface=typeof riverTour!=='undefined'?riverTour.level(v.s):-7.18;
 g.position.set(v.x,surface+bob,-v.s);g.rotation.set(0,-v.yaw,.023*sin(now*1.67)-.021*steer,'YXZ');
 for(let i=0;i<2;i++){
  let sign=i?1:-1;
  oars[i].rotation.set(0,sign*.51*cos(v.stroke)*v.pull,sign*(.073-.17*sin(v.stroke)*v.pull),'YXZ')
 }
 g.updateMatrixWorld();
 frameWorld(v.x,v.s,v.yaw+v.look,.28,0,surface+1.37+bob-floorLevel(v.x,v.s),.418,0);
 drawTree(g);
 presentWorld('voyage');
 weather();
 $('zone').textContent=L('Martvili Canyon','მარტვილის კანიონი');
 $('task').textContent=L('Next landing','შემდეგი ნავმისადგომი')+' · '+Math.ceil(Math.abs(v.s-landings[1-v.i].s))+L(' m',' მ');
 $('hint').textContent=touch?L('Use the stick to steer','მიმართულება ჯოისტიკით შეცვალე'):L('W / S  Row and brake    ·    A / D  Steer    ·    Drag to look','W / S  მოსმა და დამუხრუჭება    ·    A / D  მოხვევა')
}


// Black Sea free travel. The river trip retains its own itinerary and controls.
const seaY=-2.2,jettyX=shoreX(343),fleet=[];
let offshore=null;
const coastalModels={};
const onJetty=(x,s)=>Math.abs(s-343)<1.52&&Math.abs(x-jettyX)<7;
function maySwim(p){
 return p===player&&!p.mounted&&!combat&&!rideTransition&&!p.flight&&!p.traverse&&!p.roof
}
function beachEdge(p){
 return gonioDeck(p.x,p.s)||maySwim(p)||isleAt(p.x,p.s)?worldEdge.minX:shoreX(p.s)+3.2
}
function seaSmooth(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
function dockFleet(){
 fleet.length=0;
 for(let s of [325,339.45,346.55]){
  const x=s===325?shoreX(s)-4.5:jettyX-4.5;
  fleet.push({id:fleet.length,x,s,yaw:-pi/2,home:{x,s,yaw:-pi/2},speed:0,turn:0,stroke:0,pull:0})
 }
}
function hullDistance(p,b){
 const x=p.x-b.x,z=p.s-b.s,u=x*sin(b.yaw)+z*cos(b.yaw);
 return Math.hypot(x*cos(b.yaw)-z*sin(b.yaw),Math.max(0,Math.abs(u)-2.22))
}
function nearSkiff(p,swimming=false){
 let best=null,d=swimming?2.57:4.25;
 for(let b of fleet){
  let gap=hullDistance(p,b);
  if(gap<d&&(!swimming||!onJetty((p.x+b.x)/2,(p.s+b.s)/2))){d=gap;best=b}
 }
 return best
}
function hullClear(b,x,s,yaw){
 if(b.turtle){
  // The shell is wider than a boat. Allow the flexible tips to overhang water.
  for(const [d,r] of [[0,1.91],[1.37,1.39],[2.49,.64],[-1.36,1.36]]){
   const q={x:x+sin(yaw)*d,s:s+cos(yaw)*d};
   if(q.x<worldEdge.minX+r||q.s<worldEdge.minS+r||q.s>worldEdge.maxS-r||dryDistance(q.x,q.s)>-r)return false;
   if(Math.abs(q.x-jettyX)<6.62+r&&Math.abs(q.s-343)<1.2+r)return false;
   if(fleet.some(a=>hullDistance(q,a)<r+1.21))return false
  }
  return true
 }
 for(let offset of [-2.22,-1.11,0,1.11,2.22]){
  const q={x:x+sin(yaw)*offset,s:s+cos(yaw)*offset};
  if(q.x<worldEdge.minX+1||q.s<worldEdge.minS+1||q.s>worldEdge.maxS-1||dryDistance(q.x,q.s)>-1.08)return false;
  if(Math.abs(q.x-jettyX)<8&&Math.abs(q.s-343)<2.49)return false;
  for(let other of fleet)if(other!==b&&hullDistance(q,other)<1.97)return false
 }
 return true
}
function shoreSpot(p){
 const s=clamp(p.s,worldEdge.minS+1,worldEdge.maxS-1);
 const q={x:shoreX(s)+4.65,s};
 return safeSpot(q,.48,3)||q
}
function islandBeach(x,s,margin=1.1){
 const a=isleAt(x,s);
 if(!a)return null;
 const yaw=Math.atan2(s-a.s,x-a.x);
 const d=reef(a,x,s)-margin;
 return {x:x+cos(yaw)*d,s:s+sin(yaw)*d}
}
function landingAt(b){
 for(const u of [0,2.22,-2.22]){
  const x=b.x+u*sin(b.yaw),s=b.s+u*cos(b.yaw);
  if(isleAt(x,s)&&dryDistance(x,s)>-3.65)return islandBeach(x,s,.94)
 }
 // Prefer the planks if alongside. Else step out over either end in the shallows.
 const q={x:clamp(b.x,jettyX-6.4,jettyX+5),s:343};
 if(hullDistance(q,b)<4.8)return q;
 for(let d of [0,2.25,-2.25]){
  const s=b.s+cos(b.yaw)*d;
  if(shoreX(s)-b.x-sin(b.yaw)*d<4.25)return {x:shoreX(s)+1.18,s}
 }
 return null
}
function openSea(){
 if(offshore)return;
 const shore=shoreSpot(player);
 haltCall(horseState);
 if(saba&&!saba.wait)stopPartnerRide();
 Object.assign(player,{speed:0,gait:0,guard:false,attack:0,dodge:0,whistle:0,land:0,hurt:0});
 offshore={shore,boat:null,crew:null,phase:0,look:0,motion:null,swim:0,edge:0};
 $('bark').hidden=true;$('toast').textContent='';$('damage').style.opacity=0;
 stillKey='';lastHud=-100;
}
function stepAshore(q){
 const v=offshore;
 Object.assign(player,q,{speed:0,gait:0,angle:-heading});delete player.waterPose;
 if(saba&&!saba.wait){
  const spot=islandBeach(q.x,q.s,3.6)||shoreSpot({s:q.s+1.8});
  Object.assign(saba,spot,{speed:0,gait:0,path:null,angle:player.angle})
 }
 if(v.boat)v.boat.speed=v.boat.turn=v.boat.pull=0;
 offshore=null;stillKey='';lastHud=-100;lastDraw=now;
 $('hud').classList.toggle('atSea',false);
 checkpoint();announce(regionName(q.x,q.s)||L('Black Sea Coast','შავი ზღვის სანაპირო'),1.4)
}
function jumpSpot(b){
 for(const dir of [1,-1])for(const d of [-.54,0,-1.1]){
  const q={x:b.x+dir*1.94*cos(b.yaw)+d*sin(b.yaw),s:b.s-dir*1.94*sin(b.yaw)+d*cos(b.yaw)};
  if(dryDistance(q.x,q.s)<-.4&&!onJetty(q.x,q.s)&&q.x>=worldEdge.minX&&q.s>=worldEdge.minS&&q.s<=worldEdge.maxS&&fleet.every(a=>hullDistance(q,a)>1.13))return q
 }
 return null
}
// Saba shares the swimming collision envelope. Keep the last few metres of
// the player's course so a tight turn around a bow doesn't strand the follower.
function swimSpace(q){
 return q.x>=worldEdge.minX&&q.s>=worldEdge.minS&&q.s<=worldEdge.maxS&&dryDistance(q.x,q.s)<=-.23&&!onJetty(q.x,q.s)&&fleet.every(b=>hullDistance(q,b)>=1.19)
}
function swimSlide(q){
 for(let b of fleet){
  const d=hullDistance(q,b);
  if(d>=1.21)continue;
  const along=clamp((q.x-b.x)*sin(b.yaw)+(q.s-b.s)*cos(b.yaw),-2.22,2.22);
  const X=b.x+along*sin(b.yaw),S=b.s+along*cos(b.yaw);
  q.x=X+1.21*(q.x-X)/(d||1);q.s=S+1.21*(q.s-S)/(d||1)
 }
 q.x=Math.max(worldEdge.minX,q.x);q.s=clamp(q.s,worldEdge.minS,worldEdge.maxS);
 return q
}
function joinSwim(v,p,dir,stored){
 if(!saba||saba.wait)return;
 let spot=stored&&[stored.x,stored.s].every(Number.isFinite)&&distance(stored,p)<7&&swimSpace(stored)?stored:null;
 for(let r of [1.65,1.08,.68]){
  if(spot)break;
  for(let j=0;j<16;j++){
   const a=dir+(j%2?-1:1)*Math.ceil(j/2)*pi/8;
   const q={x:p.x+r*sin(a),s:p.s+r*cos(a)};
   if(swimSpace(q)){spot=q;break}
  }
 }
 if(!spot)return;
 v.buddy={trail:[{x:p.x,s:p.s}],side:1,phase:.66,swim:0,speed:0};
 Object.assign(saba,{x:spot.x,s:spot.s,angle:-heading,gait:0,speed:0})
}
function followSwimmer(v,dt){
 if(!v.buddy)joinSwim(v,player,heading+pi/2);
 const a=v.buddy;
 if(!a)return;
 const trail=a.trail,p=player,d=distance(saba,p);
 if(distance(trail.at(-1),p)>.26){
  trail.push({x:p.x,s:p.s});
  if(trail.length>32)trail.shift()
 }
 // Give Saba a personal swim line. Keep the tight formation around hulls.
 const open=dryDistance(p.x,p.s)<-5&&(!v.lastBoat||distance(p,v.lastBoat)>16)&&!nearSkiff(p,true);
 const still=p.speed<.25;
 if(a.resting!==still||a.blueWater!==open||!a.nextChoice||now>=a.nextChoice){
  a.resting=still;a.blueWater=open;a.nextChoice=now+2.6+rand()*3.7;
  a.explore=open&&!a.explore;
  a.width=a.explore?2.36+rand()*1.94:1.13;
  a.lead=a.explore?rand()*4.6-2.38:-.36;
  a.tempo=a.explore?.79+.33*rand():1;
  if(still&&a.explore){
   const turn=(rand()-.5)*2.46;
   a.lead=a.width*sin(turn);a.width*=cos(turn)
  }
 }
 if(d>5.3||!open)a.catchUp=true;
 else if(d<2.18)a.catchUp=false;
 const ease=1-Math.exp(-dt*(a.catchUp?4:1.47));
 a.out=(a.out??1.04)*(1-ease)+ease*(a.catchUp?1.04:a.width);
 a.along=(a.along||0)*(1-ease)+ease*(a.catchUp?0:a.lead);
 let anchor=still&&open?p:trail[Math.max(0,trail.length-5)];
 // Prefer a staggered formation, clear of the camera and the other swimmer.
 const x=cos(p.angle),z=sin(p.angle);
 if(d<.93)a.side=(saba.x-p.x)*x+(saba.s-p.s)*z<0?-1:1;
 let goal={x:anchor.x+x*a.side*a.out-z*a.along,s:anchor.s+z*a.side*a.out+x*a.along};
 function clear(q){
  if(!swimSpace(q))return false;
  const n=Math.ceil(distance(q,saba)/.42);
  for(let i=1;i<n;i++)if(!swimSpace({x:saba.x+(q.x-saba.x)*i/n,s:saba.s+(q.s-saba.s)*i/n}))return false;
  return true
 }
 if(!clear(goal)){
  goal=null;
  for(let i=Math.max(0,trail.length-5);i>=0;i--)if(clear(trail[i])){goal=trail[i];break}
  if(!goal)goal=p
 }
 let dx=goal.x-saba.x,dz=goal.s-saba.s;
 if(d<1.15){
  const push=(1.15-d)*2/Math.max(.01,d);
  dx+=(saba.x-p.x)*push;dz+=(saba.s-p.s)*push
 }
 const gap=Math.hypot(dx,dz);
 const top=!open||a.catchUp?4.6:still?1.36:Math.min(4.4,p.speed*a.tempo+gap*.61);
 const pace=clamp((gap-.06)*(open&&!a.catchUp?2.3:4),0,top);
 a.speed+=(pace-a.speed)*(1-Math.exp(-dt*9));
 const step=Math.min(1,a.speed*dt/Math.max(.001,gap));
 const q=swimSlide({x:saba.x+dx*step,s:saba.s+dz*step});
 if(swimSpace(q)){saba.x=q.x;saba.s=q.s}
 if(a.speed>.24)face(saba,dx,dz,dt);
 else face(saba,p.x-saba.x,p.s-saba.s,dt);
 a.swim+=((open?(a.speed>3.12?1:0):v.swim)-a.swim)*(1-Math.exp(-dt*5));
 a.phase+=dt*(1.37+Math.min(1,a.speed/2.1)*(3.27-.36*a.swim))
}
const fastRowSpeed=7.9;
function seaTurtle(x,s,yaw){
 return {turtle:true,x,s,yaw,speed:0,turn:0,pull:0,stroke:0}
}
function callTurtle(v,p){
 const b=seaTurtle(p.x,p.s,heading);
 for(const range of [4.4,3.2,2.6])for(const angle of [0,.58,-.58,1.18,-1.18,1.8,-1.8,2.4,-2.4,pi]){
  const yaw=heading+angle;
  b.x=p.x+range*sin(yaw);b.s=p.s+range*cos(yaw);b.yaw=yaw;
  if(!hullClear(b,b.x,b.s,yaw))continue;
  let clear=true;
  for(let i=1;i<6;i++)if(!swimSpace({x:p.x+(b.x-p.x)*i/6,s:p.s+(b.s-p.s)*i/6}))clear=false;
  if(!clear)continue;
  v.diving=null;v.crew=saba&&!saba.wait?b:null;
  if(v.crew&&!v.buddy)joinSwim(v,p,heading+pi/2);
  v.motion={kind:'board',b,time:0,from:{x:p.x,s:p.s},wet:true,yaw:heading,blend:0,arc:0};
  v.look=0;v.splash=now;p.speed=0;
  noise(.95,.23,324);bell(330);return
 }
 announce(L('Swim farther into open water','გაცურე ღია ზღვაში'))
}
function seaAction(k){
 const p=player,v=offshore;
 if(v?.motion)return true;
 if(v&&!v.boat&&k==='Tab'){
  const target=v.lastBoat||shoreSpot(p);
  heading=Math.atan2(target.x-p.x,target.s-p.s);
  return true
 }
 if(v?.boat){
  const b=v.boat;
  if(k==='KeyE'||k==='Space'){
   const land=k==='KeyE'&&landingAt(b),target=land||jumpSpot(b);
   if(!target){announce(L('Row clear of the pier','მოშორდი ნავსადგომს'));return true}
   b.speed=b.turn=b.pull=0;
   v.motion={kind:land?'land':'jump',b,target,time:0};
   if(!land&&v.crew)joinSwim(v,target,b.yaw);
   heading=b.yaw+v.look;v.look=0;player.speed=0
  }
  return true
 }
 if(k==='KeyE'&&!p.mounted&&!combat&&!p.traverse&&!p.dodge){
  const b=nearSkiff(p,!!v);
  if(b){
   openSea();
   offshore.motion={kind:'board',b,time:0,from:{x:p.x,s:p.s},wet:!!v,yaw:heading};
   offshore.crew=saba&&!saba.wait?b:null;
   noise(.19,.085,620);return true
  }
  if(v){callTurtle(v,p);return true}
 }
 if(k==='KeyE'&&!v&&isleAt(p.x,p.s)){
  announce(L('Your horse waits on the mainland','ცხენი ხმელეთზე გელოდება'));return true
 }
 if(k==='KeyE'&&!v&&!p.mounted&&!gonioDeck(p.x,p.s)&&p.x<shoreX(p.s)+3.2){
  announce(L('Walk up the beach to call your horse','ცხენის დასაძახებლად ნაპირზე ადი'));return true
 }
 return !!v
}
function seaPosition(p,b){p.x=b.x;p.s=b.s;p.angle=-b.yaw}
function seaTransfer(v,dt){
 const m=v.motion,b=m.b,enter=m.kind==='board';
 m.time+=dt;
 const rising=b.turtle&&enter;
 const t=clamp((m.time-(rising?1.15:0))/(rising?1.35:m.kind==='jump'?.63:.82),0,1),f=seaSmooth(t);
 if(rising){
  b.rise=seaSmooth(m.time/1.38);v.phase+=dt*1.45;
  if(v.buddy){v.buddy.phase+=dt*1.5;v.buddy.speed*=Math.exp(-dt*6)}
  if(!m.surfaced&&m.time>.68){m.surfaced=true;noise(.64,.25,982);v.splash=now}
 }
 const from=enter?m.from:b,to=enter?b:m.target;
 player.x=from.x+(to.x-from.x)*f;player.s=from.s+(to.s-from.s)*f;
 if(enter)heading=m.yaw+Math.atan2(sin(b.yaw-m.yaw),cos(b.yaw-m.yaw))*(rising?seaSmooth(m.time/.91):f);
 m.blend=enter?f:1-f;m.arc=sin(pi*t);
 if(t<1)return;
 v.motion=null;
 if(enter){
  v.boat=b;seaPosition(player,b);heading=b.yaw;v.look=0;
  if(v.crew)seaPosition(saba,b);
  v.buddy=null;v.swim=0;player.speed=0;
  effect('tack',.22,.76)
 }else if(m.kind==='land'){stepAshore(m.target);return}
 else{
  v.boat=null;
  if(b.turtle){v.diving={b,time:0};v.crew=null}
  else v.lastBoat=b;
  Object.assign(player,m.target);player.angle=-heading;
  noise(.49,.30,1200);v.splash=now
 }
 lastHud=-100;checkpoint()
}
function rowSea(v,dt){
 const b=v.boat,forward=clamp(+(keys.KeyW||keys.ArrowUp||0)-+(keys.KeyS||keys.ArrowDown||0)+stickY,-1,1);
 const steer=clamp(+(keys.KeyD||keys.ArrowRight||0)-+(keys.KeyA||keys.ArrowLeft||0)+stickX,-1,1);
 const boost=sprintHeld();
 const thrust=forward*(forward<0?2.85:b.turtle?2*fastRowSpeed:boost?fastRowSpeed:5.3)*(v.crew?1.14:1);
 b.speed+=(thrust-b.speed)*(1-Math.exp(-dt*(forward?1.36:1.95)));
 b.turn+=(steer*1.38-b.turn)*(1-Math.exp(-dt*6));
 const yaw=b.yaw+b.turn*dt;
 if(hullClear(b,b.x,b.s,yaw))b.yaw=yaw;
 else b.turn=0;
 const x=b.x+sin(b.yaw)*dt*b.speed,s=b.s+cos(b.yaw)*dt*b.speed;
 if(hullClear(b,x,s,b.yaw)){b.x=x;b.s=s}
 else{b.speed=0;v.edge=now+1.2}
 const effort=Math.min(1,Math.abs(forward)+Math.abs(steer)*.62);
 b.pull+=(effort-b.pull)*(1-Math.exp(-dt*6));
 const prior=b.stroke;
 if(b.turtle)b.stroke+=dt*(1.32+2*b.pull+.14*Math.abs(b.speed))*(forward<0?-1:1);
 else b.stroke+=dt*(2.9+.51*Math.abs(b.speed))*b.pull*(forward<0?-1:1);
 if(b.turtle){
  if(sin(prior)*sin(b.stroke)<=0&&cos(b.stroke)>0&&b.pull>.3)noise(.36,.12,860)
 }else if(effort)oarSound(b,prior,v.crew);
 if(keys.KeyQ||keys.KeyC)v.look+=dt*((keys.KeyC?1:0)-(keys.KeyQ?1:0))*1.8;
 else if(!drag&&effort)v.look*=Math.exp(-dt*1.45);
 heading=b.yaw+v.look;seaPosition(player,b);player.speed=Math.abs(b.speed);
 if(v.crew)seaPosition(saba,b)
}
function swimSea(v,dt){
 heading+=dt*((keys.KeyC?1:0)-(keys.KeyQ?1:0))*1.98;
 let [x,z]=input(),p=player,pace=sprintHeld()?3.6:2.32;
 const motion=Math.hypot(x,z);
 p.speed+=(pace*motion-p.speed)*(1-Math.exp(-dt*8));
 v.swim+=((pace>3&&motion?1:0)-v.swim)*(1-Math.exp(-dt*6));
 let prior=v.phase;v.phase+=dt*(1.37+Math.min(1,p.speed/2.1)*(3.27-.36*v.swim));
 if(p.speed>1&&sin(prior)*sin(v.phase)<=0&&(v.swim<.5||cos(v.phase)>0))noise(.22,.074+.05*v.swim,1290);
 if(motion){
  face(p,x,z,dt);
  const pulse=(1-v.swim)*.065*cos(2*v.phase-2.8)+v.swim*.16*sin(v.phase-1.08);
  const speed=p.speed/Math.max(.25,motion)*(1+pulse);
  const q={x:Math.max(worldEdge.minX,p.x+x*speed*dt),s:clamp(p.s+z*speed*dt,worldEdge.minS,worldEdge.maxS)};
  swimSlide(q);
  if(onJetty(q.x,q.s)){stepAshore({x:clamp(q.x,jettyX-6.45,jettyX+6.45),s:clamp(q.s,341.95,344.05)});return}
  if(isleAt(q.x,q.s)&&dryDistance(q.x,q.s)>.12){stepAshore(islandBeach(q.x,q.s,.62));return}
  if(gonioDeck(q.x,q.s))return;
  if(q.x>shoreX(q.s)+.12){stepAshore({x:shoreX(q.s)+.46,s:q.s});return}
  p.x=Math.max(worldEdge.minX,q.x);p.s=clamp(q.s,worldEdge.minS,worldEdge.maxS)
 }
}
function seaTick(dt,draw,frameDt=dt){
 const v=offshore;
 if(toastTime>0&&(toastTime-=dt)<=0)$('toast').textContent='';
 if(v.diving&&(v.diving.time+=dt)>1.72)v.diving=null;
 if(v.motion)seaTransfer(v,dt);
 else if(v.boat)rowSea(v,dt);
 else {swimSea(v,dt);if(offshore)followSwimmer(v,dt)}
 if(!offshore)return;
 if(!v.motion&&(autosave-=dt)<0)checkpoint();
 if(draw){
  seaView(v,frameDt);lastDraw=now;
  if(now-lastHud>.1||now<lastHud){lastHud=now;seaHud(v)}
  drawMap(false)
 }
}

// Each crew member has a bench and a pair of oars. Local -Z points to sea.
function seaCraft(b){
 const shell=joint(null,'Colchian fishing boat'),g=joint(null,'Skiff');
 const oak=ink('soils',76,159,366,454,.17,0xbb8a61),band=paint([0x953626,0x24605c,0x976221][b.id],.16);
 const line=(u,v)=>{
  const t=u*2-1,r=2*v-1;
  return [r*(.898-.873*t**4),-.24+.82*r*r+.39*t**4,-3.08*t]
 };
 grid(shell,'Carved hull',oak,34,14,(u,v)=>[...line(u,v),u,v]);
 for(const side of [0,1])for(let i=0;i<22;i++){
  let a=line(i/22,side),c=line((i+1)/22,side);
  rod(shell,'Oak rail',wood3,a,c,.061,.061,8);
  rod(shell,'Painted strake',band,[a[0]*.97,a[1]-.094,a[2]],[c[0]*.97,c[1]-.094,c[2]],.059,.059,7);
  if(i%3===0)oval3(shell,'Fastening',bronze,a[0],a[1]+.054,a[2],.033,.023,.033,6,3)
 }
 for(let z of [-1.14,1.14]){
  regionSolid(shell,'Bench',wood3,0,.47,z,1.71,.098,.345);
  for(let side of [-1,1])rod(shell,'Oarlock',bronze,[side*.86,.49,z-Math.sign(z)*.41],[side*.86,.735,z-Math.sign(z)*.41],.047)
 }
 for(let k=-4;k<=4;k++)regionSolid(shell,'Floorboard',wood3,0,.175,k*.47,1.26,.088,.455);
 for(let side of [-1,1]){
  rod(shell,'Raked stem',wood3,[0,.1,side*3],[0,1.07,side*3.21],.105,.073,10);
  oval3(shell,'Bronze sun',bronze,0,1.04,side*3.2,.111,.118,.06)
 }
 g.add(bakeScenery(shell));
 const oars=[];
 for(let i=0;i<4;i++){
  const o=joint(g,'Oar');
  rod(o,'Ash shaft',wood3,[0,-.076,0],[0,2.13,0],.031,.044,9);
  rod(o,'Leather grip',strap,[0,-.08,0],[0,.126,0],.038);
  form(o,'Oar blade',oak,[[2.56,.061,.023],[2.49,.118,.034],[2.12,.103,.036],[1.97,.029,.029]],8);
  oars.push(o)
 }
 const foam=joint(null,'Breaking wake'),white=paint(0x73adaf);
 for(let side of [-1,1])for(let i=0;i<22;i++){
  let d=i*.27,r=.041+.029*sin(i*5);
  oval3(foam,'Bubble',white,side*(.79+d*.23+.079*sin(12*d)),0,d+.6,r,.014,r*2.8,6,3)
 }
 return {g,oars,wake:bakeScenery(foam),inv:new T.Matrix4()}
}
const oarUp=new T.Vector3(0,1,0),oarAxis=new T.Vector3(),oarHand=new T.Vector3();
function setOar(b,index,hand){
 const rig=b.rig,o=rig.oars[index],side=index%2?1:-1,z=index<2?1.14:-1.14;
 // The oar pivots in the lock. The handle follows the actual animated wrist.
 if(hand)o.position.copy(hand).applyMatrix4(rig.inv);
 else {
  o.position.set(side*.706,.655,z-Math.sign(z)*1.06);
  oarAxis.set(side*.044,-.043,Math.sign(z)).normalize();
  o.quaternion.setFromUnitVectors(oarUp,oarAxis);
  o.updateMatrixWorld(true);return
 }
 oarAxis.set(side*.86,index<2?.705:.592,z-Math.sign(z)*.41).sub(o.position).normalize();
 o.quaternion.setFromUnitVectors(oarUp,oarAxis);
 o.updateMatrixWorld(true)
}
function seaHull(b,near){
 const rig=b.rig??=seaCraft(b),g=rig.g;
 g.position.set(b.x,(b.level??seaY)+.039*sin(now*1.52+b.id),-b.s);
 g.rotation.set((b.trim||0)+.017*sin(now*1.18+b.id),-b.yaw,.026*sin(now*1.67+b.id)-.021*b.turn,'YXZ');
 g.updateMatrixWorld(true);rig.inv.copy(g.matrixWorld).invert();
 if(near)for(let i=0;i<4;i++)setOar(b,i,null)
}
function drawFleet(){
 if(typeof riverTour!=='undefined')riverTour.draw();
 if(offshore){
  const v=offshore,b=v.motion?.b||v.boat;
  if(b?.turtle)drawTurtle(b,v);
  if(v.diving)drawTurtle(v.diving.b,v,v.diving.time)
 }
 if(offshore?.buddy&&!offshore.motion&&!offshore.boat)seaArcher(null,0,offshore);
 if(!fleet.length||viewX> -210)return;
 for(let b of fleet){
  let q=locationOf(b,viewRegions1);
  if(q.s< -5||q.s>105||Math.abs(q.x)>Math.max(0,q.s)*W/(2*F)+6)continue;
  const close=q.s<42;
  seaHull(b,close);
  const v=offshore;
  if(v?.crew===b&&saba&&(v.motion?.b===b||v.boat===b))seaArcher(b,v.motion?0:b.pull,v);
  if(v&&(v.motion?.b===b||v.boat===b))seaHero(v,b);
  for(const o of b.rig.oars)o.visible=close;
  drawTree(b.rig.g);
  if(Math.abs(b.speed)>.5){
   const w=b.rig.wake;
   w.position.set(b.x,seaY+.02,-b.s);w.rotation.y=-b.yaw+(b.speed<0?pi:0);
   w.scale.set(1,1,Math.min(1,Math.abs(b.speed)/6)*(.91+.09*sin(now*5)));
   w.updateMatrixWorld(true);drawTree(w)
  }
 }
}
// Each key gives shoulder-to-elbow and elbow-to-wrist directions in the
// level swimmer frame (out, up, forward). The wrist trails the high elbow.
const crawlKeys=[
 [.15,.06,1, -.08,-.25,1], [.19,.01,1, -.05,-.39,.97],
 [.48,-.11,.91, -.29,-.87,.49], [.76,-.51,.33, -.55,-.93,.03],
 [.57,-.52,-.63, -.51,-.78,-.55], [.26,-.29,-.98, -.13,-.41,-.94],
 [.23,.08,-1, .06,-.15,-1], [.61,.58,-.67, .31,-.53,-.76],
 [.72,.72,.05, .14,-.68,.74], [.57,.63,.69, -.12,-.46,.91],
 [.34,.36,.95, -.18,-.27,.96], [.17,.13,1, -.1,-.22,1]
];
const flyKeys=[
 [.18,.09,1, -.08,-.19,1], [.31,.02,.98, .08,-.33,.94],
 [.65,-.22,.81, -.15,-.84,.54], [.87,-.45,.24, -.55,-.8,.15],
 [.54,-.44,-.71, -.54,-.79,-.44], [.24,-.26,-.95, -.11,-.49,-.9],
 [.24,.05,-1, .13,-.12,-1], [.64,.21,-.76, .58,-.03,-.85],
 [1,.26,-.17, .98,.01,-.27], [.88,.31,.53, .91,.02,.37],
 [.51,.23,.87, .38,-.09,.95], [.27,.15,.97, .06,-.17,1]
];
const strokeEuler=new T.Euler(),strokeQ=new T.Quaternion(),swimDown=new T.Vector3(0,-1,0);
function strokeSample(keys,phase,index){
 const u=phase*6/pi,i=Math.floor(u),k=u-i;
 const a=keys[(i+11)%12][index],b=keys[i%12][index],c=keys[(i+1)%12][index],d=keys[(i+2)%12][index];
 return b+.5*k*(c-a+k*(2*a-5*b+4*c-d+k*(3*(b-c)+d-a)))
}
function swimCycle(state,speed,amount=1){
 const move=seaSmooth(speed/2.07),fly=state.swim,t=state.phase;
 const dip=.5+.5*cos(t-.56),dive=fly*move*dip;
 const pitch=.43+move*(.96+fly*(.36*dip-.19)+.022*sin(2*t));
 const c=state.strokePose??=createStroke();
 c.t=t;c.move=move;c.fly=fly;c.amount=amount;c.pitch=pitch;
 c.height=-.24+.153*move+.018*sin(2*t)-.174*dive**3+.054*fly*move*(1-dip);
 c.head=.08+move*(.63+.13*sin(t))+.48*dive-.26*fly*move*(1-dip)-pitch;
 c.roll=.47*move*(1-fly)*sin(t-.26);
 c.breath=.97*move*(1-fly)*Math.max(0,-sin(t-.12))**2;
 strokePath(c,-1,c.limbs[0]);strokePath(c,1,c.limbs[1]);
 return c
}
function createStroke(){
 return {limbs:Array.from({length:2},()=>({shoulder:new T.Quaternion(),elbow:new T.Quaternion()}))}
}
const swimAxis=new T.Vector3(),swimLower=new T.Quaternion(),swimTarget=new T.Quaternion();
const strokeComponents=[0,0,0];
function strokePath(c,side,out){
 const {t,move,fly,pitch,roll}=c,phase=t+(side>0?pi:0);
 const kick=(1-fly)*side*sin(3*t)+fly*sin(2*t-.62);
 const fold=(1-fly)*side*sin(3*t-.93)+fly*sin(2*t-1.54);
 const dir=strokeComponents;
 for(let j=0;j<6;j+=3){
  dir[0]=j?.16+.36*sin(t):.79+.12*cos(t);
  dir[1]=j?-.5:-.49;dir[2]=j?.78:.11+.39*sin(t);
  for(let k=0;k<3;k++){
   const a=strokeSample(crawlKeys,phase,j+k),b=strokeSample(flyKeys,t,j+k);
   const fan=k===0?4*fly*(1-fly)*Math.abs(a-b)*.38:0;
   dir[k]+=(a+fly*(b-a)+fan-dir[k])*move
  }
  if(j&&side>0)dir[0]+=.41*4*fly*(1-fly);
  swimAxis.set(dir[0]*side,dir[1],dir[2]).normalize();
  (j?swimLower:out.shoulder).setFromUnitVectors(swimDown,swimAxis)
 }
 out.elbow.copy(out.shoulder).invert().multiply(swimLower);
 out.shoulder.premultiply(strokeQ.setFromEuler(strokeEuler.set(pitch,roll,0)).invert());
 out.wrist=.14+.17*sin(phase-.56)*(1-fly)+.11*fly*sin(t);
 out.hip=(1-move)*(.55+.26*side*sin(t))+move*(.174*kick-.114);
 out.knee=(1-move)*.56+move*(.07+.34*Math.max(0,fold));
 out.ankle=.43+.18*fold
}
function strokeLimb(c,side){return c.limbs[side===1?1:0]}
function archerArm(node,c,l,upper){
 // The imported skeleton uses +Y along its arm shafts.
 const flip=strokeQ.set(1,0,0,0);
 const target=upper?swimTarget.copy(l.shoulder).multiply(flip):swimTarget.copy(flip).multiply(l.elbow).multiply(flip);
 node.quaternion.slerp(target,c.amount)
}
function seaArcher(b,pull,v){
 const m=castModels.saba;if(!m)return;
 const phase=(b?.stroke||0)+.08,drive=cos(phase)*pull,dip=sin(phase)*pull;
 const a=v.archer??={name:'saba',angle:0},water=v.buddy;
 const seat=b?(water?v.motion?.blend??(v.boat?1:0):1):0;
 a.row={drive,dip};a.angle=saba.angle;
 a.swimPose=water?swimCycle(water,water.speed,1-seat):null;
 castPose(m,a,now);m.last=-1;
 const base=v.sabaBase??=joint(null,'Bow seat');
 base.scale.setScalar(sabaScale);
 if(b){
  if(b.turtle)base.position.set(.59,1.49-.82*sabaScale,.24);
  else base.position.set(0,.519-.82*sabaScale,-1.14);
  base.position.applyMatrix4(b.rig.g.matrixWorld);
  base.quaternion.copy(b.rig.g.quaternion);
  if(b.turtle)base.rotateY(pi)
 }
 if(water){
  const c=a.swimPose,waist=.92*sabaScale;
  const rot=strokeQ.setFromEuler(strokeEuler.set(c.pitch,pi+saba.angle,0,'YXZ'));
  const pos=oarHand.set(0,-waist,0).applyQuaternion(rot);
  pos.x+=saba.x;pos.z-=saba.s;pos.y+=(water.level??seaY)+c.height;
  if(b){
   base.position.lerp(pos,1-seat);base.position.y+=.68*v.motion.arc;
   base.quaternion.slerp(rot,1-seat)
  }else{base.position.copy(pos);base.quaternion.copy(rot)}
 }
 base.updateMatrixWorld(true);
 const detail=characterTier(saba,actorRange2(saba));
 for(let part of castTier(m,gpu?detail:Math.max(1,detail))){
  if(!gpu)softwareSkin(part,m.palette);
  part.o.matrixWorld.copy(base.matrixWorld);drawGeometry(part.o,true,0)
 }
 if(!water&&!b?.turtle)for(const [i,name] of ['Hand.R','Hand.L'].entries()){
  const hand=m.bones.find(j=>j.node.name===name).node;
  setOar(b,i+2,oarHand.setFromMatrixPosition(hand.matrixWorld).applyMatrix4(base.matrixWorld))
 }
 if(!b)swimRipples(water,saba)
}
function seaHero(v,b){
 const r=coastalModels.hero??=human('ediseu'),m=v.motion,seat=m?m.blend??(m.kind==='board'?0:1):b?1:0;
 const wet=m?m.wet||m.kind==='jump':!b;
 const stroke=b?.stroke||0,pull=m?0:b?.pull||0,drive=-cos(stroke)*pull,dip=sin(stroke)*pull;
 const deep=v.depth??(wet?seaSmooth((.12-dryDistance(player.x,player.s))/1.67):0);
 const swim=deep*(1-seat),c=swimCycle(v,player.speed,swim),a=v.actor??=actor('ediseu');
 a.atSea=true;a.phase=0;pose(r,a,now);
 const root=coastalModels.root??=joint(null,'Seafarer');
 if(!r.body.parent)root.add(r.body);
 const arc=m?.arc||0,soak=v.soak||0,tilt=swim*c.pitch-1.14*soak;
 const target=b?(b.turtle?oarHand.set(-.59,.97,.24):oarHand.set(0,0,1.14)).applyMatrix4(b.rig.g.matrixWorld):null;
 const bank=m?.kind==='land'?m.target:m?.from||player;
 const landY=floorLevel(bank.x,bank.s),seaHeight=(v.level??seaY)-1.09+c.height;
 let y=landY+(seaHeight-landY)*deep;
 if(soak)y+=(v.level-1.21+.021*sin(now*1.76)-y)*soak;
 if(target)y+=(target.y-.32-y)*seat;
 root.position.set(player.x+(target?target.x-b.x:0)*seat,y+.49*arc,-player.s+(target?target.z+b.s:0)*seat);
 let yaw=pi+player.angle;
 if(b)yaw+=Math.atan2(sin(pi-b.yaw-yaw),cos(pi-b.yaw-yaw))*seat;
 root.rotation.set(b?b.rig.g.rotation.x*seat:0,yaw,b?b.rig.g.rotation.z*seat:0,'YXZ');
 // Let the belt pivot carry the chape down alongside the trailing leg.
 r.weapon.sheath.rotation.x-=.92*swim;
 r.body.rotation.x=tilt;
 r.body.position.set(0,1.09*(1-cos(tilt)),-1.09*sin(tilt));
 r.torso.rotation.set(seat*(.09+.28*drive)+arc*.34,swim*c.roll,0);
 r.head.rotation.set(swim*c.head-.15*drive,swim*c.breath+.09*sin(now*.75),0);
 for(let i=0;i<2;i++){
  const side=i?1:-1,arm=r.arms[i],leg=r.legs[i],limb=strokeLimb(c,side);
  leg.hip.rotation.set(-1.46*seat-.42*arc+swim*limb.hip,swim*.21*c.roll,side*(.13+.07*seat-swim*c.move*.088));
  leg.knee.rotation.set(1.32*seat+.49*arc+swim*limb.knee,0,0);
  leg.ankle.rotation.set(-.19*seat+limb.ankle*swim,0,0);
  arm.shoulder.rotation.set(-.22-seat*(.22+.64*drive-.17*dip),0,side*(.2+.96*arc));
  arm.elbow.rotation.set(-.22-seat*(.93-.51*drive+.61*dip),0,0);
  arm.hand.rotation.set(swim*limb.wrist,side*.28*swim,0);
  if(swim){
   arm.shoulder.quaternion.slerp(limb.shoulder,swim);
   arm.elbow.quaternion.slerp(limb.elbow,swim)
  }
 }
 if(soak){
  r.head.rotation.x+=.62*soak;
  r.torso.rotation.x+=.09*soak;
  for(const [k,arm] of r.arms.entries()){
   const side=k?1:-1;
   arm.shoulder.rotation.set(-.23-.39*soak,0,side*(.2+.83*soak));
   arm.elbow.rotation.x=-.22-.41*soak;
   r.legs[k].hip.rotation.x=-.24*soak;r.legs[k].knee.rotation.x=.39*soak
  }
 }
 // Keep wet wool behind the shoulders and below the surface.
 const clothPos=r.cloak.geometry.attributes.position;
 for(let i=0;i<clothPos.count;i++){
  const t=seaSmooth((.5-r.base[3*i+1])/.61);
  clothPos.setY(i,clothPos.getY(i)-.65*swim*t);
  const lag=.051*c.move*t*sin(v.phase*1.84-4*t);
  clothPos.setX(i,clothPos.getX(i)+t*swim*(.054*c.roll+lag));
  clothPos.setZ(i,clothPos.getZ(i)+(.23+.29*c.move+lag)*swim*t)
 }
 r.cloak.rotation.x=0;
 root.updateMatrixWorld(true);
 if(b?.turtle){
  root.quaternion.slerp(swimTarget.copy(b.rig.g.quaternion).multiply(strokeQ.setFromAxisAngle(oarUp,pi)),seat);
  root.updateMatrixWorld(true);guideTurtle(b,r,seat)
 }
 else if(b&&seat>.97&&!m)for(let i=0;i<2;i++)setOar(b,1-i,oarHand.setFromMatrixPosition(r.arms[i].hand.matrixWorld));
 actorTier=0;drawTree(root,true)
}
function swimRipples(v,p=player){
 // A low bow wave, followed by two small fans of spray at hand entry.
 const pace=seaSmooth((v.speed??p.speed)/2);
 if(pace>.01){
  if(!coastalModels.foam){
   const g=joint(null,'Spray'),salt=paint(0xacd7d9),blue=paint(0x679caa);
   for(let i=0;i<17;i++){
    const u=sin(i*2.73),t=i/17;
    oval3(g,'Spray',i%3?blue:salt,.16*u*(1+t),.015+.16*(1-t)*sin(3.1*t)**2,.51*t,
     .013+.014*t,.012+.012*t,.024+.038*t,5,3)
   }
   coastalModels.foam=bakeScenery(g)
  }
  const g=coastalModels.foam;
  for(let side of [-1,1]){
   const beat=v.phase+(side>0?pi:0);
   const lift=(1-v.swim)*(.5+.5*cos(beat-.12))**5+v.swim*(.5+.5*cos(v.phase-.12))**5;
   const ahead=.34+.69*lift,width=side*(.37+.085*lift);
   g.rotation.y=p.angle+side*.32;
   g.position.set(p.x+width*cos(p.angle)-ahead*sin(p.angle),(v.level??seaY)+.006,
    -p.s-width*sin(p.angle)-ahead*cos(p.angle));
   g.scale.set(pace*(.53+lift),pace*(.05+lift*(.92+.62*v.swim)),pace*(1.54-.42*lift));
   g.updateMatrixWorld();drawTree(g)
  }
 }
 if(!coastalModels.rings){
  const ink=paint(0x89b9bb);
  coastalModels.rings=[0,1].map(i=>{
   const g=joint(null,'Ripples');
   for(let j=0;j<31;j++){
    const a=j*2*pi/31,r=1+.073*sin(8*a+i);
    if(sin(j*12.21+i)<-.5)continue;
    const w=.007+.006*sin(5*a+i);
    rod(g,'Foam',[ink,paint(0x487e83)][j%2],[r*sin(a),0,r*cos(a)],[r*sin(a+.15),0,r*cos(a+.15)],w,.003,4)
   }
   return bakeScenery(g)
  })
 }
 for(let i=0;i<2;i++){
  const g=coastalModels.rings[i],f=(now*.84+i*.5)%1,burst=clamp(1-(now-(v.splash??-2))/.8,0,1);
  const radius=.32+f*(.57+burst*1.5),trail=(v.speed??p.speed)*f*.36;
  g.position.set(p.x+sin(p.angle)*trail,(v.level??seaY)+.009,-p.s+cos(p.angle)*trail);
  g.scale.set(radius,.89+burst*3,radius);g.rotation.y=p.angle+f*.32;
  g.updateMatrixWorld();drawTree(g)
 }
}
function seaView(v,dt){
 let riding=v.motion?.blend??(v.boat?1:0);
 const turtle=(v.motion?.b||v.boat)?.turtle;
 if(turtle&&v.motion?.kind==='board')riding=seaSmooth(v.motion.time/1.8);
 const zoom=4.05+(turtle?5.4:4.65)*riding;
 frameWorld(player.x,player.s,heading+(turtle?.49:.37)*riding,zoom,.17,seaY+1.56+(turtle?2.48:2.15)*riding-floorLevel(player.x,player.s),.285-(turtle?.047*riding:0),0);
 if(!v.motion&&!v.boat){seaHero(v,null);swimRipples(v)}
 characterPass(nearbyFolk(),dt)
}

// Keep ordinary save coordinates on dry ground for older clients and recovery.
function saveCoast(data){
 data.skiffs=fleet.map(({x,s,yaw})=>({x,s,yaw}));
 if(!offshore)return;
 const v=offshore;
 Object.assign(data,v.shore,{mounted:false,rideAngle:null,coastTrip:{
  turtle:!!v.boat?.turtle,partner:v.buddy?{x:saba.x,s:saba.s}:null,boat:v.boat?.id??null,crew:v.crew?.id??null,lastBoat:v.lastBoat?.id??null,x:player.x,s:player.s,angle:player.angle
 }})
}
function restoreCoast(data){
 offshore=null;
 $('hud').classList.toggle('atSea',false);
 if(!fleet.length)dockFleet();
 for(let b of fleet)Object.assign(b,b.home,{speed:0,turn:0,pull:0});
 if(Array.isArray(data.skiffs)){
  for(const b of fleet){
   const q=data.skiffs[b.id];
   if(q&&[q.x,q.s,q.yaw].every(Number.isFinite))Object.assign(b,{x:q.x,s:q.s,yaw:q.yaw})
  }
  if(fleet.some(b=>!hullClear(b,b.x,b.s,b.yaw)))for(let b of fleet)Object.assign(b,b.home)
 }
 const trip=data.coastTrip;
 if(!trip||data.pendingScene!=null||player.mounted||![trip.x,trip.s,trip.angle].every(Number.isFinite))return;
 if(trip.x< worldEdge.minX||trip.s<worldEdge.minS||trip.s>worldEdge.maxS||dryDistance(trip.x,trip.s)>.15)return;
 const boat=fleet.find(b=>b.id===trip.boat);
 if(trip.turtle&&!boat){
  const b=seaTurtle(trip.x,trip.s,-trip.angle);
  if(hullClear(b,b.x,b.s,b.yaw)){
   openSea();offshore.boat=b;heading=b.yaw;seaPosition(player,b);
   offshore.lastBoat=fleet.find(a=>a.id===trip.lastBoat);
   if(saba&&!saba.wait){offshore.crew=b;seaPosition(saba,b)}
   return
  }
 }
 if(trip.boat!==null&&(!boat||distance(boat,trip)>.1))return;
 openSea();offshore.boat=boat||null;offshore.lastBoat=fleet.find(b=>b.id===trip.lastBoat);
 if(saba&&!saba.wait)offshore.crew=fleet.find(b=>b.id===trip.crew)||null;
 if(offshore.crew)seaPosition(saba,offshore.crew);
 Object.assign(player,{x:trip.x,s:trip.s,angle:trip.angle});
 if(boat)heading=boat.yaw;else joinSwim(offshore,player,heading+pi/2,trip.partner)
}
function seaHud(v){
 const b=v.boat,land=b&&landingAt(b),near=!b&&nearSkiff(player,true);
 $('hud').classList.toggle('atSea',true);
 $('zone').textContent=L('Black Sea','შავი ზღვა');
 let label=b?(v.crew?L('Rowing with Saba','საბასთან ერთად'):L('Rowing','ნიჩბოსნობა')):L('Swimming','ცურვა');
 if(b?.turtle||v.motion?.b?.turtle)label=v.motion?.kind==='board'?L('A turtle rises','კუ ამოდის'):L('Giant sea turtle','გიგანტური ზღვის კუ');
 const home=!b&&v.lastBoat;
 let nearIsle=null,range=Infinity;
 for(const a of islands){const d=-reef(a,player.x,player.s);if(d<range){range=d;nearIsle=a}}
 if(range<295)$('zone').textContent=L(nearIsle.en,nearIsle.ka)+' · '+Math.max(0,Math.round(range))+' m';
 $('task').textContent=label+'  ·  '+(home?Math.round(distance(player,home))+L(' m to boat',' მ ნავამდე'):Math.max(0,Math.round(shoreX(player.s)-player.x))+L(' m from shore',' მ ნაპირამდე'));
 $('hint').textContent=v.motion?'':b?
  (land?L('E   Step ashore    ·    Space   Jump overboard    ·    W / S   Row','E   ნაპირზე გადასვლა    ·    Space   წყალში გადახტომა    ·    W / S   მოსმა'):
  v.edge>now?L('Turn or reverse to clear the obstacle','მოუხვიე ან გაცურე უკან'):
  L('W / S   Row    ·    A / D   Steer    ·    Shift   Row faster    ·    Space   Jump in','W / S   მოსმა    ·    A / D   მოხვევა    ·    Shift   აჩქარება    ·    Space   გადახტომა')):
  near?L('E   Climb aboard    ·    WASD   Swim','E   ნავში ასვლა    ·    WASD   ცურვა'):
  home?L('WASD   Swim    ·    Shift   Butterfly    ·    Tab   Face boat','WASD   ცურვა    ·    Shift   ბატერფლაი    ·    Tab   ნავისკენ გახედვა'):
  L('WASD   Swim    ·    Shift   Butterfly    ·    Swim to shore to stand','WASD   ცურვა    ·    Shift   ბატერფლაი    ·    გაცურე ნაპირისკენ');
 if(!v.motion&&b?.turtle)$('hint').textContent=land?L('E   Step ashore    ·    Space   Dive','E   ნაპირზე გადასვლა    ·    Space   ჩაყვინთვა'):
  v.edge>now?L('Turn or reverse to clear the obstacle','მოუხვიე ან გაცურე უკან'):L('W / S   Ride    ·    A / D   Steer    ·    E   Swim','W / S   ცურვა    ·    A / D   მოხვევა    ·    E   ჩამოსვლა');
 if(!v.motion&&!b&&!near)$('hint').textContent=L('E   Call sea turtle    ·    Shift   Butterfly','E   ზღვის კუს მოხმობა    ·    Shift   ბატერფლაი')+(home?L('    ·    Tab   Face boat','    ·    Tab   ნავისკენ გახედვა'):'');
 if(touch){
  $('hint').textContent=v.motion?'':b?.turtle?(v.edge>now?L('Turn or reverse to clear the obstacle','მოუხვიე ან გაცურე უკან'):''):
   b?L('Slide up to row faster','სწრაფად მოსასმელად აწიე ჯოისტიკი'):L('Slide up to swim faster','ასაჩქარებლად აწიე ჯოისტიკი');
  $('boatAction').textContent=!b&&!near?L('Turtle','კუ'):b?(land?L('Land','ნაპირი'):L('Dive','ჩახტომა')):L('Board','ასვლა');
  $('jumpAction').textContent=L('Dive','ჩახტომა');
  $('hud').classList.toggle('swimming',!b)
 }
}

// Marsh patches reuse a handful of baked meshes. Keep the reed blades,
// drooping lichens and drowned roots in world space at every camera angle.
const mireTiles=[],mirePlants=new Map();
function marshPlant(kind,seed){
 const key=kind+seed;
 if(mirePlants.has(key))return mirePlants.get(key);
 const root=joint(null,kind);
 const moss=paint(0x7c9657),darkMoss=paint(0x395241),gold=paint(0xd3a26a);
 const timber=ink('colchis',12,12,610,612,0,0x5b5443);
 if(kind==='Sedges'){
  for(let i=0;i<29;i++){
   const a=2.4*i+seed,r=.07+.27*sin(i*3.18+seed)**2;
   const x=cos(a)*r,z=sin(a)*r,h=.53+.56*sin(47*i+seed)**2;
   grid(root,'Sedge',i%3?darkMoss:moss,1,4,(u,v)=>{
    const w=(u-.5)*.056*(1-v*v),d=v*v*(.26+.33*cos(i*4.9)**2);
    return [x+d*cos(a)+w*sin(a),h*v*(1.25-.51*v**3)-.16,z+d*sin(a)-w*cos(a)]
   });
   if(i%8===0){
    rod(root,'Rush',moss,[x,-.18,z],[x+.082,h,z],.013,.008,4);
    rod(root,'Reed head',gold,[x+.06,h-.17,z],[x+.082,h,z],.026,.021,5)
   }
  }
 }else if(kind==='Star lilies'){
  for(let j=0;j<9;j++){
   const t=seed+j*2.4,x=.26*Math.sqrt(j)*cos(t),z=.26*Math.sqrt(j)*sin(t);
   const r=.13+.09*sin(j+seed)**2;
   grid(root,'Lily pad',j%3?darkMoss:moss,11,2,(u,v)=>{
    const a=5.91*u+t;return [x+v*r*cos(a),.016+.007*sin(4*a)*v+.006*v**4,z+v*r*sin(a)]
   });
   if(j%5===0){
    for(let i=0;i<11;i++){
     const a=t+i*2.4,b=.118-.005*i;
     grid(root,'Moon petal',paint(i%2?0xffeba1:0xe0fff2,.47),2,3,(u,v)=>{
      const w=(u-.5)*.064*sin(pi*v);
      return [x+b*v*cos(a)+w*sin(a),.023+v*v*(.042+.009*i),z+b*v*sin(a)-w*cos(a)]
     })
    }
    oval3(root,'Heart',gold,x,.076,z,.04,.04,.04,7,4)
   }
  }
 }else{
  const lean=.54*cos(seed*4);
  sweepTree(root,'Drowned alder',timber,[[0,-.55,0],[.13,.28,0],[-.15,1.4,.09],[lean,2.8,0],[lean+.34,3.66,-.43],[lean+.21,4.55,-.58]],[.51,.36,.24,.14,.074,.009],9,seed);
  for(let i=0;i<6;i++){
   const a=i*2.39+seed,X=cos(a),Z=sin(a);
   sweepTree(root,'Knee root',timber,[[.1,.72,0],[.52*X,.26,.48*Z],[.91*X,.12,.86*Z],[1.2*X,.42,1.26*Z],[1.57*X,-.42,1.62*Z]],[.153,.14,.103,.063,.012],6,i)
  }
  for(let i=0;i<3;i++){
   const a=i*2.39+seed,X=cos(a),Z=sin(a),h=1.42+i*.57;
   const branch=[[-.16+i*.26,h,0],[.93*X,h+.64,.95*Z],[1.64*X,h+.78,1.7*Z],[2.27*X,h+1.29,2.29*Z]];
   sweepTree(root,'Snag',timber,branch,[.16,.094,.055,.004],7,i);
   for(let j=0;j<14;j++){
    const f=j/14,len=.27+1.34*sin(8.2*j+a)**2;
    const x=(.93+.71*f)*X,z=(.95+.75*f)*Z;
    grid(root,'Beard lichen',j%3?darkMoss:moss,3,4,(u,v)=>{
     const r=(.018+.02*sin(j)**2)*(1-v*.89),w=2*pi*u;
     return [x+.08*sin(5*v+j)*v+r*cos(w),h+.64+.14*f-len*v,z+.14*v*v+r*sin(w)]
    })
   }
  }
 }
 const g=bakeScenery(root);mirePlants.set(key,g);return g
}
function buildMire(){
 alderGate();
 atlasSize.mire=[1,1];textures.mire={w:1,h:1,data:new Uint32Array([0xff43442b])};
 const mat=ink('mire',0,0,0,0);
 for(let x=-336;x< -112;x+=16)for(let s=160;s<704;s+=16){
  if(mireDepth(x+8,s+8)<-9)continue;
  const tile={x:x+8,s:s+8,plants:[],lights:[]};
  let wet=false;
  const pool=grid(joint(null,'Stillwater'),'Peat pool',mat,12,12,(u,v)=>{
   const X=x+16*u,S=s+16*(1-v),d=mireDepth(X,S);
   if(d>16)wet=true;
   const h=d>16?marshLevel:Math.min(altitude(X,S)-.63,marshLevel);
   return [X,h,-S]
  });
  if(wet){pool.updateMatrixWorld();tile.pool=pool}
  let n=(x*12763+s*5171)>>>0;
  const rand=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
  for(let i=0;i<32;i++){
   const X=x+16*rand(),S=s+16*rand(),d=mireDepth(X,S);
   if(d<4)continue;
   const bed=altitude(X,S),pond=d>17&&bed<marshLevel-.086;
   const y=pond?marshLevel:bed;
   if(i<5)tile.lights.push({x:X,s:S,y,phase:rand()*13});
   const kind=pond&&i%2?'Star lilies':'Sedges';
   tile.plants.push({kind,x:X,s:S,y,angle:rand()*6.28,scale:.62+rand()*.88,seed:i%3})
  }
  mireTiles.push(tile)
 }
 // Anchor the snags to existing trunk colliders, keeping the paths open.
 for(const o of scenery)if(o.j<=2&&mireDepth(o.x,o.s)>7&&sin(o.x*19+o.s*23)>.48)o.drowned=true
}
function drawMire(){
 if(viewX> -33||viewS<105||viewS>768)return;
 if(drownedGate&&Math.abs(viewX+207)<67&&Math.abs(viewS-505)<67)drawTree(drownedGate);
 const soft=typeof gpu==='undefined'||!gpu,range=soft?19:33;
 for(const tile of mireTiles){
  const q=locationOf(tile,viewRegions2);
  if(q.s< -13||q.s>86||Math.abs(q.x)>q.s*.5*W/F+20)continue;
  if(tile.pool)drawGeometry(tile.pool,false,0);
  if(q.s>range+12)continue;
  for(const o of tile.plants){
   const d=locationOf(o,viewRegions3);
   if(d.s< -1||d.s>range||Math.abs(d.x)>d.s*.5*W/F+1.5)continue;
   if(!soft&&d.s>22&&o.kind==='Star lilies')continue;
   const g=marshPlant(o.kind,o.seed);
   g.position.set(o.x,o.y,-o.s);g.rotation.y=o.angle;g.scale.setScalar(o.scale);
   g.updateMatrixWorld();drawTree(g)
  }
 }
}
function mireLights(){
 if(mireMix<.01)return;
 ctx.save();ctx.globalCompositeOperation='screen';
 for(const tile of mireTiles){
  const q=locationOf(tile,viewRegions4);
  if(q.s< -12||q.s>41||Math.abs(q.x)>q.s*.5*W/F+19)continue;
  for(const o of tile.lights){
   const a=locationOf(o,viewRegions5),d=a.s,t=o.phase+now*.68;
   if(d<2||d>30)continue;
   const f=F/d,x=W*.5+(a.x+.46*sin(t))*f;
   const h=.49+.63*sin(t*.69)**2+.13*cos(t*1.3);
   const y=cam.hz+(cam.y-o.y-h)*f;
   if(x<0||x>=W||y<0||y>=H||(!gpu&&depth[(y|0)*W+(x|0)]>1/d+.01))continue;
   const v=(.39+.55*sin(t*1.23)**2)*mireMix*(1-d/31);
   const color=o.phase>8?'#ffbc57':'#81ffca';
   halo(x,y,Math.max(4,f*.44),color,v*.47);
   halo(x,y,Math.max(1.6,f*.053),'#fcffbd',v);
   if(o.y===marshLevel){
    const Y=y+2*h*f;
    for(let j=-3;j<=3;j++)halo(x+sin(j*12+now)*.05*f,Y+j*.068*f,f*.059,color,v*.27)
   }
  }
 }
 // Concentric rings travel through the shallow water with each step.
 if(player&&mode==='play'&&mireDepth(player.x,player.s)>16&&altitude(player.x,player.s)<marshLevel){
  const a=locationOf(player,viewRegions6);
  if(a.s>1.25){
   const f=F/a.s,rate=player.mounted?1.37:1.08;
   ctx.lineWidth=.85;ctx.strokeStyle='#a8dfab';
   for(let i=0;i<3;i++){
    const k=(now*rate+i/3)%1,r=(.17+k*.77)*f;
    ctx.globalAlpha=(1-k)*.42*clamp(player.speed,0,1);
    ctx.beginPath();
    ctx.ellipse(W*.5+f*a.x,cam.hz+(cam.y-marshLevel)*f,r,r*.3,0,.24,pi-.24);
    ctx.stroke()
   }
  }
 }
 // Long drifting wisps sit below the eye line. Keep the foreground clear.
 for(let i=0;i<7;i++){
  const x=W*(.5+.6*sin(i*3.43+now*.067-heading));
  ctx.save();ctx.translate(x,cam.hz+H*(.05+.035*i+.021*sin(i*2+now*.14)));
  ctx.scale(1,.085+.054*sin(i)**2);halo(0,0,W*.51,'#b3f7b0',.115*mireMix);ctx.restore()
 }
 ctx.restore()
}
// The two trunks meet above the pool. Old bronze sun wheels hang from
// the dead branches, marking the heart of the mire from either bank.
let drownedGate;
function alderGate(){
 const g=joint(null,'The drowned sun');
 const bark=ink('colchis',12,12,610,612,0,0x55483a),lichen=paint(0x668951),cord=paint(0x78654a);
 for(let side of [-1,1]){
  const trunk=[[4,-1,0],[3.83,.73,0],[4.14,2.1,.34],[3.49,3.5,.21],[3.2,5,-.29],[2.2,5.38,.37],[1.1,5.11,.58],[-.36,5.67,.07]];
  for(let i=0;i<5;i++){
   const pts=trunk.map(([x,y,z],j)=>[side*(x+.34*sin(i*2.5+j*1.7+side)+.13*side*sin(j*1.7)),y+.27*sin(j*.6+i*1.7),z+.45*cos(i*2.5+j*1.7)]);
   const curve=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x,y,z)));
   const wood=curve.getPoints(28).map(v=>v.toArray());
   const radii=wood.map((_,j)=>.04+.46*(1-j/28)**.54+.078*Math.exp(-j));
   sweepTree(g,'Interlaced roots',bark,wood,radii,11,i)
  }
  for(let i=0;i<10;i++){
   const x=side*(3.75+.45*sin(i*2.4)),z=.41*cos(i*2.4),X=1.58*sin(i*2.4),Z=2.74*cos(i*2.4);
   sweepTree(g,'Cypress knee',bark,[[x,2.2,z],[x,.74,z],[x+.5*X,.18,z+.6*Z],[x+X,.37,z+Z],[x+X*1.57,-.75,z+Z*1.6]],[.28,.24,.165,.107,.032],8,i)
  }
  for(let i=0;i<29;i++){
   const x=side*(.14+i*.093),y=5.44+.27*cos(2.8*x),z=.21+.32*sin(2*i);
   const len=.49+.76*sin(i*5.8)**2+.69*Math.abs(x);
   sweepTree(g,'Trailing moss',lichen,[[x,y+.26,z],[x-.04,y-len*.39,z+.09],[x+.1,y-len*.79,z],[x+.06,y-len,z+.09]],[.058,.039,.022,.006],4,i)
  }
 }
 for(let n=-2;n<=2;n++){
  const x=n*1.25,y=n?2.76+.41*sin(n*9):3.47,r=n?.19:.49;
  rod(g,'Braided cord',cord,[x,y+r,0],[x,5.45,0],.019,.009,5);
  for(let i=0;i<26;i++){
   const t=i*pi/13,edge=t=>[x+r*cos(t),y+r*sin(t),0];
   rod(g,'Votive circle',bronze,edge(t),edge(t+pi/13),.029,.029,6);
   if(i%2===0)rod(g,'Solar ray',gold,[x+.16*r*cos(t+.76),y+.16*r*sin(t+.76),0],edge(t),.013,.025,5)
  }
  oval3(g,'Amber',paint(0xffc567,.98),x,y,0,r*.27,r*.27,r*.21)
 }
 drownedGate=bakeScenery(g);
 drownedGate.position.set(-207,marshLevel,-505);
 drownedGate.updateMatrixWorld();
 for(let x of [-211,-203])boundary(x,505,2.1,1.67)
}

// Permanent seeded groves keep the same fruit trees, clear beaches and paths on reload.
function plantIsles(){
 for(const a of islands){
  let seed=123879*a.seed|0;
  const pick=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  a.trees=[];a.fruit=[];
  for(let i=0;i<620;i++){
   const x=a.x+224*pick()-112,s=a.s+224*pick()-112,d=reef(a,x,s);
   if(d<13||Math.abs(s-a.s+5*sin(.12*x))<2.6||Math.abs(x-a.x+5*sin(.087*s))<2.6)continue;
   const small=i>=324;
   if(!small&&a.trees.some(o=>Math.hypot(x-o.x,s-o.s)<4.3))continue;
   const o={x,s,y:altitude(x,s),rot:pick()*2*pi,h:small?1+2.1*pick():7+8*pick(),kind:small?2:d<29||pick()<.58?0:1};
   a.trees.push(o);
   if(!small){
    boundary(x,s,.52,.52);
    if(o.kind===1&&pick()<.48){
     const q={x:x+1.04,s:s+.33,ripe:0};
     q.y=altitude(q.x,q.s);a.fruit.push(q)
    }
   }
  }
 }
}
function nearFruit(p){
 const a=isleAt(p.x,p.s);
 return a?.fruit?.find(q=>q.ripe<=now&&distance(p,q)<2.35)
}
function eatFruit(p){
 const q=nearFruit(p);
 if(!q)return false;
 q.ripe=now+120;p.hp=Math.min(100,p.hp+12);p.stamina=100;
 bell(687);announce(L('Ripe mango · Health restored','მწიფე მანგო · ჯანმრთელობა აღდგა'));return true
}
const groveMeshes=new Map();
function islandPlant(kind,far){
 const id=kind+(far?4:0);
 if(groveMeshes.has(id))return groveMeshes.get(id);
 const g=joint(null,'Island grove'),bark=ink('oakRelief',0,0,511,511,0,0xf6daaf);
 if(kind===3){
  for(let k=0;k<3;k++)oval3(g,'Mango',paint([0xff9936,0xffce47,0xd77b2c][k]),.105*cos(k*2.1),.091,.094*sin(k*2.1),.074,.10,.072,8,6).rotation.z=k*.54;
 }else if(kind===1){
  form(g,'Mango trunk',bark,[[.84,.011,.012],[.36,.027,.026],[.07,.038,.036],[-.07,.055,.054]],far?5:9);
  for(let j=0;j<(far?4:9);j++){
   const t=j*2.4,r=j?.17:0,x=r*cos(t),z=r*sin(t),y=.9-.19*Math.abs(sin(.88*j));
   if(!far)rod(g,'Fork',bark,[0,.39,0],[x,y,z],.017,.006,5);
   if(!far&&textures.walnutLeaves&&typeof emerald!=='undefined'){
    for(let k=0;k<7;k++){
     const a=k*2.399+t;
     emerald.craft.sprayMesh(g,emerald.craft.spray,x+.123*cos(a),y-.093+.034*sin(k),z+.129*sin(a),.314,.237,a,.51)
    }
   }else oval3(g,'Broadleaf',ink('grove',623,265,901,543,0,[0x8bb952,0x799d40,0x97b545][j%3]),x,y,z,.189,.156,.19,far?5:9,far?3:6,(p,w,b)=>p[1]+=.014*sin(w*4+b));
   if(!far&&j%2===1)for(let n=0;n<4;n++)oval3(g,'Fruit',paint(0xe49d27),x+.04*sin(n*1.9),y-.156,z+.046*cos(n*1.9),.009,.013,.009,6,4)
  }
 }else{
  const shrub=kind===2,top=shrub?.16:.88,lean=shrub?0:.126;
  if(!shrub)form(g,'Palm trunk',bark,[[.89,.012,.012,0,lean],[.66,.014,.014,0,.057],[.34,.016,.016,0,.013],[.073,.022,.022],[-.06,.037,.037]],far?5:11);
  for(let k=0;k<(far?9:16);k++){
   const angle=k*2.4,c=cos(angle),b=sin(angle),height=.13+(k%5)*.06;
   const length=shrub?.4:.31+.089*sin(k*4);
   const leaf=ink('grove',360,227,611,517,0,[0x8eba53,0xb3d968,0x6b9d62,0x75b84d][k%4]);
   grid(g,'Feathered frond',leaf,far?4:32,2,(u,v,j)=>{
    const w=(v-.5)*(shrub?.17:.106)*sin(pi*u)**.58*(far?1:j%2?.34+.21*cos(4.2*j+k):1);
    const r=length*u;
    return [lean+c*r-b*w,top+height*u-(shrub?.15:.326)*u*u-.47*Math.abs(w),b*r+c*w]
   })
  }
  if(!far&&!shrub)for(let k=0;k<5;k++)oval3(g,'Coconut',paint(0x986326),lean+.023*cos(1.4*k),.857+.007*k,.024*sin(1.4*k),.013,.017,.013,6,5)
 }
 const mesh=bakeScenery(g);groveMeshes.set(id,mesh);return mesh
}
function drawGrove(a,fov){
 const accelerated=typeof gpu!=='undefined'&&gpu;
 for(const o of a.trees){
  const v=locationOf(o,viewRegions7);
  if(v.s< -o.h||(o.kind===2?v.s>(accelerated?60:27):(o.x-viewX)**2+(o.s-viewS)**2>=(accelerated?215:88)**2)||Math.abs(v.x)>Math.max(0,v.s)*fov+o.h*.73)continue;
  const m=islandPlant(o.kind,v.s>(accelerated?39:16));
  m.position.set(o.x,o.y,-o.s);m.scale.setScalar(o.h);
  m.rotation.set(.009*sin(now*1.4+o.x),o.rot,.014*cos(now+o.s));
  m.updateMatrixWorld();drawTree(m)
 }
 for(const q of a.fruit){
  if(q.ripe>now||Math.hypot(q.x-viewX,q.s-viewS)>22)continue;
  const m=islandPlant(3,false);m.position.set(q.x,q.y,-q.s);m.updateMatrixWorld();drawTree(m)
 }
 if(Math.hypot(a.x-viewX,a.s-viewS)>195)return;
 for(let i=0;i<9;i++){
  const t=now*.31+i*5.91+a.seed,r=17+i*8.1;
  const x=a.x+r*cos(i*2.4)+14*sin(t),s=a.s+r*sin(i*2.4)+12*cos(t);
  const q=locationOf({x,s});if(q.s<0||q.s>81||Math.abs(q.x)>q.s*fov+1)continue;
  const m=a.parrot??=scarletMacaw();
  m.g.position.set(x,Math.max(altitude(x,s)+4,17+3*sin(.75*t)+.7*cos(t*4)),-s);
  m.g.rotation.set(.14*sin(t*4),pi/2-t,.31);
  for(const [j,w] of m.wings.entries())w.rotation.z=(j?1:-1)*(.19+.85*sin(now*19+i)*seaSmooth(sin(t)+.38));
  m.g.updateMatrixWorld();drawTree(m)
 }
}
function scarletMacaw(){
 const g=joint(null,'Scarlet macaw'),red=paint(0xc4331c),blue=paint(0x13769f),golden=paint(0xf3ac24),wings=[];
 oval3(g,'Body',red,0,0,0,.082,.091,.185);
 oval3(g,'Head',red,0,.058,.131,.071,.076,.081);
 oval3(g,'Bill',paint(0xffdeb0),0,.037,.211,.046,.046,.043);
 for(const s of [-1,1]){
  oval3(g,'Eye',blackIron,s*.059,.066,.157,.013,.013,.014);
  rod(g,'Tail',red,[s*.024,0,-.12],[s*.038,-.096,-.54],.037,.005);
  const w=joint(g,'Wing',s*.046,.03,0);wings.push(w);
  for(let i=0;i<8;i++)rod(w,'Primary',i<2?red:i<4?golden:blue,[0,0,.105-.024*i],[s*(.18+i*.04),-.025,.113-i*.041],.038,.007,6)
 }
 return {g,wings}
}

// Black Sea guardian. Generate two small atlases once, using irregular
// keratin plates on the carapace and smaller scales on the soft parts.
function turtlePattern(shell){
 const id=shell?'carapace':'seaScales',N=shell?512:256;
 if(!textures[id]){
  const data=new Uint32Array(N*N),cells=[];
  if(shell){
   for(let k=-2;k<=2;k++)cells.push([0,k*.422]);
   for(let side of [-1,1])for(let k=-1.5;k<=1.5;k++)cells.push([side*(.56-.055*k*k),k*.438]);
   for(let j=0;j<28;j++)cells.push([.95*sin(j*pi/14),.95*cos(j*pi/14)])
  }else for(let k=-5;k<=5;k++)for(let j=-5;j<=5;j++)cells.push([j*.24+.056*cos(j*52+k*9),k*.24+.07*sin(j*131+k*18)]);
  for(let i=0;i<N*N;i++){
   const x=2*(i%N)/N-1,y=2*Math.floor(i/N)/N-1;
   let a=4,b=4,key=0;
   const u=Math.abs(x)+.012*sin(y*25+x),v=y+.009*sin(38*x+18*y);
   for(let j=0;j<cells.length;j++){
    const p=cells[j],d=(u-p[0])**2+(v-p[1])**2;
    if(d<a){b=a;a=d;key=j}else if(d<b)b=d
   }
   const gap=Math.sqrt(b)-Math.sqrt(a);
   const theta=Math.atan2(v-cells[key][1],u-cells[key][0]);
   const grain=sin(i*421.482)*5+sin(x*80+5*sin(y*83))*4;
   const band=sin(74*gap+2*sin(theta*4)+sin(theta*16))*.5+.5;
   const fleck=.5+.5*cos(28*theta+sin(theta*7)+21*gap);
   const glow=.55+.24*sin(key*47)+.26*band+.21*fleck;
   let r,g,b2;
   if(shell){
    const seam=gap<.012,edge=gap<.033;
    r=seam?25:edge?146:31+glow*73;
    g=seam?35:edge?125:62+glow*52;
    b2=seam?28:edge?65:44+glow*16;
    if(x*x+y*y>.91){r+=41;g+=21}
   }else{
    const line=gap<.019;
    r=line?154:31+glow*49;g=line?161:61+glow*52;b2=line?104:56+glow*32
   }
   data[i]=0xff000000|((b2+grain)<<16)|((g+grain)<<8)|(r+grain)
  }
  textures[id]={w:N,h:N,data};atlasSize[id]=[N,N]
 }
 return ink(id,0,0,N-1,N-1,shell?.34:.18)
}
function guardianRig(){
 const g=joint(null,'Keeper of the currents'),shell=joint(null,'Carapace and tack');
 const scale=turtlePattern(false),plates=turtlePattern(true);
 const sand=paint(0xb7a36d),scute=paint(0x73623c),kelp=paint(0x3b5544),eye=paint(0x171b14,.46);
 const flippers=[],eyes=[],reins=[];
 oval3(shell,'Plastron',sand,0,-.03,0,1.71,.61,2.12,32,10);
 grid(shell,'Hawksbill plates',plates,72,18,(u,v)=>{
  const a=u*2*pi,k=sin(v*1.53),x=k*sin(a),z=k*cos(a);
  return [1.77*x*(1-.14*z),.119+.84*cos(v*1.53)+.025*(1-k)*cos(10*a)*k,2.16*z,.5+.494*x,.5+.494*z]
 },true,true);
 for(let i=0;i<32;i++){
  const a=2*pi*i/32;
  oval3(shell,'Marginal plate',i%2?scute:sand,1.70*sin(a)*(1-.14*cos(a)),.094,2.08*cos(a),.212,.079,.12,9,5).rotation.y=a
 }
 for(const side of [-1,1]){
  const x=side*.59;
  const chairs=joint(shell,'Raised saddle',0,.33);
  block3(shell,'Saddle tree',wood3,x,1.002,.24,.74,.49,.64);
  // Paired campaign chairs, with rolled edges, leather slings and stirrup bars.
  oval3(chairs,'Saddle blanket',cloth,x,.847,.23,.545,.179,.80,20,7);
  block3(chairs,'Seat frame',wood3,x,.994,.24,.79,.12,.69);
  oval3(chairs,'Cushion',leather,x,1.065,.24,.42,.11,.395);
  block3(chairs,'Back',leather,x,1.32,.53,.74,.34,.10);
  for(const j of [-1,1]){
   const X=x+j*.366;
   rod(chairs,'Carved back',wood3,[X,.832,.49],[X,1.525,.562],.042);
   oval3(chairs,'Finial',bronze,X,1.532,.562,.047,.056,.047);
   rod(chairs,'Cantle',strap,[X,1.12,.45],[X,1.105,-.084],.044);
   rod(chairs,'Saddle straps',strap,[X,1.03,.16],[side*1.405,.26,.28+j*.34],.049);
   rod(chairs,'Foot support',wood3,[X,.824,-.25],[X,.704,-.52],.037);
   rod(chairs,'Foot rail',bronze,[X,.704,-.52],[x,.704,-.52],.029);
  }
  rod(chairs,'Top rail',bronze,[x-.375,1.485,.558],[x+.375,1.485,.558],.028);
  oval3(chairs,'Boss',bronze,x,1.325,.59,.094,.094,.026);
  oval3(chairs,'Turquoise',paint(0x26716b,.54),x,1.325,.613,.054,.054,.016);
  if(side===1)rod(chairs,'Passenger grip',wood3,[x-.36,1.32,-.21],[x+.36,1.32,-.21],.045);
  for(const rear of [false,true]){
   const pivot=joint(g,rear?'Steering flipper':'Power flipper',side*(rear?1:1.28),.015,rear?1.37:-1.13);
   // A tapered foil. The outer third bends a fraction of a beat behind the root.
   const mesh=grid(pivot,'Paddle',scale,14,22,(u,v)=>{
    const angle=2*pi*u,h=.047+.145*(1-v),chord=(rear?.48:.6)*Math.sqrt(1.001-v)*(.84+.52*sin(v*pi));
    return [side*(rear?.86:1.94)*v,h*cos(angle)*(1-.94*v),
     (rear?1.01*v:.98*v*v-.33*v)+chord*sin(angle),.5+.48*sin(angle),v]
   },side<0,true);
   flippers.push({side,rear,pivot,mesh,base:mesh.geometry.attributes.position.array.slice()})
  }
 }
 rod(shell,'Tail',scale,[0,-.02,1.86],[0,-.13,2.59],.18,.012,12);
 g.add(bakeScenery(shell));
 const neck=joint(g,'Breathing neck',0,.065,-1.63),faceGroup=joint(null,'Sea turtle');
 oval3(faceGroup,'Neck',scale,0,.035,-.42,.361,.33,.725,20);
 oval3(faceGroup,'Throat',sand,0,.032,-1.08,.392,.284,.508,22);
 oval3(faceGroup,'Crown',scale,0,.216,-1.04,.439,.39,.57,30,16);
 oval3(faceGroup,'Curved bill',sand,0,.134,-1.438,.29,.185,.301,22,10);
 for(let side of [-1,1]){
  const X=side*.385;
  oval3(faceGroup,'Eye ridge',kelp,X,.266,-1.204,.096,.149,.153);
  const lid=joint(neck,'Blink',X,.267,-1.23);eyes.push(lid);
  oval3(lid,'Amber iris',bronze,.042*side,0,0,.076,.104,.105,16);
  oval3(lid,'Pupil',eye,.083*side,0,-.018,.048,.079,.086,16);
  oval3(lid,'Glint',paint(0xf8f9e3),.125*side,.035,-.039,.012,.019,.017,8);
  oval3(faceGroup,'Nostril',eye,.105*side,.226,-1.674,.029,.021,.034);
  rod(faceGroup,'Beak edge',blackIron,[.377*side,.093,-1.24],[.24*side,.064,-1.588],.011,.017);
  rod(faceGroup,'Beak edge',blackIron,[.24*side,.064,-1.588],[0,.026,-1.686],.017,.012);
  rod(faceGroup,'Halter',leather,[side*.344,-.015,-.57],[side*.317,.248,-.692],.043);
  oval3(faceGroup,'Halter ring',bronze,side*.32,.248,-.692,.056,.056,.045);
  const links=Array.from({length:7},()=>rod(g,'Braided rein',strap,[0,0,0],[0,1,0],.018,.018,6));
  reins.push({side,links})
 }
 neck.add(bakeScenery(faceGroup));
 const spray=joint(null,'Wavelets'),white=paint(0xa3d6d5);
 for(let side of [-1,1])for(let i=0;i<55;i++){
  const f=i/55,z=f*9-1.5,w=1.52+.16*z+.26*sin(i*12),r=.019+.04*(1-f);
  oval3(spray,'Breaking water',white,side*w,.027+.074*sin(i*5),z,r,.018,.138*(1-f)+.016,5,3)
 }
 return {g,neck,flippers,eyes,reins,wake:bakeScenery(spray),inv:new T.Matrix4()}
}
const reinBase=new T.Vector3(),reinHand=new T.Vector3(),reinGripPoint=new T.Vector3();
const reinDelta=new T.Vector3(),reinPoint=new T.Vector3(),reinPrevious=new T.Vector3();
function guideTurtle(b,r,seat){
 const rig=b.rig;
 for(const {side,links} of rig.reins){
  const origin=reinBase.set(side*.32,.248,-.69).applyMatrix4(rig.neck.matrix);
  const hand=reinHand.set(-.59+side*.23,1.44,-.12);
  if(seat>.83)hand.lerp(reinGripPoint.setFromMatrixPosition(r.arms[side>0?0:1].hand.matrixWorld).applyMatrix4(rig.inv),seaSmooth((seat-.83)/.17));
  const last=reinPrevious.copy(origin);
  for(const [i,link] of links.entries()){
   const t=(i+1)/links.length,point=reinPoint.copy(origin).lerp(hand,t);
   point.y+=(.14+.028*sin(now*4))*sin(t*pi);
   const d=reinDelta.copy(point).sub(last);
   link.position.copy(last);link.scale.y=d.length();link.quaternion.setFromUnitVectors(oarUp,d.normalize());
   link.updateMatrixWorld(true);last.copy(point)
  }
 }
}
function poseTurtle(b,diving=0){
 const rig=b.rig??=(coastalModels.turtle??=guardianRig());
 const {g,neck,flippers,eyes}=rig;
 const speed=Math.min(Math.abs(b.speed)/17,1),t=b.stroke+now*.82,bank=b.turn*.095;
 const rise=b.rise??1,sink=seaSmooth(diving/1.5);
 g.position.set(b.x,seaY+.042+.052*sin(t+.24)+.044*sin(now*1.8)-2.46*(1-rise)-2.65*sink,-b.s);
 g.rotation.set(.043*cos(t)+.08*(1-rise)-.23*sin(sink*pi),-b.yaw,.023*sin(t*.51)-bank,'YXZ');
 neck.rotation.set(.18+.088*sin(t-.77)+.048*cos(1.62*now),-.16*b.turn+.039*sin(now*.73),0);
 for(const eye of eyes)eye.scale.y=1-.97*Math.max(0,1-Math.abs((now%5.7)-3.1)*9);
 for(const {side,rear,pivot,mesh,base} of flippers){
  const p=t+(rear?1.84:0)-side*bank,effort=.22+speed*.56+.14*b.pull;
  pivot.rotation.set((rear?.1:.38)*sin(p-.77)*effort,
   side*(rear?.18+.19*sin(p)*effort:.04+.57*sin(p)*effort)+bank,
   side*(rear?.085+.29*cos(p)*effort:.064+.76*cos(p)*effort)-bank,'YZX');
  const attr=mesh.geometry.attributes.position;
  for(let j=0;j<attr.count;j++){
   const f=Math.abs(base[j*3])/(rear?.86:1.94);
   attr.setY(j,base[3*j+1]+f*f*effort*(rear?.17:.49)*sin(p-.21-1.19*f))
  }
  attr.needsUpdate=true;mesh.geometry.computeVertexNormals()
 }
 g.updateMatrixWorld(true);rig.inv.copy(g.matrixWorld).invert();
 return rig
}
function drawTurtle(b,v,diving=0){
 const rig=poseTurtle(b,diving);
 if(!diving){
  if(v.crew&&saba)seaArcher(b,0,v);
  seaHero(v,b)
 }
 drawTree(rig.g,true);
 const wake=rig.wake,amount=Math.min(1,Math.abs(b.speed)/8+sin(pi*(b.rise??1))+.76*sin(pi*diving/1.72));
 if(amount>.03){
  wake.position.set(b.x,seaY+.014,-b.s);wake.rotation.y=-b.yaw;
  wake.scale.set(.85+.28*amount,1,amount*(.93+.07*sin(now*6)));
  wake.updateMatrixWorld(true);drawTree(wake)
 }
 if(v.motion?.kind==='board'&&v.motion.time<1.85)swimRipples({phase:0,splash:v.splash,speed:0},{x:b.x,s:b.s,angle:-b.yaw})
}

// Roadside homes of Martvili. All dimensions below are in metres.
// The sill, floor, NPCs and stone footings share the same levelled lot.
const martviliResidents=[];
function drawMartviliResidents(){
 if(viewX<43||viewX>224||viewS<222||viewS>530)return;
 const limit=typeof gpu==='undefined'||!gpu?17:36;
 for(const o of martviliResidents){
  const q=locationOf(o,viewRegions8);
  if(q.s< -12||q.s>limit||Math.abs(q.x)>Math.max(0,q.s)*W/(2*F)+12)continue;
  drawHousehold(o.household)
 }
}
function buildMartviliHomes(){
 martviliResidents.length=0;
 const lime=ink('colchis',655,650,1212,1195,0,0xf2d6a2);
 const oak=ink('soils',656,662,1216,1202,0,0x96643e),shadow=paint(0x221617);
 for(const a of martviliLots){
  const {x,s,w,d,h,i,dir,y}=a,front=d/2,turn=dir*pi/2;
  const g=joint(null,'Martvili · terrace '+(i+1)),shell=joint(g,'House'),details=joint(g,'Joinery');
  const plaster=i%3===0?lime:masonry,shutter=ink('grove',609,722,666,778,0,[0x678c79,0xad6045,0x776044,0x698694][i%4]);
  const tile=i%3===1?roofDark:roof3,wall=h*.769;
  const box=(root,m,X,Y,Z,W,H,D,n='Stonework')=>block3(root,n,m,X,Y,Z,W,H,D);
  // A thick, buried base prevents daylight under the downhill corners even
  // when the terrain is being drawn at a lower level of detail.
  const open=a.open=i%3!==1;
  box(shell,masonry,0,-1.9,0,w+.26,open?3.8:4.05,d+.26,'Footing');
  if(open)box(shell,plaster,0,(wall+3)/2,0,w,wall-3,d);
  else{
   box(shell,plaster,0,wall/2,-.82,w,wall,d-1.64);
   for(const k of [-1,1])box(shell,plaster,k*(w/2-.21),wall/2,front-.82,.42,wall,1.66);
   box(shell,oak,0,.13,front-.8,w,.15,1.68);
   box(shell,shadow,0,1.52,front-1.605,w-.55,2.72,.08,'Hall');
  }
  box(shell,plaster,0,(wall+2.78)/2,front-.205,w-.8,wall-2.78,.41);
  box(shell,oak,0,wall,0,w+.82,.2,d+.87,'Fascia');
  block3(shell,'Hipped roof',tile,0,wall+h*.122,0,w+1.28,h*.244,d+1.33,.16);
  const chimney=(i%2?1:-1)*w*.32;
  box(shell,masonry,chimney,h*.936,-1,.89,h*.29,.86);
  box(shell,tile,chimney,h*1.079,-1,1.1,.18,1.07);
  const gap=w*.292,watch=i%3===0,garden=i%3===1||i===2||i===8;
  const jamb=(X,Y,Z,W,H,D)=>box(details,oak,X,Y,Z,W,H,D,'Carved oak');
  // The revealed room has a recessed, shaded timber lining rather than
  // a window painted on the facade. Hang gathered linen inside the frame.
  const lining=ink('soils',661,664,1198,1201,0,0x583c2b);
  const room=open?furnishCottage(a,shell,plaster,oak,lining,shadow):null;
  if(!open){
   box(details,lining,0,1.5,front-1.54,w-.8,2.7,.085,'Wainscot');
   for(let j=-2;j<=2;j++)jamb(j*w*.19,1.48,front-1.43,.115,2.66,.11);
   for(const shelf of [1.08,1.97])jamb(0,shelf,front-1.36,2.2,.084,.29);
   for(let n=-1;n<=1;n++){
    const jar=joint(details,'Pantry',n*.36,1.12,front-1.32);
    form(jar,'Brown ware',paint(n?0x894927:0xc69761),[[.34,.059,.059],[.29,.046,.046],[.19,.12,.12],[.06,.105,.105],[0,.068,.068]],8)
   }
  }
  for(const k of [-1,1]){
   const wx=k*gap,span=1.78;
   for(const [lo,hi] of [[.77,gap-span/2],[gap+span/2,w/2-.4]]){
    box(shell,plaster,k*(lo+hi)/2,1.43,front-.205,hi-lo,2.86,.41)
   }
   box(shell,plaster,wx,.60,front-.205,span,1.2,.41);
   box(shell,plaster,wx,2.72,front-.205,span,.16,.41);
   jamb(wx,1.21,front-.14,2.06,.13,.71);
   jamb(wx,2.68,front,2.08,.16,.24);
   const ajar=k<0?watch||i%2===1:i%4!==1;
   for(const side of [-1,1]){
    jamb(wx+.87*side,1.96,front,.105,1.49,.15);
    const pivot=joint(details,'Shutter',wx+.84*side,1.95,front+.055);
    pivot.rotation.y=ajar?side*(2.37+.52*sin(i+side)):0;
    box(pivot,shutter,-side*.411,0,0,.82,1.35,.072,'Painted shutter');
    for(const j of [-1,1])box(pivot,oak,-side*.411,j*.45,ajar?-.054:.054,.79,.09,.044)
   }
   if(ajar){
    if(typeof windowInk==='function'){
     const glass=windowInk(cottagePoint(a,wx,front-.51),a.y+1.95,1);
     box(shell,glass,wx,1.95,front-.51,1.71,1.32,.028,'Candlelit pane')
    }
    const linen=ink('ksani-cast',932,1350,1108,1783,.01,i%2?0xc4ad84:0x936758);
    for(const side of [-1,1])grid(details,'Gathered linen',linen,14,8,(u,v)=>{
     const reach=.17+.31*(1-v)**3+.065*sin(6*v);
     return [wx+side*(.89-u*reach),2.64-v*1.35,front-.47+.05*cos(u*19)]
    });
    const potX=wx+k*.50;
    gardenFlowers(details,potX,1.28,front-.18,i+k,true);
    if(!watch||k===1)gardenFlowers(details,wx-k*.17,1.28,front-.31,i+2,true)
   }
   jamb(k*.754,1.44,front,.152,2.79,.29);
   jamb(k*(w/2-.15),wall/2,front,.29,wall,.32)
  }
  const leaf=joint(details,'Door',-.685,1.45,front+.02);
  leaf.rotation.y=open?1.73:0;
  box(leaf,oak,.68,0,0,1.36,2.52,.112,'Door planks');
  for(const k of [-1,1])box(leaf,blackIron,.37,k*.81,.077,.74,.082,.044);
  oval3(leaf,'Latch',bronze,1.22,0,.12,.065,.065,.065,7,5);
  box(shell,masonry,0,open?-.06:.015,front+.31,2.68,.216,.69,'Threshold');
  // Cantilevered timber galleries with a sheltered lower storey.
  for(const k of [3.06,wall*.735]){
   box(shell,oak,0,k,0,w+.18,.21,d+.18);
   for(let j=-2;j<=2;j++){
    const X=j*w*.183;
    box(shell,shadow,X,k+1.24,front+.03,1.28,1.72,.088,'Gallery opening');
    for(const sign of [-1,0,1])jamb(X+sign*.617,k+1.24,front+.10,.068,1.78,.095);
    for(const dy of [.43,1.55,2.12])jamb(X,k+dy,front+.1,1.47,.09,.13)
   }
   for(const side of [-1,1])for(let j=-1;j<=1;j++){
    box(shell,shadow,side*(w/2+.012),k+1.24,j*d*.28,.06,1.55,1.02);
    box(details,oak,side*(w/2+.064),k+1.24,j*d*.28,.08,1.57,.08)
   }
  }
  box(shell,oak,0,3.12,front+.61,w-.45,.22,1.43);
  jamb(0,4.18,front+1.23,w-.52,.115,.13);
  for(let j=-15;j<=15;j++)jamb(j*(w-.67)/30,3.67,front+1.23,.063,1,.071);
  for(let j=-3;j<=3;j++){
   const X=j*(w-.84)/6;
   jamb(X,4.71,front+1.19,.15,3.25,.163);
   for(const k of [-1,1])rod(details,'Brace',oak,[X,5.47,front+1.19],[X+.6*k,6.16,front+1.19],.068,.087,5)
  }
  box(shell,tile,0,6.25,front+.71,w+.22,.19,1.83).rotation.x=.21;
  if(garden){
   const bx=gap,depth=front+1.93;
   const soil=ink('soils',21,690,510,1186,0,0x75412d);
   box(details,soil,bx,-.12,depth,3.18,.72,1.26,'Herb garden');
   for(const side of [-1,1])box(details,oak,bx,.18,depth+side*.63,3.32,.245,.10);
   for(let j=0;j<10;j++)gardenFlowers(details,bx+(j%5-2)*.6,.24,depth+(j<5?-.26:.26),i+j,false);
   barriers.push({x:x+dir*depth,s:s+dir*bx,w:1.36,d:3.28,h:.66,home:true})
  }
  // Use the same shell for medium distances, and a single skyline hull beyond.
  g.position.set(x,y,-s);g.rotation.y=turn;g.updateMatrixWorld(true);
  const far=bakeScenery(shell);far.updateMatrixWorld(true);
  const near=bakeScenery(g);near.updateMatrixWorld(true);
  structures.push({g:near,x,s,r:17});
  const o=structures.at(-1);
  Object.assign(o,{x,s,far,outline:[w,h,d,6,turn]});
  if(watch||garden){o.household=newHousehold(a,watch,gap);martviliResidents.push(o)}
  if(open)o.room=room;
  else barriers.push({x,s,w:d+.14,d:w+.14,home:true,martvili:true})
 }
}
function gardenFlowers(root,x,y,z,i,potted){
 const g=joint(root,'Hollyhocks',x,y,z),leaf=paint(0x4d762e),petal=paint([0xc44049,0xfabc4a,0xa775c7,0xffe3bc][(i+8)%4]);
 if(potted){
  form(g,'Clay pot',paint(0xa85434),[[.26,.18,.18],[.2,.182,.182],[.185,.16,.16],[0,.115,.115]],9);
  rod(g,'Compost',paint(0x503728),[0,.226,0],[0,.246,0],.16,.16,9)
 }
 for(let n=0;n<4;n++){
  const t=n*2.4+i,X=.18*sin(t),Z=.17*cos(t),Y=.48+.12*sin(t*5)+(potted?.14:.05);
  rod(g,'Stem',leaf,[0,potted?.22:0,0],[X,Y,Z],.014,.009,4);
  for(const k of [-1,1])oval3(g,'Leaf',leaf,X*.6+.076*k,Y*.62,Z*.5,.126,.041,.054,5,3).rotation.z=k*.56;
  for(let j=0;j<5;j++)oval3(g,'Petal',petal,X+.053*sin(j*1.257),Y+.022*cos(j*1.257),Z+.049*cos(j*1.257),.047,.031,.041,5,3);
  oval3(g,'Pollen',gold,X,Y+.019,Z,.032,.03,.033,5,3)
 }
}

// Use the existing textured villager skeleton with greying hair, head linen,
// a stooped posture and hand tools. Only animate nearby households.
function createElder(o){
 const {a,watch,gap}=o;
 const r=villagerRig({portrait:10,role:'Herbalist',name:'Martvili elder',tint:[0x814346,0x466754,0x566083][a.i%3]});
 const linen=ink('ksani-cast',932,1350,1108,1783,0,a.i%2?0xd4c5aa:0xe6d6c0);
 r.head.traverse(m=>{if(m.isMesh&&['Hair cap','Fine locks'].includes(m.name))m.userData.ink=paint(0xaaa197)});
 grid(r.head,'Kerchief',linen,20,10,(u,v)=>{
  const t=2*pi*u,b=v*(2.24-1.1*Math.max(cos(t),0));
  return [.124*sin(t)*sin(b),.2+.156*cos(b),.147*cos(t)*sin(b)-.027,u,v]
 });
 for(const k of [-1,1])rod(r.head,'Linen tie',linen,[0,.14,-.139],[k*.068,.005,-.124],.047,.02);
 const x=watch?-gap+.1:gap,z=a.d/2+(watch?-.49:.78);
 r.body.position.set(a.x+a.dir*z,watch?a.y+.21:floorLevel(a.x+a.dir*z,a.s+a.dir*x),-a.s-a.dir*x);
 r.body.rotation.y=a.dir*pi/2;r.body.scale.setScalar(.94);
 if(!watch){
  const jug=r.jug=joint(r.arms[1].hand,'Watering pitcher',0,-.04,.03);
  const glaze=paint(a.i%2?0x52857c:0xa76639,.27);
  form(jug,'Pitcher',glaze,[[.023,.08,.08,.16],[0,.086,.086,.16],[-.062,.062,.062,.16],[-.18,.132,.132,.16],[-.27,.077,.077,.16],[-.278,.001,.001,.16]],12);
  rod(jug,'Lip',glaze,[0,-.072,.19],[0,.05,.294],.052,.036);
  for(const y of [-.11,.012])rod(jug,'Handle',glaze,[0,0,0],[0,y,.1],.015,.019);
  r.water=joint(jug,'Water');
  for(let j=0;j<9;j++)oval3(r.water,'Drop',paint(0x97d5da,.8),0,0,0,.012,.027,.013,5,3);
 }
 return r
}
function drawHousehold(o){
 const reaction=globalThis.npcWeather?.units.get(o);
 if(reaction?.state==='SLEEP_NIGHT')return;
 const r=o.rig||(o.rig=createElder(o)),t=now+o.a.i*4.1,look=sin(t*.63),pour=seaSmooth((sin(t*.89)+.54)*.74);
 r.body.position.set(o.x,o.watch?o.a.y+.04:floorLevel(o.x,o.s),-o.s);
 r.body.rotation.y=o.angle;
 const receiving=o.receiving>0&&!o.talk;
 const busy=o.work&&!o.talk&&!receiving&&!globalThis.npcWeather?.reacting(o);
 if(o.gifts&&!r.gift)r.gift=oval3(r.arms[1].hand,'Gift',paint(0xb52821),0,-.07,.075,.089,.093,.089);
 if(r.gift)r.gift.visible=receiving&&o.accepted;
 if(r.jug)r.jug.visible=busy;
 for(const [i,leg] of r.legs.entries()){
  const swing=sin(o.stride+pi*i)*o.pace;
  leg.hip.rotation.x=-.43*swing;
  leg.knee.rotation.x=.08+.43*Math.max(0,swing);
  leg.ankle.rotation.x=-.17*swing
 }
 if(!busy){
  r.torso.rotation.x=.084+.024*sin(t*2);
  r.head.rotation.set(.07*sin(3*t),o.talk?0:look*.4,0);
  for(const [i,arm] of r.arms.entries()){
   arm.shoulder.rotation.set(.36*sin(o.stride+pi*i)*o.pace-.1,0,i?.13:-.13);
   arm.elbow.rotation.x=receiving&&i?-1.36:o.talk&&i?-.99-.28*sin(t*3):-.19
  }
  if(reaction)npcWeather.poseRig(reaction,r);
  r.body.updateMatrixWorld(true);drawTree(r.body,true);return
 }
 const bend=o.watch?.18+.027*sin(t*1.41):.17+.25*pour;
 r.torso.rotation.x=bend;
 r.head.rotation.set(o.watch?.04+.088*sin(t*.8):.14+.06*pour,.48*look,.044*cos(t));
 for(const [j,arm] of r.arms.entries()){
  const side=j?1:-1;
  arm.shoulder.rotation.set(o.watch?-.47-bend:j?-.45-bend-.21*pour:-.14,.04*look,side*.16);
  arm.elbow.rotation.x=o.watch?-1.11:j?-.74:-.41-.36*pour;
  if(j&&!o.watch){
   const pitch=1.12*pour;
   r.jug.rotation.x=pitch-bend-arm.shoulder.rotation.x-arm.elbow.rotation.x;
   r.water.visible=pour>.57;
   r.water.rotation.x=-pitch;
   r.water.position.set(0,.05,.294);
   r.water.children.forEach((drop,i)=>{
    const u=(t*2.4+i/9)%1;
    drop.position.set(.015*sin(i*37),-.9*u*u,.24*u)
   })
  }
 }
 r.body.updateMatrixWorld(true);drawTree(r.body,true)
}

// Martvili uses the street-facing +Z axis in house space. Visual geometry,
// contacts, resident routes and the interaction tests share the same frame.
function cottagePoint(a,X,Z){
 return {x:a.x+a.dir*Z,s:a.s+a.dir*X}
}
function inCottage(p,pad=0){
 if(!p||p.s<280||p.s>493||p.x<80||p.x>201||p.eagle)return;
 return martviliLots.find(a=>a.open&&Math.abs(p.x-a.x)<a.d/2+pad&&Math.abs(p.s-a.s)<a.w/2+pad)
}
function furnishCottage(a,shell,plaster,oak,lining,shadow){
 const {w,d,i,dir}=a,z=d/2,b=w/2,back=.43-z;
 const room=joint(null,'Lower room',a.x,a.y,-a.s);
 room.rotation.y=dir*pi/2;
 const box=(n,m,X,Y,Z,W,H,D)=>block3(room,n,m,X,Y,Z,W,H,D);
 function solid(X,Z,W,D,part){
  barriers.push({...cottagePoint(a,X,Z),w:D,d:W,home:true,part})
 }
 // Keep a continuous collision envelope, except at the actual threshold.
 for(const k of [-1,1]){
  block3(shell,'Side wall',plaster,k*(b-.21),1.52,0,.42,3.04,d);
  solid(k*(b-.21),0,.42,d,'wall');
  solid(k*(b+.69)/2,z-.18,b-.69,.48,'jamb');
 }
 block3(shell,'Back wall',plaster,0,1.52,-z+.21,w,3.04,.42);
 solid(0,-z+.21,w,.42,'wall');
 solid(-.81,z-.67,.26,1.37,'leaf');
 const linen=paint(0xecd7ae),coal=paint(0x362421);
 const wool=ink('ksani-cast',932,1350,1108,1783,0,[0x8b3933,0x416065,0x766234,0x484466][i%4]);
 // Planked floor, hewn rafters and ceiling soffit.
 for(let j=0;j<18;j++)box('Floorboard',j%3?oak:lining,(j-8.5)*(w-.79)/18,.003,0,(w-.79)/18-.006,.064,d-.48);
 grid(room,'Ceiling',lining,1,1,(u,v)=>[(u-.5)*w,2.95,(.5-v)*d]);
 for(let j=-2;j<=2;j++){
  box('Beam',lining,0,2.85,j*d*.19,w-.78,.21,.2);
  for(const k of [-1,1])box('Post',oak,k*(b-.49),1.42,j*d*.19,.16,2.84,.2)
 }
 for(const k of [-1,1])box('Skirting',lining,k*(b-.45),.22,0,.09,.38,d-.8);
 // Rush mattress, high headboard, striped coverlet, bolster and ironbound chest.
 const B=1.59-b,Z=back+1.86;
 solid(B,Z,1.82,2.64,'bed');
 box('Bed frame',lining,B,.39,Z,1.73,.28,2.51);
 box('Headboard',oak,B,.76,Z-1.21,1.72,.88,.13);
 box('Footboard',oak,B,.55,Z+1.21,1.72,.57,.13);
 for(const k of [-1,1])for(const j of [-1,1]){
  const h=j===1?.93:1.4;
  box('Bedpost',oak,B+k*.81,h/2,Z+1.21*j,.13,h,.13);
  oval3(room,'Finial',bronze,B+k*.81,h,Z+1.21*j,.096,.096,.096,8,5)
 }
 box('Ticking',linen,B,.594,Z,1.61,.224,2.28);
 oval3(room,'Bolster',linen,B,.746,Z-.86,.71,.14,.25,12,7);
 box('Coverlet',wool,B,.628,Z+.27,1.77,.225,1.72);
 for(const dz of [-.51,-.39,.78,.84])box('Woven trim',linen,B,.739,Z+dz,1.78,.014,.037);
 const C=b-1.1;
 solid(C,back+1.71,1.12,1.91,'chest');
 box('Coffer',oak,C,.406,back+1.71,1.04,.74,1.84);
 for(const k of [-1,1])box('Iron binding',blackIron,C,.41,back+1.71+k*.59,1.065,.76,.07);
 // A pair of woven hangings on the back wall, suspended on bronze rings.
 for(const k of [-1,1]){
  const x=k*2.41;
  rod(room,'Rail',oak,[x-.76,2.63,back+.142],[x+.76,2.63,back+.142],.042);
  box('Tapestry',wool,x,1.93,back+.112,1.14,1.39,.028);
  for(const j of [-1,1]){
   box('Gold border',bronze,x+.49*j,1.93,back+.132,.034,1.39,.022);
   box('Gold border',bronze,x,1.93+.59*j,back+.132,1.14,.038,.022);
   rod(room,'Loop',bronze,[x+.39*j,2.54,back+.16],[x+.39*j,2.7,back+.16],.034)
  }
  for(let t=0;t<3;t++)box('Medallion',[bronze,wool,linen][t],x,1.93,back+.15+t*.02,.57-.21*t,.57-.21*t,.023).rotation.z=pi/4
 }
 // Woven runner and a trestle table to the right of the entrance.
 box('Carpet',wool,0,.044,.04,2.56,.016,d*.44);
 for(const k of [-1,1]){
  box('Selvedge',bronze,k*1.18,.055,.04,.045,.009,d*.44);
  for(let j=-3;j<=3;j++)box('Diamond',linen,k*1.05,.055,.04+j*.54,.1,.009,.1).rotation.y=.785
 }
 const X=b*.53;
 solid(X,.6,1.54,2.55,'table');
 box('Trestle top',ink('soils',656,662,1216,1202,0,0xe1b67c),X,.88,.6,1.49,.13,2.52);
 box('Table linen',linen,X,.948,.6,.53,.01,2.54);
 for(const k of [-1,1]){
  box('Runner end',linen,X,.78,.6+k*1.27,.53,.35,.014);
  box('Embroidery',wool,X,.65,.6+k*1.27,.54,.052,.021)
 }
 for(const k of [-1,1]){
  box('Trestle foot',lining,X,.122,.6+k*.9,1.33,.16,.17);
  for(const j of [-1,1])rod(room,'Trestle',oak,[X+.52*j,.12,.6+k*.9],[X-.29*j,.85,.6+k*.9],.079,.086,5);
  const x=X+k*1.07;
  solid(x,.6,.42,1.95,'bench');
  box('Bench',lining,x,.481,.6,.4,.097,1.94);
  for(const j of [-1,1])box('Bench leg',oak,x,.24,.6+j*.76,.34,.44,.115);
  for(const j of [-1,1]){
   const plate=joint(room,'Porringer',X+k*.46,.946,.6+j*.69);
   form(plate,'Earthenware',paint(0xbb7951),[[.098,.187,.187],[.006,.117,.117]],10);
   oval3(plate,'Loaf',paint(0xe2a551),0,.104,0,.15,.088,.109,9,5)
  }
 }
 const ewer=joint(room,'Wine jug',X,.95,.76);
 form(ewer,'Glaze',paint(0x526960,.32),[[.46,.09,.09],[.42,.084,.084],[.33,.061,.061],[.23,.17,.17],[.07,.14,.14],[0,.103,.103]],12);
 for(let j=0;j<3;j++)box('Pantry shelf',oak,b-.66,1.07+.57*j,-.15,.49,.065,2.79);
 for(let j=0;j<9;j++){
  const pot=joint(room,'Pantry',b-.62,1.106+Math.floor(j/3)*.57,-1+j%3*.76);
  form(pot,'Jar',j%2?bronze:paint(0x985b38),[[.3,.087,.087],[.26,.06,.06],[.18,.128,.128],[0,.1,.1]],9)
 }
 // Recessed hearth. Actual geometry keeps the flames behind people and walls.
 const f=back+.62;
 solid(0,f,2.74,1.28,'hearth');
 box('Hearthstone',masonry,0,.142,f,2.74,.224,1.27);
 box('Soot',shadow,0,.831,back+.07,2.3,1.4,.134);
 for(const k of [-1,1])for(let j=0;j<4;j++)box('Quoin',masonry,k*1.03,.408+j*.307,f-.158,.45,.30,.9);
 box('Mantel',oak,0,1.54,f-.08,2.74,.17,1.08);
 block3(room,'Chimney breast',masonry,0,2.32,f-.13,2.45,1.4,.95,.58);
 for(let j=-1;j<=1;j++)rod(room,'Charred oak',coal,[-.71,.33,f+j*.2],[.71,.33,f-j*.2],.09,.12);
 for(let j=0;j<9;j++)oval3(room,'Ember',paint(0xec5121),.14*(j-4),.36,f+.22*cos(j*4),.1,.057,.07,6,4);
 const p=cottagePoint(a,0,f),fire=joint(null,'Flame',p.x,a.y+.36,-p.s);
 lamps.push({...cottagePoint(a,0,f+.31),hearth:true,bowl:true});
 fire.rotation.y=dir*pi/2;
 for(let j=0;j<9;j++){
  const tongue=joint(fire,'Tongue',.134*(j-4),0,.17*sin(2*j));
  form(tongue,'Fire',paint(j%2?0xff8723:0xffdf63),[[.73,.003,.003,.027],[.33,.079,.074],[.126,.134,.117],[0,.083,.09]],6)
 }
 room.updateMatrixWorld(true);
 const g=bakeScenery(room);g.updateMatrixWorld(true);
 return {g,fire}
}

function drawCottage({g,fire}){
 drawTree(g);
 for(const [j,m] of fire.children.entries()){
  m.scale.y=.76-.064*Math.abs(j-4)+.18*sin(now*9+3*j)+.13*cos(now*15-j);
  m.rotation.z=.14*sin(now*6+j)
 }
 fire.updateMatrixWorld(true);drawTree(fire,true)
}

function newHousehold(a,watch,gap){
 const porch=a.d/2,home=cottagePoint(a,watch?-gap+.1:gap,porch+(watch?-.77:.8));
 const names=[['Nino','ნინო'],['Ketevan','ქეთევან'],['Maia','მაია'],['Darejan','დარეჯან'],['Elene','ელენე'],null,['Mzia','მზია'],['Nana','ნანა'],['Lali','ლალი'],['Tamar','თამარ']];
 return {a,watch,gap,home,...home,angle:a.dir*pi/2,name:names[a.i],work:true,wait:5+a.i*.83,pace:0,stride:0,talk:0,visits:0}
}
function villageTick(dt,p){
 if(p.s<244||p.s>530||p.x<39||p.x>237)return;
 for(let i=0;i<martviliResidents.length;i++){
  const o=martviliResidents[i].household,{a,watch,home}=o;
  if(o.receiving)o.receiving=Math.max(0,o.receiving-dt);
  if(distance(p,a)>41)continue;
  const d=distance(o,p);
  o.talk=Math.max(0,o.talk-dt);
  const ai=globalThis.npcWeather?.units.get(o);
  if(ai&&!o.receiving&&!o.talk&&npcWeather.reacting(o)){
   const d=npcWeather.step(ai,dt);o.stride+=5.4*d;o.pace=dt?d/dt:0;
   o.work=false;o.goal=home;o.wait=0;continue
  }
  let step=0,facing=a.dir*pi/2;
  if(o.talk>0&&d<4){
   facing=Math.atan2(p.x-o.x,o.s-p.s)
  }else if(o.receiving>0){
   facing=Math.atan2(o.visitorX-o.x,o.s-o.visitorS)
  }else if((o.wait-=dt)<=0){
   if(!o.goal){
    if(o.work){
     // Unpredictable short excursions with a checked route back to the task.
     const q=watch?cottagePoint(a,-1.13-Math.random()*2,.2+Math.random()*1.68):
      cottagePoint(a,-a.w*(.06+Math.random()*.27),a.d/2+.78+Math.random()*.30);
     if(!freeLine(home,q,.26)){o.wait=1;continue}
     o.goal=q;o.work=false
    }else o.goal=home
   }
   const q=o.goal,len=distance(q,o);
   facing=Math.atan2(q.x-o.x,o.s-q.s);
   const turn=steerYaw(o,facing,dt*2.55);
   step=Math.min(len,.86*dt*Math.max(0,cos(turn)));
   if(d<.73&&distance(q,p)<len)step=0;
   if(len>.001){
    o.x+=(q.x-o.x)*step/len;o.s+=(q.s-o.s)*step/len
   }
   if(len<=step+.001){
    o.x=q.x;o.s=q.s;o.work=q===home;o.goal=null;
    o.wait=o.work?7+Math.random()*10:1.8+Math.random()*3.6
   }
  }
  if(!o.goal||o.talk>0)steerYaw(o,facing,dt*2.55);
  o.stride+=step*5.85;
  o.pace+=(step/Math.max(dt,.001)-o.pace)*(1-Math.exp(-dt*10))
 }
}
function nearbyElder(p){
 if(!p||p.s<280||p.s>495||combat||p.mounted||p.eagle||p.flight||p.attack||p.dodge||p.traverse||rideTransition||p.tavern||p.launch||offshore||voyage)return;
 for(const {household:o} of martviliResidents){
  if(distance(p,o)>2.48||globalThis.npcWeather?.units.get(o)?.state==='SLEEP_NIGHT')continue;
  const {a}=o;
  if(o.work&&o.watch&&a.dir*(p.x-a.x)>=a.d/2&&Math.abs(p.s-o.s)<1.04)return o;
  if(freeLine(p,o,.07))return o
 }
}
function greetElder(o){
 const lines=[
  ['Warm your hands, Ediseu. The wood is dry for once.','გაითბე ხელები, ედისეუ. როგორც იქნა, შეშა გაშრა.'],
  ['Mind the flowers, Ediseu. They took all spring to bloom.','ყვავილებს გაუფრთხილდი, ედისეუ. მთელი გაზაფხული ველოდი მათ აყვავებას.'],
  ['Hear that roar? The river grew overnight. Keep away from the edge.','გესმის გუგუნი? ღამით მდინარე ადიდდა. ნაპირს მოერიდე.'],
  ['My grandson swears he saw you flying. I told him to get more sleep.','ჩემი შვილიშვილი იფიცება, ედისეუ დაფრინავდაო. ვუთხარი, მეტი იძინე-მეთქი.'],
  ['A little mint in the water keeps the kitchen smelling sweet.','წყალში ცოტა პიტნას ვყრი და სამზარეულოში სულ კარგი სურნელია.']
 ];
 const n=o.visits++,line=lines[n?(o.a.i+n+1)%lines.length:o.watch?0:1];
 o.talk=4.8;
 silence();$('bark').textContent=L(...o.name)+' — '+L(...line);
 $('bark').hidden=false;barkTime=o.talk
}
