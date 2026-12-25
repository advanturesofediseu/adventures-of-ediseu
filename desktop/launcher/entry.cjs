'use strict';
const {app,BrowserWindow,ipcMain,dialog,protocol,net}=require('electron');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {openSaves}=require('../saves.cjs');
const {Updates}=require('./update.cjs');
const root='ediseu://game/';
const pages=new Set([root+'index.html',root+'siege.html']);
const icon=path.join(__dirname,'../crest.ico');
protocol.registerSchemesAsPrivileged([{scheme:'ediseu',privileges:{
 standard:true,secure:true,supportFetchAPI:true,stream:true,corsEnabled:true
}}]);
const executable='Adventures of Ediseu';
async function runLauncher(){
 const updates=new Updates({...(net?.fetch?{get:net.fetch.bind(net),github:true}:{}),root:path.join(app.getPath('userData'),'GameUpdates'),documents:app.getPath('documents')});
 await updates.init();
 // A disconnected PC can bypass even the optional release metadata lookup.
 if(process.argv.includes('--offline')){
  await updates.start();await openGame(updates);return
 }
 const view=new BrowserWindow({width:1080,height:686,minWidth:820,minHeight:610,icon,
  title:executable,backgroundColor:'#10130f',autoHideMenuBar:true,
  webPreferences:{devTools:false,sandbox:true,contextIsolation:true,nodeIntegration:false,preload:path.join(__dirname,'bridge.cjs')}});
 view.removeMenu();
 const wc=view.webContents,url=pathToFileURL(path.join(__dirname,'launcher.html')).href;
 wc.setWindowOpenHandler(()=>({action:'deny'}));wc.on('will-navigate',e=>e.preventDefault());
 let job=null,cancel=null,playing=false,last,remote;
 function show(phase,label,extra={}){
  if(view.isDestroyed())return;
  const current=updates.active.m;
  last={phase,label,version:current.version,notes:remote?.m.notes||current.notes,source:remote?.source,
    rollback:!!updates.state.previous,...extra};
  wc.send('launcher:status',last)
 }
 function failed(err){
  if(cancel?.signal.aborted)return show('paused','Paused. Your download will resume when you retry.');
  const reason=err.code==='ENOSPC'?'Not enough disk space.':err.code==='EACCES'||err.code==='EPERM'?'Check folder access.':
   err.name==='TimeoutError'?'Update check timed out. Retry or play offline.':
   err.name==='SyntaxError'?'The update server did not return a release manifest. Retry or play offline.':
   /^(Release verification|Download interrupted|Previous files|Update server returned HTTP)/.test(err.message)?err.message:'Update service unavailable. You can still play offline.';
  show('failed',reason)
 }
 async function sync(action){
  if(action==='restore'){
   show('working','Restoring your previous game…');await updates.rollback();remote=null;
   return show('ready','Previous version restored.')
  }
  const signal=cancel.signal;
  show('checking',updates.recovery||'Checking for updates…');
  const approved=action==='apply'?remote?.signed.payload:null;
  try{remote=await updates.latest(signal)}
  catch(err){
   if(err.code!=='STALE_FEED')throw err;
   remote=null;
   return show('ready',action==='verify'?'No matching repair files published yet.':'No newer update available.')
  }
  signal.throwIfAborted();
  const newer=remote.m.version>updates.active.m.version;
  if(!newer&&action!=='verify'&&action!=='apply')return show('ready',updates.recovery||'Up to date');
  show('checking','Verifying game files…');
  const plan=await updates.plan(remote,signal);
  if(!newer&&!plan.need.length)return show('ready','All game files verified.');
  if(newer&&approved!==remote.signed.payload)
    return show('available','Version '+remote.m.version+' available',{total:plan.total});
  let start=performance.now(),first,stamp=0;
  show('download','Preparing version '+remote.m.version,{total:plan.total,done:0});
  await updates.install(plan,signal,(done,total)=>{
   const now=performance.now();if(now-stamp<140&&done<total)return;
   stamp=now;first??=done;
   show('download',done===total?'Verifying and installing…':'Downloading version '+remote.m.version,{done,total,speed:(done-first)*1000/Math.max(250,now-start)})
  });
  show('ready',newer?'Update installed. Ready to play.':'Game files repaired.')
 }
 function run(action){
  if(playing||job)return;
  cancel=new AbortController();
  job=sync(action).catch(failed).finally(()=>{job=null;cancel=null})
 }
 view.on('closed',()=>{cancel?.abort();ipcMain.removeAllListeners('launcher:command')});
 ipcMain.on('launcher:command',async(e,action)=>{
  if(playing||e.sender!==wc||e.senderFrame!==wc.mainFrame||e.senderFrame?.url!==url)return;
  try{
   if(action==='play'){
    playing=true;cancel?.abort();await job;
    show('working','Starting the game…');
    await updates.start();await openGame(updates);view.destroy();return
   }
   if(action==='pause'){cancel?.abort();return}
   if(action==='quit'){view.close();return}
   if(job)return;
   if(action==='restore'){
    const {response}=await dialog.showMessageBox(view,{type:'question',buttons:['Cancel','Restore previous version'],defaultId:0,cancelId:0,
     message:'Restore the previous game files?',detail:'Your saves will be backed up. Automatic installation will turn off.'});
    if(response!==1)return
   }
   if(['verify','check','apply','restore'].includes(action))run(action)
  }catch(err){
   if(playing){dialog.showErrorBox(executable,'Unable to start the game. Your saves have been kept.\n'+err.message);app.exit(1)}
   else failed(err)
  }
 });
 await view.loadURL(url);
 run('check')
}
async function openGame(updates){
 const allowed=new Set(updates.active.m.files.map(f=>f.name));
 function assets(request){
  const u=new URL(request.url);
  const leaf=decodeURIComponent(u.pathname.slice(1));
  if(u.host!=='game'||!allowed.has(leaf))return new Response(null,{status:404});
  const file=pathToFileURL(path.join(updates.active.dir,leaf));
  const range=request.headers.get('range');
  return net.fetch(file.href,range?{headers:{range}}:{})
 }
 const store=await openSaves(app.getPath('documents'));
 protocol.handle('ediseu',assets);
 const win=new BrowserWindow({
  icon,width:1366,height:820,minWidth:800,minHeight:540,backgroundColor:'#10100e',
  autoHideMenuBar:true,webPreferences:{
   devTools:false,sandbox:true,contextIsolation:true,nodeIntegration:false,
   preload:path.join(__dirname,'session.cjs')
  }
 });
 win.removeMenu();
 const page=win.webContents;
 const trusted=e=>e.sender===page&&e.senderFrame===page.mainFrame&&pages.has(e.senderFrame.url);
 ipcMain.on('ediseu:world-ready',e=>{if(trusted(e))updates.healthy().catch(()=>{})});
 let ready=false,exiting=false,warning=false,invalid=false;
 page.setWindowOpenHandler(()=>({action:'deny'}));
 page.on('will-navigate',(e,url)=>{if(!pages.has(e.url||url)||exiting)e.preventDefault()});
 page.on('did-start-navigation',(_e,_url,inPlace,main)=>{if(main&&!inPlace)ready=false});
 page.session.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_req,cb)=>cb({cancel:true}));
 ipcMain.on('ediseu:read',e=>{e.returnValue=trusted(e)?store.load():null});
 ipcMain.on('ediseu:ready',e=>{if(trusted(e))ready=true});
 function writeError(){
  if(warning||win.isDestroyed())return;
  warning=true;
  dialog.showMessageBox(win,{type:'error',title:'Could not save',message:'Check free space and write access, then try Save Game again.',detail:store.file})
   .finally(()=>{warning=false})
 }
 ipcMain.on('ediseu:write',(e,key,value)=>{
  if(!trusted(e)||exiting)return;
  try{store.put(key,value).catch(writeError)}catch{invalid=true;writeError()}
 });
 async function finish(exit){
  if(exiting||invalid)return false;
  try{
   if(exit){exiting=true;win.setEnabled(false)}
   await store.flush();
   if(exit)win.destroy();
   return true
  }catch{
   if(exit){exiting=false;win.setEnabled(true)}
   writeError();return false
  }
 }
 ipcMain.handle('ediseu:finish',(e,exit)=>trusted(e)&&finish(exit===true));
 win.on('close',e=>{
  e.preventDefault();
  if(exiting)return;
  if(ready&&!page.isCrashed())page.send('ediseu:close');
  else finish(true)
 });
 if(store.recovered)dialog.showMessageBoxSync(win,{message:'Your last backup was restored.',detail:store.file});
 await win.loadURL(root+'index.html')
}
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{const w=BrowserWindow.getAllWindows()[0];if(w){w.restore();w.focus()}});
 app.on('window-all-closed',()=>app.quit());
 app.whenReady().then(runLauncher).catch(err=>{
  dialog.showErrorBox('Adventures of Ediseu','Could not open the game or save folder. Existing saves have been kept.\n'+err.message);
  app.exit(1)
 })
}
