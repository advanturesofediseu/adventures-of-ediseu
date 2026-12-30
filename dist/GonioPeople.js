// Three residents of Gonio. All three use townStep's path finding, avoidance,
// gaze, speech gestures and the normal interaction radius.
function addGonioPeople(){
 const residents=[
  ['Ilarion','ილარიონი','Priest','მღვდელი',-332,101,.986,
   'Every evening I light a candle for each boat still out at sea. This morning three were still burning.',
   'საღამოობით ზღვაში დარჩენილი ყოველი ნავისთვის თითო სანთელს ვანთებ. დღეს დილით სამი სანთელი ისევ ენთო.',
   [[0,0],[4,1],[4,-3],[0,-2]]],
  ['Bichia','ბიჩია','Coppersmith','მესპილენძე',-336,95,.621,
   'Hear that rattle? Your buckle’s loose. Come by my stall before you ride out.',
   'ეს ჩხარუნი გესმის? ბალთა მოგრყევია. სანამ გზას დაადგები, ჩემს დახლთან გამოიარე.',
   [[0,0],[-1,2],[2,2],[2,0]]],
  ['Avtandil','ავთანდილი','Wine merchant','ღვინით მოვაჭრე',-342,100,.934,
   'A boatman paid me with a silver coin yesterday. Still had river mud in the grooves.',
   'გუშინ ერთმა მენავემ ვერცხლის მონეტით გადამიხადა. ღარებში ჯერ კიდევ მდინარის შლამი ჰქონდა ჩარჩენილი.',
   [[0,0],[-2,2],[1,2],[2,-1]]]
 ];
 residents.forEach(([name,ka,role,roleKa,x,s,scale,en,lineKa,tour],gonioId)=>{
  if(folk.some(a=>a.gonioId===gonioId))return;
  const p=safeSpot({x,s},.65,8);
  if(!p)return;
  folk.push({...actor(name),...p,gonioId,ka,role,roleKa,en,lineKa,tour,scale,civilian:true,placed:true,
   homeX:p.x,homeS:p.s,index:0,variant:[4,0,8][gonioId],pause:4+gonioId,angle:pi,speech:null})
 })
}

