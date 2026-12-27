/* Sector 6 building kit. Local metres, +z toward the road. The decoration seed
 * is independent of the original village seed so all roads and plots stay put. */
function oasisArchitecture(api){
 'use strict';
 const {adobe,ochre,clay,indigo,wood,linen,gold,sand,frond,leaf,bar,box,flag,
  rug,palm,goods,solid,cover,local,lamp,shadows,H,cx,cs,put}=api;
 const {sin,cos,PI,hypot}=Math;
 const {surface,dye,sag,tie,pair,finish}=OasisCraft;
 const chalk=dye(0xffedc9,'oasisPlaster'),shadow=paint(0x352333),cedar=dye(0x9a6241,'oasisWood'),
  reed=paint(0xbd8e50),brass=paint(0xe6ae47,.4);
 const cloth=[linen,clay,gold,indigo,paint(0x778766),paint(0x9d3840),paint(0x397572)].map(m=>({...surface(m,'oasisCloth'),windCloth:true}));
 const [cream,rust,sun,blue,,red,teal]=cloth,accent={...cream,dye:1},border={...rust,dye:2};
 const styles=['tent_sloped_wing','tent_chieftain_pavilion','tent_bazaar_canopy','tent_round_yurt',
  'tent_twin_peak','tent_triangle_tarp','tent_weaver','tent_traveler_bivouac','tent_apothecary','tent_patchwork',
  'house_flat_adobe','house_two_story_merchant','house_domed_oasis','house_courtyard','house_pergola',
  'house_split','house_baker','house_stair_step','house_watchtower','house_shade_cellar'];
 const sites=[],decks=new Map(),prototypes=new Map(),dyes=new Map(),used=new Uint16Array(20);
 let seed=0x751ea;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const height=[3.65,11,3.39,3.87,5.13,4,3.45,2.58,6.12,3.26,3.84,7.03,5.44,3.43,5.78,3.8,4.38,6.17,9.4,4.87];
 // Weighted pools, with a strong penalty for adjacent repetitions.
 const pool={core:[11,11,11,12,12,12,3,8,15,6],
  ring:[0,0,3,3,4,4,6,7,8,9,9,10,12,13,14,15,16,17,19],
  rim:[18,18,7,7,7,7,0,0,0,0,4,9,19]};
 function choose(x,s,zone,index){
  const fixed={33:4,50:11,64:8,115:16,116:6,128:3};
  if(index<16)return 2;
  if(index in fixed)return fixed[index];
  let best=-1,score=-1;
  for(const id of pool[zone]){
   let weight=used[id]?1:5;
   for(const q of sites)if(q.id===id){
    const d=(x-q.x)**2+(s-q.s)**2;
    if(d<3600)weight*=d<625?.002:.42
   }
   const rank=weight*(.1+random());
   if(rank>score){best=id;score=rank}
  }
  return best
 }
 function model(p){
  if(!prototypes.has(p.id)){
   const g=joint(null,p.style);
   if(p.id<10)tent(g,p.id);else home(g,p.id);
   prototypes.set(p.id,pair(g))
  }
  const parts=prototypes.get(p.id),b=parts.near.clone(),far=parts.far.clone(),skyline=parts.skyline?.clone();
  // GPU batches by geometry identity. Duplicate only dyed panels, once
  // per swatch. All timber, stone, ropes and trim share their buffers.
  for(const obj of [b,far,skyline])for(const part of obj?.children||[]){
   const m=part.userData.ink;if(!m.dye)continue;
   const dye=m.dye===1?p.color:p.trim,key=part.geometry.id+'_'+dye;
   if(!dyes.has(key))dyes.set(key,part.geometry.clone());
   part.geometry=dyes.get(key);part.userData.ink=cloth[dye]
  }
  b.scale.setScalar(p.scale);put(b,p.x,p.s,p.a,p.base,p.id===2?4.65:8.6,far,p.id===2?[11,19]:[15,30],skyline)
 }
 const rodAt=(g,x,z,h,r=.074,bottom=-.37,lean=0)=>bar(g,[x,bottom,z],[x+lean,h,z],r);
 const ball=(g,m,x,y,z,w,h,d)=>oval3(g,'Detail',m,x,y,z,w,h,d,w>.2?12:8,w>.2?6:4);
 const hoop=(g,m,h,r,w)=>form(g,'Binding',m,[[h+w,r,r],[h,r,r]],20);
 function drape(g,m,x,y,z,w,h){
  grid(g,'Pleated hanging',m,18,6,(u,v)=>[x+w*(u-.5),y-h*v-.12*sag(u)-.052*v*sin(6*PI*u)**2,z+.061*cos(u*6*PI)*(.7+.3*v)+.09*v*v])
 }
 function ridge(g,m,width,z0,z1,eave,peak){
  grid(g,'Saddle roof',m,16,10,(u,v)=>[width*(u-.5),eave+peak*(1-Math.abs(2*u-1))-.29*sag(v)-.18*sag((u*2)%1),z0+(z1-z0)*v])
 }
 function porch(g,x,y,z,w,d,m){
  const yt=y-.45;
  grid(g,'Shade',m,14,8,(u,v)=>[x+w*(u-.5),y-.45*v-.18*sag(u)-.12*sag(v),z+d*v]);
  for(const k of [-1,1])rodAt(g,x+k*w*.49,z+d,yt+.13);
  bar(g,[x-w/2,yt,z+d],[x+w/2,yt,z+d]);drape(g,border,x,yt,z+d,w,.19)
 }
 function lattice(g,x,y,z,w,h,n){
  for(let i=0;i<=n;i++)box(g,'Reed screen',wood,x+w*(i/n-.5),y,z,.05,h,.054);
  for(const k of [-1,0,1])box(g,'Screen rail',cedar,x,y+h*.42*k,z,w,.061,.074)
 }
 function tent(g,id){
  if(id===2){
   for(let i=0;i<9;i++){
    const m=i%2?border:accent;
    const edge=u=>3.39-.36*sag((i+u)/9)-.035*sag(u);
    grid(g,'Market stripe',m,4,10,(u,v)=>[
     (i+u-4.5)*5.56/9,edge(u)-.32*sag(v)+.021*sin(3*PI*v)*sin(PI*u),4.78*v-2.39]);
    const hem=u=>.21+.223*sin(u*PI);
    grid(g,'Valance',m,8,3,(u,v)=>[(i+u-4.5)*5.56/9,edge(u)-v*hem(u),2.39+.049*sag(u)*v]);
    grid(g,'Gold piping',sun,8,1,(u,v)=>[(i+u-4.5)*5.56/9,edge(u)-hem(u)+.035*v,2.405+.049*sag(u)]);
    const x=(i-4)*5.56/9,h=edge(.5)-hem(.5);
    rod(g,'Tassel',linen,[x,h,2.44],[x,h-.098,2.44],.011,.031,6)
   }
   for(const j of [-1,1]){
    for(const k of [-1,1])rodAt(g,j*2.68,k*2.31,3.55,.087);
    bar(g,[j*2.68,3.38,-2.34],[j*2.68,3.38,2.34]);
    tie(g,[j*2.68,3.34,-2.31],[j*3.05,.08,-3.08],linen,wood);
    const t=joint(g,'Kilim',j*2.62,0,-.67);t.rotation.y=j*PI/2;
    drape(t,border,0,3.29,0,2.48,2.42);
    for(let k=-1;k<=1;k++)box(t,'Medallion',gold,k*.71,1.92,.12,.45,.45,.041).rotation.z=PI/4
   }
   box(g,'Counter',wood,0,.49,.42,4.52,1.17,1.16);drape(g,accent,0,1.073,1.06,4.5,.74);
   for(let i=-2;i<=2;i++){
    const x=i*.85;
    form(g,'Spice bowl',reed,[[1.29,.339,.339,.44,x],[1.326,.361,.361,.44,x],[1.324,.4,.4,.44,x],
     [1.276,.392,.392,.44,x],[1.137,.294,.294,.44,x],[1.07,.19,.19,.44,x]],16);
    ball(g,i===1?gold:clay,x,1.277,.44,.363,i%2?.214:.058,.363);
    box(g,'Embroidery',linen,x,.66,1.23,.24,.24,.03).rotation.z=PI/4
   }
   OasisCraft.wares(g,wood,reed,clay,linen,blue,rust,gold);
   return
  }
  if(id===0){
   grid(g,'Swept wing',accent,16,10,(u,v)=>[7.57*(u-.5),.42+v*(3.18+.75*(u-.5))-.46*sag(v)-.37*sag(u),v*6.6-3.3]);
   for(const j of [-1,1]){
    const h=3.6+j*.375;rodAt(g,j*3.75,3.24,h+.21,.098);
    tie(g,[j*3.78,h,3.28],[j*4.77,.072,4.13],linen,wood);
    bar(g,[j*3.76,.42,-3.3],[j*3.76,h,3.3],.123,reed);
    grid(g,'Side curtain',border,8,4,(u,v)=>[j*(3.77-.13*sin(11*u)),(.42+u*(h-.42)-.44*sin(PI*u))*(1-v*(1-.74*u)),6.6*u-3.3])
   }
  }else if(id===3||id===8){
   const seer=id===8;
   form(g,'Open rotunda',seer?blue:cream,[[2.29,3.2,3.2],[-.36,3.37,3.37]],18,null,.48,2*PI-.48);
   form(g,'Crown',seer?teal:cream,seer?[[6.12,.07,.07],[3.25,1.89,1.89],[2.21,3.56,3.56]]:
    [[3.87,.55,.55],[3.76,1.54,1.54],[3.39,2.43,2.43],[2.81,3.14,3.14],[2.22,3.52,3.52]],20);
   hoop(g,accent,2.15,3.53,.256);
   if(!seer){
    hoop(g,wood,3.83,.58,.18);
    for(let i=0;i<16;i++){
     const t=.53+i*.314;
     for(const j of [-1,1])bar(g,[3.47*sin(t),-.08,3.47*cos(t)],[3.34*sin(t+.32*j),2.18,3.34*cos(t+.32*j)],.039,cedar)
    }
    for(let i=0;i<5;i++)grid(g,'Felt patch',i%2?accent:linen,4,2,(u,v)=>{
     const a=.91+1.04*i+.31*u;return [3.41*sin(a),1.77-.64*v+.13*u,3.41*cos(a)]
    })
   }else{
    rodAt(g,0,0,6.54,.066,5.32);
    for(const k of [-1,1])for(let i=0;i<4;i++){
     const x=k*(1.13+i*.38),z=Math.sqrt(12-x*x);
     bar(g,[x,2.26,z],[x,1.46,z],.016,linen);
     if(i%2)for(let j=0;j<5;j++)ball(g,j%2?brass:teal,x,2.09-.145*j,z,.063,.081,.064);
     else for(let j=-1;j<=1;j++)bar(g,[x,1.81,z],[x+j*.17,1.23,z+.1],.082,frond)
    }
   }
   for(const k of [-1,1])rodAt(g,k*1.47,2.91,2.44,.102)
  }else if(id===4){
   for(let i=0;i<16;i++)grid(g,'Caravan stripe',i%4<2?blue:i%2?cream:accent,3,12,(a,v)=>{
    const u=(i+a)/16;return [(u-.5)*9.34,2.22+(2.67-1.19*Math.abs(cos(2*PI*u)))*(1-Math.abs(v*2-1))-.21*sag((2*v)%1)-.046*sag(a),6*v-3]
   });
   for(const k of [-1,1]){
    rodAt(g,k*2.335,0,5.19,.119);
    for(const j of [-1,1]){
     rodAt(g,4.63*k,2.95*j,2.3);
     tie(g,[4.63*k,2.15,2.95*j],[5.51*k,.18,3.62*j],linen,wood);
     ball(g,ochre,5.51*k,.08,3.62*j,.41,.31,.32)
    }
    drape(g,blue,k*3.1,2.2,2.94,3.16,1.97)
   }
   drape(g,accent,0,2.22,-2.98,9.21,2.15)
  }else if(id===6){
   ridge(g,accent,6.7,-3.11,2.52,2.89,.78);
   drape(g,rust,0,2.91,-2.97,6.57,2.97);
   porch(g,0,2.96,2.45,6.72,2.37,cream);
   for(const k of [-1,1]){
    for(const z of [-3,2.5])rodAt(g,k*3.31,z,3);
    for(let i=-1;i<=1;i++){
     const x=2.45*k+.37*i;
     bar(g,[x,2.73,2.37],[x,1.53+i*.27,2.37],.132,i===0?border:i>0?blue:red)
    }
    rodAt(g,k*.95,-1.33,2.04,.079)
   }
   for(const h of [.41,1.96])bar(g,[-1,h,-1.33],[1,h,-1.33],.092);
   for(let i=-7;i<=7;i++)bar(g,[i*.12,.46,-1.33],[i*.12,1.98,-1.33],.027,i%3?cream:rust);
   for(let i=0;i<4;i++)box(g,'Weft',i%2?indigo:clay,0,.56+i*.17,-1.28,1.84,.16,.066)
  }else if(id===7){
   ridge(g,accent,5.85,-2.89,2.7,.075,2.95);
   for(const k of [-1,1])bar(g,[0,3,2.72],[k*2.9,-.14,2.72],.057);
   rodAt(g,0,-2.9,3.19);
   grid(g,'End panel',border,4,2,(u,v)=>[(u-.5)*5.8,(3-6*Math.abs(u-.5))*(1-v),-2.86]);
   bar(g,[-.91,.37,-.61],[.91,.37,-.61],.246,reed);
   for(let i=0;i<10;i++)ball(g,ochre,-2.45+.58*sin(i*.628),.093,3.74+.58*cos(i*.628),.2,.18,.19)
  }else{
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    grid(g,'Repaired sail',[cream,rust,sun,border,accent][(i+3*j)%5],3,3,(a,b)=>{
     const u=(i+a)/4,v=(j+b)/3;
     return [7.1*(u-.5),2.44+.6*u+.47*sin(PI*u)-.27*sin(3*PI*v)-.38*v-.26*Math.abs(sin(4*u*PI)),v*6-3]
    })
   }
   for(const k of [-1,1])for(const j of [-1,1])rodAt(g,k*3.28,j*3,2.73+.31*k-.19*j,.096,-.32,.27*k);
   for(let i=0;i<4;i++)drape(g,i%2?rust:cream,(i-1.5)*1.76,2.45+.12*i,-2.96,1.76,2.68);
   drape(g,accent,-2.6,2.36,2.93,1.9,2.15);drape(g,border,2.63,2.71,2.97,1.76,1.28)
  }
  if(id===6)grid(g,'Gable',accent,14,3,(u,v)=>[6.7*(u-.5),2.89+(.78*(1-Math.abs(2*u-1))-.18*sag((2*u)%1))*(1-v)-.06*v,-3.092]);
  for(const k of [-1,1]){
   if(id===3||id===8)tie(g,[k*3.24,2.28,-1.28],[k*4.11,.09,-1.83],linen,wood);
   if(id===6||id===9)tie(g,[k*3.31,id===6?2.86:2.7,-3],[k*4.11,.08,-3.68],linen,wood);
   if(id===7)tie(g,[k*1.47,1.47,2.7],[k*3.19,.06,3.01],linen,wood)
  }
  rug(g,.21,.09,id===7?3.26:4.3,3.92);
  if(id!==7)for(const k of [-1,1])ball(g,k>0?clay:indigo,k*1.46,.28,-.62,.59,.22,.4)
 }
 function doorway(g,z,h=0,x=0){
  const d=joint(g,'Recessed door',x,h,z);
  // A continuous chamfered archivolt and curved plank tops sit
  // behind the reveal. The full entry still respects the original collider.
  for(let i=-3;i<=3;i++){
   grid(d,'Plank',i%2?wood:cedar,4,2,(u,v)=>{
    const px=(i+u-.5)*.219;
    return [px,2+Math.sqrt(Math.max(0,.77**2-px*px))-(2.18+Math.sqrt(Math.max(0,.77**2-px*px)))*v,.092]
   })
  }
  for(const k of [-1,1]){
   box(d,'Reveal',adobe,k*.91,.96,.13,.33,2.16,.44);
   box(d,'Footing',ochre,k*.91,.15,.13,.45,.46,.51);
   box(d,'Impost',chalk,k*.91,1.978,.142,.435,.178,.51);
   box(d,'Hinge',shadow,0,1.06+k*.53,.119,1.55,.087,.041);
   for(let i=-2;i<=2;i++)ball(d,brass,.325*i,1.06+k*.53,.145,.02,.02,.014)
  }
  const profile=[[.738,.062],[.738,.28],[.752,.328],[.792,.364],[1.032,.364],[1.081,.33],[1.099,.27],[1.099,-.17]];
  grid(d,'Archivolt',adobe,24,profile.length-1,(u,v,i,j)=>{
   const [r,z]=profile[j];return [-r*cos(PI*u),2+r*sin(PI*u),z]
  },true);
  for(let i=1;i<12;i++){
   const cap=i===6;
   grid(d,'Mortar',cap?chalk:ochre,cap?4:1,1,(u,v)=>{
    const t=(i/12+(u-.5)*(cap?.078:.004))*PI,r=cap?.731+.402*v:.778+.266*v;
    return [r*cos(t),2+r*sin(t),cap?.385:.368]
   })
  }
  ball(d,brass,.44,1.2,.178,.075,.084,.05)
 }
 function wall(g,x,z,w,d,h,y=0,m=adobe,stair=false){
  box(g,'Pisé',m,x,y+(h-.51)/2,z,w,h+.51,d,.925);
  box(g,'Cornice',ochre,x,y+h-.12,z,w*.968,.19,d*.976);
  for(const j of [-1,1]){
   box(g,'Coping',m,x,y+h+.17,z+j*d*.435,w*.93,.39,.32);
   if(j<0||!stair)box(g,'Coping',m,x+j*w*.436,y+h+.17,z,.34,.39,d*.85)
  }
  // Weathered ochre dado and a limewash reveal just under the eaves.
  // Inset the relief at each end so the hand-rounded corners remain bare.
  if(y===0){
   for(const k of [-1,1]){
    const width=w*.94,f=z+k*d*.494;
    box(g,'Dado',ochre,x,.175,f,width,.427,.126);
    box(g,'Plinth trim',chalk,x,.422,f,width,.059,.113);
    if(w>4)box(g,'Painted frieze',surface(clay,'oasisCloth'),x,h-.655,z+k*d*.475,width*.98,.196,.083)
   }
  }
  for(let i=-2;i<=2;i++)for(const k of [-1,1]){
   const dx=x+i*w*.171,dy=y+h-.342+.021*cos(i*5+w);
   bar(g,[dx,dy,z+k*d*.38],[dx,dy,z+k*(d*.5+.29+.062*sin(i*4+d))],.121,i%2?cedar:wood)
  }
 }
 function oven(g){
  oval3(g,'Tannour',clay,2.15,.78,3.44,1.22,1.31,1.3,12,7);
  ball(g,shadow,2.15,.81,4.54,.44,.51,.135);
  form(g,'Flue',ochre,[[4.48,.39,.39,3.26,2.15],[4.22,.28,.28,3.26,2.15],[1.67,.42,.42,3.26,2.15]],9);
  for(let j=0;j<3;j++)for(let k=j;k<3;k++){
   const x=3.53+(k-j*.5)*.27,y=.09+j*.234;
   bar(g,[x,y,3.02],[x,y,4.5],.14,wood)
  }
 }
 function home(g,id){
  if(id===13){
   wall(g,0,-2.49,8.26,2.86,3.23);
   for(const j of [-1,1]){
    wall(g,j*3.06,.29,2.1,3.28,2.8);
    box(g,'Garden wall',ochre,j*3.83,.39,2.46,.51,1.43,2.72);
    box(g,'Garden wall',adobe,j*2.51,.31,3.69,2.94,1.49,.51);
    rodAt(g,1.57*j,1.62,3.27)
   }
   grid(g,'Garden shade',accent,6,4,(u,v)=>[4*u-2,3.32-.31*sin(u*PI)-.16*v,-1.18+2.85*v]);
   doorway(g,-1.01);
   const t=joint(g,'Garden palm',-1.4,0,2.53);palm(t);t.scale.setScalar(.76);
   const stock=joint(g,'Courtyard jars',1.65,0,2.58);goods(stock);stock.scale.setScalar(.68);
   return
  }
  if(id===19){
   // Bank sand around the cut instead of letting a buried stair clip terrain.
   form(g,'Curved shade vault',ochre,[[3.18,.01,.01,-.55],[3.05,2.93,2.87,-.55],[2.56,3.5,3.39,-.55],[-.71,4.08,3.88,-.55]],20);
   for(const k of [-1,1]){
    oval3(g,'Sand bank',sand,k*3.34,-.42,.33,2.41,2.2,4.31,12,5);
    box(g,'Cut wall',adobe,k*1.34,.47,4.01,.48,1.57,2.18)
   }
   doorway(g,3.33,.09);
   for(let i=0;i<3;i++)box(g,'Descending tread',adobe,0,.115*i,3.81+i*.48,2.32,.47+.23*i,.51);
   grid(g,'Sand ramp',sand,5,5,(u,v)=>[(u-.5)*(2.5+v*2),.7-1.04*v,4.96+2.5*v]);
   box(g,'Wind catcher',adobe,-1.69,3.66,-.35,1.41,2.64,1.26,.84);
   for(let i=-1;i<=1;i++)box(g,'Air slot',shadow,-1.69+.31*i,4.44,.217,.17,.74,.1);
   box(g,'Wind cap',ochre,-1.69,5.08,-.35,1.62,.24,1.52);
   drape(g,accent,0,3.25,3.73,2.48,.25);return
  }
  if(id===17){
   wall(g,-1.06,-.14,5.7,6.71,3.44,0,adobe,true);doorway(g,3.24);
   wall(g,-1.73,-1.55,4.02,3.31,2.68,3.44,ochre);
   for(let i=0;i<16;i++){
    const y=(i+1)*.215;
    box(g,'Side stair',i%2?adobe:ochre,2.78,(y-.48)/2,3.65-i*.39,1.99,y+.48,.41)
   }
   box(g,'Landing',adobe,2.78,1.51,-2.78,1.99,3.86,.97);
   for(const x of [-3.42,1.32])rodAt(g,x,2.85,6.28,.075,3.37);
   grid(g,'Roof shade',accent,7,5,(u,v)=>[-3.56+5*u,6.29-.32*sin(u*PI)-.13*v,-.2+3.17*v]);
   drape(g,border,-1.08,6.15,2.99,4.94,.27);return
  }
  if(id===18){
   box(g,'Watchhouse',ochre,0,3.12,0,6.13,7.31,6.19,.765);doorway(g,3.12);
   for(const k of [-1,1]){
    for(let j=-1;j<=1;j++){
     box(g,'Slit',shadow,1.53*j,5.26,2.55*k,.19,1.16,.24);
     box(g,'Slit',shadow,k*2.54,5.26,1.53*j,.22,1.16,.19)
    }
    for(const j of [-1,1])rodAt(g,k*2.33,j*2.33,9.37,.134,6.26);
    for(let j=-2;j<=2;j++){
     box(g,'Timber merlon',wood,j*1.14,7.26,k*2.63,.66,1.09,.38);
     if(Math.abs(j)<2)box(g,'Timber merlon',wood,k*2.63,7.26,j*1.14,.38,1.09,.66)
    }
   }
   box(g,'Walkway',cedar,0,6.82,0,5.7,.29,5.7);
   ridge(joint(g,'Shade',0,6.82,0),accent,5.54,-2.76,2.76,2.33,.92);
   flag(g,2.35,10.84,-2.32,2);return
  }
  const split=id===15,merchant=id===11;
  wall(g,0,split?-1.67:0,merchant?6.33:7.36,split?3.35:6.34,3.47,0,merchant||split?ochre:adobe);
  doorway(g,split?.047:3.195);
  if(id===10){
   for(const k of [-1,1])box(g,'Cedar shutter',cedar,-2.19+k*.62,1.98,3.18,.38,1.31,.13).rotation.y=k*.23;
   drape(g,accent,1.96,3.1,3.24,.83,1.59)
  }else if(merchant){
   wall(g,0,-.24,5.83,5.54,3.26,3.47);
   box(g,'Balcony',cedar,0,3.76,3.18,5.73,.27,1.76);lattice(g,0,4.46,4.04,5.54,1.22,17);
   for(const k of [-1,1]){
    lattice(g,k*1.25,5.35,2.58,1.98,2.09,8);
    bar(g,[k*2.43,2.65,3.04],[k*2.43,3.74,3.99],.128)
   }
   drape(g,accent,1.44,4.92,4.11,1.51,1.12);porch(g,0,3.36,3.05,5.68,2.12,sun)
  }else if(id===12){
   form(g,'Whitewashed dome',chalk,[[5.97,.015,.015],[5.84,.91,.91],[5.44,1.69,1.69],[4.73,2.32,2.32],[3.9,2.62,2.62],[3.38,2.65,2.65]],20);
   hoop(g,ochre,3.84,2.73,.17);
   for(const k of [-1,1]){
    // An arched niche ends at a sill, with a recessed slatted shutter.
    grid(g,'Niche',shadow,14,2,(u,v)=>[k*2.16+.492*(2*u-1),1.74+(1-v)*(.786+.47*Math.sqrt(4*u*(1-u))),3.071]);
    for(let i=-2;i<=2;i++){
     const h=2.51+.452*Math.sqrt(1-(i*.355)**2);
     box(g,'Louver',cedar,k*2.16+i*.173,(h+2.413)/2,3.108,.136,h-2.413,.058)
    }
    box(g,'Sill',ochre,k*2.16,1.67,3.12,1.13,.19,.42)
   }
   drape(g,accent,0,3.73,3.21,3.29,.35)
  }else if(id===14){
   for(const k of [-1,1])for(const j of [-1,1])rodAt(g,2.52*k,2.16*j,5.87,.11,3.42);
   for(let i=-3;i<=3;i++){
    bar(g,[i*.86,5.72,-2.69],[i*.86,5.72,2.69],.11);
    grid(g,'Palm thatch',i%2?reed:frond,3,8,(u,v)=>[i*.86+1.01*(u-.5),5.86+.09*sin(v*PI*6)+.021*i,5.33*v-2.61]);
    for(let j=0;j<3+(i*i)%4;j++)ball(g,j%2?frond:leaf,i*.86+sin(j*4)*.13,5.71-j*.31,2.71,.24,.3,.16)
   }
   for(const k of [-1,1])bar(g,[-2.86,5.59,k*2.2],[2.86,5.59,k*2.2],.14);
   drape(g,accent,0,5.76,2.76,5.51,.41)
  }else if(split){
   ridge(g,accent,7.34,-.27,4.72,2.55,1.43);
   for(const j of [-1,1]){
    rodAt(g,3.54*j,4.56,2.76,.109);
    drape(g,border,j*2.57,2.62,4.53,1.86,2.28);
    ball(g,clay,j*1.76,.28,1.47,.67,.27,.54)
   }
   rug(g,2.31,.095,5.54,4.15)
  }else if(id===16){oven(g);porch(g,-1.53,3.2,3.04,3.47,1.84,accent)}
 }
 function pavilion(g){
  form(g,'Lower canopy',red,[[6.1,3.91,3.21],[5.51,4.42,3.67],[5.03,5.01,4.15],[4.69,6.22,4.97],
   [4.49,7.38,5.81],[4.31,8.39,6.34],[4.16,8.37,6.31]],64,(p,t,j)=>{p[1]-=j<6?.15*sin(8*t)**2:0});
  form(g,'Coffer',blue,[[5.92,.001,.001],[5.92,3.97,3.38]],32);
  form(g,'Lantern drum',blue,[[6.55,3.73,3.14],[5.86,3.96,3.39]],28);
  form(g,'Crown',red,[[9.38,.16,.16],[8.46,.891,.778],[7.69,1.65,1.5],[7.16,2.38,2.09],
   [6.74,3.423,2.921],[6.51,4.37,3.72],[6.26,4.31,3.71]],48);
  form(g,'Finial',brass,[[10.48,.014,.014],[9.67,.19,.19],[9.42,.11,.11],[9.19,.36,.36]],10);
  for(const [y,w,d] of [[4.14,8.41,6.41],[6.24,4.41,3.77]]){
   form(g,'Gold braid',sun,[[y+.18,w,d],[y,w,d]],32);
   grid(g,'Scalloped hem',sun,128,1,(u,v)=>[w*sin(2*PI*u),y-v*(.12+.41*sin(16*PI*u)**2),d*cos(2*PI*u)])
  }
  for(let i=0;i<16;i++){
   const a=2*PI*i/16,x=7.96*sin(a),z=6.05*cos(a);
   if(i!==0){
    rodAt(g,x,z,4.51,.127,0);
    for(const h of [.27,3.42,3.89])bar(g,[x,h,z],[x,h+.16,z],.157,brass)
   }
   if(i>=2&&i<14)grid(g,'Velvet bay',i%2?red:blue,7,6,(u,v)=>{
    const t=a+u*PI/8;return [(7.94+.11*sin(PI*u*4))*sin(t),4.24-v*(4.27-1.62*sin(PI*u)),6.02*cos(t)]
   })
  }
  for(const k of [-1,1]){
   for(const j of [-1,1]){
    rodAt(g,7.41*k,5.51*j,7.31,.114,0);
    flag(g,7.41*k,7.58,5.51*j,k===j?1:0)
   }
   for(let i=-1;i<=1;i++)ball(g,i?gold:clay,k*4.17,.34,i*2.16,1.04,.31,.84);
   goods(joint(g,'Tribute',k*5.48,0,2.81))
  }
  rug(g,1.03,.063,5.62,10.49)
 }
 // Terrain sampling uses a tiny spatial index for the few stepped houses.
 function indexDeck(p){
  for(let i=(p.x-9)>>4;i<=(p.x+9)>>4;i++)for(let j=(p.s-9)>>4;j<=(p.s+9)>>4;j++){
   const key=i+256*j;if(!decks.has(key))decks.set(key,[]);
   decks.get(key).push(p)
  }
 }
 function deck(x,s){
  const cell=decks.get((x>>4)+256*(s>>4));if(!cell)return;
  for(const p of cell){
   const dx=x-p.x,dz=s-p.s,c=cos(p.a),v=sin(p.a);
   const u=(c*dx+v*dz)/p.scale,z=(v*dx-c*dz)/p.scale;
   if(p.id===17){
    if(u>=1.78&&u<=3.78&&z>=-3.23&&z<3.845)
     return p.base+p.scale*.215*Math.min(16,1+Math.floor((3.845-z)/.39));
    if(u>=-3.62&&u<1.78&&z>=-3.25&&z<=2.98)return p.base+p.scale*3.44
   }else if(Math.abs(u)<1.36&&z>=3.42&&z<6.65){
    return p.base+p.scale*(z>4.96?.7-(z-4.96)*.416:.235+.23*Math.min(2,Math.floor((z-3.57)/.48)))
   }
  }
 }
 function spec(i,x,s,a){
  const zone=i<16||hypot(x-cx,s-cs)<89?'core':hypot((x-cx)/181,(s-cs)/411)>.777?'rim':'ring';
  const id=choose(x,s,zone,i);used[id]++;
  const type=id===2?'stall':id<10?'tent':'house';
  const scale=.92+random()*.16;
  let color=Math.floor(5*random());
  // Rotate past a neighbour's swatch without consuming another layout draw.
  for(let n=0;n<4&&sites.some(q=>q.id===id&&q.color===color&&(x-q.x)**2+(s-q.s)**2<400);n++)color=(color+1)%5;
  const trim=(color+1+Math.floor(4*random()))%5;
  return {x,s,a:a+(random()-.5)*(i<16?.094:.235),zone,id,type,style:styles[id],scale,color,trim,base:H(x,s)}
 }
 function place(p){
  const {id,x,s,a,scale:k}=p;
  const at=(u,z)=>local(p,u*k,z*k);
  const obstacle=(u,z,w,d,h)=>solid({...at(u,z),a},w*k,d*k,h*k);
  const light=(u,z,y)=>lamp(at(u,z),y*k,false,p.base);
  function pane(u,y,z,w=.74,h=1.03){
   const o=at(u,z),m=windowInk(o,p.base+y*k,6),g=joint(null,'Oasis window');
   box(g,'Cool glass',m,u,y,z,w,h,.081);
   lattice(g,u,y,z+.059,w+.11,h+.08,4);
   const b=finish(g);b.scale.setScalar(k);put(b,x,s,a,p.base)
  }
  model(p);sites.push(p);
  shadows.push({x,s,a,h:height[id]*k,r:k*(id===2?3.04:id===7?2.74:4.14)});
  let entrance=1.23;
  if(id===2){
   obstacle(0,.42,4.52,1.16,1.13);entrance=1.8;
   lamp(at(2.48,2.21),1.89*k,false,p.base,true)
  }else if(id<10){
   if(id===7){
    const q=at(-2.45,3.74);
    atmosphereLights.registerCampfire({...q,y:p.base+.27*k},{sector:6,base:.58});
    cover(q,'fire')
   }else if(id===8){
    for(const k of [-1,1])light(1.42*k,3.21,1.68)
   }else light(id===4?1.82:2.31,id===0?2.85:2.17,1.46);
   if(id===3||id===8){
    for(let i=0;i<10;i++){
     const t=.51+(2*PI-1.02)*(i+.5)/10;
     solid({...at(3.16*sin(t),3.16*cos(t)),a:a+t},1.72*k,.23*k,2.32*k)
    }
   }else if(id!==0)obstacle(0,-2.93,5.78,.16,2.28)
  }else{
   entrance=4.22;
   if(id===13){
    obstacle(0,-2.49,8.26,2.86,3.23);
    for(const j of [-1,1]){
     obstacle(j*3.06,.29,2.1,3.28,2.8);
     obstacle(j*3.83,2.46,.51,2.72,1.17);
     obstacle(j*2.51,3.69,2.94,.51,1.12)
    }
    entrance=.61;light(1.38,-.73,1.74);pane(-2.98,1.62,1.946)
   }else if(id===17){
    indexDeck(p);
    // The lower room blocks entry at street level. The free right lane
    // climbs onto the terrace. Keep the upper room solid at both levels.
    obstacle(-1.06,-.14,5.7,6.71,3.44);
    barriers.at(-1).terrace=p;
    obstacle(-1.73,-1.55,4.02,3.31,6.12);
    light(-1.36,3.48,1.98);pane(-2.39,4.87,.13)
   }else if(id===19){
    indexDeck(p);
    obstacle(0,-.53,6.7,7.61,3.1);
    for(const j of [-1,1])obstacle(1.34*j,4.01,.48,2.18,1.31);
    light(1.35,3.89,2.43)
   }else{
    const split=id===15;
    obstacle(0,split?-1.67:0,id===18?6.13:id===11?6.33:7.36,split?3.35:6.34,height[id]);
    if(split)entrance=2.24;
    if(id===16){
     obstacle(2.15,3.63,2.25,2.11,1.94);
     const f=at(2.15,3.26);atmosphereLights.registerCampfire({...f,y:p.base+4.53*k},{sector:6,always:true,smokeOnly:true})
    }
    light(id===16?-1.36:1.37,split?.44:3.45,1.94);
    if(id===12)pane(2.16,2.105,3.13,.78,.68);
    if(id===18)pane(0,5.24,2.68,.17,1.08);
    else if(id===12)pane(-2.16,2.105,3.13,.78,.68);
    else pane(id===11?-1.89:-2.19,1.98,split?.024:3.114,.74,1.03)
   }
   // Anchor the two high corners in the facade. A single leaning post
   // carries the third, low corner across the alley.
   if(id===11||id===12||id===10||id===14||id===18){
    const sail=joint(null,styles[5]),sign=p.color%2?1:-1;
    const high=id===18?3.74:id===11?3.61:3.22,front=id===18?2.84:id===11?4.04:3.51;
    if(id!==18&&id!==11)for(const k of [-1,1])bar(sail,[k*2.89,3.12,2.94],[k*2.89,high,front+.09],.059);
    if(id===11)for(const k of [-1,1])bar(sail,[k*2.89,3.82,3.84],[k*2.89,high,front+.03],.049);
    grid(sail,'Triangle',cloth[p.trim],12,9,(u,v)=>[
     5.81*(u-.5)*(1-v)+sign*2.12*v,high-.71*v-.34*sag(v)-.19*sag(u)*(1-v),front+3.01*v]);
    rodAt(sail,sign*2.43,front+3.01,high-.58,.088,-.44,-sign*.31);
    const g=finish(sail);g.scale.setScalar(k);put(g,x,s,a,p.base);
    const q=at(sign*.68,4.16);
    sites.push({...p,...q,id:5,style:styles[5],type:'awning',shelterPoint:cover(q,'awning')});
    shadows.push({...q,a,r:1.87*k,h:(high-.46)*k})
   }
  }
  p.doorZ=entrance*k;
  p.shelterPoint=cover(at(0,entrance),id===2||id>=10?'awning':'tent')
 }
 function chief(g,x,s){
  pavilion(g);
  const shelterPoint=cover({x,s:s-2},'tent');
  sites.push({id:1,style:styles[1],x,s,a:0,scale:1,zone:'core',type:'tent',shelterPoint})
 }
 return {spec,place,deck,chief,sites,styles}
}
