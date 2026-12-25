'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{EventEmitter}=require('node:events'),assert=require('node:assert/strict');
const folder=path.resolve(__dirname,'../desktop/launcher');
const {Updates,feed}=require(folder+'/update.cjs');
const signed=require(folder+'/baseline.json');
const tag='pc-v'+require('../desktop/package.json').version;
const signal=new AbortController().signal;
async function checkSource(){
 const requests=[];
 let status=200,releaseTag=tag;
 const fake=async(url,opt)=>{
  requests.push(url);assert.equal(opt.redirect,'error');
  if(url===feed){assert(!opt.headers.Authorization);return Response.json(signed)}
  assert(url.startsWith('https://api.github.com/repos/advanturesofediseu/adventures-of-ediseu/'));
  return url.endsWith('/releases/latest')?Response.json({tag_name:releaseTag},{status}):Response.json(signed)
 };
 const u=new Updates({root:'unused',get:fake,github:true});
 u.active=await u.open('base');u.state={high:59};
 assert.equal((await u.latest(signal)).source,'GitHub');
 assert(requests.some(url=>url.endsWith('?ref='+tag)));
 releaseTag='pc-v59.1.0';
 assert.equal((await u.latest(signal)).source,'Game site');
 assert(requests.includes(feed));requests.length=0;
 status=404;
 assert.equal((await u.latest(signal)).source,'Game site');
 assert(requests.includes(feed));requests.length=0;
 u.state.high=u.active.m.version+1;
 await assert.rejects(u.latest(signal),{code:'STALE_FEED'})
}
async function simulate(choice){
 const ipcMain=new EventEmitter(),app=new EventEmitter(),status=[],windows=[];
 let started=0,installs=0,checks=0,resolveStart;
 const boot=new Promise(resolve=>resolveStart=resolve);
 class FakeUpdates{
  constructor(){this.active={m:{version:59,files:[]}};this.state={auto:true}}
  async init(){}
  async latest(){checks++;if(choice==='ahead')throw Object.assign(new Error(),{code:'STALE_FEED'});const version=choice==='changed'&&checks>1?61:60;return {m:{version},signed:{payload:String(version)}}}
  async plan(){return {total:12,need:['test']}}
  async install(){installs++;this.active.m.version=60}
  async start(){started++}
 }
 class FakeWindow extends EventEmitter{
  constructor(){super();windows.push(this); const w=this.webContents=new EventEmitter();
   Object.assign(w,{session:{webRequest:{onBeforeRequest(){}}},setWindowOpenHandler(){},send:(_,s)=>status.push(s)})
  }
  removeMenu(){}isDestroyed(){return false}destroy(){}
  async loadURL(url){this.webContents.mainFrame={url}}
 }
 ipcMain.handle=()=>{};
 Object.assign(app,{requestSingleInstanceLock:()=>true,getPath:()=>'.',whenReady:()=>boot});
 const electron={app,ipcMain,BrowserWindow:FakeWindow,protocol:{registerSchemesAsPrivileged(){},handle(){}}};
 vm.runInNewContext(fs.readFileSync(folder+'/entry.cjs','utf8'),{__dirname:folder,process:{argv:choice==='offline'?['--offline']:[]},AbortController,performance,require:n=>n==='electron'?electron:n==='./update.cjs'?{Updates:FakeUpdates}:n==='../saves.cjs'?{openSaves:async()=>({})}:require(n)});
 const tick=()=>new Promise(resolve=>setImmediate(resolve));
 resolveStart();await tick();
 if(choice==='offline'){
  assert.equal(checks,0);assert.equal(started,1);assert.equal(installs,0);
  assert.equal(windows.length,1);assert.equal(windows[0].webContents.mainFrame.url,'ediseu://game/index.html');return
 }
 assert.equal(checks,1);assert.equal(status.at(-1).phase,choice==='ahead'?'ready':'available');assert.equal(installs,0);
 const skip=choice==='decline'||choice==='ahead';
 const sender=windows[0].webContents;ipcMain.emit('launcher:command',{sender,senderFrame:sender.mainFrame},skip?'play':'apply');await tick();
 assert.equal(started,skip?1:0);
 assert.equal(installs,choice==='accept'?1:0);
 if(choice==='changed')assert.equal(status.at(-1).phase,'available')
}
(async()=>{await checkSource();for(const action of ['accept','decline','changed','offline','ahead'])await simulate(action);console.info('GitHub release, site fallback, approval, decline with old auto setting, changed offer passed')})().catch(e=>{console.error(e);process.exitCode=1})
