// Martvili. Both charts use the playable karst survey, north up (+s).
// Static ink is cached. The view, party and local route are transient.
const caveMap=(()=>{
 const {abs,cos,sin,hypot,PI,min,max,round}=Math;
 const W=1260,H=1014,unit=8.3,ox=205,os=435,radarScale=6.65;
 const inside=p=>!!(p&&!p.eagle&&caverns.at(p.x,p.s));
 const poi=(id,x,s,en,ka,color='#f4d799')=>({id,x,s,en,ka,color});
 const exits=[
  ...kajiPass.routes.map((a,i)=>poi('gate'+i,a.x,a.s,a.en,a.ka,a.color)),
  poi('canyon',181,389,'Martvili Canyon','მარტვილის კანიონი'),
  poi('north',157,447,'Whispering Cave · North','ჩურჩულის მღვიმე · ჩრდილოეთი'),
  poi('south',157,413,'Whispering Cave · South','ჩურჩულის მღვიმე · სამხრეთი')
 ];
 const chambers=[[180,430],[188,466],[222,469],[225,430],[252,439],[225,397],[181,407]]
  .map(([x,s],i)=>poi('room'+i,x,s,...caverns.names[i]));
 const destinations=[...exits,...chambers];
 const name=q=>L(q.en,q.ka);
 const view={x:ox,s:os,zoom:1};
 let open=false,target=null,route=[],paper=null,routeFrom=null,passable=null,hotspots=[];
 const project=(p,v,z,w,h)=>[w*.5+(p.x-v.x)*z,h*.5-(p.s-v.s)*z];
 const world=(x,s)=>[W*.5+(x-ox)*unit,H*.5-(s-os)*unit];
 const key=(x,s)=>s*512+x;
 // Build a metre grid on first pin, after all props and collision volumes
 // have been placed. Prefer dry banks. Never guide through a rock wall.
 function graph(){
  if(passable)return passable;
  const nodes=new Map();
  for(const q of caverns.cells.values())for(let x=q.x-2;x<q.x+2;x++)for(let s=q.s-2;s<q.s+2;s++){
   if(pointOpen(x,s,.46))nodes.set(key(x,s),{x,s,wet:!!caverns.water({x,s}),links:[]})
  }
  for(const p of nodes.values())for(const [dx,ds] of [[1,0],[0,1],[1,1],[1,-1]]){
   const q=nodes.get(key(p.x+dx,p.s+ds));
   if(!q||dx&&ds&&(!nodes.has(key(p.x+dx,p.s))||!nodes.has(key(p.x,p.s+ds))))continue;
   if(freeLine(p,q,.43)){p.links.push(q);q.links.push(p)}
  }
  passable=nodes;return nodes
 }
 function snap(p,range){
  let found,dist=range;
  const nodes=graph();
  for(let x=round(p.x)-range;x<=round(p.x)+range;x++)for(let s=round(p.s)-range;s<=round(p.s)+range;s++){
   const a=nodes.get(key(x,s));if(!a)continue;
   const d=distance(p,a);
   if(d<=dist){found=a;dist=d}
  }
  return found
 }
 function plan(p,t){
  const start=snap(p,3),end=snap(t,3);
  if(!start||!end)return [];
  const seen=new Map([[start,null]]),queue=[start];
  for(const dry of [true,false]){
   for(let i=0;i<queue.length&&!seen.has(end);i++){
    const a=queue[i];
    for(const q of a.links){
     if(seen.has(q)||dry&&q.wet&&q!==end)continue;
     seen.set(q,a);queue.push(q)
    }
   }
   if(seen.has(end))break;
   seen.clear();seen.set(start,null);queue.length=1
  }
  if(!seen.has(end))return [];
  const path=[];
  for(let n=end;n;n=seen.get(n))path.push({x:n.x,s:n.s});
  path.reverse();
  const steps=[{x:p.x,s:p.s}];
  for(let i=0;i<path.length;i++){
   const q=path[i],a=steps.at(-1);
   if(i>0&&(!freeLine(a,q,.4)||i>1&&caverns.water({x:(a.x+q.x)/2,s:(a.s+q.s)/2})))steps.push(path[i-1])
  }
  steps.push(path.at(-1));return steps
 }
 function track(){
  if(!target)return;
  if(!routeFrom||distance(player,routeFrom)>.9){
   routeFrom={x:player.x,s:player.s};route=plan(player,target)
  }
 }
 function length(){
  let d=0;
  for(let j=1;j<route.length;j++)d+=distance(j===1?player:route[j-1],route[j]);
  return round(d)+L(' m',' მ')
 }
 function reset(){target=null;route=[];routeFrom=null}
 function hud(p){
  if(!inside(p)){if(target)reset();return}
  if(!target||combat)return;
  if(distance(p,target)<1.58){
   announce(name(target),1.85);reset();return
  }
  track();
  if(route.length)$('task').textContent=name(target)+'  ·  '+length()
 }
 function caption(){
  $('mapScreen').querySelector('p').textContent=target?name(target)+'   ·   '+length():
   L('Select an exit or mark a passage to trace a route.','აირჩიე გასასვლელი ან მონიშნე ადგილი მარშრუტის სანახავად.');
  $('clearPin').disabled=!target;
  $('landmarkSelect').value=target?.id||'';
  for(const b of $('passageList').children)b.setAttribute('aria-pressed',String(b.dataset.id===target?.id))
 }
 function pin(q){
  if(q){
   const v=snap(q,3),next=v&&plan(player,v);
   if(!next?.length){
    $('mapScreen').querySelector('p').textContent=L('Choose a point inside a passage.','აირჩიე ადგილი მღვიმის შიგნით.');return
   }
   target={...q,x:v.x,s:v.s};route=next;routeFrom={x:player.x,s:player.s}
  }else reset();
  if(open){caption();draw(true)}
 }
 function select(id){
  if(!id)return caption();
  const destination=destinations.find(q=>q.id===id);
  if(!destination)return;
  if(view.zoom>1)overview();
  pin(destination)
 }
 function close(){open=false}
 function layer(on){
  open=on;
  const box=$('mapScreen'),button=$('mapLayer'),sheet=$('atlas');
  box.classList.toggle('underground',on);
  $('caveLedger').hidden=!on;button.hidden=!inside(player);
  button.textContent=on?L('World map','მსოფლიოს რუკა'):L('Cave map','მღვიმის რუკა');
  if(!on){sheet.removeAttribute('aria-label');return}
  wideAtlas=false;atlasWeather.hide();
  sheet.width=W;sheet.height=H;sheet.classList.remove('wide');
  sheet.setAttribute('aria-label',L('Martvili cave passages and exits','მარტვილის მღვიმის გასასვლელები'));
  box.querySelector('h2').textContent=L('Martvili Caves','მარტვილის მღვიმეები');
  const here=caverns.at(player.x,player.s).n,mask=caverns.survey().visited|1<<here;
  const count=chambers.filter((a,i)=>mask&1<<i).length;
  $('caveRegion').textContent=L('Explored','აღმოჩენილია')+'   '+count+' / '+chambers.length;
  $('caveChamber').textContent=name(chambers[here]);
  $('exitsTitle').textContent=L('Exits','გასასვლელები');
  $('clearPin').textContent=L('Clear pin','ნიშნულის წაშლა');
  $('storyPin').textContent=L('Locate me','ჩემი მდებარეობა');
  $('mapNext').textContent=L('Return','დაბრუნება');
  const list=$('landmarkSelect'),ex=$('passageList');
  const title=L('Choose destination','აირჩიე ადგილი');
  list.setAttribute('aria-label',title);list.replaceChildren();ex.replaceChildren();
  for(const a of [null,...destinations]){
   const opt=document.createElement('option');opt.value=a?.id||'';opt.textContent=a?name(a):title;list.append(opt)
  }
  for(const [i,q] of exits.entries()){
   const b=document.createElement('button'),mark=document.createElement('i'),text=document.createElement('span');
   b.type='button';b.dataset.id=q.id;b.style.setProperty('--hue',q.color);
   mark.textContent=['III','IX','↓','↑','↓'][i];mark.setAttribute('aria-hidden','true');
   text.textContent=name(q);b.append(mark,text);b.onclick=()=>select(q.id);ex.append(b)
  }
  const k=box.querySelector('.chartKey');k.replaceChildren();
  for(const [style,label] of [['you',L('You','შენ')],['seen',L('Explored','ნანახი')],['unseen',L('Unexplored','უცნობი')]]){
   const span=document.createElement('span');span.className=style;span.textContent=label;k.append(span)
  }
  track();overview();caption();draw(true)
 }
 function position(x,s,zoom){
  view.zoom=zoom;
  const margin=(1-1/zoom)/(2*unit);
  view.x=ox+clamp(x-ox,-W*margin,W*margin);view.s=os+clamp(s-os,-H*margin,H*margin);
  $('atlasZoom').textContent=zoom>1?L('Overview','სრული ხედი'):L('Zoom in','მიახლოება')
 }
 function overview(){position(ox,os,1)}
 function center(){position(player.x,player.s,max(2,view.zoom));draw(true)}
 function zoom(){if(view.zoom<=1)return center();overview();draw(true)}
 function point(e){
  const b=$('atlas').getBoundingClientRect(),u=(e.clientX-b.left)*W/b.width,v=(e.clientY-b.top)*H/b.height;
  return {u,v,x:view.x+(u-W/2)/(unit*view.zoom),s:view.s-(v-H/2)/(unit*view.zoom)}
 }
 function wheel(e){
  const p=point(e),z=clamp(view.zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-175,175)*.0025),1,4);
  position(p.x-(p.u-W/2)/(unit*z),p.s+(p.v-H/2)/(unit*z),z);draw(true)
 }
 function beginDrag(e){
  if(view.zoom<=1||e.button!==0)return;
  $('atlas').setPointerCapture(e.pointerId);atlasDrag={id:e.pointerId,x:e.clientX,y:e.clientY,anchor:point(e)}
 }
 function drag(e){
  const d=atlasDrag;if(!d||d.id!==e.pointerId||!(e.buttons&1))return;
  if(!d.moved&&hypot(e.clientX-d.x,e.clientY-d.y)<4)return;
  d.moved=true;
  const p=point(e);
  position(d.anchor.x-(p.u-W/2)/(unit*view.zoom),d.anchor.s+(p.v-H/2)/(unit*view.zoom),view.zoom);
  draw(true)
 }
 function pick(e){
  const p=point(e);
  for(const h of hotspots)if(abs(h.x-p.u)<=h.w&&abs(h.y-p.v)<=h.h)return pin(h.q);
  const exit=exits.find(a=>distance(p,a)*unit*view.zoom<34);
  if(exit)return pin(exit);
  if(!inside(p)){$('mapScreen').querySelector('p').textContent=L('Choose a point inside a passage.','აირჩიე ადგილი მღვიმის შიგნით.');return}
  pin(poi('',p.x,p.s,'Cave pin','მღვიმის ნიშნული'))
 }
 // Trace exterior edges once. Round the survey corners and break up the
 // limestone lip without moving a corridor or narrowing a doorway.
 function outline(){
  const edges=new Map();
  for(const {x,s} of caverns.cells.values()){
   for(const [dx,ds] of [[1,0],[0,1],[-1,0],[0,-1]]){
    if(caverns.at(x+dx*4,s+ds*4))continue;
    const a=[x+2*dx+2*ds,s+2*ds-2*dx],b=[x+2*dx-2*ds,s+2*ds+2*dx];
    edges.set(key(...a),{a,b})
   }
  }
  const shape=new Path2D();
  while(edges.size){
   const loop=[];let q=edges.values().next().value;
   while(q){
    edges.delete(key(...q.a));
    for(let j=0;j<3;j++){
     const t=j/3,x=q.a[0]*(1-t)+q.b[0]*t,s=q.a[1]*(1-t)+q.b[1]*t;
     const [u,v]=world(x,s);
     loop.push([u+2.8*sin(x*2.17+s*8.12),v+2.7*cos(x*6.17-s*1.9)])
    }
    q=edges.get(key(...q.b))
   }
   const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
   shape.moveTo(...mid(loop.at(-1),loop[0]));
   loop.forEach((a,i)=>shape.quadraticCurveTo(...a,...mid(a,loop[(i+1)%loop.length])));
   shape.closePath()
  }
  return shape
 }
 function line(c,x,y,u,v,color,width=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function ring(c,x,y,r,color,width=1,fill=null){
  c.beginPath();c.arc(x,y,r,0,2*PI);
  if(fill){c.fillStyle=fill;c.fill()}
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 }
 function light(c,x,y,r,col){
  const gl=c.createRadialGradient(x,y,0,x,y,r);gl.addColorStop(0,col);gl.addColorStop(1,'transparent');
  c.fillStyle=gl;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function lettering(c,label,x,y,size,ink,width,style='600'){
  c.save();c.textAlign='center';c.textBaseline='middle';
  c.font=style+' '+size+'px Georgia,Kartuli,serif';c.lineJoin='round';
  c.strokeStyle='#061115ed';c.lineWidth=6;c.strokeText(label,x,y,width);
  c.fillStyle=ink;c.fillText(label,x,y,width);c.restore()
 }
 function compass(c,x,y){
  c.save();c.translate(x,y);c.lineJoin='round';
  for(const r of [41,47,61])ring(c,0,0,r,'#bea470ac',r===47?2:1);
  for(let i=0;i<48;i++){
   c.rotate(PI/24);line(c,0,-49,0,i%3?-53:-60,'#c9af7c87',i%3?1:2)
  }
  for(let i=0;i<8;i++){
   c.rotate(PI/4);
   const r=i%2?79:42,w=i%2?11:6;
   for(const d of [-1,1]){
    c.beginPath();c.moveTo(0,-r);c.lineTo(d*w,0);c.lineTo(0,0);c.closePath();
    c.fillStyle=d===1?'#dfc38a':'#60503b';c.fill();
    c.lineWidth=.9;c.strokeStyle='#d2b878';c.stroke()
   }
  }
  ring(c,0,0,7,'#f4cd80',2,'#17242a');lettering(c,L('N','ჩ'),0,-97,26,'#f3deac',42);c.restore()
 }
 function engrave(mask,current){
  const sheet=paper?.sheet||document.createElement('canvas');sheet.width=W;sheet.height=H;
  const c=sheet.getContext('2d'),shape=outline();
  // Dedicated jitter sequence keeps the campaign and weather seeds intact.
  let seed=17291;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  c.fillStyle='#091518';c.fillRect(0,0,W,H);light(c,607,488,756,'#1b3a40');
  c.lineJoin='round';c.lineCap='round';
  for(let i=0;i<560;i++){
   const x=rng()*W,y=rng()*H,a=.9*sin(x*.008+y*.004)+.58,r=3+13*rng();
   for(let j=0;j<3+5*rng();j++){
    const u=x+j*3.8*cos(a),v=y+j*3.8*sin(a),w=r*(.3+rng());
    line(c,u,v,u+w*sin(a),v-w*cos(a),'#89aa9715',.8)
   }
  }
  for(const [size,col] of [[136,'#0612153a'],[124,'#66878329'],[121,'#0d1f22'],[95,'#708f833c'],[92,'#0b1d20'],[73,'#78947856'],[70,'#253733'],[42,'#192321'],[24,'#070d0e']]){
   c.strokeStyle=col;c.lineWidth=size;c.stroke(shape)
  }
  for(const {x,s} of caverns.cells.values())for(const [dx,ds] of [[1,0],[0,1],[-1,0],[0,-1]]){
   if(caverns.at(x+dx*4,s+ds*4))continue;
   for(let j=-5;j<=5;j++){
    const r=1+rng()*2.9,w=j*.38;
    const [u,v]=world(x+2*dx+ds*w,s+2*ds-dx*w),[a,b]=world(x+(2+r)*dx+ds*(w+.7),s+(2+r)*ds-dx*(w+.7));
    line(c,u,v,a,b,j%3?'#ceb27555':'#030e12b4',1+rng()*1.6)
   }
  }
  c.fillStyle='#354e50';c.fill(shape);
  c.save();c.clip(shape);
  for(const q of caverns.cells.values()){
   const [u,v]=world(q.x,q.s),seen=mask&1<<q.n;
   c.fillStyle=q.n===current?'#b38348':seen?'#84765b':'#344c4d';
   c.fillRect(u-17.1,v-17.1,34.2,34.2)
  }
  for(const [i,q] of chambers.entries()){
   const [u,v]=world(q.x,q.s);
   light(c,u,v,172,i===current?'#f1c479b0':mask&1<<i?'#ffe0a346':'#a3bbb52a')
  }
  for(const [size,col] of [[30,'#05181c26'],[16,'#06141852'],[9,'#081111a3']]){
   c.strokeStyle=col;c.lineWidth=size;c.stroke(shape)
  }
  for(let i=0;i<14000;i++){
   const x=rng()*W,y=rng()*H,l=1+rng()*4;
   line(c,x,y,x+l,y-.6*l,i%3?'#0912114a':'#ffe0ab42',.84+rng()*.96)
  }
  for(const [x,s,r] of caverns.sites){
   const [u,v]=world(x,s);
   ring(c,u,v,r*unit+2,'#beac774a',2,'#0e191a');
   ring(c,u-1,v-1,r*unit*.69,'#586456',1,'#213232')
  }
  for(const q of caverns.pools){
   const [u,v]=world(q.x,q.s),w=q.w*unit,h=q.h*unit;
   const water=new Path2D();
   for(let j=0;j<90;j++){
    const a=j*PI/45,r=1+.055*cos(5*a)+.025*sin(11*a)+.04*rng();
    water.lineTo(u+r*w*cos(a),v+r*h*sin(a))
   }
   water.closePath();c.save();c.strokeStyle='#081d1e95';c.lineWidth=11;c.stroke(water);
   c.strokeStyle='#80d1bf';c.lineWidth=4;c.stroke(water);c.fillStyle='#125357';c.fill(water);c.clip(water);
   light(c,u,v,w,'#072b37');
   for(let j=0;j<35;j++){
    const x=u-w+2*w*rng(),y=v-h+2*h*rng();
    line(c,x,y,x+5+13*rng(),y-1,'#86dfcf6b',1.4)
   }
   c.restore()
  }
  // The suspended bridge between the west caves and Black Hollow.
  for(let x=207.5;x<218.9;x+=1.15){
   const [u,v]=world(x,430);
   line(c,u,v-11,u+1,v+11,'#101311',8);line(c,u,v-10,u+1,v+10,'#c5965e',5)
  }
  c.restore();c.strokeStyle='#0d1415';c.lineWidth=7;c.stroke(shape);
  c.strokeStyle='#b69d6b';c.lineWidth=2.6;c.stroke(shape);
  // Soft paper grain and compass graticule.
  for(let j=0;j<23000;j++){
   c.fillStyle=j%3?'#03101229':'#f2e5ac18';c.fillRect(rng()*W,rng()*H,rng()*3+1,1.6)
  }
  for(let j=-3;j<=3;j++){
   line(c,630+j*166,20,630+j*166,H-20,'#cfbb7e11');
   line(c,20,507+j*166,W-20,507+j*166,'#cfbb7e11')
  }
  paper={sheet,mask,current}
 }
 function doorway(c,x,y,q,i,small){
  const color=q.color,r=small?16:23;
  c.save();c.translate(x,y);c.scale(r/23,r/23);
  ring(c,0,0,23,'#051013',7,'#101b1b');ring(c,0,0,23,color,2.7);
  if(i<2){
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.font='bold 22px Georgia,serif';
   c.fillText(i?'IX':'III',0,2)
  }else{
   if(i===3)c.rotate(PI);
   c.beginPath();c.moveTo(-9,9);c.lineTo(-9,-3);c.arc(0,-3,9,PI,PI*2);c.lineTo(9,9);
   c.strokeStyle=color;c.lineWidth=2.8;c.stroke();
   c.beginPath();c.moveTo(0,-4);c.lineTo(0,13);c.moveTo(-5,8);c.lineTo(0,13);c.lineTo(5,8);c.stroke()
  }
  c.restore()
 }
 function marker(c,x,y,ink,r){
  c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.78,y);c.lineTo(x,y+r);c.lineTo(x-r*.78,y);c.closePath();
  c.fillStyle=ink;c.fill();c.strokeStyle='#101817';c.lineWidth=3;c.stroke()
 }
 function border(c){
  for(const d of [8,15]){
   c.strokeStyle=d===8?'#b6975f':'#635641';c.lineWidth=d===8?2:1;
   c.strokeRect(d,d,W-d*2,H-d*2)
  }
  for(const x of [0,W])for(const y of [0,H]){
   c.save();c.translate(x,y);c.scale(x?-1:1,y?-1:1);
   line(c,15,76,76,15,'#b09b63',2);
   for(let j=0;j<2;j++){
    marker(c,15,15,'#d1ac68',9);marker(c,15,76,'#ceae78',7);c.rotate(PI/2);c.scale(1,-1)
   }
   c.restore()
  }
 }
 function draw(full){
  const a=$(full?'atlas':'radar'),c=a.getContext('2d'),w=a.width,h=a.height;
  const p=player,current=caverns.at(p.x,p.s)?.n;
  if(current==null)return;
  const {visited,discovered}=caverns.survey(),mask=visited|1<<current;
  if(!paper||paper.mask!==mask||paper.current!==current)engrave(mask,current);
  const v=full?view:p,z=full?unit*view.zoom:radarScale,xy=q=>project(q,v,z,w,h);
  c.clearRect(0,0,w,h);c.save();c.fillStyle='#091518';c.lineJoin=c.lineCap='round';
  if(full)c.fillRect(0,0,w,h);
  else{
   ring(c,165,165,158,'#080e0e',10,'#0b191b');ring(c,165,165,155,'#d9b271',4);
   ring(c,165,165,148,'#836c4a',2);c.clip()
  }
  const [cx,cy]=xy({x:ox,s:os}),ratio=z/unit;
  c.drawImage(paper.sheet,cx-W*ratio/2,cy-H*ratio/2,W*ratio,H*ratio);
  if(target){
   track();
   if(route.length){
    c.beginPath();c.moveTo(...xy(p));
    for(let i=1;i<route.length;i++)c.lineTo(...xy(route[i]));
    c.strokeStyle='#091313c9';c.lineWidth=full?9:7;c.stroke();
    c.setLineDash(full?[8,9]:[5,7]);c.lineWidth=full?4.5:3.5;c.strokeStyle='#ffda77';c.stroke();c.setLineDash([])
   }
  }
  if(full){
   hotspots=[];
   if(view.zoom<=1.01)compass(c,129,148);
   const bar=z*(view.zoom>2?5:10);
   line(c,W-94-bar,H-71,W-94,H-71,'#d8c08c',3);
   for(let i=0;i<=2;i++)line(c,W-94-i*bar/2,H-78,W-94-i*bar/2,H-65,'#d8c08c',2);
   lettering(c,(view.zoom>2?5:10)+L(' m',' მ'),W-94-bar/2,H-97,23,'#ddca9e',100);
   // Position names away from the central walking line and room symbols.
   const labels=[
    [176,438,['Whispering Cave','ჩურჩულის მღვიმე'],248],
    [187,479,['Martvili Depths','მარტვილის სიღრმეები'],267],
    [226,476,['Lost Guardians','დაკარგული მცველები'],259],
    [226,438,['Black Hollow','შავი ღრმული'],205],
    [252,455,['Dali’s Sanctuary','დალის სავანე'],229],
    [226,405,['Amirani’s Prison','ამირანის საპყრობილე'],269],
    [179,414,['Cave of the Kajis','ქაჯების მღვიმე'],270]
   ];
   const symbols=[p,...(target?[target]:[]),...exits].map(xy);
   for(const [i,[x,s,title,width]] of labels.entries()){
    const [u,y0]=xy({x,s}),q=chambers[i];
    if(u<24||u>w-24||y0<18||y0>h-16)continue;
    // Let the name move a line when the player or a pin would hide it.
    const b=[y0,y0-53,y0+53,y0-80,y0+80].find(y=>
     y>31&&y<h-31&&!symbols.some(([a,d])=>abs(u-a)<width*.5+25&&abs(y-d)<51)
      &&!hotspots.some(k=>abs(k.y-y)<44&&abs(k.x-u)<width*.5+k.w));
    if(b===undefined)continue;
    const color=current===i?'#ffdf91':mask&1<<i?'#ffebc6':'#c3d1c8';
    lettering(c,L(...title),u,b,current===i?32:29,color,width);
    hotspots.push({x:u,y:b,w:width*.48,h:20,q})
   }
   if(view.zoom<1.06){
    for(const [i,q] of exits.entries()){
     const [u,b]=xy(q),[x,y,width,label]=[
      [652,918,228,L('Palace Road','სასახლის გზა')],
      [177,918,233,L('Kaji Crossing','ქაჯების გზა')],
      [432,967,234,L('Martvili Canyon','მარტვილის კანიონი')],
      [190,329,196,L('North exit','ჩრდილოეთი')],
      [144,756,201,L('South exit','სამხრეთი')]
     ][i];
     const edge=i===0?x-width*.45:i===1?x+width*.45:x;
     line(c,u,b,edge,y-15,'#071317',6);line(c,u,b,edge,y-15,q.color,1.7);
     lettering(c,label,x,y,26,q.color,width);
     hotspots.unshift({x,y,w:width*.48,h:22,q})
    }
   }
  }
  for(const [i,entry] of caverns.finds.entries())if(discovered&1<<i){
   const [x,y]=xy({x:entry[0],s:entry[1]});marker(c,x,y,'#f5e4b1',full?10:6)
  }
  for(const [i,q] of exits.entries())doorway(c,...xy(q),q,i,!full);
  if(target){
   let [x,y]=xy(target);
   if(!full){
    const k=min(1,130/(hypot(x-165,y-165)||1));x=165+(x-165)*k;y=165+(y-165)*k
   }
   ring(c,x,y,full?31:19,'#ffe3aa',3);
   if(!exits.some(e=>e.id===target.id))marker(c,x,y,'#ff7964',full?16:11)
  }
  if(inside(saba))ring(c,...xy(saba),full?10:7,'#0a1620',3,'#8cdaff');
  const [x,y]=xy(p);
  c.save();c.translate(x,y);c.rotate(heading);
  const r=full?99:70,beam=c.createRadialGradient(0,0,3,0,0,r);
  beam.addColorStop(0,'#fff1aaab');beam.addColorStop(1,'#fff1bb00');
  c.fillStyle=beam;c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-2.16,-.98);c.closePath();c.fill();
  c.restore();
  c.save();c.translate(x,y);c.scale(1,-1);atlasArrow(c,{x:0,s:0},full?.81:.63);c.restore();
  if(full)border(c);
  else{
   for(let i=0;i<32;i++){
    const a=i*PI/16;
    line(c,165+139*sin(a),165-139*cos(a),165+146*sin(a),165-146*cos(a),'#dfc289ac',i%8?1:4)
   }
   lettering(c,L('N','ჩ'),165,42,23,'#ffe8bc',30)
  }
  c.restore()
 }
 return {get open(){return open},inside,layer,close,reset,hud,draw,pin,select,zoom,center,wheel,beginDrag,drag,pick}
})();
