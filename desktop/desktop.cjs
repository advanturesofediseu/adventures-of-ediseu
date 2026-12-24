'use strict';
const {app,BrowserWindow,ipcMain,dialog,protocol,net}=require('electron');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {openSaves}=require('./saves.cjs');
const root='ediseu://game/';
const pages=new Set([root+'index.html',root+'siege.html']);
protocol.registerSchemesAsPrivileged([{scheme:'ediseu',privileges:{
 standard:true,secure:true,supportFetchAPI:true,stream:true,corsEnabled:true
}}]);
function assets(request){
 const u=new URL(request.url);
 const leaf=decodeURIComponent(u.pathname.slice(1));
 if(u.host!=='game'||!leaf||leaf.split('/').some(s=>!s||s==='.'||s==='..')||/[\\:]/.test(leaf))
  return new Response(null,{status:404});
 const file=pathToFileURL(path.join(__dirname,'game',leaf));
 const range=request.headers.get('range');
 return net.fetch(file.href,range?{headers:{range}}:{})
}
async function launch(){
 const store=await openSaves(app.getPath('documents'));
 protocol.handle('ediseu',assets);
 const win=new BrowserWindow({
  width:1366,height:820,minWidth:800,minHeight:540,backgroundColor:'#10100e',
  autoHideMenuBar:true,webPreferences:{
   devTools:false,sandbox:true,contextIsolation:true,nodeIntegration:false,
   preload:path.join(__dirname,'preload.cjs')
  }
 });
 win.removeMenu();
 const page=win.webContents;
 const trusted=e=>e.sender===page&&e.senderFrame===page.mainFrame&&pages.has(e.senderFrame.url);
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
 app.whenReady().then(launch).catch(err=>{
  dialog.showErrorBox('Adventures of Ediseu','Could not open the game or save folder. Existing saves have been kept.\n'+err.message);
  app.exit(1)
 })
}
