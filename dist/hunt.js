const viewHunt0={}, viewHunt1={};
// Optional encounters share the campaign save, but never advance the main chapter.
const visitors=[], localModels=new Map();
let loadingPeople=0;
function createVisitors(){
 if(visitors.length)return;
 const people=[
 ['Stablehand','Beka','ბექა','მეჯინიბე',pathX(17)-3,17,'A tired horse needs a walk. Ease off the reins before the climb.','დაღლილი ცხენი ნაბიჯით ატარე. აღმართამდე სადავე მიუშვი.'],
 ['Shepherd','Tedo','თედო','მწყემსი',pathX(87)+4,87,'The goats came down before dawn. Something stirred above the snow line.','თხები გათენებამდე ჩამოვიდნენ. თოვლში რაღაც შეირხა.'],
 ['Blacksmith','Goga','გოგა','მჭედელი',-327,96,'Wait for the last instant to raise your guard. Then strike.','ხმალი ბოლო წამს მოიგერიე და მაშინვე შეუტიე.'],
 ['Palace-Guard','Zviad','ზვიადი','სასახლის მცველი',-335,121,'Leave your horse outside. The king receives visitors beyond the courtyard.','ცხენი გარეთ დატოვე. მეფე ეზოს მიღმა გელოდება.'],
 ['Merchant','Nino','ნინო','ვაჭარი',western(190)+2,190,'My carts cross the river at three places. Each crossing has a story.','ჩემი ურმები მდინარეს სამ ადგილას კვეთენ. ყველა ხიდს თავისი ამბავი აქვს.'],
 ['Herbalist','Mzia','მზია','მკურნალი',pathX(254)+3,254,'Take this. The roots are bitter, but they close a wound.','აიღე. მწარე ფესვია, მაგრამ ჭრილობას ახორცებს.'],
 ['Huntress','Lile','ლილე','მონადირე',pathX(329)-3,329,'Beyond the seal, look beside the northern road for a woman with golden hair.','ბეჭდის მიღმა, ჩრდილოეთის გზასთან, ოქროსთმიან ქალს მოძებნე.'],
 ['Boatwoman','Ia','ია','მენავე',eastern(394),394,'Read the white water. It tells you where the rock is hiding.','თეთრ ქაფს დააკვირდი. ის გიჩვენებს, სად იმალება კლდე.'],
 ['Fisherman','Otar','ოთარი','მეთევზე',shoreX(353)+14,353,'I found a golden hair caught in my net. I put it back in the tide.','ბადეში ოქროს თმა ვიპოვე. ისევ ზღვას დავუბრუნე.'],
 ['Priestess','Salome','სალომე','ქურუმი',pathX(571)-3,571,'A hunter takes only what the mountain gives. Remember that before Dali.','მონადირე მხოლოდ იმას იღებს, რასაც მთა აძლევს. გახსოვდეს ეს დალის წინაშე.'],
 ['Dali','Dali','დალი','ნადირობის ქალღმერთი',pathX(414)+.42,414,'','']
 ];
 for(let [model,name,ka,roleKa,x,s,en,lineKa] of people){
  let q=safeSpot({x,s},.7,9)||{x,s};
  visitors.push({...actor(name),...q,homeX:q.x,homeS:q.s,model,ka,role:model==='Dali'?'Goddess of the Hunt':model.replace('-',' '),roleKa,en,lineKa,civilian:true,variant:visitors.length%10,angle:pi})
  if(model!=='Dali')castCitizen(visitors.at(-1),[8,4,9,6,11,13,10,11,0,13][visitors.length-1])
 }
}
function present(a){return a.model!=='Dali'||camp>=5}
function interlocutor(){
 if(typeof riverfolk!=='undefined'&&player?.x>943&&player.x<1582&&player.s<1040){const npc=riverfolk.nearby(player);if(npc)return npc}
 let best=null,d=4.4;
 for(let a of folk.concat(visitors,crownPeople)){
  if(!present(a)||!citizenReady(a))continue;
  const target=a.royal?{x:a.x,s:a.s-.75}:a;
  let gap=distance(player,a);if(gap<d&&freeLine(player,target,.06)){d=gap;best=a}
 }
 return best
}
function huntDialogue(a){
 if(a.hollowId!=null)return riverfolk.speak(a);
 if(a.highlander)return exchangeLine(a);
 let p=player;
 if(a.model==='Herbalist'&&!p.herb){p.herb=true;potions++;checkpoint();bell(665)}
 if(a.model!=='Dali')return L(a.en,a.lineKa);
 if(p.hunt===0){
  p.hunt=1;checkpoint();bell(782);
  return L('Three snares bind my herd. Ride across all three river bridges marked in gold, then come back to me.','ჩემს ჯოგს სამი მახე აბამს. სამივე ოქროს ნიშნით მონიშნული ხიდი გადაიარე და ჩემთან დაბრუნდი.')
 }
 if(p.hunt===15){
  p.hunt=31;potions+=3;p.hp=100;checkpoint();bell(982);
  return L('The last snare has broken. Hear their hooves? The pass belongs to them again. Take three remedies.','უკანასკნელი მახე გაწყდა. გესმის ჩლიქების ხმა? უღელტეხილი კვლავ მათია. აიღე სამი წამალი.')
 }
 if(p.hunt===31)return L('The herd is safe. Leave the youngest tracks untouched.','ჯოგი უსაფრთხოდაა. ნუკრის კვალს ნუ გაჰყვები.');
 return L('The river still holds them. Follow the gold marks on your map.','მდინარე ისევ აკავებს მათ. რუკაზე ოქროს ნიშნებს მიჰყევი.')
}
function huntTick(p){
 if(!p.hunt||p.hunt>=15)return;
 for(let i=0;i<fords.length;i++){
  let s=fords[i],bit=2<<i;if(p.hunt&bit)continue;
  let x=p.x-riverX(s);
  if(Math.abs(s-p.s)>2.53||Math.abs(x)>10){if(p.cross?.i===i)p.cross=null;continue}
  if(Math.abs(x)<7.7)continue;
  if(p.cross?.i===i&&p.cross.sign*x<0){
   p.hunt|=bit;p.cross=null;checkpoint();bell(704+i*80);
   let n=[2,4,8].filter(k=>p.hunt&k).length;
   announce(n===3?L('Return to Dali','დაბრუნდი დალისთან'):L('Snares broken','გახსნილი მახეები')+'  '+n+' / 3',4)
  }else p.cross={i,sign:Math.sign(x)}
 }
}
function huntMap(circle){
 if(camp<5)return;
 let a=visitors.find(a=>a.model==='Dali');if(!a||player.hunt===31)return;
 circle(a.x,a.s,5,'#ffd76f','#472413',1.2);
 if(player.hunt)fords.forEach((s,i)=>{if(!(player.hunt&(2<<i)))circle(riverX(s),s,4.5,'#ffd76f','#472413',1)})
}
function streamVisitor(a){
 if(a.portrait!=null||typeof fetch==='undefined'||loadingPeople>=2||localModels.has(a.model)||a.retryAt>now)return;
 loadingPeople++;localModels.set(a.model,null);
 fetch('citizens/'+a.model+'.glb').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
 .then(bytes=>readCast(a.model,bytes)).then(m=>{castTier(m,2);localModels.set(a.model,m)})
 .catch(e=>{console.warn(a.model,e);a.retryAt=now+30;localModels.delete(a.model)}).finally(()=>loadingPeople--)
}
function visitorTick(dt,crowd){
 if(combat)return;
 huntTick(player);
 for(let a of visitors){
  if(!present(a)||distance(a,player)>56)continue;
  streamVisitor(a);
  if(a.model==='Dali'){
   a.talking=Math.max(0,(a.talking||0)-dt);
   steerYaw(a,Math.atan2(a.x-player.x,player.s-a.s),dt);continue
  }
  townStep(a,dt,crowd)
 }
}
// The local cast GLBs are static exports. Generate weights once in bind space.
// Keep props rigid, with separate knee, neck, cloth and wind pivots.
function bindResident(key,g,get,source){
 const chunks=[],height=g.accessors[0].max[1],dali=key==='Dali';
 const colors=new Uint32Array(32*32),palette=new Float32Array(16*20);
 textures[source('cloth')]={w:32,h:32,data:colors};
 for(let node of g.nodes)if(node.mesh!=null){
  let p=g.meshes[node.mesh].primitives[0],a=p.attributes,mat=g.materials[p.material],photo=!!mat.pbrMetallicRoughness.baseColorTexture;
  let pos=get(a.POSITION),nor=get(a.NORMAL),idx=get(p.indices),uv=get(a.TEXCOORD_0),j=new Uint8Array(pos.length/3*4),w=new Float32Array(j.length);
  let tile=p.material,tx=tile%8*4,ty=(tile>>3)*4;
  if(!photo){
   const c=parseInt(mat.name,16);
   for(let y=ty;y<ty+4;y++)for(let x=tx;x<tx+4;x++)colors[y*32+x]=0xff000000|((c&255)<<16)|(c&65280)|(c>>16);
   for(let k=0;k<uv.length;k+=2){uv[k]=(tx+2)/32;uv[k+1]=(ty+2)/32}
  }
  const legs=['403530','382923','75523e','211c19'].includes(mat.name);
  const locks=dali&&['d79732','f2c369','b57524','ffda84'].includes(mat.name);
  for(let i=0,k=0;i<pos.length;i+=3,k+=4){
   const x=pos[i],y=pos[i+1]/height,side=x>-.026?1:0;
   let b=0,c=0,f=0;
   if(legs){b=1+side;c=3+side;f=clamp((.316-y)*11,0,1)}
   else if(locks){b=5;c=6+side;f=clamp((.95-y)*3,0,1)}
   else if(p.material===1||Math.abs(x)<.121&&y>.84){b=5;c=0;f=clamp((.891-y)*20,0,1)}
   else if(!dali&&y<.48&&Math.abs(x)<.205&&p.material<5){c=8;f=clamp((.48-y)*4,0,1)}
   else if(!dali&&Math.abs(x)>.205&&y>.43&&y<.82&&p.material<4){c=9+side;f=clamp((.82-y)*4,0,1)*clamp((Math.abs(x)-.205)*16,0,1)}
   j[k]=b;j[k+1]=c;w[k]=1-f;w[k+1]=f
  }
  const info={source:source(photo?0:'cloth'),tint:0xffffff,shine:photo?.04:.12};
  chunks.push({name:node.name,info,pos,nor,idx,uv,j,w})
 }
 return {key,height,palette,chunks,tiers:[],resident:true,root:joint(null,key)}
}
// Merge the costume palette into a single batch without clustering across seams.
function batchResident(parts,palette){
 let rest=parts.slice(1),n=rest.reduce((n,p)=>n+p.pos.length/3,0),tri=rest.reduce((n,p)=>n+p.o.geometry.index.count,0);
 let pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),j=new Uint8Array(n*4),w=new Float32Array(n*4),idx=new Uint32Array(tri);
 let i=0,k=0;
 for(let p of rest){
  pos.set(p.pos,i*3);nor.set(p.nor,i*3);uv.set(p.o.geometry.attributes.uv.array,i*2);j.set(p.j,i*4);w.set(p.w,i*4);
  for(let t of p.o.geometry.index.array)idx[k++]=t+i;
  i+=p.pos.length/3
 }
 const geo=new T.BufferGeometry(),o=new T.Mesh(geo);
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(new T.BufferAttribute(idx,1));
 geo.userData.skeleton={palette,j,w,pos,nor};o.userData.ink=rest[0].o.userData.ink;
 return [parts[0],{o,pos,nor,j,w}]
}
function residentPose(a,m,t){
 const h=m.height,phase=(a.odometer||0)*2*pi/1.36,motion=a.gait||0;
 let R=m.rot??=new T.Matrix4(),P=m.pivot??=new T.Matrix4(),e=m.euler??=new T.Euler();
 function set(id,y,rx,ry,rz,lift=0,base=0){
  R.makeRotationFromEuler(e.set(rx,ry,rz));R.elements[13]=lift+y;
  R.multiply(P.makeTranslation(0,-y,0));
  if(base)R.premultiply(P.fromArray(m.palette,16*base));
  R.toArray(m.palette,16*id)
 }
 set(0,0,0,0,0);
 for(let i=0;i<2;i++){
  let p=phase+i*pi,swing=Math.max(0,sin(p))*motion;
  set(1+i,h*.53,.36*motion*cos(p)-.21*swing,0,0,.037*swing);
  set(3+i,h*.27,.43*swing,0,0,0,1+i);
  set(6+i,h*.92,.043*sin(t*1.8+i),0,.08*sin(t*1.47+i));
  set(9+i,h*.804,-.135*motion*cos(p)+(a.talking?.067*sin(t*3):0)-(i&&a.beat?.lift||0)*.63,0,(i&&a.beat?.reach||0)*.45)
 }
 set(5,h*.866,(a.talking?.065:.024)*sin(t*2.5)+(a.beat?.nod||0),.095*sin(t*1.2)+(a.beat?.turn||0),0);
 set(8,h*.49,.04*motion*sin(phase*2),0,.054*motion*cos(phase))
}
function drawResident(a,dt,d2){
 let m=localModels.get(a.model);if(!m)return;
 const tier=characterTier(a,d2),detail=gpu?tier:Math.max(1,tier);
 const parts=castTier(m,detail),dali=a.model==='Dali';
 a.gait=(a.gait||0)+(Math.min(1,a.speed/1.1)-(a.gait||0))*(1-Math.exp(-12*dt));
 let frame=Math.floor(now*(tier===2?12:35));
 if(m.frame!==frame||m.detail!==detail){
  residentPose(a,m,now);if(!gpu)for(let p of parts)softwareSkin(p,m.palette);
  m.frame=frame;m.detail=detail
 }
 let y=floorLevel(a.x,a.s);
 if(dali){
  a.arrival??=now;y+=.08+.035*sin(now*1.5)+1.2*Math.exp(-2.6*(now-a.arrival))
 }
 m.root.position.set(a.x,y+.017*a.gait*Math.abs(sin((a.odometer||0)*2*pi/1.36)),-a.s);
 m.root.scale.y=1+.0025*sin(now*2.2+a.variant);m.root.rotation.y=pi+a.angle;m.root.updateMatrixWorld();
 for(let {o} of parts){o.matrixWorld.copy(m.root.matrixWorld);drawGeometry(o,true,0)}
 if(a.highlander&&a.variant===2){
  if(!m.diadem){
   let g=m.diadem=joint(null,'Crown of the spring');
   let jewel=paint(0xac182e,.91);
   for(let i=0;i<14;i++){
    let t=2*pi*i/14,u=t+2*pi/14,y=m.height-.079;
    let x=.131*sin(t),z=.136*cos(t);
    rod(g,'Filigree',gold,[x,y,z],[.131*sin(u),y,.136*cos(u)],.025,.025,7);
    rod(g,'Lily',bronze,[x,y,z],[x*1.04,y+(i%2?.1:.16),z*1.04],.031,.008,7);
    if(!(i%2))oval3(g,'Ruby',jewel,x*1.13,y+.039,z*1.13,.014,.021,.014,7,5)
   }
   g.matrixAutoUpdate=false
  }
  let g=m.diadem;g.matrix.fromArray(m.palette,80).premultiply(m.root.matrixWorld);g.updateMatrixWorld(true);drawTree(g,true)
 }
 // actorRange2 is squared camera distance, also used for character detail.
 if(dali&&d2<18*18){
  if(!m.aura){m.aura=joint(null,'Sun dust');for(let i=0;i<13;i++)oval3(m.aura,'Amber',paint(0xffcb52),0,0,0,.012,.023,.012,5,4)}
  m.aura.children.forEach((o,i)=>o.position.set(.6*sin(i*2.4+now*.47),(i*.37+now*.38)%2.15,.5*cos(i*2.4+now*.47)));
  m.aura.position.copy(m.root.position);m.aura.updateMatrixWorld();drawTree(m.aura,true)
 }
}

