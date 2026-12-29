"use strict";
// The private planner at /gtd2. gtd.js draws the pages; this file asks for the password, then loads and saves the
// planner through a Google Apps Script (apps-script/gtd-private.gs). The script checks the password. The copy kept in
// this browser, for working offline, is encrypted with that password.
const VAULT='asy.gtd2.vault',SESSION='asy.gtd2.password',ENDPOINT=document.body.dataset.endpoint.trim();
const vaultState={password:'',key:null,salt:null,rev:0,dirty:false,edits:0,syncedAt:0,problem:'',open:false};
const b64=bytes=>{let s='';for(const b of new Uint8Array(bytes))s+=String.fromCharCode(b);return btoa(s)},unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const problems={
 wrong_password:'That password is not right.',
 too_many_tries:'Too many wrong passwords. Wait ten minutes, then try again.',
 not_set_up:'The Google script has no password yet. Add a script property named PASSWORD, at least 12 characters long.',
 offline:'Could not reach your Google script. Check your connection and try again.',
 unreadable:'The planner saved online could not be read.'
};

async function ask(action,extra={}){
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),30000);
 try{
  // Sent as plain text, because Google scripts cannot answer the check browsers make before sending JSON
  const r=await fetch(ENDPOINT,{method:'POST',body:JSON.stringify({action,password:vaultState.password,...extra}),signal:stop.signal});
  return await r.json();
 }catch(e){return {ok:false,error:'offline'}}finally{clearTimeout(timer)}
}

async function makeKey(password,salt){
 const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
const readVault=()=>{try{return JSON.parse(localStorage.getItem(VAULT))}catch(e){return null}};
let vaultWrite=Promise.resolve();
function writeVault(){
 return vaultWrite=vaultWrite.then(async()=>{
  const {key,salt,rev,dirty,syncedAt}=vaultState,iv=crypto.getRandomValues(new Uint8Array(12));
  const box=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify({data,rev,dirty,syncedAt})));
  localStorage.setItem(VAULT,JSON.stringify({salt:b64(salt),iv:b64(iv),box:b64(box),dirty}));storageOkay=true;
 }).catch(()=>{storageOkay=false;showStorage()});
}

// gtd.js calls this after every change
let saveTimer=0;
function privateChanged(){vaultState.dirty=true;vaultState.edits++;writeVault();clearTimeout(saveTimer);saveTimer=setTimeout(syncNow,1500);showSync()}
const syncText=()=>vaultState.problem?'Not synced':vaultState.dirty?'Saving…':vaultState.syncedAt?'Synced '+new Date(vaultState.syncedAt).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):'Not synced yet';
function showSync(){document.querySelectorAll('[data-sync]').forEach(x=>x.textContent=syncText());showStorage()}
function privateNotice(){
 const {problem}=vaultState;if(!problem)return '';
 return '<div class="notice">'+(problem==='offline'||problem==='busy'?'Working offline. Changes are kept on this device and will sync when Google can be reached.':esc(problems[problem]||'Your Google script had a problem. Changes are kept on this device for now.'))+'</div>';
}
const privateSettings=()=>'<section class="card settings-card"><h2>Private sync</h2><p>Your planner is saved in your own Google Sheet, and opens on any device with your password.</p><p class="note" data-sync>'+syncText()+'</p><div class="mini-actions"><button type="button" data-private="sync">Sync now</button><button type="button" data-private="lock">Lock</button></div></section>';

// New data must not replace the page under something half typed
const isBusy=()=>!!(drag||answerEdit||stepAdd||$('modal').open||(document.activeElement?.matches('input:not([type=checkbox]),textarea')&&document.activeElement.value));
const sameData=(a,b)=>{const plain=d=>JSON.stringify({...normalize(d),updatedAt:null});return plain(a)===plain(b)};
function takeOnline(answer){data=answer.data?normalize(JSON.parse(answer.data)):blank();vaultState.rev=answer.rev;vaultState.dirty=false}
// If the sheet was emptied or replaced, this device puts its planner back rather than emptying itself
const sheetEmptied=answer=>answer.ok&&answer.rev===0&&vaultState.rev>0;
function synced(){vaultState.syncedAt=Date.now();vaultState.problem='';writeVault()}

let syncing=null;
function syncNow(){if(!vaultState.open)return Promise.resolve();return syncing||=syncOnce().catch(()=>{vaultState.problem='unreadable'}).finally(()=>{syncing=null;showSync()})}
async function syncOnce(){
 clearTimeout(saveTimer);
 while(vaultState.dirty){
  const edits=vaultState.edits,mine=JSON.stringify(data);let answer=await ask('save',{rev:vaultState.rev,data:mine});
  if(answer.error==='conflict'){
   if(answer.data&&!sameData(JSON.parse(mine),JSON.parse(answer.data))){
    const keepMine=await chooseVersion(JSON.parse(answer.data));
    if(!keepMine){
     const kept=await ask('backup',{data:JSON.stringify(data)});if(!kept.ok){failed(kept.error);return}
     takeOnline(answer);synced();render();toast('Now using the online version');return;
    }
    vaultState.rev=answer.rev;const again=vaultState.edits;answer=await ask('save',{rev:answer.rev,data:JSON.stringify(data),keepOld:true});
    if(answer.error==='conflict')continue;
    if(!answer.ok){failed(answer.error);return}
    vaultState.rev=answer.rev;vaultState.dirty=vaultState.edits!==again;synced();continue;
   }
   vaultState.rev=answer.rev;vaultState.dirty=!answer.data||vaultState.edits!==edits;synced();continue;
  }
  if(!answer.ok){failed(answer.error);return}
  vaultState.rev=answer.rev;vaultState.dirty=vaultState.edits!==edits;synced();
 }
 const answer=await ask('load',{rev:vaultState.rev});if(!answer.ok){failed(answer.error);return}
 if(sheetEmptied(answer)){vaultState.dirty=true;saveTimer=setTimeout(syncNow,100);return}
 if(answer.unchanged||vaultState.dirty||isBusy()){vaultState.problem='';if(answer.unchanged)synced();else if(vaultState.dirty)saveTimer=setTimeout(syncNow,1500);return}
 takeOnline(answer);synced();render();
}
function failed(error){vaultState.problem=error;if(error==='wrong_password')lock('Your password has changed. Enter the new one.')}

