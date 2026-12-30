// The PC bridge only accepts the original checkpoint keys. Keep one atomic
// record with a playable top-level checkpoint for older launchers and backups.
function journeyStore(io){
 const keys=['game','winter','crown','waypoint','winterPin','crownPin','gifts','winterGifts'];
 const chapters=keys.slice(0,3);
 const read=io.get.bind(io),write=io.set.bind(io);
 const old=read('game',null),book=old?.journeys;
 let slots=[null,null,null,null],active=0,draft=null;
 if(book?.version===1&&Array.isArray(book.slots)&&book.slots.length===4&&book.slots[book.active]?.data){
  slots=book.slots;active=book.active
 }else{
  const data={};
  for(const key of keys)data[key]=key==='game'?old:read(key,null);
  const chapter=chapters.find(k=>data[k]);
  if(chapter)slots[0]={name:'Ediseu',chapter,data}
 }
 function current(){return draft||slots[active]}
 function store(index,row){
  const next=slots.slice();next[index]=row;
  const cp=row.data.game||row.data[row.chapter];
  if(!cp)return false;
  const payload={...cp,journeys:{version:1,active:index,slots:next}};
  if(!write('game',payload))return false;
  active=index;slots=next;draft=null;return true
 }
 io.get=(key,fallback)=>keys.includes(key)?current()?.data[key]??fallback:read(key,fallback);
 io.set=(key,value)=>{
  if(!keys.includes(key))return write(key,value);
  const prev=current()||{name:'Ediseu',data:{}};
  const row={...prev,data:{...prev.data,[key]:value}};
  if(chapters.includes(key)&&value){
   row.chapter=key;row.time=Date.now()
  }
  // An interrupted intro must not destroy the slot chosen for replacement.
  if(!row.chapter){draft=row;return true}
  return store(draft?.index??active,row)
 };
 return {
  get slots(){return slots},get active(){return active},current,
  begin(index,name){draft={index,name,data:{}}},cancel(){draft=null},
  select(i){return !!slots[i]&&store(i,slots[i])},
  copy(i,name){return !!current()?.chapter&&store(i,{...current(),name,time:Date.now()})}
 }
}
const journeys=(()=>{
 let db,box,body,returnTo,locked=false;
 const label=(en,ka)=>L(en,ka);
 function attach(io){db=journeyStore(io)}
 function bind(){
  save=storage.get('game',null);
  winterSave=storage.get('winter',null);crownSave=storage.get('crown',null)
 }
 function resumeSlot(){
  const row=db.current();
  if(!row?.chapter)return;
  bind();winterSlot=row.chapter==='winter';crownSlot=row.chapter==='crown';
  start(row.data[row.chapter])
 }
 function node(tag,text,parent=body){
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
 }
 function close(){
  if(locked)return;
  box.close();document.body.classList.remove('choosingSave')
 }
 function back(){if(locked)return;if(returnTo)returnTo();else close()}
 function move(dir){
  const items=Array.from(body.querySelectorAll('input,button:enabled'));
  if(items.length)items[(items.indexOf(document.activeElement)+items.length+dir)%items.length].focus()
 }
 function accept(){
  const el=document.activeElement;
  if(el?.tagName==='INPUT')body.querySelector('button:enabled')?.click();
  else if(box.contains(el))el.click()
 }
 function panel(title,desc,prev=null){
  if(!box){
   box=document.createElement('dialog');box.id='journeys';box.setAttribute('aria-labelledby','journeyTitle');box.setAttribute('aria-describedby','journeyPrompt');
   body=node('section','',box);document.body.append(box);
   box.oncancel=e=>{e.preventDefault();back()};
   box.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();move(e.key==='ArrowUp'?-1:1)}
    if(e.key==='Enter'){e.preventDefault();if(!e.repeat&&!e.isComposing)accept()}
   }
  }
  returnTo=prev;body.replaceChildren();body.className='';
  node('h2',title).id='journeyTitle';node('p',desc).id='journeyPrompt';
  if(!box.open){document.body.classList.add('choosingSave');box.showModal()}
 }
 function button(name,run){
  const el=node('button',name);el.onpointermove=()=>{if(document.activeElement?.tagName!=='INPUT'&&el!==document.activeElement)el.focus({preventScroll:true})};
  el.onclick=()=>{if(!locked)run()};return el
 }
 function cancel(){return button(label('Back','უკან'),back)}
 function nameField(value){
  const field=node('div','');field.className='journeyName';
  const input=node('input','',field);input.maxLength=24;input.value=value;
  input.setAttribute('aria-label',label('Save name','შენახვის სახელი'));input.autocomplete='off';
  return ()=>input.value.trim()||value
 }
 function failed(){
  panel(label('Save failed','შენახვა ვერ მოხერხდა'),label('Check storage and try again.','შეამოწმე მეხსიერება და სცადე თავიდან.'));
  cancel().focus()
 }
 async function persist(write,done){
  locked=true;
  try{
   if(!write()||(window.ediseuPC&&!await window.ediseuPC.finish(false)))throw Error();
  }catch{locked=false;failed();return}
  locked=false;done()
 }
 function detail(row){
  const cp=row.data[row.chapter];
  const level=row.chapter==='crown'?16+(cp.crown||0):row.chapter==='winter'?15:cp.guardian?.river?.complete&&cp.camp===1?3:cp.guardian?.complete&&cp.camp===0?2:Math.min(cp.camp+1,14);
  return label('Level ','დონე ')+level+(row.time?'  ·  '+new Date(row.time).toLocaleString(opts.ka?'ka-GE':'en-GB',{dateStyle:'short',timeStyle:'short'}):'')
 }
 function pick(action){
  const load=action==='load',fresh=action==='new',rows=db.slots;
  const full=rows.every(Boolean),prev=fresh&&db.current()?ask:null;
  panel(load?label('Load Game','ჩატვირთვა'):fresh?label('New Game','ახალი თამაში'):label('Save Game','შენახვა'),
   load?label('Choose a journey to continue.','აირჩიე თამაში გასაგრძელებლად.'):
   full?label('All four slots are full. Which save should be replaced?','ოთხივე ადგილი სავსეა. რომელი შევცვალო?'):
    label('Choose a slot for this journey.','აირჩიე ადგილი ამ თამაშისთვის.'),prev);
  body.className='slotList';
  let focus;
  rows.forEach((row,i)=>{
   const el=button((i+1)+'   '+(row?.name||label('Empty','ცარიელი')),()=>{
    if(load)return persist(()=>db.select(i),()=>{close();resumeSlot()});
    nameSlot(action,i)
   });
   if(row)node('small',(i===db.active?label('Current  ·  ','მიმდინარე  ·  '):'')+detail(row),el);
   el.disabled=load&&!row;
   if(i===(fresh&&!full?rows.indexOf(null):db.active))focus=el
  });
  const exit=cancel();(fresh&&full?exit:focus||exit).focus()
 }
 function nameSlot(action,i){
  const fresh=action==='new',row=db.slots[i],overwrite=row&&(fresh||i!==db.active);
  panel(label('Slot ','ადგილი ')+(i+1),label('Name this journey','დაარქვი თამაშს სახელი'),()=>pick(action));
  const name=nameField(fresh?label('Journey ','მოგზაურობა ')+(i+1):db.current().name);
  function saveAs(){
   if(fresh){db.begin(i,name());bind();winterSlot=crownSlot=false;close();story(0)}
   else persist(()=>db.copy(i,name()),()=>{close();menu('pause')})
  }
  button(fresh?label('Start journey','დაწყება'):label('Save','შენახვა'),()=>{
   if(!overwrite)return saveAs();
   panel(label('Overwrite save?','შევცვალო ჩანაწერი?'),(i+1)+'  ·  '+row.name+'  —  '+detail(row),()=>pick(action));
   cancel().focus();button(label('Overwrite','შეცვლა'),saveAs)
  }).focus();cancel()
 }
 function ask(){
  const row=db.current();
  if(!row)return pick('new');
  panel(label('New Game','ახალი თამაში'),label('Save your current progress in slot ','შევინახო თამაში ადგილზე ')+(db.active+1)+'?');
  const name=nameField(row.name);
  button(label('Save and continue','შენახვა და გაგრძელება'),()=>persist(()=>db.copy(db.active,name()),()=>pick('new'))).focus();
  button(label('Keep last checkpoint','ბოლო შენახვის დატოვება'),()=>pick('new'));cancel()
 }
 function saveAs(){
  const result=checkpoint();
  if(result===false)return failed();
  if(!result){panel(label('Save Game','თამაშის შენახვა'),label('Move to safety before saving.','შენახვამდე უსაფრთხო ადგილზე გადადი.'));cancel().focus();return}
  pick('save')
 }
 return {attach,ask,saveAs,resumeSlot,load:()=>pick('load'),get available(){return !!db?.current()?.chapter},
  get open(){return !!box?.open},pad(dir,hit){if(hit(1)||hit(9))back();else if(dir)move(Math.sign(dir));else if(hit(0))accept()}}
})();