// River traders travel in long loops. The straight portions line up with the
// decks. The turns at the east and west ends stay outside the parapets.
const traders=[];
function planTradeRoutes(){
 if(traders.length)return;
 for(let [i,s] of fords.entries()){
  let x=riverX(s),obs=obstaclesNear(x,s,26),route=[],total=0;
  const add=(dx,ds)=>{let p={x:x+dx,s:s+ds};if(route.length)total+=distance(route.at(-1),p);route.push({...p,at:total})};
  for(let side of [1,-1]){
   add(-side*13,side*1.05);add(side*13,side*1.05);
   for(let n=1;n<=20;n++){
    let a=n*pi/20;add(side*(13+3.6*sin(a)),side*1.05*cos(a))
   }
  }
  // Keep only clear lanes. An obstructed caravan can never seal a quest crossing.
  if(!route.every((p,j)=>!j||freeLine(route[j-1],p,.89,obs)))continue;
  const team={route,total,x,s,center:x,at:7+i*11,speed:0,phase:0,angle:-pi/2,creak:0,kind:i,travel:0};
  if(s===109){
   // West bank of the stone bridge. Leave the centre of the road clear.
   team.x=x-11.4;team.s=s+2.72;team.angle=0;
   team.driver={name:'Kupre',x:x-12.45,s:s+1.78};
   team.loose={x:x-16,s:s-2,angle:pi/2,speed:0,pause:.3,stride:0,size:1,sleep:0,napIn:14,restSide:1};
   team.startHorse={...team.loose};
   boundary(team.x+.73,team.s,1.58,2.84);
   boundary(team.x+1.12,team.s+2.18,.54,1.54)
  }
  if(s===310)orchardRoute(team);
  traders.push(team)
 }
}
function roadPoint(w,at){
 let d=(at%w.total+w.total)%w.total;
 let j=1;while(j<w.route.length-1&&w.route[j].at<d)j++;
 let a=w.route[j-1],b=w.route[j],u=(d-a.at)/(b.at-a.at||1);
 return {x:a.x+(b.x-a.x)*u,s:a.s+(b.s-a.s)*u}
}
function fallenDriver(p){
 if(!p||combat||p.mounted||p.eagle||p.flight||p.launch||p.traverse||p.attack||p.dodge||rideTransition||p.tavern||offshore||voyage||Math.abs(p.s-111)>4)return;
 return traders.find(w=>w.driver&&distance(w.driver,p)<2.6&&freeLine(p,w.driver,.12))
}
// Kupre's cart. Quest state belongs to the save, not the shared caravan mesh.
const kupreReward=10;
function bridgeTeam(){return traders.find(w=>w.loose)}
function hitchPoint(w){return {x:w.x+.73,s:w.s+2.68,angle:0}}
function hitched(p){return p.kupre==='reward'||p.kupre==='done'}
function repaired(p){return !!p.kupre&&p.kupre!=='wood'}
function saveKupre(p){
 const a=bridgeTeam()?.loose;
 if(!a||!p.kupre)return;
 return {phase:p.kupre,x:a.x,s:a.s,angle:a.angle}
}
function restoreKupre(data){
 const w=bridgeTeam();
 if(!w)return;
 const p=player;
 p.kupre=['wood','horse','lead','hitch','reward','done'].includes(data?.phase)?data.phase:null;
 w.loose={...w.startHorse};
 if(hitched(p))Object.assign(w.loose,hitchPoint(w));
 else if(p.kupre&&[data.x,data.s,data.angle].every(Number.isFinite)&&distance(data,w)<18&&
         (p.kupre==='hitch'||clearPoint(data.x,data.s,.43,obstaclesNear(data.x,data.s,2)))){
  Object.assign(w.loose,{x:data.x,s:data.s,angle:data.angle})
 }else if(repaired(p))p.kupre='horse';
 if(p.kupre==='lead'&&(p.mounted||distance(p,w.loose)>13))p.kupre='horse'
}
function kupreBark(line){
 silence();$('bark').textContent=line;$('bark').hidden=false;barkTime=6
}
function kupreAction(p){
 if(!p||combat||p.mounted||p.eagle||p.flight||p.launch||p.traverse||p.attack||p.dodge||rideTransition||p.tavern||offshore||voyage||Math.abs(p.s-111)>22)return;
 const w=bridgeTeam();
 if(!w)return;
 if(p.kupre==='horse'&&distance(p,w.loose)<2.9&&freeLine(p,w.loose,.12))return 'catch';
 if((p.kupre==='lead'||p.kupre==='hitch')&&distance(p,w.loose)<2.9&&!fallenDriver(p))return 'calm';
 const nearby=fallenDriver(p);
 if(p.kupre==='wood'&&satchel.hasWood&&(nearby||Math.hypot(p.x-w.x-.73,p.s-w.s)<2.8))return 'repair';
 if(nearby)return p.kupre==='reward'?'reward':'talk'
}
function kuprePrompt(k){
 return k==='calm'?L('Calm the horse','დაამშვიდე ცხენი'):k==='catch'?L('Lead Kupre’s horse','წაიყვანე კუპრეს ცხენი'):
  k==='repair'?L('Repair cart · 1 firewood','შეაკეთე ურემი · 1 შეშა'):
  k==='reward'?L('Collect reward','აიღე ჯილდო'):L('Talk to Kupre','დაელაპარაკე კუპრეს')
}
function kupreInteract(p){
 const k=kupreAction(p);
 if(!k)return false;
 const w=bridgeTeam(),a=w.loose;
 if(!p.kupre){
  p.kupre='wood';
  kupreBark("What am I going to tell my grandpa, he will kill me!");
  const advance=satchel.hasWood?0:Math.max(0,satchel.woodPrice-satchel.coins);
  if(advance)satchel.addCoins(advance);
  announce(advance?L('Kupre gave you '+advance+' coins for firewood','კუპრემ შეშისთვის მოგცა '+advance+' მონეტა'):
   L('Kupre’s cart · Help Kupre repair the cart and recover his horse','კუპრეს ურემი · შეაკეთე ურემი და დააბრუნე ცხენი'),5)
 }else if(k==='repair'){
  if(!satchel.spendWood())return true;
  p.kupre='horse';
  announce(L('Cart repaired · −1 firewood','ურემი შეკეთდა · −1 შეშა'),3);
  kupreBark(L('The wheels hold! Can you bring my horse back from the trees?','ბორბლები გამაგრდა! ჩემს ცხენს ტყიდან დამიბრუნებ?'))
 }else if(k==='catch'){
  p.kupre='lead';a.goal=null;a.napIn=28;a.speed=0;
  silence();
  announce(L('Walk back to Kupre. Stay close to his horse.','დაბრუნდი კუპრესთან ფეხით. ცხენს ნუ დაშორდები.'),4)
 }else if(k==='calm'){
  a.speed*=.4;
  announce(L('Easy, friend. We’re going back to Kupre.','მშვიდად, მეგობარო. კუპრესთან ვბრუნდებით.'),2);
  return true
 }else if(k==='reward'){
  p.kupre='done';satchel.addCoins(kupreReward);
  kupreBark(L('The cart rolls and my horse is safe! Grandpa never needs to know.','ურემიც დადის და ცხენიც აქაა! ბაბუა ვერაფერს გაიგებს.'));
  announce(L('Kupre’s cart complete · +','კუპრეს ურემი · +')+kupreReward+L(' coins',' მონეტა'),5)
 }else{
  kupreBark(p.kupre==='wood'?L('Koxi sells firewood by the sea. One bundle will do.','კოქსი ზღვასთან შეშას ყიდის. ერთი შეკვრა გვეყოფა.'):
   p.kupre==='done'?L('You saved my hide, Ediseu!','გადამარჩინე, ედისეუ!'):
   p.kupre==='hitch'?L('Easy now, almost there…','ნელა, უკვე მოვედით…'):
   L('Bring my horse back here on foot, please.','გთხოვ, ჩემი ცხენი აქ ფეხით მოიყვანე.'));
  return true
 }
 checkpoint();return true
}
function kupreTarget(p){
 if(!p?.kupre||p.kupre==='done'||combat)return;
 const w=bridgeTeam();if(!w)return;
 if(p.kupre==='wood'&&!satchel.hasWood)return woodYard.pin;
 return p.kupre==='horse'?w.loose:w.driver
}
function kupreHud(p){
 const el=$('kupreTask'),q=kupreTarget(p);
 if(!el)return;
 if(!q||p.tavern){if(el.textContent)el.textContent='';return}
 let task;
 switch(p.kupre){
  case 'wood':task=satchel.hasWood?L('Repair the cart','შეაკეთე ურემი'):L('Buy wood from Koxi','იყიდე შეშა კოქსისგან')+' · '+satchel.woodPrice+L(' coins',' მონეტა');break;
  case 'horse':task=L('Find the horse','იპოვე ცხენი');break;
  case 'lead':task=L('Lead the horse back','დააბრუნე ცხენი');break;
  case 'hitch':task=L('Hitching the horse…','ცხენს აბამენ…');break;
  case 'reward':task=L('Collect your reward','აიღე ჯილდო');break
 }
 const label=L('◆ Kupre · ','◆ კუპრე · ')+task+' · '+Math.round(distance(p,q))+L(' m',' მ');
 if(el.textContent!==label)el.textContent=label
}
function kuprePin(c,p,size,limit=0){
 const q=kupreTarget(p);if(!q)return;
 const f=limit?Math.min(1,limit/(distance(p,q)||1)):1;
 c.save();c.translate(p.x+(q.x-p.x)*f,p.s+(q.s-p.s)*f);c.rotate(pi/4);
 c.fillStyle='#93e5ac';c.strokeStyle='#102d22';c.lineWidth=size*.31;
 c.fillRect(-size,-size,2*size,2*size);c.strokeRect(-size,-size,2*size,2*size);c.restore()
}
function guideCartHorse(w,dt){
 const a=w.loose,p=player,d=distance(a,p);
 if(p.kupre==='lead'){
  if(p.mounted||p.eagle||p.flight||p.launch||p.tavern||offshore||d>13||distance(p,w)>14){
   p.kupre='horse';a.speed=0;a.goal=null;
   announce(L('The horse stopped following. Approach it on foot.','ცხენი გაჩერდა. მიუახლოვდი ფეხით.'),3);
   checkpoint();return
  }
  if(a.sleep>0){a.sleep=Math.max(0,a.sleep-dt*.72);return}
  if(distance(p,w.driver)<2.7&&distance(a,w.driver)<4.5){
   p.kupre='hitch';a.goal=null
  }
 }
 const hitch=p.kupre==='hitch',end=hitchPoint(w);
 // Approach the shafts from the open west verge, then turn into the collar.
 const approach={x:w.x-1.52,s:end.s};
 if(hitch&&distance(a,end)<.07){
  a.speed=0;
  if(Math.abs(steerYaw(a,0,dt*3))<.05){
   Object.assign(a,end);p.kupre='reward';checkpoint();
   announce(L('Horse returned · Talk to Kupre','ცხენი დაბრუნდა · დაელაპარაკე კუპრეს'),4)
  }
  return
 }
 if(!hitch&&d<1.72){a.speed=0;return}
 if(hitch&&Math.abs(a.s-end.s)<.06&&a.x>=approach.x-.06&&a.x<=end.x+.06)a.goal=end;
 else if(!a.goal||distance(a,a.goal)<.06||(a.repath-=dt)<=0){
  const target=hitch?approach:p;
  const route=walkRoute(a,target,.42)||walkRoute(a,target,.25);
  a.goal=route&&{x:route[0].x,s:route[0].s};a.repath=.32
 }
 if(!a.goal){a.speed=0;return}
 const dx=a.goal.x-a.x,ds=a.goal.s-a.s,r=Math.hypot(dx,ds);
 if(r<.001)return;
 const turn=steerYaw(a,Math.atan2(-dx,ds),dt*3.6);
 const targetSpeed=(hitch?1.85:Math.min(6.8,(d-1.55)*2.1))*Math.max(0,cos(turn));
 a.speed+=clamp(targetSpeed-a.speed,-dt*9,dt*6);
 const step=Math.min(r,a.speed*dt);
 a.x+=dx/r*step;a.s+=ds/r*step;a.stride+=step*2*pi/horseStride(a.speed);
 gaitSound(a,a.speed,dt,.26)
}
function walkLooseHorse(w,dt){
 const a=w.loose;
 // The unharnessed horse stays on the verge. Fold, roll over, then stand
 // completely before resuming the walk, even after leaving and returning.
 a.napIn-=dt;
 if(a.napIn<=0&&a.napIn> -15){
  a.speed=Math.max(0,a.speed-dt*2.5);
  if(!a.speed)a.sleep=Math.min(1,a.sleep+dt*.35);
  return
 }
 if(a.sleep>0){
  a.sleep=Math.max(0,a.sleep-dt*.46);
  if(!a.sleep){a.napIn=20+rand()*17;a.restSide=-a.restSide}
  return
 }
 if(a.pause>0){a.pause-=dt;return}
 if(!a.goal){
  const q={x:w.center-15.6-rand()*6.5,s:105.5+rand()*7};
  if(distance(a,q)>1.6&&freeLine(a,q,1.05))a.goal=q;
  else a.pause=.25;
  return
 }
 const dx=a.goal.x-a.x,ds=a.goal.s-a.s,d=Math.hypot(dx,ds);
 const turn=steerYaw(a,Math.atan2(-dx,ds),dt*2.2);
 const target=Math.max(0,cos(turn))*Math.min(1.21,d*2);
 a.speed+=clamp(target-a.speed,-dt*3,dt*2);
 if(d<.12){a.goal=null;a.pause=1.6+rand()*3;a.speed=0;return}
 const step=Math.min(d,a.speed*dt);
 a.x+=dx/d*step;a.s+=ds/d*step;
 a.stride+=step*2*pi/horseStride(a.speed);
 gaitSound(a,a.speed,dt,.26)
}
// The north bridge trader follows the two cross-roads via the western road.
// Keep the route clock running outside the draw radius. Only pose nearby rigs.
function orchardRoute(w){
 const route=[],stops=[];
 let total=0;
 function add(x,s){
  const p={x,s};if(route.length)total+=distance(route.at(-1),p);
  route.push({...p,at:total})
 }
 const home=128.22,lane=310.92;
 add(home,lane);add(-96,lane);
 for(let s=312;s<=341;s++)add(western(s),s);
 add(western(344)-2,344);add(-299.5,344);stops.push(total);
 for(let j=1;j<=18;j++)add(-299.5-2.6*sin(j*pi/18),346.6-2.6*cos(j*pi/18));
 add(-281,344);add(western(344)-2,344);
 for(let s=341;s>=312;s--)add(western(s),s);
 add(-96,lane);add(home,lane);add(141,lane);stops.push(total);
 for(let j=1;j<=18;j++)add(141+2.4*sin(j*pi/18),lane-2.4+2.4*cos(j*pi/18));
 add(home,lane);stops.push(total);
 Object.assign(w,{route,total,at:0,x:home,s:lane,angle:pi/2,
  run:{stops,index:0,wait:9,fruit:0,visits:0,walker:null}})
}
function orchardStop(w){
 const r=w.run;
 if(r.index===2){
  w.at=0;r.index=0;r.wait=14;r.visits++;return
 }
 const harvest=r.index===0;
 const seat={x:w.x-.76*sin(w.angle),s:w.s+.76*cos(w.angle)};
 const who=r.visits%2?2:4;
 const elder=harvest?null:martviliResidents.find(e=>e.household.a.i===who)?.household;
 if(!harvest&&!elder){r.index++;return}
 const side=harvest||elder.home.s>w.s?1:-1;
 const foot={x:seat.x-side*1.52*cos(w.angle),s:seat.s-side*1.52*sin(w.angle)};
 const target=harvest?{x:-303.4,s:344}:{x:elder.home.x-2.25,s:elder.home.s};
 const route=walkRoute(foot,target,.31);
 if(!route){r.wait=2;return}
 r.walker={...seat,seat,foot,route,elder,stage:'down',age:0,angle:pi+w.angle,step:0,reach:0,
  amount:harvest?2+Math.floor(Math.random()*2):r.fruit,way:0,lift:1}
}
function orchardWalk(w,dt){
 const r=w.run,a=r.walker;
 a.age+=dt;
 function next(stage){a.stage=stage;a.age=0}
 if(a.stage==='down'||a.stage==='up'){
  a.lift=a.stage==='down'?1-seaSmooth(a.age):seaSmooth(a.age);
  a.x=T.MathUtils.lerp(a.foot.x,a.seat.x,a.lift);a.s=T.MathUtils.lerp(a.foot.s,a.seat.s,a.lift);
  steerYaw(a,pi+w.angle,4*dt);
  if(a.age>=1){
   if(a.stage==='down')next('walk');
   else{r.walker=null;r.wait=1;r.index++}
  }
  return
 }
 if(a.stage==='work'){
  const e=a.elder;
  steerYaw(a,e?Math.atan2(e.x-a.x,a.s-e.s):-pi/2,4*dt);
  const duration=e?2.9:a.amount*1.35;
  const phase=e?a.age/duration:a.age/1.35%1;
  a.reach=sin(pi*phase)**2;
  if(e){
   e.receiving=1;e.visitorX=a.x;e.visitorS=a.s;e.accepted=a.age>=1.45;
   if(a.age>1.45&&r.fruit){e.gifts=(e.gifts||0)+r.fruit;r.fruit=0}
  }else r.fruit=Math.min(a.amount,Math.floor(a.age/1.35+.5));
  if(a.age>=duration){
   a.reach=0;a.way=a.route.length-2;next('return')
  }
  return
 }
 const back=a.stage==='return',p=a.way<0?a.foot:a.route[a.way],d=distance(a,p);
 const turn=steerYaw(a,Math.atan2(p.x-a.x,a.s-p.s),4*dt);
 const step=Math.min(d,dt*1.73*Math.max(0,cos(turn)));
 if(d>.001){a.x+=step*(p.x-a.x)/d;a.s+=step*(p.s-a.s)/d;a.step+=step*4}
 if(d<=step+.001){
  if(back){if(--a.way< -1)next('up')}
  else if(++a.way===a.route.length)next('work')
 }
}
function orchardTick(w,dt){
 const r=w.run;
 if(r.walker){orchardWalk(w,dt);return}
 if(r.wait>0){r.wait-=dt;return}
 const left=r.stops[r.index]-w.at,lead=roadPoint(w,w.at+3.45);
 const blocked=distance(player,lead)<1.2;
 const turn=Math.atan2(w.x-lead.x,lead.s-w.s);
 const v=blocked?0:Math.min(left<.02?0:Math.sqrt(6*left),Math.abs(w.x)>294||w.x>135?2.1:5.4);
 w.speed+=clamp(v-w.speed,-dt*4,dt*2.2);
 const step=Math.min(left,dt*w.speed);
 w.at+=step;w.travel+=step;Object.assign(w,roadPoint(w,w.at));
 steerYaw(w,turn,dt*1.52);
 if(left<=step+.02){w.speed=0;w.at=r.stops[r.index];Object.assign(w,roadPoint(w,w.at));orchardStop(w)}
 if(distance(w,player)<15&&w.speed>.2){
  gaitSound(w,w.speed,dt,.29);
  if((w.creak-=dt)<0){localSound(w,'axle',.21,10,1);w.creak=2.6}
 }else w.ridePhase=(w.ridePhase||0)+2*pi*step/horseStride(w.speed)
}
function drawOrchard(w){
 if(typeof forageMesh==='undefined'||Math.hypot(viewX+305,viewS-344)>82)return;
 const r=w.run;
 if(!r.tree){
  r.tree=bakeScenery(forageMesh('pomegranateTree'));
  r.tree.position.set(-305,floorLevel(-305,344),-344);
  r.crop=[];
  for(let i=0;i<3;i++){
   const f=bakeScenery(forageMesh('pomegranate'));
   f.position.set(1.06,1.52+.19*i,(i-1)*.44);r.tree.add(f);r.crop.push(f)
  }
  r.tree.updateMatrixWorld(true)
 }
 for(let i=0;i<3;i++)r.crop[i].visible=i>=r.fruit;
 drawTree(r.tree)
}
function orchardDriver(w,ground){
 const {driver,root}=w.mesh,r=w.run,a=r.walker;
 if(!r.cargo){
  r.cargo=[];
  for(let j=0;j<3;j++)r.cargo.push(oval3(root,'Pomegranate',paint(0xb72a26),(j-1)*.21,1.64,-.2,.098,.1,.094));
  r.held=oval3(driver.arms[1].hand,'Pomegranate',paint(0xc12e27),0,-.06,.07,.093,.098,.094)
 }
 for(let j=0;j<3;j++)r.cargo[j].visible=j<r.fruit-(a?1:0);
 r.held.visible=!!a&&r.fruit>0;
 const lift=a?a.lift:1,walk=a&&['walk','return'].includes(a.stage)?sin(a.step):0;
 driver.body.position.set(0,.51,.76);driver.body.rotation.set(0,0,0);
 if(a){
  root.updateMatrixWorld(true);
  const y=T.MathUtils.lerp(floorLevel(a.x,a.s),ground.y+.51,lift)+.27*sin(lift*pi);
  root.worldToLocal(driver.body.position.set(a.x,y,-a.s));
  driver.body.rotation.set(-ground.pitch*(1-lift),a.angle-(pi+w.angle),-ground.roll*(1-lift),'YXZ')
 }
 for(let i=0;i<2;i++){
  const f=walk*(i?1:-1),leg=driver.legs[i],arm=driver.arms[i],reach=i&&a?a.reach:0;
  leg.hip.rotation.x=T.MathUtils.lerp(.58*f,-1.44,lift);
  leg.knee.rotation.x=T.MathUtils.lerp(.08+.52*Math.max(0,-f),1.42,lift);
  arm.shoulder.rotation.x=T.MathUtils.lerp(-.14-.35*f-reach*(a?.elder?1:1.85),-.52,lift);
  arm.elbow.rotation.x=T.MathUtils.lerp(i&&r.held.visible?-1.14+reach*.82:-.25,-1.15,lift)
 }
}
function tradeTick(dt){
 if(combat||inRoyalHall(player.x,player.s))return;
 for(let w of traders){
  if(w.run){orchardTick(w,dt);continue}
  if(Math.abs(w.center-player.x)>82||Math.abs(w.route[0].s-player.s)>65)continue;
  if(w.loose){
   if(player.kupre==='lead'||player.kupre==='hitch')guideCartHorse(w,dt);
   else if(!hitched(player))walkLooseHorse(w,dt);
   continue
  }
  let p=roadPoint(w,w.at),next=roadPoint(w,w.at+1.5),ahead=roadPoint(w,w.at+4);
  let slow=[player,horseState,saba].some(a=>a&&(distance(a,ahead)<1.26||distance(a,next)<1.11));
  let v=slow?0:Math.abs(p.x-w.center)>11?.56:1.58;
  w.speed+=clamp(v-w.speed,-dt*3.8,dt*1.4);
  let step=dt*w.speed;w.at=(w.at+step)%w.total;w.travel+=step;
  Object.assign(w,roadPoint(w,w.at));let lead=roadPoint(w,w.at+2.8);
  w.angle=Math.atan2(w.x-lead.x,lead.s-w.s);
  w.creak-=dt;
  if(distance(w,player)<15&&w.speed>.2){
   gaitSound(w,w.speed,dt,.29);
   if(w.creak<0){localSound(w,'axle',.21,10,.94+.08*rand());w.creak=2.4+rand()}
  }else w.ridePhase=(w.ridePhase||0)+2*pi*step/horseStride(w.speed)
 }
}
function merchantCart(kind,overturned=false){
 const root=joint(null,'Wagon'),body=joint(null,'Oak bed'),wheels=[],horse=ridingHorse(true,true,kind===1?0x623825:0xa15932);
 const timber=wood3;
 for(let i=-3;i<=3;i++)regionSolid(body,'Planks',timber,i*.188,.79,0,.178,.12,2.62);
 for(let s of [-1,1]){
  for(let z of [-1.16,0,1.16])regionSolid(body,'Upright',timber,.64*s,1.13,z,.09,.84,.09);
  for(let y of [.94,1.18,1.42])regionSolid(body,'Side boards',timber,.64*s,y,0,.08,.19,2.53);
  if(overturned&&s>0)rod(body,'Snapped shaft',timber,[.56,.78,.65],[.5,.99,1.62],.059,.026);
  else rod(body,'Shaft',timber,[.56*s,.78,.65],[.47*s,1.29,3.12],.059,.042);
  if(!overturned)rod(body,'Trace',strap,[.18*s,1.73,1.07],[.21*s,1.68,3.71],.016,.016);
  if(s>0)for(let i=0;i<3;i++)regionSolid(body,'Rear plank',timber,0,.95+i*.23,-1.24,1.22,.18,.08);
 }
 for(let z of [-.86,.86])rod(body,'Axle',blackIron,[-.86,.56,z],[.86,.56,z],.075);
 regionSolid(body,'Box seat',timber,0,1.27,.78,1.26,.14,.48);
 for(let i=0;i<4;i++){
  let x=i%2?.29:-.29,z=i<2?-.81:-.13;
  if(kind===1)oval3(body,'Sack',hideCargo(),x,1.19,z,.29,.41,.325);
  else{
   regionSolid(body,'Crate',timber,x,1.16,z,.56,.62,.57);
   for(let side of [-1,1])regionSolid(body,'Strap',strap,x+.16*side,1.17,z,.055,.64,.58);
  }
 }
 function hideCargo(){return paint(0xb69965)}
 const hub=joint(null,'Spokes');
 rod(hub,'Hub',timber,[-.115,0,0],[.115,0,0],.128);
 for(let i=0;i<20;i++){
  let a=pi*i/10,b=a+pi/10,A=[0,.52*cos(a),.52*sin(a)],B=[0,.52*cos(b),.52*sin(b)];
  rod(hub,'Rim',timber,A,B,.052,.052,6);
  if(i%2===0)rod(hub,'Spoke',timber,[0,0,0],A,.025,.032,6)
 }
 let wheel=bakeScenery(hub);
 for(let s of [-1,1])for(let z of [-.86,.86]){
  let o=wheel.clone();o.position.set(.782*s,.567,z);
  if(overturned&&s===1&&z>0){
   // The quarter turn puts local X upright. Lay the wheel flat off the axle.
   o.name='Broken wheel';o.position.set(-.69,1.96,.79);o.rotation.z=.06
  }
  root.add(o);wheels.push(o)
 }
 root.add(bakeScenery(body));
 let driver=villagerRig({portrait:overturned?5:[5,8,4][kind%3],seated:true,role:'Merchant'});
 driver.body.position.set(0,.51,.76);driver.body.scale.setScalar(.9);
 for(let i=0;i<2;i++){
  driver.legs[i].hip.rotation.x=-1.44;driver.legs[i].knee.rotation.x=1.42;
  driver.arms[i].shoulder.rotation.x=-.52;driver.arms[i].elbow.rotation.x=-1.15
 }
 if(!overturned)root.add(driver.body);
 horse.g.traverse(o=>{if(/Saddle|Stirrup|Cantle|Knee roll|Rein/.test(o.name))o.visible=false});
 if(!overturned)for(let side of [-1,1]){
  rod(horse.spine,'Trace',strap,[side*.38,1.37,.45],[side*.46,.92,-1.29],.03,.025);
  rod(horse.spine,'Collar',leather,[side*.22,1.62,.47],[side*.34,.97,.63],.072,.045)
 }
 if(!overturned){horse.g.position.z=2.68;root.add(horse.g)}
 return {root,wheels,driver,horse}
}
function drawAccident(w){
 const {root,driver:r,horse:h}=w.mesh??=merchantCart(w.kind,true);
 const d=w.driver,a=w.loose;
 const fixed=repaired(player),ready=hitched(player);
 if(fixed){
  const cart=w.fixedCart??=merchantCart(w.kind);
  const axle={x:w.x+.73,s:w.s,angle:0},grade=mountGrade(axle);
  cart.root.position.set(axle.x,grade.y,-axle.s);
  cart.root.rotation.set(grade.pitch,pi,grade.roll,'YXZ');
  // Kupre remains on the bank where Ediseu can hand in the quest.
  cart.driver.body.visible=false;cart.horse.g.visible=ready;
  if(ready){
   const h=cart.horse,level=mountGrade(hitchPoint(w));
   h.g.position.y=level.y-grade.y+sin(grade.pitch)*2.68;
   h.g.rotation.x=level.pitch-grade.pitch;horsePose(h,0,0,now)
  }
  cart.root.updateMatrixWorld();drawTree(cart.root,true);
  if(ready)drawSteed(cart.horse,characterTier(w,actorRange2(w))?2:0)
 }else{
 const ground=mountGrade(w);
 root.position.set(w.x,ground.y+.81,-w.s);
 root.rotation.set(ground.pitch,pi,pi/2+ground.roll,'YXZ');
 root.updateMatrixWorld();drawTree(root);
 }
 // Slumped beside the wheel, wiping his eyes between sobs.
 const sob=.5+.5*sin(now*7),wipe=.5+.5*cos(now*1.73);
 r.body.position.set(d.x,floorLevel(d.x,d.s)-.75,-d.s);r.body.rotation.y=-1.28;
 r.torso.rotation.x=.46+.045*sob;
 r.head.rotation.set(.51+.08*sob,.09*sin(now*2),-.14);
 for(const [i,arm] of r.arms.entries()){
  arm.shoulder.rotation.set(i?-.56:-.96+.1*wipe,0,i?.06:.14);
  arm.elbow.rotation.set(i?-.95:-2.47+.16*wipe,0,i?0:.36);
  r.legs[i].hip.rotation.set(-1.94,0,i?.27:-.27);
  r.legs[i].knee.rotation.x=.62;
  r.legs[i].ankle.rotation.x=1.32
 }
 if(fixed){
  r.torso.rotation.x=.11+.024*sob;
  r.head.rotation.set(.05,.26*sin(now*.7),0);
  for(const arm of r.arms){arm.shoulder.rotation.set(-.66,0,0);arm.elbow.rotation.set(-.55,0,0)}
 }
 r.body.updateMatrixWorld();drawTree(r.body,true);
 if(ready)return;
 // Match the player's mount occlusion while talking beside the wreck.
 if((player.dialoguePan>.12&&locationOf(a,viewHunt0).s<3.35)||Math.hypot(a.x-viewX,a.s-viewS)<1.46)return;
 const slope=mountGrade(a);
 h.g.position.set(a.x,slope.y,-a.s);
 h.g.rotation.set(slope.pitch,pi+a.angle,slope.roll,'YXZ');
 horsePose(h,a.stride,a.speed,now,a);
 h.neck.rotation.y=.14*sin(now*1.2);
 h.head.rotation.y=0;h.plane=slope;
 pastureRest(h,a,now);
 h.g.updateMatrixWorld();drawSteed(h,characterTier(a,actorRange2(a))?2:0);drawTree(h.g,true)
}
function renderTrade(){
 if(combat||inRoyalHall(player.x,player.s))return;
 for(let w of traders){
  if(w.loose){if(distance(w,player)<(gpu?65:38))drawAccident(w);continue}
  if(w.run)drawOrchard(w);
  let v=locationOf(w,viewHunt1);
  if(w.run?.walker?Math.hypot(viewX-w.x,viewS-w.s)>75:v.s< -4||v.s>(gpu?55:27)||Math.abs(v.x)>Math.max(v.s,0)*W/(2*F)+5)continue;
  let {root,horse,driver,wheels}=w.mesh??=merchantCart(w.kind),ground=mountGrade(w);
  root.position.set(w.x,ground.y,-w.s);root.rotation.set(ground.pitch,pi+w.angle,ground.roll,'YXZ');
  for(let o of wheels)o.rotation.x=w.travel/.57;
  driver.torso.rotation.x=.09+.025*sin(7*w.travel);driver.head.rotation.y=.22*sin(now*.7);
  if(w.run){
   orchardDriver(w,ground)
  }
  let h=mountGrade({x:w.x-2.68*sin(w.angle),s:w.s+2.68*cos(w.angle),angle:w.angle});
  horse.g.position.y=h.y-ground.y+sin(ground.pitch)*2.68;
  horse.g.rotation.x=h.pitch-ground.pitch;horsePose(horse,w.ridePhase||0,w.speed,now);
  root.updateMatrixWorld();actorTier=characterTier(w,actorRange2(w));drawTree(root,true,0);drawSteed(horse,actorTier?2:0);actorTier=0
 }
}

