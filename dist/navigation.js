// Navigation through the shared landscape, with safe coast and canyon traversal.
let navRoute=[],navKey='',navCells=null;
function navTarget(){return combat?objective():waypoint||objective()}
function waypointName(w){
 if(typeof kajiPass!=='undefined')for(const a of kajiPass.pins)if(distance(w,a)<3)return L(a.en,a.ka);
 if(typeof blackthorn!=='undefined')for(const a of blackthorn.pins)if(distance(w,a)<3)return L(a.en,a.ka);
 if(typeof kingPalace!=='undefined'&&Math.hypot(w.x-kingPalace.X,w.s-kingPalace.S-24)<3)return L('Throne Hall · Sector 3','ტახტის დარბაზი · სექტორი 3');
 if(typeof emerald!=='undefined')for(const a of emerald.pins)if(distance(w,a)<3)return L(a.en,a.ka);
 if(typeof highroad!=='undefined')for(const a of highroad.pins)if(distance(w,a)<3)return L(a.en,a.ka);
 if(typeof kingPalace!=='undefined'&&distance(w,kingPalace.pin)<3)return L(kingPalace.pin.en,kingPalace.pin.ka);
 if(typeof riverfolk!=='undefined'&&distance(w,riverfolk.pin)<3)return L(riverfolk.pin.en,riverfolk.pin.ka);
 if(typeof wildlands!=='undefined')for(const a of wildlands.names)if(distance(a,w)<3)return L(a.en,a.ka);
 if(typeof wildlands!=='undefined')for(const a of wildlands.passes)if(distance(a.pin,w)<3)return L(a.pin.en,a.pin.ka);
 const n=sector(w.x,w.s),a=isleAt(w.x,w.s);if(n)return L('Sector ','სექტორი ')+n;if(a)return L(a.en,a.ka);let match=landmarks.filter(a=>distance(a,w)<3).sort((a,b)=>distance(a,w)-distance(b,w))[0];return match?L(match.en,match.ka):L('Custom waypoint','მონიშნული ადგილი')}
