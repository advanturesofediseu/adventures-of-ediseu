'use strict';
const {contextBridge,ipcRenderer}=require('electron');
const state=ipcRenderer.sendSync('ediseu:read');
if(!state)throw Error('Save data unavailable');
contextBridge.exposeInMainWorld('ediseuPC',{
 getItem:key=>state[key]??null,
 setItem(key,value){
  if(state[key]===value)return;
  state[key]=value;
  ipcRenderer.send('ediseu:write',key,value)
 },
 finish:exit=>ipcRenderer.invoke('ediseu:finish',exit===true),
 onClose(callback){
  ipcRenderer.on('ediseu:close',()=>callback());
  ipcRenderer.send('ediseu:ready')
 }
});
window.addEventListener('DOMContentLoaded',()=>{
 const watcher=new MutationObserver(ready);
 function ready(){
  if(document.documentElement.classList.contains('rendered')){
   watcher.disconnect();ipcRenderer.send('ediseu:world-ready')
  }
 }
 watcher.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 ready()
});