function mountainIbex(){
 const body=joint(null,'Western tur'),head=joint(body,'Brow',0,1.06,.49);
 const chestnut=paint(0x9e734e),cream=paint(0xddc49a),soot=paint(0x403125);
 oval3(body,'Flank',chestnut,0,.79,0,.221,.286,.55,16);
 oval3(body,'Throat',chestnut,0,.92,.34,.155,.274,.203);
 oval3(body,'Chest',cream,0,.76,.397,.112,.19,.08);
 oval3(body,'Tail',soot,0,.91,-.51,.055,.107,.047);
 oval3(head,'Crown',chestnut,0,.03,.032,.144,.166,.147);
 oval3(head,'Snout',cream,0,-.06,.149,.086,.113,.143);
 oval3(head,'Nose',soot,0,-.065,.261,.072,.058,.038);
 for(let side of [-1,1]){
  oval3(head,'Eye',blackIron,side*.123,.053,.107,.024,.021,.022,8,5);
  rod(head,'Ear',chestnut,[side*.086,.058,0],[side*.225,.151,-.078],.049,.019);
  let prev=[side*.072,.15,0];
  for(let i=1;i<=11;i++){
   const a=i*.19,q=[side*(.072+.095*i/11),.15+.465*sin(a),.42*(cos(a)-1)];
   rod(head,'Ridged horn',i%2?soot:bronze,prev,q,.073-.005*i,.066-.005*i,7);prev=q
  }
  for(let z of [-.324,.333]){
   let x=.131*side,knee=z+(z>0?.026:-.1);
   oval3(body,'Thigh',chestnut,x,.65,z,.095,.216,.137);
   rod(body,'Shank',chestnut,[x,.53,z],[x,.274,knee],.066,.037);
   rod(body,'Fetlock',soot,[x,.274,knee],[x,.063,z],.039,.028);
   oval3(body,'Hoof',blackIron,x,.045,z+.023,.048,.052,.081,8,4)
  }
 }
 body.remove(head);let g=bakeScenery(body);g.add(head);return {g,head}
}
function drawHerd(){
 const a=visitors[10];if(!a||!present(a)||distance(player,a)>24||combat)return;
 if(!a.herd)a.herd=[-1,1].map(side=>{
  let q=safeSpot({x:a.x+side*1.57,s:a.s+1.45},.47,3);
  if(!q)return null;
  const r=mountainIbex();r.g.position.set(q.x,floorLevel(q.x,q.s),-q.s);r.g.rotation.y=side*.58;
  r.g.scale.setScalar(side>0?.78:.96);return r
 });
 for(let [i,r] of a.herd.entries())if(r){
  r.head.rotation.y=.46*sin(now*.87+i*3);r.head.rotation.x=.13+.44*Math.max(0,sin(now*.62+i*3));
  r.g.updateMatrixWorld();actorTier=gpu?0:2;drawTree(r.g,true);actorTier=0
 }
}