function pathRoute(from,to){
 if(typeof pilgrimPin!=='undefined'&&distance(to,pilgrimPin)<2.3&&distance(from,to)>6){
  const route=pilgrimWay.map(([x,s])=>({x,s}));
  let at=0,best=Infinity;
  for(let i=0;i<route.length;i++){
   const d=distance(route[i],from);
   if(d<best){at=i;best=d}
  }
  const join=route[at],leg=at<=5?route.slice(at+1,6):route.slice(5,at).reverse();
  const start=best<18&&freeLine(from,join,.65)?[from,join]:pathRoute(from,join);
  return [...start,...leg,to]
 }
 if(typeof tsikhisdziri!=='undefined'){
  const path=tsikhisdziri.route(from,to);if(path)return path
 }
 if(typeof kingPalace!=='undefined'&&Math.hypot(to.x-kingPalace.X,to.s-kingPalace.S-24)<3){
  if(kingPalace.inside(from.x,from.s))return kingPalace.route(from,to);
  return [...pathRoute(from,kingPalace.pin),kingPalace.at(0,-9),to]
 }
 if(typeof blackthorn!=='undefined'&&(blackthorn.inside(from)||blackthorn.inside(to))){
  const route=blackthorn.path(from,to);if(route)return route
 }
 if(typeof emerald!=='undefined'&&(to.x>2359||from.x>2360)){
  const path=emerald.route(from,to);if(path)return path
 }
 if(typeof highroad!=='undefined'){
  const path=highroad.route(from,to);if(path)return path
 }
 if(typeof kingPalace!=='undefined'&&distance(to,kingPalace.pin)<3)return kingPalace.route(from,to);
 // Preserve the fine road grid in the campaign. Route across water and
 // open fields by bearings, joining the roads at a pass or landing.
 const far=p=>p.x>304||p.s>1040;
 if(typeof riverfolk!=='undefined'&&distance(to,riverfolk.pin)<64&&from.x<1198&&from.s<1040){
  const gate={x:948,s:riverfolk.S+riverfolk.trail(-272)};
  const route=from.x<gate.x?pathRoute(from,gate):[from];
  for(let x=Math.max(gate.x,from.x)+6;x<1205;x+=6)route.push({x,s:riverfolk.S+riverfolk.trail(x-riverfolk.X)});
  return [...route,{x:1205,s:494},{x:1212,s:496},{x:1216,s:498},to]
 }
 const wet=p=>dryDistance(p.x,p.s)<0;
 if(wet(from)||wet(to)){
  if(wet(from)&&wet(to))return [from,to];
  const land=wet(from)?to:from;
  if(far(land)||land.x<shoreX(land.s)+12)return [from,to];
  const dock={x:jettyX+5,s:343};
  return wet(from)?[from,...pathRoute(dock,to)]:[...pathRoute(from,dock),to]
 }
 if(typeof wildlands!=='undefined'&&from.s<=1040&&to.s<=1040&&from.x<304&&to.x===304&&
    wildlands.passes.some(a=>distance(to,a.pin)<1))return wildlands.passRoute(from,to);
 if(typeof wildlands!=='undefined'&&from.s<=1040&&to.s<=1040&&far(from)!==far(to)){
  return far(from)?wildlands.passRoute(to,from).reverse():wildlands.passRoute(from,to)
 }
 if(far(from)||far(to)){
  if(far(from)&&far(to))return [from,to];
  const p=far(from)?from:to;
  const pass=p.x>304?{x:303,s:clamp(p.s,8,1038)}:{x:clamp(p.x,-254,295),s:1039};
  return far(from)?[from,...pathRoute(pass,to)]:[...pathRoute(from,pass),to]
 }
 // Fix the fortress entrances before routing through the wider landscape.
 // A world grid cell is larger than either entrance.
 const inFort=p=>gonioDeck(p.x,p.s);
 function local(a,b){
  if(distance(a,b)<.1)return [];
  return walkRoute(a,b,.65)||walkRoute(a,b,.44)||[b]
 }
 function out(p){
  let points=[p];
  if(inRoyalHall(p.x,p.s))points.push(...local(p,{x:-332,s:120}));
  const a=points.at(-1);
  if(a.x<-295)points.push(...local(a,{x:-296,s:108}));
  for(let x of [-285,-269,-251,-240])if(x>points.at(-1).x)points.push({x,s:108});
  return points
 }
 if((inFort(from)&&inFort(to))||(from.s>=775&&to.s>=775&&distance(from,to)<95)){
  let path=walkRoute(from,to,.65)||walkRoute(from,to,.44);
  if(path)return [from,...path]
 }
 let left=inFort(from)?out(from):[from],right=inFort(to)?out(to):[to];
 let result=left.slice(),middle=worldRoute(left.at(-1),right.at(-1));
 for(let p of middle.slice(1,-1)){
  let q=safeSpot(p,.76,4.3);if(q&&distance(result.at(-1),q)>1.9)result.push(q)
 }
 result.push(...right.reverse());
 return result
}
function worldRoute(from,to){
 const step=8,nx=91,ns=137,at=(i,j)=>({x:LIMITS.minX+i*step,s:LIMITS.minS+j*step}),pointId=p=>clamp(Math.round((p.s-LIMITS.minS)/step),0,ns-1)*nx+clamp(Math.round((p.x-LIMITS.minX)/step),0,nx-1);
 if(!navCells){navCells=Array.from({length:nx*ns},(_,id)=>{let q=at(id%nx,Math.floor(id/nx));return {q,y:altitude(q.x,q.s),road:along(q.x,q.s),hazard:mireDepth(q.x,q.s)>0,blocked:isSea(q.x,q.s)||canyonWeight(q.s)>.7&&Math.abs(q.x-riverX(q.s))<20||Math.abs(q.x-riverX(q.s))<6&&crossings(q.s)>12||localWalls(q.x,q.s).some(b=>Math.abs(q.x-b.x)<b.w/2+.6&&Math.abs(q.s-b.s)<b.d/2+.6)}})}
 const start=pointId(from),end=pointId(to),score=new Float32Array(nx*ns).fill(Infinity),prev=new Int32Array(nx*ns).fill(-1),closed=new Uint8Array(nx*ns),heap=[];
 function push(n,f){let x={n,f};heap.push(x);let i=heap.length-1;while(i){let p=(i-1)>>1;if(heap[p].f<=f)break;heap[i]=heap[p];i=p}heap[i]=x}
 function pop(){let t=heap[0],x=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=x.f)break;heap[i]=heap[c];i=c}heap[i]=x}return t.n}
 const distTo=n=>distance(at(n%nx,Math.floor(n/nx)),to);
 score[start]=0;push(start,distTo(start));let closest=start,best=distTo(start);
 for(let count=0;heap.length&&count<17000;count++){
 let n=pop();if(closed[n])continue;closed[n]=1;let p=navCells[n],d=distTo(n);if(d<best){best=d;closest=n}if(n===end||d<7){closest=n;break}
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
 if(!dx&&!dz)continue;let i=n%nx+dx,j=Math.floor(n/nx)+dz;if(i<0||i>=nx||j<0||j>=ns)continue;let id=j*nx+i,q=navCells[id];if(closed[id]||q.blocked)continue;
 if(gonioDeck(q.q.x,q.q.s)||typeof tsikhisdziri!=='undefined'&&(tsikhisdziri.inside(q.q.x,q.q.s)||tsikhisdziri.deck(q.q.x,q.q.s)!=null))continue;
 let slope=Math.abs(q.y-p.y);if(slope>8)continue;
 let w=Math.hypot(dx,dz)*step*(1+(q.hazard?9:0)+Math.min(1.8,slope*.19)+Math.min(1.5,q.road*.060));
 let g=score[n]+w;if(g>=score[id])continue;score[id]=g;prev[id]=n;push(id,g+distTo(id))
 }}
 let result=[];for(let n=closest;n>=0&&n!==start;n=prev[n])result.push(at(n%nx,Math.floor(n/nx)));result.reverse();result.unshift({...from});if(best<13)result.push({...to});return result;
}
function recalcRoute(force=false){
 if(!player)return;
 if(player.eagle){navKey='';navRoute=[];return}
 let o=navTarget();if(!o){navRoute=[];return}let key=[Math.round(player.x/12),Math.round(player.s/12),Math.round(o.x),Math.round(o.s),combat].join(':');
 const stale=waypoint&&navRoute.length&&now>(player.nextRoute||0)&&distance(player,navRoute[0])>4;
 if(force||key!==navKey||stale||distance(player,o)<23&&now>(player.nextRoute||0)){
  player.nextRoute=now+.42;navKey=key;let from={x:player.x,s:player.s};navRoute=pathRoute(from,o);
  let next=1,r=player.mounted?.63:.39;
  // Refine the next few metres instead of sending the compass through a trunk.
  while(next<navRoute.length-1&&distance(from,navRoute[next])<3)next++;
  let q=navRoute[next];if(q&&distance(from,q)<25){
   let path=walkRoute(from,q,r);if(path)navRoute.splice(1,next,...path)
  }
 }
}
function routePoint(){
 let o=navTarget();if(!o)return null;if(combat||navRoute.length<2)return o;
 let i=1;while(i<navRoute.length-1&&distance(navRoute[i],player)<1.48)i++;
 if(i>1)navRoute.splice(1,i-1);
 let p=navRoute[1]||o;
 for(let k=2;k<Math.min(5,navRoute.length);k++){
  let q=navRoute[k];if(distance(player,q)>13||!freeLine(player,q,player.mounted?.62:.39))break;
  p=q
 }
 return p;
}
function setWaypoint(p){
 if(p){let snapped=safeSpot(p,.71,8);if(!snapped){$('mapScreen').querySelector('p').textContent=L('Choose an open spot','აირჩიე თავისუფალი ადგილი');return}p=snapped}
 waypoint=p?{x:p.x,s:p.s}:null;navKey='';navRoute=[];lastHud=-100;storage.set(crownSlot?'crownPin':winterSlot?'winterPin':'waypoint',waypoint);if(mode==='map'){drawMap(true);mapCaption()}}