function gonioRig(a){
 const id=a.gonioId,priest=id===0,smith=id===1;
 const wool=tint=>ink('ksani-cast',932,1350,1108,1783,.018,tint);
 const tone=[0xc48b6d,0xb27b57,0xc7916a][id],robe=[0x211d22,0x983e2a,0x553629][id];
 const flesh=ink('ksani-cast',775,1594,922,1776,.024,tone),worn=paint([0x854e39,0x865034,0x965b3d][id]);
 const hair=ink('ksani-cast',771,1346,921,1565,.04,[0x30211f,0x43342a,0x2a2222][id]);
 const cloth=wool(robe),olive=wool(0x727147),edge=wool(0xa19468);
 // Keep native joints, stride length and IK. A short walking skeleton with
 // a broad trunk, full-size head, boots and hands gives the smith his build.
 const r=villagerRig({portrait:0,name:a.name,tint:robe}),t=r.torso;
 for(const part of [...t.children])if(!r.arms.some(b=>part===b.shoulder))t.remove(part);
 delete r.portrait;
 const head=r.head=joint(t,'Face',0,.539,.004);
 t.scale.set(priest?1.065:smith?1.44:1.11,smith?1.09:1,smith?1.44:1.04);
 head.scale.set(smith?1.09:.984,smith?1.39:1,smith?1.06:1);
 for(const {hip,ankle} of r.legs){
  if(smith){hip.position.x*=1.32;hip.scale.set(1.32,1,1.29);ankle.scale.x=1.1}
 }
 for(const {shoulder,elbow,hand} of r.arms){
  if(smith){shoulder.position.x*=1.058;hand.scale.y=1.21}
  for(const digit of hand.children)digit.userData.ink=flesh;
  if(!smith)form(elbow,'Wide cuff',cloth,[[.041,.074,.079],[-.105,.082,.085],[-.238,.083,.087],[-.269,.093,.1]],14)
 }
 const fold=(p,b,j,u)=>{
  const fluting=1+.023*cos(15*b+.3*j)+.016*sin(9*b-j*.12);
  p[0]*=fluting;p[2]*=fluting;p[3]=2*Math.abs(u-.5)
 };
 form(t,'Robe',cloth,[[.54,.1,.1],[.495,.21,.137],[.424,.252,.164],[.32,.251,.175],[.19,.219,.159],
  [.06,.227,.174],[-.11,.246,.204],[priest?-.45:-.23,.275,priest?.267:.234],[priest?-.827:smith?-.305:-.426,.302,priest?.327:.248]],28,fold);
 if(priest){
  grid(t,'Open neckline',flesh,12,6,(u,v)=>{
   const k=(u-.5)*(1-v);
   return [k*.217,.547-.195*v,.108+.079*Math.sin(v*1.49)-.15*k*k]
  });
  const metal=paint(0xffdf9c,.83);
  for(const d of [-1,1]){
   const chain=[[.098,.536,.077],[.072,.436,.169],[.051,.327,.19],[.025,.233,.184],[0,.17,.188]];
   for(let j=1;j<chain.length;j++){
    const at=([x,y,z])=>[x*d,y,z];
    rod(t,'Chain',silver,at(chain[j-1]),at(chain[j]),.004,.004,6);
    oval3(t,'Bead',metal,...at(chain[j]),.006,.006,.006,7,5)
   }
  }
  block3(t,'Pectoral cross',metal,0,.089,.19,.029,.154,.014);
  block3(t,'Cross arms',metal,0,.108,.19,.116,.028,.016);
  oval3(t,'Boss',gold,0,.108,.201,.012,.012,.004,10,5)
 }else{
  form(t,'Collar',smith?edge:wool(0x91765c),[[.565,.097,.097],[.534,.143,.114],[.507,.185,.127]],22,fold);
  form(t,'Belt',strap,[[.115,.235,.18],[.048,.236,.183]],24);
  button3(t,'Belt clasp',bronze,0,.082,.18,.027);
  if(smith){
   form(t,'Felt shoulders',olive,[[.563,.12,.118],[.504,.237,.175],[.415,.311,.194],[.268,.347,.222],[.18,.355,.236]],30,(p,b,j,u)=>{
    p[1]+=.064*sin(b)-.092*cos(2*b)*j/4;fold(p,b,j,u)
   },.285,2*pi-.285);
   for(const d of [-1,1]){
    rod(t,'Shawl binding',edge,[d*.055,.529,.119],[d*.089,.373,.197],.014,.022);
    rod(t,'Loose tie',edge,[d*.089,.373,.197],[.022*d,.278,.207],.009,.006)
   }
   button3(t,'Copper pin',bronze,.026,.276,.208,.024);
   form(t,'Hammered copper bowl',paint(0xb66639,.79),[[.069,.05,.05],[.043,.067,.067],[.019,.083,.083]],16).position.set(-.174,-.032,.137)
  }else{
   form(t,'Overcoat',wool(0x483025),[[.549,.114,.119],[.47,.274,.166],[.296,.316,.215],[-.372,.313,.279]],26,fold,1.31,2*pi-1.31)
  }
 }
 // A separate sculpt for each profile. Recessed sockets, cheekbones and
 // the bridge follow the same curved surface, even from the side.
 const jaw=[1,.95,1.075][id],bridge=[.021,.03,.027][id],eye=[.168,.161,.174][id];
 form(head,'Neck',flesh,[[.15,.063,.065,-.021],[.036,.064,.066,-.014],[-.035,.075,.071,-.015]],14);
 const rows=[[.301,.002,.002],[.295,.037,.042],[.277,.062,.071],[.25,.081,.096],[.219,.088,.102],
  [.195,.091,.104],[.185,.091,.104],[.171,.09,.102],[.159,.089,.1],[.147,.087,.099],[.135,.085,.099],
  [.126,.082,.099],[.119,.08,.098],[.107,.076,.098],[.094,.074,.091,.005],[.077,.069,.073,.019],
  [.061,.055,.045,.047],[.051,.034,.026,.066],[.048,.004,.004,.075]];
 const bell=(x,w)=>Math.exp(-(x*x)/(w*w));
 form(head,'Brow and cheek planes',flesh,rows,36,(p,b)=>{
  const x=Math.abs(p[0]),y=p[1];
  p[0]*=1+(jaw-1)*clamp((.16-y)*11,0,1);
  p[2]+=Math.max(0,cos(b))*(bridge*bell(x,.013)*bell(y-.135,.014)+.015*bell(x,.01)*bell(y-.156,.03)
   +.007*bell(x-.018,.008)*bell(y-.128,.008)-.007*bell(x-.034,.019)*bell(y-eye,.011)
   +.008*bell(x-.048,.023)*bell(y-.144,.016)+.009*bell(x-.031,.024)*bell(y-eye-.017,.008)
   +.008*bell(x,.036)*bell(y-.104,.015)+.009*bell(x,.026)*bell(y-.078,.01))
 });
 for(const d of [-1,1]){
  oval3(head,'Ear',flesh,d*.088,.146,-.005,.016,.032,.021,9,6);
  oval3(head,'Ear hollow',worn,d*.1,.146,.002,.005,.017,.012,7,5);
  oval3(head,'Nostril',worn,d*.013,.127,.113,.006,.003,.004,7,4);
  oval3(head,'Eye socket',worn,d*.034,eye,.089,.022,.011,.008,10,6);
  oval3(head,'Eye',paint(0xbda692),d*.034,eye,.093,.015,.006,.005,10,6);
  oval3(head,'Iris',paint(0x281b16,.28),d*.033,eye,.097,.0055,.0055,.0025,9,5);
  rod(head,'Brow',hair,[d*.012,eye+.012,.105],[d*.041,eye+(smith?.021:.016),.098],.006,.0065);
  rod(head,'Temple',hair,[d*.041,eye+(smith?.021:.016),.098],[d*.065,eye+.01,.076],.006,.002);
  rod(head,'Cheek fold',worn,[d*.022,.127,.104],[d*.038,.091,.083],.0018,.001,5);
  oval3(head,'Sideburn',hair,d*.085,.175,.016,.014,.043,.025,9,6)
 }
 const lips=joint(head,'Lips',0,.098,.104);
 oval3(lips,'Mouth',paint(0x492c23),0,0,0,.026,.0035,.0028,12,5);
 oval3(head,'Lower lip',worn,0,.092,.102,.023,.004,.004,10,5);
 form(head,'Hairline',hair,[[.299,.027,.035],[.259,.089,.108],[.207,.104,.123],[.148,.098,.116],[.078,.077,.107]],22,(p,b,j)=>{
  p[2]-=.019;p[1]+=.004*sin(b*8+j)
 },priest?1.13:.92,2*pi-(priest?1.13:.92));
 if(id!==2){
  const beard=priest?hair:wool(0x604534);
  for(const d of [-1,1]){
   rod(head,'Moustache',hair,[.002*d,.114,.108],[.032*d,.108,.098],.007,.009);
   rod(head,'Moustache tip',hair,[.032*d,.108,.098],[.046*d,.084,.084],.009,.004)
  }
  form(head,'Beard',beard,[[.15,.093,.103],[.116,.086,.105],[.09,.083,.106],[.07,.075,.109],[priest?.036:.047,.058,.079,.032],[priest?.024:.042,.024,.031,.065]],26,(p,b,j)=>{
   p[1]-=[.075,.045,.025,.011,0,0][j]*Math.max(0,cos(b))**3;
   p[2]+=.002*sin(16*b+j)
  },-1.64,1.64)
 }
 if(smith){
  form(head,'Olive felt cap',olive,[[.328,.003,.003],[.319,.042,.054],[.284,.083,.104],[.246,.102,.124],[.224,.132,.156],[.216,.134,.158],[.214,.093,.105]],28,(p,b,j)=>{
   p[0]-=.021*j/6;p[1]+=.016*sin(b*3+.37)*j/6-.023*cos(b)*j/6
  });
  for(const d of [-1,1])oval3(head,'Curl',hair,d*.093,.177,-.027,.023,.049,.056,9,6)
 }else if(!priest){
  form(head,'Dark wool cap',wool(0x221b1e),[[.329,.003,.003],[.324,.09,.106],[.299,.124,.132],[.263,.122,.135],[.241,.111,.13],[.231,.097,.116]],26,(p,b,j)=>{
   p[1]+=.014*sin(b)+.007*cos(2*b);p[0]-=.012*(1-j/5)
  })
 }
 return r
}
