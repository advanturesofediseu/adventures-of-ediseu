require('./creature-scene.cjs')(`
{
 start({region:2,camp:14,x:850,s:500,hp:100,mounted:false,heading:0,potions:4,found:[]});
 action('KeyZ');
 const p=player,e=p.eagle;assert.ok(e.phoenix&&(!saba?.eagle||!saba.eagle.phoenix));
 const step=(seconds,input,hz=120)=>{
  keys=input;
  for(let i=0;i<Math.round(seconds*hz)&&p.eagle;i++)eagleTick(p,1/hz)
 };
 const realDraw=drawTree;let checks=0;
 drawTree=root=>root.traverse(o=>{
  if(o===root&&o.name==='Three-tailed phoenix'){
   const m=o.matrixWorld.elements;
   assert.ok(m[8]*sin(e.yaw)-m[10]*cos(e.yaw)>0,'Beak must point along the flight bearing')
  }
  assert.ok(o.matrixWorld.elements.every(Number.isFinite));
  if(o.isMesh){assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));checks++}
 });
 step(5.6,{});assert.equal(e.form,'Idle_Hover');drawEagle(p);
 assert.ok(e.pitch<-.17&&e.pitch>-.27);
 const origin={x:p.x,s:p.s};
 step(.55,{KeyS:true});assert.ok(p.s<origin.s-1);
 step(.65,{KeyA:true});assert.ok(p.x<origin.x-1);
 step(.95,{Space:true});assert.equal(e.form,'Hover_Up');assert.ok(e.climb>14.8);
 p.x=92;p.s=1001;e.y=60;
 step(.8,{Space:true});assert.equal(e.thermal,1);assert.ok(Math.abs(e.climb-19.5)<.08);
 p.x=2120;p.s=1600;e.y=eagleFloor(p.x,p.s)+78;
 step(.8,{ControlLeft:true});assert.equal(e.form,'Hover_Down');assert.ok(e.climb< -12);
 step(1.9,{KeyW:true,Space:true}); assert.ok(e.forward>25.9);
 step(.3,{});assert.ok(Math.abs(e.forward/e.climb+5)<.001);
 step(.8,{KeyW:true,KeyD:true});assert.equal(e.form,'Bank_Right');assert.ok(e.bank>.95);
 step(1.56,{ShiftLeft:true,KeyW:true});assert.equal(e.form,'Sprint_Boost_Flame');
 assert.ok(Math.abs(e.forward-65)<.1&&e.jet>.98);drawEagle(p);
 action('KeyE');step(.36,{ShiftLeft:true});assert.ok(Math.abs(e.roll)>2.85);
 assert.equal(e.form,'Elemental_Roll_Dodge');drawEagle(p);
 step(.6,{KeyW:true});assert.equal(e.roll,0);
 step(.5,{KeyX:true});assert.equal(e.form,'Dive_Swept');assert.ok(e.climb< -20&&e.pitch>.79);drawEagle(p);
 step(.08,{});assert.ok(e.shock&&e.flare>.8);
 step(1.1,{KeyS:true});assert.ok(e.forward<.1&&e.brake>.9);
 assert.ok(e.chains[2].nodes.at(-1).x>2.3);
 const alt=e.y;
 step(5,{KeyX:true});assert.ok(e.height>=3.19&&e.y<alt&&!e.diving);
 drawEagle(p);assert.ok(checks>65);drawTree=realDraw;
 p.x=origin.x;p.s=origin.s;e.y=eagleFloor(p.x,p.s)+94;
 action('KeyZ');assert.equal(e.stage,'land');step(.1,{});assert.ok(e.height>91);
 step(4.3,{});assert.equal(e.stage,'release');step(.37,{});assert.ok(!p.eagle&&!saba?.eagle);
 action('KeyH');assert.ok(p.eagle&&!p.eagle.phoenix);
 console.info('Phoenix ascent, boost, banking, 1:5 glide, dive, auto-flare, roll, thermal, landing and eagle passed')
}
`)