// Two devices changed the planner since they last synced. The version not chosen goes to the Backups sheet.
function chooseVersion(online){
 return new Promise(done=>{
  const when=d=>d.updatedAt?new Date(d.updatedAt).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'an unknown time',box=$('conflict');
  $('conflictText').textContent='This device was last changed '+when(data)+'. The online version was last changed '+when(online)+', on another device. The one you do not keep is saved in the Backups sheet.';
  const pick=mine=>{box.oncancel=null;box.close();done(mine)};
  $('keepMine').onclick=()=>pick(true);$('keepOnline').onclick=()=>pick(false);box.oncancel=e=>e.preventDefault();box.showModal();
 });
}

const lockNote=(text,bad)=>{$('lockNote').textContent=text;$('lockNote').classList.toggle('bad',!!bad)};
async function lock(message=''){
 if(!vaultState.open)return;
 vaultState.open=false;clearTimeout(saveTimer);await vaultWrite;
 sessionStorage.removeItem(SESSION);if(message)sessionStorage.setItem(SESSION+'.note',message);location.reload();
}
function openPlanner(){
 vaultState.open=true;sessionStorage.setItem(SESSION,vaultState.password);
 $('lock').hidden=true;document.querySelector('.app').hidden=false;$('lockPassword').value='';render();showSync();
 if(vaultState.dirty)syncNow();
}
// The first time, the planner can start from the one already in this browser at /gtd
function firstPlanner(){
 let old=null;try{old=normalize(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
 if(!old||sameData(old,blank()))return Promise.resolve();
 return new Promise(done=>{
  $('lockForm').hidden=true;$('lockStart').hidden=false;lockNote('');
  $('startCopy').onclick=()=>{data=old;vaultState.dirty=true;vaultState.edits++;done()};$('startEmpty').onclick=()=>done();
 });
}
async function unlock(password){
 password=password.trim();if(!password)return;
 if(!ENDPOINT){lockNote('This page is not connected to Google yet.',true);return}
 vaultState.password=password;$('lockButton').disabled=true;lockNote('Opening…');
 try{
  const vault=readVault();let local=null;
  vaultState.salt=vault?unb64(vault.salt):crypto.getRandomValues(new Uint8Array(16));vaultState.key=await makeKey(password,vaultState.salt);
  if(vault)try{local=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(vault.iv)},vaultState.key,unb64(vault.box))))}catch(e){}
  const answer=await ask('load',{rev:local?local.rev:-1});
  if(!answer.ok&&(!local||['wrong_password','not_set_up'].includes(answer.error))){sessionStorage.removeItem(SESSION);lockNote(problems[answer.error]||'Your Google script had a problem. Try again in a minute.',true);return}
  if(vault?.dirty&&!local&&!confirm('This device has changes saved under an older password that never synced. Opening now discards them. Continue?')){lockNote('');return}
  if(local){data=normalize(local.data);Object.assign(vaultState,{rev:local.rev,dirty:local.dirty,syncedAt:local.syncedAt})}
  if(!answer.ok)vaultState.problem=answer.error;
  else if(sheetEmptied(answer))vaultState.dirty=true;
  else if(answer.rev===0&&!vaultState.dirty)await firstPlanner();
  else if(!answer.unchanged&&!vaultState.dirty)takeOnline(answer);
  if(answer.ok&&!vaultState.dirty)vaultState.syncedAt=Date.now();
  await writeVault();openPlanner();
 }catch(e){lockNote(problems.unreadable,true)}finally{$('lockButton').disabled=false}
}

$('lockForm').addEventListener('submit',e=>{e.preventDefault();unlock($('lockPassword').value)});
document.addEventListener('click',e=>{const act=e.target.closest('[data-private]')?.dataset.private;if(act==='sync')syncNow().then(()=>toast(vaultState.problem?'Could not sync':'Synced'));else if(act==='lock'&&(!vaultState.dirty||confirm('Some changes have not synced yet. They stay encrypted on this device until you unlock it again. Lock now?')))lock()});
document.addEventListener('visibilitychange',()=>{if(vaultState.open)syncNow()});
window.addEventListener('online',()=>syncNow());
setInterval(()=>{if(!document.hidden)syncNow()},60000);
{
 const note=sessionStorage.getItem(SESSION+'.note'),known=sessionStorage.getItem(SESSION);sessionStorage.removeItem(SESSION+'.note');
 if(!ENDPOINT)lockNote('This page is not connected to Google yet.');else if(note)lockNote(note);else if(known)unlock(known);
}
