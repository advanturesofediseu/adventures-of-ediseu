const viewForaging0={};
// Orchard coordinates and node IDs are deterministic across checkpoint reloads.
// This generator never advances the campaign's random stream.
const forageRules={reach:3,near:1.85,aim:.8,maxFruit:3};
function orchardBranch(i){
  const a=i*Math.PI/2+.38;
  return {x:Math.cos(a)*1.14,s:Math.sin(a)*1.14,y:1.55+i*.16};
}
function createForaging(){
  const nodes=new Map(),plots=[],models=new Map();
  const roadside={pear:0,pomegranate:0};
  let state=325161;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  function place(id,item,x,s,starter=false){
    const tree=item!=='redTulip',r=tree?1.9:.65;
    if(!starter&&(roadDistance(x,s)<3.4||fortWeight(x,s)>.2||mireDepth(x,s)>-2||
      Math.abs(x-riverX(s))<13||shadeForest(s)>.7&&Math.abs(x-pathX(s))<32))return;
    if(!clearPoint(x,s,r,obstaclesNear(x,s,r+1)))return;
    const y=rootHeights?rootLevel(x,s):altitude(x,s);
    if(Math.abs(altitude(x+1,s)-y)>.5||Math.abs(altitude(x,s+1)-y)>.5)return;
    // Keep two of every three suitable sites per species. Each trio now
    // yields 3 + 3 + 0 instead of 4 + 4 + 4. The starter trees each yield two.
    if(tree&&!starter&&++roadside[item]%3===0)return;
    const count=tree?(starter?2:forageRules.maxFruit):1;
    const plot={x,s,y,tree,item,fruit:[]};
    plots.push(plot);
    if(tree){
      const key=bin(x,s);
      if(!buckets.has(key))buckets.set(key,[]);
      buckets.get(key).push({x,s,y,j:1,h:4,hit:.21});
    }
    for(let i=0;i<count;i++){
      const b=tree?orchardBranch(i):{x:0,s:0,y:0};
      const node={id:id+'-'+i,item,x:x+b.x,s:s+b.s,y:y+b.y};
      nodes.set(node.id,node);
      plot.fruit.push(node);
    }
  }
  // Fixed node IDs preserve cooldowns and the orchard's random stream.
  for(const [i,x,s] of [[0,-191,846],[1,-197.7,853],[2,-194.6,877],[3,-186.7,909],[4,-165,884]])
    place('alpine'+i,'redTulip',x,s,true);
  place('verge','redTulip',-1.27,1.2,true);
  place('west','pear',-2.15,4,true);
  place('east','pomegranate',7.45,5,true);
  for(const [i,route] of [pathX,western,eastern,coastalRoad].entries()){
    for(let j=0;j<58;j++){
      const s=13+j*11.5+random()*4,side=random()<.5?-1:1;
      place('road'+i+'-'+j,j%3===0?'pomegranate':j%3===1?'pear':'redTulip',route(s)+side*(4.35+random()*4),s);
    }
  }
  for(let i=0;i<360;i++){
    const s=-25+random()*692,x=-285+random()*545;
    if(shadeForest(s)>.55)continue;
    place('field'+i,'redTulip',x,s);
  }
  // Some original groves now fail the clearance checks. Replace
  // only the shortfall on clear verges, after assigning all old tree IDs.
  for(const [item,limit] of [['pear',68],['pomegranate',62]]){
    let total=plots.reduce((n,a)=>n+(a.item===item?a.fruit.length:0),0);
    for(let j=0;j<40&&total+3<=limit;j++){
      const s=608+j*1.85,x=western(s)+(j%2?-1:1)*(6.9+2*cos(j));
      const n=nodes.size;
      place('upland-'+item+j,item,x,s);
      total+=nodes.size-n
    }
  }
  function target(p,yaw,bag){
    let best=null,score=Infinity;
    for(const plot of plots){
      if(Math.abs(p.x-plot.x)>forageRules.reach+1.2||Math.abs(p.s-plot.s)>forageRules.reach+1.2)continue;
      for(const n of plot.fruit){
        if(bag.cooldowns.has(n.id))continue;
        const d=distance(n,p);
        if(d>forageRules.reach)continue;
        const dot=((n.x-p.x)*sin(yaw)+(n.s-p.s)*cos(yaw))/Math.max(.001,d);
        if(d>forageRules.near&&dot<forageRules.aim)continue;
        const rank=d-.6*dot;
        if(rank<score&&freeLine(p,n,.04)){best=n;score=rank}
      }
    }
    return best;
  }
  function render(id,o){
    if(!models.has(id))models.set(id,bakeScenery(forageMesh(id)));
    const g=models.get(id);
    g.position.set(o.x,o.y,-o.s);
    g.updateMatrixWorld();
    drawTree(g);
  }
  function draw(bag){
    const software=typeof gpu==='undefined'||!gpu;
    const detailRange=software?16:31;
    for(const p of plots){
      const far=p.tree?100:36;
      if(Math.abs(viewX-p.x)>far||Math.abs(viewS-p.s)>far)continue;
      const q=locationOf(p,viewForaging0);
      if(q.s< -2||q.s>far||Math.abs(q.x)>q.s*W/(2*F)+3)continue;
      const distant=q.s>detailRange;
      if(p.tree)render(p.item+(distant?'TreeFar':'Tree'),p);
      if(q.s<38)for(const n of p.fruit)if(!bag.cooldowns.has(n.id))render(n.item+(distant?'Far':''),n);
    }
  }
  return {nodes,target,draw};
}
function forageMesh(id){
  const g=joint(null,id),leaf=paint(0x789637);
  if(id.endsWith('Far')){
    // Only the silhouettes of the fruit and crown are visible at range.
    if(id.endsWith('TreeFar')){
      rod(g,'Trunk',bark3,[0,-.38,0],[0,3,0],.2,.06,5);
      const mat=ink('grove',565,113,665,208,0,id.startsWith('pear')?0x98ad57:0x789d52);
      for(let i=0;i<6;i++)oval3(g,'Crown',mat,cos(i*2.4)*.94,2.68+i*.19,sin(i*2.4)*.94,1.15,.85,1.15,6,4);
    }else if(id==='redTulipFar'){
      rod(g,'Leaves',leaf,[0,-.1,0],[0,.48,0],.09,.04,4);
      oval3(g,'Petals',paint(0xe02222),0,.52,0,.21,.16,.13,5,4);
    }else oval3(g,'Fruit',paint(id==='pearFar'?0xffcd36:0xeb2537),0,0,0,.14,.16,.14,5,4);
  }else if(id.endsWith('Tree')){
    const pear=id==='pearTree';
    const foliage=ink('grove',565,113,665,208,0,pear?0x98ad57:0x789d52);
    sweepTree(g,'Bole',bark3,[[0,-.38,0],[-.07,.9,0],[.06,1.7,0],[-.14,3.3,.05]],[.24,.15,.12,.04],8);
    for(let i=0;i<12;i++){
      const a=i*2.4,b=i<4?orchardBranch(i):{x:cos(a)*(.66+i%2*.37),s:sin(a)*.91,y:2.05+i*.10};
      const x=b.x,z=-b.s,y=b.y+.32;
      sweepTree(g,'Bough',bark3,[[0,y-.81,0],[x*.54,y-.18,z*.48],[x,y,z],[x*1.28,y+.38,z*1.25]],[.08,.061,.036,.01],6);
      for(let k=0;k<3;k++){
        const u=x+.39*cos(a+k*2),v=z+.39*sin(a+k*2);
        oval3(g,'Foliage',foliage,u,y+.49+.18*k,v,.67,.44,.59,8,5,(p,t,j)=>{
          const m=1+.21*sin(t*5+j*2+i)+.12*cos(t*7-j);
          p[0]=u+(p[0]-u)*m;p[2]=v+(p[2]-v)*m
        });
      }
    }
  }else if(id==='redTulip'){
    for(let i=-1;i<=1;i++){
      const x=.16*i,y=.62-.12*Math.abs(i),z=.11*i*i;
      rod(g,'Stem',leaf,[x*.5,-.12,z],[x,y,z],.018,.012,5);
      for(const d of [-1,1]){
        sweepTree(g,'Leaf',leaf,[[x*.5,0,z],[x+d*.08,.15,z+d*.04],[x+d*.15,.31,z+d*.12],[x+d*.24,.41,z+d*.15]],[.014,.042,.024,.001],6);
      }
      for(let k=0;k<5;k++){
        const a=k*2*pi/5;
        oval3(g,'Petal',paint(k%2?0xff3923:0xcb0c21,.22),x+.05*cos(a),y,z+.05*sin(a),.055,.12,.055,8,7);
      }
    }
  }else{
    rod(g,'Stem',bark3,[0,.09,0],[0,.34,0],.013,.019,5);
    oval3(g,'Leaf',leaf,.08,.2,0,.11,.024,.05,7,4);
    if(id==='pear'){
      form(g,'Pear',paint(0xffcd36,.34),[[.167,.008,.008],[.14,.061,.061],[.047,.082,.082],[-.04,.136,.136],[-.12,.116,.116],[-.16,.06,.06],[-.156,.001,.001]],12);
    }else{
      oval3(g,'Pomegranate',paint(0xeb2537,.5),0,0,0,.157,.15,.157);
      for(let i=0;i<5;i++)rod(g,'Calyx',paint(0xb43219),[0,-.12,0],[cos(i*1.257)*.056,-.2,sin(i*1.257)*.056],.026,.005,4);
    }
  }
  return g;
}
