const hide=0x492a18,leather=0x321d13,gold=0xd39b46,brass=0x966736,iron=0x494844,black=0x191713,steel=0xb9b9af,cloth=0x901e0e,skin=0xd3975d;
function horse(g){
 let h=group(g),body=group(h,0,1.32,0),legs=[];
 solid(body,primitive.body,hide,0,0,0,.92,.95,2.15);solid(body,primitive.body,0x5d3620,0,.04,.67,.94,.93,.96);
 solid(body,primitive.body,hide,0,.05,-.67,.86,.94,.95);
 let neck=group(body,0,.17,-.75);
 oval(neck,hide,0,.42,-.27,.64,1.44,.66,-.47);
 oval(neck,black,0,.54,-.05,.33,1.26,.27,-.47);
 let face=group(neck,0,.93,-.6);face.rotation.x=.54;
 oval(face,hide,0,0,-.19,.5,.61,.84);oval(face,0x342118,0,-.02,-.55,.4,.36,.38);
 for(let i of [-1,1]){
 cone(face,hide,i*.16,.32,0,.14,.36,.2,.3,0,-.29*i);
 oval(face,black,i*.228,.04,-.23,.09,.09,.11);box(face,leather,i*.21,0,-.29,.046,.065,.61);
 box(body,leather,i*.412,.05,-.05,.055,.7,1.02);box(body,brass,i*.44,.02,-.05,.06,.077,1.04);
 for(let j of [-1,1]){
 let leg=group(body,i*.27,.01,j*.68),shin=group(leg,0,-.64,0);
 oval(leg,hide,0,-.27,0,.36,.89,.49,j*.19);
 taper(shin,0x3c2116,0,-.28,0,.2,.74,.21,-.12*j);
 tube(shin,black,0,-.608,-.042,.248,.2,.28);
 legs.push({leg,shin,phase:(j<0?0:pi)+i*1.18})
 }}
 tube(face,leather,0,0,-.48,.45,.09,.42,pi/2);
 oval(body,leather,0,.38,.1,1.02,.38,1.42);
 oval(body,brass,0,.385,.11,1.04,.318,1.46);
 oval(body,0x2a1910,0,.416,.11,1.036,.297,1.43);
 let tail=group(body,0,.23,1.04);for(let j=-2;j<=2;j++)oval(tail,0x241914+j*0x020201,j*.031,-.55,.135+j*.022,.12,1.36,.19,-.27+j*.044)
 return {h,legs,body,neck,tail}
}
function fighter(hero,boss=false){
 let root=group(world),rig=group(root),hips=group(rig,0,.94,0),chest=group(hips,0,.08,0),head=group(chest,0,.675,0),arms=[],legs=[];
 let metal=hero?0x524631:boss?0x383b46:0x4a5152,edge=hero||boss?gold:0x87887d,coat=hero?cloth:boss?0x482141:0x273740;
 if(boss)rig.scale.setScalar(1.22);
 taper(chest,metal,0,.296,0,.788,.635,.476,pi);
 oval(chest,metal,0,.5,0,.85,.33,.5);
 taper(hips,coat,0,-.084,0,.679,.39,.474);
 tube(hips,leather,0,.077,0,.69,.156,.492);
 box(hips,edge,0,.075,-.263,.18,.128,.04);
 for(let j of [-1,1]){tube(hips,edge,0,.078+j*.069,0,.7,.023,.5);
 for(let i=0;i<4;i++)box(chest,i===1?brass:metal,j*.15,.183+i*.102,-.217,.294,.086,.06,0,j*.22).map=mats.bronze}
 tube(head,black,0,-.026,0,.364,.147,.344).map=mats.mail;tube(head,edge,0,.022,0,.352,.024,.35);
 if(hero)heroHead(head);else{
 solid(head,primitive.head,skin,0,.255,.006,.427,.548,.465);
 oval(head,skin,0,.065,.016,.295,.256,.32)
 oval(head,0x321e15,0,.129,-.187,.37,.156,.27);
 oval(head,0x241b13,0,.106,-.115,.435,.37,.36);
 oval(head,0x211811,0,.012,-.205,.335,.429,.231,-.2)
 for(let l=-3;l<=3;l++){
 let j=Math.abs(l);oval(head,0x23180e+j*0x010101,l*.04,-.006+j*.017,-.24,.087,.435-j*.055,.16,.16,0,l*.08);
 }
 for(let i of [-1,1])oval(head,0x23150e,i*.077,.168,-.276,.21,.067,.099,0,i*.25,-i*.26)
 oval(head,skin,0,.229,-.235,.065,.139,.088,.19)
 oval(head,skin,0,.191,-.267,.083,.048,.061)
 for(let i of [-1,1]){
 oval(head,skin,i*.229,.215,0,.071,.122,.081);
 box(head,black,i*.095,.299,-.21,.142,.033,.048,0,-.21*i,.16*i)
 oval(head,0xf4dbad,i*.088,.26,-.222,.093,.034,.021)
 oval(head,0x281605,i*.086,.259,-.235,.032,.031,.019)
 }
 }
 if(!hero){
 oval(head,metal,0,.339,.01,.524,.502,.539);tube(head,edge,0,.304,0,.543,.057,.55);box(head,metal,0,.214,-.28,.06,.2,.052)
 if(boss){cone(head,gold,0,.627,0,.197,.34,.184);oval(head,cloth,0,.731,.16,.17,.286,.51,-.52)}
 }
 for(let i of [-1,1]){
 let upper=group(hips,i*.153,-.04,0),knee=group(upper,0,-.428,0);
 oval(upper,0x362d24,0,-.214,0,.295,.58,.302);
 oval(knee,metal,0,-.014,-.08,.25,.216,.216);
 taper(knee,leather,0,-.19,0,.254,.426,.253,pi);
 for(let q of [0,.1,.33])tube(knee,q===0?metal:brass,0,-q-.045,0,.26,.05,.282);
 oval(knee,0x211c19,0,-.375,-.077,.262,.184,.431);
 legs.push({upper,knee,i})
 let arm=group(chest,i*.374,.527,0),elbow=group(arm,0,-.33,0),hand=group(elbow,0,-.335,0);
 oval(arm,iron,0,-.148,0,.252,.424,.292).map=mats.mail;
 for(let l=0;l<3;l++){
 let u=l*.067;
 oval(arm,edge,0,-.083+u,0,.355+l*.023,.168,.421);
 let plate=oval(arm,metal,0,-.065+u,0,.362+l*.027,.181,.426)
 if(l===2)plate.map=mats.mail
 }
 for(let j=-1;j<=1;j++)oval(arm,edge,i*.16,-.043,j*.095,.058,.048,.054);
 taper(elbow,leather,0,-.137,0,.222,.35,.22,pi);
 for(let j of [0,.21])tube(elbow,brass,0,-j-.047,0,.229-j*.12,.061,.226);
 oval(hand,0x39291c,0,0,0,.176,.198,.204);
 for(let row=0;row<4;row++)oval(hand,0x503621,.047*i,.061-row*.041,-.048,.086,.052,.143);
 arms.push({arm,elbow,hand,i})
 if(i>0){
 let blade=group(hand);tube(blade,brass,0,0,0,.064,.46,.064);
 oval(blade,gold,0,-.22,0,.09,.12,.09);
 box(blade,edge,0,.13,0,.072,.062,.404);
 box(blade,steel,0,.742,0,.047,1.19,.103);
 box(blade,0xe3e5da,0,.742,-.043,.047,1.19,.027);
 cone(blade,steel,0,1.407,0,.093,.189,.145);
 }else if(!hero){
 let shield=group(hand,0,0,-.065);
 for(let j=0;j<3;j++)tube(shield,[edge,0x412621,metal][j],0,0,-j*.035,[.875,.8,.302][j],.098,[.875,.8,.302][j],pi/2)
 for(let l=0;l<4;l++)box(shield,edge,0,0,-.086,.032,.758,.025,0,0,l*pi/4)
 }}
 let folds=null;
 if(hero||boss){
 oval(chest,coat,0,.564,.149,.947,.187,.423);
 folds=makeMantle(chest,boss);
 for(let i of [-1,1]){
 oval(chest,gold,i*.321,.565,.31,.091,.083,.056)
 oval(chest,brass,i*.321,.565,.333,.064,.06,.023)
 oval(chest,0x802518,i*.321,.565,.344,.036,.036,.022)
 }
 for(let l=-6;l<=6;l++){
 let u=l/6;
 oval(chest,l%2?brass:gold,.31*u,.511+u*u*.06,.39-.117*u*u,.056,.031,.033)
 }
 }
 let warn=group(root,0,boss?3.09:2.61,0);let marker=box(warn,0xff611a,0,0,0,.214,.214,.09,0,0,.785);marker.lit=true;warn.visible=false;
 return {root,rig,hips,chest,head,arms,legs,folds,hero,boss,mount:hero?horse(root):null,warn,phase:0,angle:hero?0:pi,attack:0,hurt:0,wind:0,guard:false,dodge:0,speed:0,fall:0}
}
function pose(a,dt,time){
 let riding=a.mounted,run=Math.min(1,a.speed/4),ph=a.phase+=dt*a.speed*(riding?1.09:2.48),step=sin(ph)*run,up=Math.abs(cos(ph))*run,sw=a.attack>0?sin(pi*clamp(1-a.attack/.49,0,1)):0;
 a.root.position.set(a.x,0,-a.s);a.root.rotation.y=a.angle;
 a.rig.rotation.x=a.fall*-1.52;
 if(a.mount){
 let m=a.mount;m.h.visible=!!riding;
 if(riding){m.body.position.y=1.32+.105*up;m.neck.rotation.x=.072*step+.03*sin(3*time);m.tail.rotation.z=.138*sin(time*4)+step*.18;
 for(let l of m.legs){l.leg.rotation.x=sin(ph+l.phase)*.72*run;l.shin.rotation.x=-Math.max(0,cos(ph+l.phase))*.83*run}}
 }
 let roll=a.dodge>0&&!riding?pi*2*a.dodge/.42:0;
 a.hips.position.y=(riding?1.93:.94)+up*(riding?.127:.061)+.01*sin(time*3)-.32*sin(roll*.5);
 a.hips.rotation.x=roll;
 a.chest.rotation.x=-.13*run+.19*Math.min(1,a.hurt*6)-.12*sw;
 a.chest.rotation.y=-step*.12+sw*1.42-(a.wind>0?.46:0);
 a.head.rotation.y=-a.chest.rotation.y*.6;
 for(let {upper,knee,i} of a.legs){
 upper.rotation.x=riding?.94:step*i*.73;upper.rotation.z=riding?i*.95:i*.08;knee.rotation.x=riding?-1.21:-Math.max(0,-cos(ph)*i)*run*1.17;knee.rotation.z=riding?-i*.65:0
 }
 for(let {arm,elbow,hand,i} of a.arms){
 arm.rotation.z=i*.226;arm.rotation.x=riding?.54:-step*i*.49;
 elbow.rotation.x=.42+run*.36;hand.rotation.set(-1.22,0,-1.12);
 if(i===1){
 arm.rotation.z=.31+.62*sw;arm.rotation.x=.23+sw*.91+(a.wind>0?2.28:0)+(a.guard?.94:0);
 elbow.rotation.x=.36+.37*sw;
 hand.rotation.z=a.guard?.94:a.wind>0?-.14:-1.29+sw*.49;hand.rotation.x=a.guard?-.33:(riding?-2.17:-1.74)+sw*.17
 }else if(!a.hero||a.guard){arm.rotation.x=a.guard?1.23:.52;elbow.rotation.x=.66;hand.rotation.x=-arm.rotation.x-elbow.rotation.x;hand.rotation.z=0}
 }
 if(a.folds)drape(a.folds,riding,time,run,step);
 a.warn.visible=a.wind>0;a.warn.rotation.y=-a.angle;
}
