// Compare the two actual canvas projections without a browser or a GPU.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=file=>fs.readFileSync(require('node:path').join(__dirname,'../dist',file+'.js'),'utf8');
const game=read('campaign'),maps=game.slice(game.indexOf('let radarTile'),game.indexOf('function mapPosition'));
const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
let builds=0;
const paper=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});
function surface(width,height){
 let m=[1,0,0,1,0,0],stack=[];
 const point=(x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
 const c=new Proxy({patches:0,edges:0,labels:[],createLinearGradient:()=>({addColorStop(){}}),
  strokeText(label){this.labels.push(label)},
  save(){stack.push(m)},restore(){m=stack.pop()},
  translate(x,y){m=[...m.slice(0,4),...point(x,y)]},
  scale(x,y){m=[m[0]*x,m[1]*x,m[2]*y,m[3]*y,m[4],m[5]]},
  rotate(a){
   const [x,y,u,v,tx,ty]=m,s=Math.sin(a),c=Math.cos(a);
   m=[x*c+u*s,y*c+v*s,u*c-x*s,v*c-y*s,tx,ty]
  },
  drawImage(image,x,y,w,h,dx,dy,dw,dh){
   const [left,top]=point(dx,dy),[right,bottom]=point(dx+dw,dy+dh);
   assert(right>left&&bottom>top);
   if(image.width===270){this.patches=(this.patches||0)+1;return}
   if(Math.abs(dw-w)>.0001||Math.abs(dh-h)>.0001){this.edges=(this.edges||0)+1;return}
   this.image=image;this.crop=[x,y,w,h];
   this.sample=(px,py)=>[x+w*(px-left)/(right-left),y+h*(py-top)/(bottom-top)]
  },
  moveTo(x,y){if(y===34){this.centre=point(0,0);this.tip=point(x,y)}}
 },{get:(o,k)=>o[k]??(()=>{})});
 return {width,height,getContext:()=>c,c}
}
const radar=surface(330,330),atlas=surface(1862,1014);
const ctx={sin:Math.sin,cos:Math.cos,pi:Math.PI,Image:class{naturalWidth=1862;naturalHeight=1014},Path2D:class{},
 document:{createElement(){builds++;return {getContext:()=>paper}}},
 $:id=>({radar,atlas})[id],player:{},heading:0,opts:{},landmarks:[],fleet:[],folk:[],visitors:[],
 crownPeople:[],snowFires:[],yards:[],stones:[],enemies:[],saba:null,waypoint:null,objective:()=>null,
 distance:(p,o)=>Math.hypot(p.x-o.x,p.s-o.s),pubDoor:{x:-100,s:71}};
vm.runInNewContext(read('steppe')+'\n'+maps+'\nwideAtlas=true;Object.assign(atlasView,{x:862,s:1040});',ctx);
for(const [x,s] of [[0,0],[190,174],[99,390],[541,493],[1814,1378],[-565,902],[41.9,1452.26],[-1135,2127],[2859,-47]]){
 ctx.player={x,s};
 for(const heading of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
  ctx.heading=heading;ctx.opts.ka=heading===Math.PI;
  atlas.c.labels.length=0;ctx.drawMap(true);
  assert.deepEqual(atlas.c.labels.filter(s=>/^[1-9]$/.test(s)),Array.from('123456789'));
  assert(atlas.c.labels.includes(ctx.opts.ka?'გონიოს ციხე':'Gonio Fortress'));
  const a=atlas.c,r=radar.c,[u,v]=a.sample(...a.centre);
  // Moving and zooming the large map must not move the compass.
  vm.runInNewContext('atlasView.zoom=4;atlasView.x=-555;atlasView.s=800',ctx);
  ctx.drawMap(false);
  vm.runInNewContext('Object.assign(atlasView,{zoom:1,x:862,s:1040})',ctx);
  assert.equal(a.image,r.image);assert(r.crop[2]<161&&r.crop[3]<161);
  const [cx,cy]=r.sample(165,165);
  close(cx,u);close(cy,v);close(u,(x+1136)*1862/3996);close(v,507+(1040-s)*1862/3996);close(r.centre[0],165);close(r.centre[1],165);
  const dir=Math.atan2(r.tip[0]-165,165-r.tip[1]);
  close(Math.cos(dir),Math.cos(heading));close(Math.sin(dir),Math.sin(heading))
 }
}
assert(radar.c.labels.length>0&&radar.c.labels.every(label=>label==='N'),'Only the north indicator belongs on the compass');
assert(!radar.c.patches&&radar.c.edges>0);
assert.equal(builds,0,'Use the same unlabelled source without any patch canvases');
console.info('World map and compass share one illustration and position across headings, zoom, islands and edges');
