// Thin bridge between the campaign, inventory state, and the HUD.
function installSatchel(){
  const bag=new Inventory(), slots=[];
  const dialog=$('inventory'),prompt=$('gatherNode'),boost=$('elixirTime');
  const maxHP=100;
  let garden,previousTap=null,messageTimer,displayed=null;
  const name=id=>L(...inventoryItems[id].name);
  const bonus=()=>Math.round((bag.speedMultiplier-1)*100);
  function timers(){
    const label=bag.speed.size?L('Speed ','სიჩქარე ')+'+'+bonus()+'%  ·  '+
      [...bag.speed.values()].map(t=>Math.ceil(t)+L('s','წმ')).join(' / '):'';
    if(boost.textContent!==label)boost.textContent=label;
  }
  function capacity(){
    const n=bag.currentUsedSpace+' / '+bag.maxCapacity;
    $('bagCount').textContent=n;
    $('bagCoins').textContent=L('Coins','მონეტები')+'  '+bag.coins;
    $('bagSpace').textContent=n;
    $('bagFill').style.width=bag.currentUsedSpace/bag.maxCapacity*100+'%';
  }
  const ghost=$('bagGhost');
  let selected=-1,drag=null,skipClick=false;
  const icon=id=>'<svg aria-hidden="true"><use href="#art-'+id+'"/></svg>';
  function description(id){
    const item=inventoryItems[id];
    if(id==='wood')return L('Material · One bundle from Koxi','მასალა · ერთი შეკვრა კოქსისგან');
    if(item.brew)return L('Brew','დაამზადე')+' · '+name(item.brew);
    if(item.effect==='heal')return '+'+Math.round((item.fraction??bag.healFraction)*100)+L('% health','% სიცოცხლე');
    if(item.effect==='speed')return '+'+Math.round(bag.rules.speedBonus*100)+L('% speed · ','% სიჩქარე · ')+bag.rules.speedSeconds+L('s','წმ');
    return L('Long item','გრძელი ნივთი');
  }
  function showInfo(i){
    const id=bag.slots[i];
    $('bagItem').textContent=id?name(id):L('Travel bag','სამგზავრო ჩანთა');
    $('bagEffect').textContent=id?description(id):bag.currentUsedSpace?
      L('Choose an item to inspect it.','აირჩიე ნივთი.'):
      L('Gather fruit and tulips with F.','ხილისა და ტიტების მოსაკრეფად დააჭირე F-ს.');
    $('bagIcon').innerHTML=icon(id||'bag');
  }
  function selectSlot(i){
    slots[selected]?.classList.toggle('chosen',false);
    selected=i;
    slots[i]?.classList.toggle('chosen',true);
    showInfo(i);
  }
  function refresh(){
    capacity();timers();
    $('bagBuff').textContent=boost.textContent;
    $('bagHP').textContent=L('Health ','სიცოცხლე ')+Math.ceil(player.hp)+' / '+maxHP;
    if(slots.length!==bag.maxCapacity)buildGrid();
    slots.forEach((b,i)=>{
      const id=bag.slots[i],wide=inventoryItems[id]?.cost===bagLayout.width;
      b.hidden=bag.anchor(i)!==i;
      b.dataset.item=id||'';
      b.classList.toggle('wide',wide);
      b.innerHTML=id?icon(id):'';
      b.ariaLabel=L('Slot ','უჯრა ')+(i+1)+' · '+(id?name(id)+' · '+description(id):L('Empty','ცარიელი'));
    });
    for(const row of $('bagLong').children){
      row.classList.toggle('occupied',Array.from(row.children).some(b=>b.dataset.item));
    }
    showInfo(selected);
  }
  // Logical cursor follows the displayed 7+3 grid, including upgrades.
  let cursor=0;
  function pad(dir,move,consume,first){
    if(drag)return;
    slots[cursor]?.classList.toggle('padFocus',false);
    if(first)cursor=0;
    const index=(x,y)=>y>=5?y*10+x:x<7?y*7+x:35+y*3+x-7;
    const row=cursor<35?Math.floor(cursor/7):cursor<50?Math.floor((cursor-35)/3):Math.floor(cursor/10);
    const col=cursor<35?cursor%7:cursor<50?7+(cursor-35)%3:cursor%10;
    const x=clamp(col+(Math.abs(dir)===1?dir:0),0,9);
    const y=clamp(row+(Math.abs(dir)===2?dir/2:0),0,Math.ceil(bag.maxCapacity/10)-1);
    cursor=bag.anchor(Math.min(index(x,y),bag.maxCapacity-1));
    if(consume&&bag.slots[cursor])use(cursor);
    else if(move){
      if(selected===cursor)selectSlot(-1);
      else if(selected>=0){moveItem(selected,cursor);selectSlot(-1)}
      else if(bag.slots[cursor])selectSlot(cursor)
    }
    cursor=bag.anchor(cursor);
    slots[cursor].classList.toggle('padFocus',true);
    slots[cursor].focus();
    showInfo(cursor);
    $('bagHelp').textContent=padHint('✕','A','')+L(' Move / swap',' გადატანა / გაცვლა')+' · '+padHint('□','X','')+L(' Brew / use',' დამზადება / გამოყენება')+' · '+padHint('○','B','')+L(' Close',' დახურვა');
  }
  function close(){
    slots[cursor]?.classList.toggle('padFocus',false);
    endDrag();
    dialog.close();
    resume();
  }
  function open(){
    if(mode!=='play'||!player||player.hp<=0)return;
    screen('inventory');
    previousTap=null;
    $('bagHeading').textContent=L('Inventory','ინვენტარი');
    $('rawLabel').textContent=L('Pockets','ჯიბეები');
    $('brewLabel').textContent=L('Long slots','გრძელი უჯრები');
    $('bagLabel').textContent=L('Capacity','ტევადობა');
    $('closeBag').ariaLabel=L('Close inventory','ინვენტარის დახურვა');
    $('bagHelp').textContent=touch?L('Drag to move · Double-tap to brew or drink','გადაიტანე თითით · ორჯერ შეეხე დასამზადებლად ან დასალევად'):
      L('Drag to move or swap · Double-click to brew or drink','გადაიტანე ან გაცვალე · ორჯერ დააწკაპუნე დასამზადებლად ან დასალევად');
    $('bagNotice').textContent='';
    selectSlot(-1);
    refresh();
    dialog.showModal();
    dialog.scrollTop=0;
  }
  function notice(text){
    $('bagNotice').textContent=text;
    clearTimeout(messageTimer);
    messageTimer=setTimeout(()=>$('bagNotice').textContent='',1800);
  }
  function use(i){
    const id=bag.slots[i],before=player.hp,result=bag.useAt(i,before,maxHP);
    if(!result)return;
    if(result.hp!==before){player.hp=result.hp;lastHud=-100}
    notice(result.brewed?'+1  '+name(result.brewed):name(id)+'  ·  '+
      (inventoryItems[id].effect==='heal'?'+'+Math.round(player.hp-before)+L(' HP',' სიცოცხლე'):L('Speed increased','სიჩქარე გაიზარდა')));
    bell(result.brewed?660:825);
    selectSlot(result.brewed?i:-1);
    refresh();
    checkpoint();
  }
  function moveItem(from,to){
    previousTap=null;
    const target=bag.destination(bag.slots[from],to);
    if(!bag.move(from,to)){
      if(target<0)notice(L('This item needs a free long slot.','საჭიროა თავისუფალი გრძელი უჯრა.'));
      return;
    }
    selectSlot(target);
    refresh();
    checkpoint();
  }
  function activate(i,e){
    if(mode!=='inventory'||(skipClick&&e.detail))return;
    const time=performance.now();
    if(!bag.slots[i]){
      if(selected!==-1)moveItem(selected,i);
      return;
    }
    if(previousTap?.i===i&&time-previousTap.time<450){
      previousTap=null;
      use(i);
    }else{
      previousTap={i,time};
      selectSlot(selected===i?-1:i);
    }
  }
  function pointerDown(e,i){
    if(drag||e.button!==0||!e.isPrimary)return;
    skipClick=false;
    if(!bag.slots[i])return;
    drag={i,pointer:e.pointerId,x:e.clientX,y:e.clientY,active:false,over:-1};
    slots[i].setPointerCapture(e.pointerId);
  }
  function cellAt(e){
    const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');
    return cell?Number(cell.dataset.cell):-1;
  }
  function pointerMove(e){
    if(!drag||drag.pointer!==e.pointerId)return;
    if(!drag.active){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
      drag.active=skipClick=true;
      previousTap=null;
      const source=slots[drag.i];
      source.classList.toggle('moving',true);
      ghost.innerHTML=source.innerHTML;
      ghost.style.width=source.offsetWidth+'px';
      ghost.style.height=source.offsetHeight+'px';
      ghost.hidden=false;
      showInfo(drag.i);
    }
    ghost.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-50%)';
    const over=bag.destination(bag.slots[drag.i],cellAt(e));
    if(over!==drag.over){
      slots[drag.over]?.classList.toggle('drop',false);
      slots[over]?.classList.toggle('drop',true);
      drag.over=over;
    }
  }
  function endDrag(e){
    if(!drag||e&&e.pointerId!==drag.pointer)return;
    const {i,active,over,pointer}=drag;
    drag=null;
    slots[i].classList.toggle('moving',false);
    slots[over]?.classList.toggle('drop',false);
    if(slots[i].hasPointerCapture(pointer))slots[i].releasePointerCapture(pointer);
    ghost.hidden=true;
    if(active&&e?.type==='pointerup'){
      const to=cellAt(e);
      if(to>=0&&to!==i)moveItem(i,to);
    }
    showInfo(selected);
  }
  function buildGrid(){
    slots.length=0;
    for(const id of ['bagRows','bagLong','bagExtra'])$(id).replaceChildren();
    let row;
    for(let i=0;i<bag.maxCapacity;i++){
      const b=document.createElement('button');
      b.type='button';
      b.dataset.cell=String(i);
      b.onpointerdown=e=>pointerDown(e,i);
      b.onpointermove=pointerMove;
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=endDrag;
      b.onpointerenter=b.onfocus=()=>{if(!drag&&bag.slots[i])showInfo(i)};
      b.onpointerleave=b.onblur=()=>{if(!drag)showInfo(selected)};
      b.onclick=e=>activate(i,e);
      b.onkeydown=e=>{
        if(e.key==='Enter'&&bag.slots[i]){
          e.preventDefault();
          if(!e.repeat){previousTap=null;use(i)}
        }
      };
      slots.push(b);
      if(bag.rowStart(i)===i){
        row=document.createElement('div');
        row.className='longRow';
        $('bagLong').append(row);
      }
      if(bag.rowStart(i)>=0)row.append(b);
      else $(i<bagLayout.pockets?'bagRows':'bagExtra').append(b);
    }
  }
  $('closeBag').onclick=close;
  dialog.oncancel=e=>{e.preventDefault();close()};
  $('openBag').onclick=()=>action('KeyI');
  prompt.onclick=()=>action('KeyF');
  function nearbyNode(){
    if(mode!=='play'||!garden||!player||offshore||voyage||player.tavern||player.flight||player.eagle||player.launch||rideTransition||
       player.traverse||player.roof||player.hp<=0)return null;
    if(typeof household!=='undefined'&&!player.fishing){
      const adult=snowVillage.nearby(player);if(adult)return adult
    }
    if(typeof woodYard!=='undefined'&&woodYard.near(player))return woodYard;
    return (typeof fishingSpot==='function'&&fishingSpot(player))||garden.target(player,heading,bag);
  }
  function showNode(n){
    const button=typeof padHint==='function'?padHint('□','X','F'):'F';
    if(n?.arcticAdult){
      displayed=n;prompt.hidden=false;
      const label=n.seller?L('Marina · Buy smoked char','მარინა · იყიდე შებოლილი თევზი')+' · '+bag.rules.foodPrice+L(' coins',' მონეტა'):
        n.home?L(n.name,n.ka)+L(' · Local tip',' · რჩევა'):n.woman?L('Liza · Warm broth','ლიზა · ცხელი ბულიონი'):L('Dachi · Local tip','დაჩი · რჩევა');
      const text=(touch?'':'['+button+'] ')+label;
      if(prompt.textContent!==text)prompt.textContent=text;
      return
    }
    if(n?.isYard){
      displayed=n;prompt.hidden=false;
      const text=(touch?'':'['+button+'] ')+L('Koxi · Buy wood','კოქსი · იყიდე შეშა')+' · '+bag.rules.woodPrice+
        L(' coins',' მონეტა')+'  ('+bag.coins+' '+L('held','გაქვს')+')';
      if(prompt.textContent!==text)prompt.textContent=text;
      return
    }
    if(n?.school){
      const f=player.fishing;
      displayed=n;prompt.hidden=false;
      prompt.textContent=f&&f.t<f.bite?L('Waiting for a bite…','დაელოდე თევზს…'):
        (touch?'':'['+button+'] ')+(f?L('Reel in!','ამოიყვანე!'):L('Cast line','გადააგდე ანკესი'));
      return
    }
    if(n===displayed&&(!n||prompt.dataset.button===button))return;
    if(n)prompt.dataset.button=button;
    displayed=n;
    prompt.hidden=!n;
    if(n)prompt.textContent=(touch?'':'['+button+'] ')+L('Gather','მოკრიფე')+' · '+name(n.item);
  }
  function gather(){
    const n=nearbyNode();
    if(!n){showNode(null);return}
    if(n.seller){
      const result=bag.buyFish();
      if(result==='poor')return announce(L('Not enough coins','მონეტები არ გყოფნის'),2);
      if(result==='full')return announce(L('Inventory full','ინვენტარი სავსეა'),2);
      n.greet=2;capacity();showNode(n);checkpoint();
      announce('+1 '+name('smokedChar')+'  ·  −'+bag.rules.foodPrice+L(' coins',' მონეტა'),2);
      return
    }
    if(n.arcticAdult){household.interact(n);return}
    if(n.isYard){
      const result=bag.buyWood(n);
      if(result==='empty')return announce(L('Koxi is bringing more wood','კოქსის შეშა მოაქვს'),2);
      if(result==='poor')return announce(L('Not enough coins','მონეტები არ გყოფნის'),2);
      if(result==='full')return announce(L('Inventory full','ინვენტარი სავსეა'),2);
      capacity();showNode(n);checkpoint();
      announce('+1 '+name('wood')+'  ·  −'+bag.rules.woodPrice+L(' coins',' მონეტა'),2);
      return
    }
    if(n.school){
      if(fishAction(player,n,bag)){capacity();checkpoint()}
      showNode(nearbyNode());return
    }
    const result=bag.gather(n);
    if(result==='full')return announce(L('Inventory full','ინვენტარი სავსეა'),1.3);
    if(result!=='gathered')return;
    capacity();showNode(nearbyNode());
    announce('+1  '+name(n.item),1.15);
    bell(525);checkpoint();
  }
  return {
    open,close,gather,pad,
    restore(data){
      garden??=createForaging();
      bag.restore(data,garden.nodes);
      $('openBag').ariaLabel=L('Inventory (I)','ინვენტარი (I)');
      $('bagKey').textContent=touch?L('Bag','ჩანთა'):'I';
      capacity();timers();showNode(null);
    },
    snapshot:()=>bag.snapshot(),
    tick(dt){bag.tick(dt);timers()},
    draw(){
      showNode(nearbyNode());
      if(garden&&!player.tavern)garden.draw(bag);
    },
    get freeSlots(){return bag.maxCapacity-bag.currentUsedSpace},
    giveFruit(id){const added=bag.add(id);capacity();return added},
    get hasWood(){return bag.slots.includes('wood')},
    get coins(){return bag.coins},
    get woodPrice(){return bag.rules.woodPrice},
    spendWood(){
      const i=bag.slots.indexOf('wood');
      if(i<0)return false;
      bag.slots[i]=null;capacity();return true;
    },
    addCoins(n){bag.coins+=n;capacity()},
    get speedMultiplier(){return bag.speedMultiplier},
    get maxCapacity(){return bag.maxCapacity},
    EquipBackpack(n){
      if(!bag.EquipBackpack(n))return false;
      if(mode==='inventory'){
        endDrag();previousTap=null;selectSlot(-1);refresh();
      }else capacity();
      checkpoint();return true;
    }
  };
}
function EquipBackpack(newCapacity){return satchel.EquipBackpack(newCapacity)}
