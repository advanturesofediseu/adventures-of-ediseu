// Chart artwork is drawn once into the game's full resolution parchment.
// The compass and close zoom replace the settlement vignette with surveyed
// footprints so the narrow boardwalks remain legible while travelling.
const riverfolkMap=(()=>{
 const {X,S,center,trail}=riverfolk;
 const px=x=>95+(X+x+1136)*1862/3996,py=s=>218+(2128-S-s)*1012/2176;
 function chart(c,{line,wash,icon}){
  let seed=3067;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  c.save();c.beginPath();
  c.moveTo(1048,713);
  for(let x=1050;x<1360;x+=5)c.lineTo(x,716+3*Math.sin(.134*x)+5*rnd());
  c.lineTo(1359,718);c.lineTo(1359,1228);c.lineTo(1048,1228);
  for(let y=1228;y>710;y-=9)c.lineTo(1047+rnd()*16,y);
  c.closePath();c.clip();
  const g=c.createLinearGradient(0,708,0,1229);
  for(const [stop,color] of [[0,'#e0b870'],[.095,'#b19a5c'],[.28,'#74794a'],[.56,'#626b40'],[.85,'#929653'],[1,'#777b42']])g.addColorStop(stop,color);
  c.fillStyle=g;c.fillRect(1043,708,322,521);
  for(let i=0;i<970;i++){
   wash(1044+rnd()*322,713+rnd()*530,8+43*rnd(),6+21*rnd(),['#f8df8a4d','#162c2054','#e4bc6033','#4b512655'][i%4])
  }
  for(let i=0;i<17500;i++){
   c.fillStyle=i%2?'#f5efae19':'#251c1323';
   c.fillRect(1043+rnd()*320,710+rnd()*521,.32+rnd()*1.28,.78)
  }
  function crest(){
   wash(0,0,43,12,'#373c217f');
   line('M-31 6L-19 -3L-16 -2L-5 -13L1 -18L8 -11L12 -10L20 -1L26 1L34 6L7 2Z','#50462d',.83,'#9b8a57');
   line('M1 -18L6 -7L8 -8L14 1L21 3L10 -2L5 -2Z','#645536',.54,'#645837');
   line('M1 -17L-2 -9L-5 -9L-8 -5L-11 -5L-19 2M-3 -4L-9 1','#efce88',1);
   for(let k=0;k<9;k++)line('M'+(3+k*1.84)+' '+(-11+k*1.48)+'l3 4','#3e382488',.49)
  }
  for(let x=1044;x<1360;x+=14)wash(x,718,36,27,'#efc375bc');
  for(let i=0;i<38;i++){
   const x=1052+rnd()*320,y=754+Math.sin(x*.054)*21+rnd()*40;
   icon(x,y,.54+rnd()*.71,crest)
  }
  for(let i=0;i<30;i++)icon(i%2?1068+rnd()*53:1316+rnd()*50,811+397*rnd(),.51+rnd()*.79,crest);
  const tree=()=>{
   wash(1,0,8,3,'#121a14ba');
   line('M0 0V-4','#322916',1.3);
   line('M-5 -4Q-8 -7 -4 -9Q-2 -14 2 -11Q6 -11 5 -8Q9 -4 4 -3L1 -4Q0 -2 -5 -4Z','#263521',.74,'#4e612c');
   line('M-5 -7Q-4 -10 -2 -9Q-2 -12 2 -10M0 -7L3 -8','#a1a55d',.87);
   line('M-3 -5L1 -6L3 -4L5 -6','#2c3c22',.73)
  };
  // Woodland comes in clusters, leaving lighter meadows along both banks.
  for(let i=0;i<115;i++){
   const x=1056+rnd()*305,y=794+rnd()*425;
   if(Math.abs(x-px(center((218-y)*2176/1012+2128-S)))<15)continue;
   wash(x,y,39,28,'#192d186e');
   for(let j=0;j<11;j++)icon(x+42*rnd()-21,y+j*2.55-13,.42+rnd()*.77,tree)
  }
  let d='';
  for(let s=450;s>=-450;s-=3){
   const x=px(center(s)),y=py(s);
   d+=(d?'L':'M')+x+' '+y;
   if(!(s%15))wash(x,y,22,14,'#a4b98976')
  }
  for(const [ink,size] of [['#282c2399',11],['#3c3e2d',8.6],['#417376',6.6],['#6c9990',3.2],['#b6c8a8',.64]])line(d,ink,size);
  for(const s of [-449,449]){
   wash(px(center(s)),py(s),18,11,'#346468bc');
   icon(px(center(s)),py(s),1,()=>line('M-8 3Q-15 0 -7 -4L-1 -4Q6 -8 9 -3Q15 0 5 3L0 2Z','#383825',.84,'#527f79'))
  }
  let road='M1034 981';
  for(let x=-312;x<=-12;x+=4)road+='L'+px(x)+' '+py(trail(x));
  line(road,'#594126',4);line(road,'#d8b575',2.26);
  c.restore()
 }
 function house(c,x,s,k){
  c.save();c.translate(x,s);c.scale(k,-k);
  c.lineJoin='round';
  function stroke(d,color,fill,w=1.23){
   const p=new Path2D(d);c.strokeStyle=color;c.lineWidth=w;
   if(fill){c.fillStyle=fill;c.fill(p)}c.stroke(p)
  }
  stroke('M-12 0L-12 -8L-4 -14L11 -8L11 -1L-3 3Z','#322716','#b29462');
  stroke('M-14 -8L-4 -16L6 -7L-4 -11L-12 -5Z','#3e321c','#dbc58e');
  stroke('M-4 -16L8 -18L15 -10L5 -7Z','#393321','#6e803f');
  stroke('M-1 -15L7 -16L12 -11','#b3b566',null,1.55);
  stroke('M-7 1V-5H-3V2M2 -7V1M6 -6V0','#382919','#5a4026');
  stroke('M7 -4L10 -5','#ffd578',null,2);c.restore()
 }
 function label(c,o,zoom){
  c.save();c.translate(o.x,o.s);c.scale(1/zoom,1/zoom);
  if(zoom<3){
   c.save();c.scale(1.83,1.83);
   c.fillStyle='#362c1d77';c.beginPath();c.ellipse(0,11,49,14,0,0,7);c.fill();
   house(c,-19,24,.88);house(c,3,30,1);house(c,22,15,1.03);house(c,-8,10,1.25);c.restore()
  }
  c.beginPath();c.arc(0,0,6,0,7);c.fillStyle='#ffda85';c.fill();c.strokeStyle='#4a2d18';c.lineWidth=2;c.stroke();
  c.scale(1,-1);c.textAlign='center';c.font='bold 49px Kartuli,Georgia,serif';c.lineWidth=7;c.strokeStyle='#302416';c.lineJoin='round';c.fillStyle='#ffe4a3';
  const word=L(o.en,o.ka),y=zoom<3?58:69;
  c.strokeText(word,0,y,486);c.fillText(word,0,y,486);c.restore()
 }
 function detail(c,p){
  if(p&&(Math.abs(p.x-X)>202||Math.abs(p.s-S)>213))return;
  c.save();c.translate(X,S);c.lineCap='round';
  c.beginPath();c.moveTo(-1,-36);c.quadraticCurveTo(-13,-17,-10,11);
  c.strokeStyle='#46787f';c.lineWidth=6;c.stroke();
  for(const [color,pad] of [['#332011',1.42],['#e7bc7e',0]]){
   for(const a of riverfolk.routes){
    if(a.kind==='shed')continue;
    c.beginPath();c.moveTo(a.x,a.s);c.lineTo(a.a,a.b);
    c.strokeStyle=color;c.lineWidth=a.w*2+pad;c.stroke()
   }
  }
  c.fillStyle="#6c5946";for(const [x,s,r,t] of riverfolk.terraces)c.fillRect(x,s,r-x,t-s);
  for(const s of [-2,7])for(const x of [-36,-31,-26,-21]){
   c.fillStyle=s<0?'#69523c':'#555845';c.fillRect(x-1.7,s-1,3.4,2)
  }
  for(const [x,s,,rot] of [...riverfolk.homes,riverfolk.shop,...riverfolk.buildings]){
   c.save();c.translate(x,s);c.rotate(rot);c.strokeStyle='#352412';c.lineWidth=1;
   c.fillStyle='#9d8163';c.fillRect(-4,-3,8,6);c.strokeRect(-4,-3,8,6);
   c.fillStyle='#5a513e';c.fillRect(-4,0,8,2.7);c.restore()
  }
  c.restore()
 }
 function notices(c,player,zoom){
  if(zoom<3)return;
  const q=player?.hollow;
  c.save();
  const river=player?.guardian?.river;
  if(river?.metGoga&&typeof riverTales!=='undefined'){
   for(const a of riverTales.entries(river)){
    c.fillStyle=a.n?'#92f3ea':'#95d5d8';c.strokeStyle='#173030';c.lineWidth=2/zoom;
    const k=5/zoom;c.fillRect(a.p.x-k,a.p.s-k,2*k,2*k);c.strokeRect(a.p.x-k,a.p.s-k,2*k,2*k)
   }
   if(riverTales.done(river,0)){
    c.beginPath();c.moveTo(X-18,S+12);c.lineTo(X-4,S+4);c.strokeStyle='#b4eadf';c.lineWidth=4/zoom;c.stroke()
   }
  }
  for(const j of riverfolk.jobs){
   if(q?.done&j.bit)continue;
   const active=q?.active&j.bit,p=active&&!(q?.taken&j.bit)?j.goal:j.start;
   c.fillStyle=active?'#99ffed':'#ffe196';c.strokeStyle='#392313';c.lineWidth=2.1/zoom;
   c.beginPath();c.arc(p.x,p.s,(active?7:4.5)/zoom,0,7);c.fill();c.stroke()
  }
  c.restore()
 }
 return {notices,chart,detail,label}
})();
