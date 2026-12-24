'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('launcher',{
 send:action=>ipcRenderer.send('launcher:command',action),
 listen:callback=>ipcRenderer.on('launcher:status',(_,state)=>callback(state))
});
