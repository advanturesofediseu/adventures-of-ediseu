// Only packaged games have the native bridge. The website keeps its existing storage keys.
const saveMenu=(()=>{
 const pc=window.ediseuPC;
 const text=(en,ka)=>typeof L==='function'?L(en,ka):en;
 const status=document.getElementById('saveStatus');
 let pending=false,timer;
 function message(label,error=false){
  clearTimeout(timer);
  status.textContent=label;
  status.classList.toggle('error',error);
  if(!error)timer=setTimeout(()=>{status.textContent=''},3600)
 }
 function failure(){
  message(text('Save failed. Check storage and try again.','თამაში ვერ შეინახა. შეამოწმე მეხსიერება და სცადე თავიდან.'),true)
 }
 async function commit(exit){
  if(pending||exit&&!pc)return;
  pending=true;
  try{
   if(mode==='play')menu('pause');
   // Story and defeat screens already hold a pending scene or a pre-fight save.
   // A stale player object can also exist on the title screen.
   if(['pause','map','inventory'].includes(mode)){
    const written=checkpoint();
    if(written===false){failure();return}
    if(written!==true){
     if(!exit){message(text('Move to safety before saving.','შენახვამდე უსაფრთხო ადგილზე გადადი.'),true);return}
     if(!window.confirm(text('You’ll resume from your last safe checkpoint. Exit Game?','თამაში ბოლო უსაფრთხო წერტილიდან გაგრძელდება. გახვიდე?')))return
    }
   }
   message(text('Saving…','ინახება…'));
   if(pc&&!await pc.finish(exit)){failure();return}
   if(!exit)message(pc?text('Game saved to Documents','თამაში შენახულია დოკუმენტებში'):
    text('Game saved in this browser','თამაში ამ ბრაუზერში შენახულია'))
  }catch{failure()}
  finally{pending=false}
 }
 function add(items,m){
  message('');
  if(m==='pause')items.splice(1,0,[text('Save Game','თამაშის შენახვა'),()=>typeof journeys!=='undefined'?journeys.saveAs():commit(false)]);
  if(pc)items.push([text('Exit Game','თამაშიდან გასვლა'),()=>commit(true)])
 }
 if(pc){
  document.documentElement.classList.add('pc');
  pc.onClose(()=>commit(true))
 }
 return {add}
})();