function mapCaption(){
 $('mapScreen').querySelector('p').textContent=waypoint?L(waypointName(waypoint)+' · '+Math.round(distance(player,waypoint))+' m','ნიშნული: '+waypointName(waypoint)+' · '+Math.round(distance(player,waypoint))+' მ'):L('Scroll to zoom · Drag to pan · Click to pin a destination.','ბორბალი — მასშტაბი · გადაათრიე რუკა · მონიშნე ადგილი კლიკით.');
 $('clearPin').disabled=!waypoint;let a=waypoint&&landmarks.find(a=>distance(a,waypoint)<3);$('landmarkSelect').value=a?a.id:'';
}

// Keep the route in world space. Only the stroke and guidance symbols
// need to compensate for the compass scale.
function drawPinRoute(c,full,p){
 const unit=full?1:radarUnit();
 recalcRoute(false);
 const next=routePoint()||waypoint;
 let first=navRoute.indexOf(next);
 const points=first>0?navRoute.slice(first):[next];
 c.save();
 c.lineCap='round';c.lineJoin='round';
 c.beginPath();c.moveTo(p.x,p.s);
 for(const o of points)c.lineTo(o.x,o.s);
 c.strokeStyle='#271a0e';c.lineWidth=full?7.4/atlasView.zoom:2.55*unit;c.stroke();
 c.strokeStyle='#ffd36c';c.lineWidth=full?3.8/atlasView.zoom:1.31*unit;c.stroke();
 if(!full){
  const dx=next.x-p.x,ds=next.s-p.s;
  const angle=Math.atan2(dx,ds),gap=distance(waypoint,p);
  const turn=Math.atan2(sin(angle-heading),cos(angle-heading));
  const label=Math.abs(turn)>2.48?L('Turn around','შეტრიალდი'):Math.abs(turn)<.42?L('Straight ahead','პირდაპირ'):turn>0?L('Turn right','მარჯვნივ'):L('Turn left','მარცხნივ');
  if(!p.eagle&&!p.spirit&&!offshore&&!voyage&&lastHud===now){
   const length=points.reduce((sum,o,i)=>sum+distance(o,i?points[i-1]:p),0);
   const palace=typeof kingPalace!=='undefined'&&distance(waypoint,kingPalace.pin)<3&&gap<105;
   const destination=palace?(p.s<kingPalace.S-18?L('Stone bridge','ქვის ხიდი'):L('Courtyard','ეზო')):waypointName(waypoint);
   $('task').textContent=destination+'  ·  '+Math.ceil(length)+L(' m',' მ')+'  ·  '+label
  }
  if(gap<44*unit){
   c.beginPath();c.arc(waypoint.x,waypoint.s,2.35*unit,0,2*pi);
   c.fillStyle='#ac3016';c.fill();c.strokeStyle='#ffde89';c.lineWidth=.81*unit;c.stroke()
  }
  // Don't cover the player or the destination with a duplicate turn arrow.
  const reach=Math.min(43*unit,Math.hypot(dx,ds));
  if(reach>9*unit&&(gap>=44*unit||distance(next,waypoint)>6*unit)){
   c.translate(p.x+sin(angle)*reach,p.s+cos(angle)*reach);c.rotate(-angle);c.scale(unit,unit);
   c.beginPath();c.moveTo(0,3);c.lineTo(-2.9,-2.3);c.lineTo(0,-1.3);c.lineTo(2.9,-2.3);c.closePath();
   c.fillStyle='#ffe289';c.fill();c.lineWidth=.64;c.strokeStyle='#2e1707';c.stroke()
  }
 }
 c.restore()
}
