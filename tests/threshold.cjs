const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const base=fs.readFileSync(__dirname+'/guardian.cjs','utf8')
const boot=base.slice(base.indexOf('process.chdir'),base.indexOf("const kinShots="))+
 base.slice(base.indexOf('paintInn=(t,dt)'),base.indexOf('opts.sound=opts.music=true;opts.dub=0;story(0)'))
const launch=fs.readFileSync(__dirname+'/../dist/campaign.js','utf8').split('   const p=iron?')[1].split('\n  };')[0]
const main=String.raw`
let trees=[],orbit=0,angleLast;
drawTree=a=>trees.push(a);
frameWorld=(x,s,yaw,d,b,y,h)=>{
 U=cos(yaw);V=sin(yaw);viewX=x-d*V+b*U;viewS=s-d*U-b*V;
 cam={hz:H*h,y:floorLevel(x,s)+y};
 if(testIndex>=118&&testIndex<=121){
  if(angleLast!=null){assert(Math.abs(yaw-angleLast)<.55);orbit+=yaw-angleLast}
  angleLast=yaw
 }
}
characterPass=(cast,dt)=>cast.forEach(a=>animateFigure(a,dt))
let testIndex=0
story(0);finish();
globalThis.timeManager={setTime(){},update(){}};
for(const storyVisit of ['iron','mzia','hollow']){
 const iron=storyVisit==='iron',street=storyVisit==='hollow'
 const p=iron?${launch}
 if(street)assert(pointOpen(player.x,player.s,.4)&&riverfolk.deck(player.x,player.s)!=null)
 else {assert.equal(c.cueIndex,iron?118:233);if(iron)assert(player.guardian.body)}
 finish()
}
mode='story'
const qv={river:{boot:2},step:'seal',body:{x:4,s:388,angle:pi}}
const areaTest={bridge:{x:0,s:58},cross:{x:0,s:377},hollow:qv.body,shepherd:{x:0,s:36},posts:[]}
for(const width of [960,1280,1680]){
 W=width;H=720;F=.985*H;pixels=new Uint32Array(W*H);depth=new Float32Array(W*H);
 orbit=0;angleLast=undefined
 for(const i of [118,119,120,121,233,234,235,236,237,339,238,239,240,241,242,362,363,364,365,244,367,300,301,302,407,408,470]){
  testIndex=i
  const a={i,kind:i>200?'river':'field',time:0,total:0,u:0,mark:0,mouth:0}
  guardianFilm.cue(a)
  for(let j=0;j<=12;j++){
   trees=[];a.u=j/12;a.time=a.u*3;a.total=(i-118)*3+a.time;
   guardianFilm.frame(a,.016,areaTest,qv)
   const origin=new T.Vector3(viewX,cam.y,-viewS);
   let role=i<200||riverLines[i-200]?.[0]==='EDISEU'?'ediseu':'Riverfolk · herbalist'
   const actor=trees.find(o=>o.name===role);assert(actor,'absent '+role+' '+i);
   const head=actor.getObjectByName('Head'),target=head.getWorldPosition(new T.Vector3());
   target.y+=role==='ediseu'?.05:.15;
   const delta=target.clone().sub(origin),d=delta.x*V-delta.z*U,px=.5+F*(delta.x*U+delta.z*V)/d/W,py=(cam.hz-F*delta.y/d)/H;
   if(i===234||i===120)assert(py>.235&&py<.51,'headroom '+py)
   assert(d>0&&px>.08&&px<.92&&py>.125&&py<.78,'crop '+[i,W,j,px,py])
   if(i>200){
    const ray=new T.Raycaster(origin,delta.clone().normalize(),.04,delta.length()-.09);
    const hits=ray.intersectObjects(trees.filter(o=>o!==actor),true);
    assert(!hits.length,'obstruction '+[i,W,j,hits[0]?.object.name]);
   }
  }
 }
 assert(Math.abs(orbit-2*pi)<.001)
}
console.log('Seal orbit and unobstructed close-ups passed')
}
})()
`
eval(boot+main+'\x60,ctx).catch(e=>{console.error(e);process.exitCode=1})')
