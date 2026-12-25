'use strict';
const $=id=>document.getElementById(id),send=a=>window.launcher.send(a);
const units=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
const meter=document.querySelector('progress');
function display(s){
 document.body.dataset.phase=s.phase;
 $('version').textContent='V'+s.version;
 $('label').textContent=s.label;
 $('notes').textContent=s.notes;

 const busy=['working','checking','download'].includes(s.phase);
 for(const id of ['verify','restore','check'])$(id).disabled=busy;
 $('restore').hidden=!s.rollback;
 $('play').disabled=s.phase==='working';
 $('play').querySelector('em').textContent=s.phase==='available'?'Skip & Play':s.phase==='ready'||s.phase==='working'?'Play':'Play offline';
 // An offer carries the byte total but no downloaded count. Chromium
 // rejects NaN here and would abort the rest of the footer update.
 meter.hidden=s.phase!=='download';
 meter.value=!meter.hidden&&s.total>0&&Number.isFinite(s.done)?Math.min(1,Math.max(0,s.done/s.total)):0;
 $('detail').textContent=s.phase==='download'?units(s.done)+' / '+units(s.total)+(s.speed?'   •   '+units(s.speed)+'/s':''):
  s.phase==='available'?units(s.total)+' to download • Optional':s.phase==='ready'?'Version '+s.version+' installed   •   '+(s.source||'Local game'):'Your saves stay on this computer.';
 const action={download:['Pause','pause'],failed:['Retry','check'],paused:['Resume','apply']}[s.phase];
 $('action').hidden=!action;
 if(action){$('action').textContent=action[0];$('action').onclick=()=>send(action[1])}
}
function panel(notes){
 $('notesPane').hidden=!notes;$('optionsPane').hidden=notes;$('drawer').showModal()
}
$('notesButton').onclick=()=>panel(true);
$('settings').onclick=()=>panel(false);
$('close').onclick=()=>$('drawer').close();

$('install').onclick=()=>send('apply');
$('play').onclick=()=>send('play');
for(const id of ['check','verify','restore','quit'])$(id).onclick=()=>{$('drawer').close();send(id)};
window.launcher.listen(display)
