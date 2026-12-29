"use strict";
const KEY='asy.gtd.planner.v1', VERSION=1;
const buckets=['Inbox','Next Actions','Waiting For','Calendar','Someday / Maybe','Reference','Completed'];
const areas=['Creative practice','Career','Learning','Wellbeing','Relationships','Community','Financial wellbeing','Personal','Adventure & play'];
const contexts=['Anywhere','Digital','Home','Outside','Computer','Studio','Phone','Errands','Meeting'];
// Today's intentions use three simple places; the detailed contexts above roll up into them
const places=['Digital','Home','Outside'],placeOf=c=>({Computer:'Digital',Phone:'Digital',Errands:'Outside'}[c]||c);
const energies=['Low','Medium','High'],priorities=['Low','Medium','High'];
const horizons=[
 {name:'Purpose & principles',color:'c-coral',alt:'Horizon 5 · 50,000 ft',q:'Why do I do what I do?',review:'Annually'},
 {name:'Vision',color:'c-yellow',alt:'Horizon 4 · 40,000 ft',q:'What kind of life do I want in 3–5 years?',review:'Every 6–12 months'},
 {name:'Goals',color:'c-blue',alt:'Horizon 3 · 30,000 ft',q:'What outcomes do I want in 1–2 years?',review:'Quarterly'},
 {name:'Areas of focus',color:'c-slate',alt:'Horizon 2 · 20,000 ft',q:'What needs ongoing attention?',review:'Monthly'},
 {name:'Projects',color:'c-purple',alt:'Horizon 1 · 10,000 ft',q:'What am I actively working toward?',review:'Weekly'},
 {name:'Next actions',color:'c-green',alt:'Ground level',q:'What can I actually do next?',review:'Daily'}
];
// Banner art for Areas of life goals, in the Think page's flat shapes
const goalArt={
 'Life skills':'<rect x="58" y="58" width="38" height="26" rx="5" fill="#1a96f0"/><rect x="100" y="38" width="38" height="46" rx="5" fill="#a083e8"/><rect x="142" y="16" width="38" height="68" rx="5" fill="#f4624d"/><circle cx="77" cy="45" r="11" fill="#ecbb2c"/><path d="m153 40 6 6 11-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 'Creative growth':'<circle cx="152" cy="50" r="30" fill="#a083e8"/><path d="M62 66c10-20 20-20 26-6s16 12 24-6 16-16 22-4" fill="none" stroke="#f4624d" stroke-width="8" stroke-linecap="round"/><path d="M152 12q5 33 38 38-33 5-38 38-5-33-38-38 33-5 38-38z" fill="#ecbb2c"/><circle cx="92" cy="20" r="7" fill="#1a96f0"/>',
 'Personality growth':'<circle cx="80" cy="28" r="13" fill="#ecbb2c"/><path d="M126 84V44" stroke="#dff3ea" stroke-width="5"/><path d="M126 70c0-18-14-26-38-26 0 18 14 26 38 26z" fill="#35b58a"/><path d="M126 52c0-24 18-38 50-38 0 24-18 38-50 38z" fill="#1a96f0"/><path d="M92 84a34 14 0 0 1 68 0z" fill="#a083e8"/>',
 'Relationships & connection':'<circle cx="98" cy="37" r="14" fill="#f4624d"/><circle cx="98" cy="86" r="31" fill="#f4624d"/><circle cx="148" cy="37" r="14" fill="#a083e8"/><circle cx="148" cy="86" r="31" fill="#a083e8"/><path d="M123 67.700A31 31 0 0 1 129 86H117A31 31 0 0 1 123 67.700z" fill="#fff"/><path d="M123 25s-9-5.200-9-11a4.800 4.800 0 0 1 9-2.300A4.800 4.800 0 0 1 132 14c0 5.800-9 11-9 11z" fill="#ecbb2c"/>'
};
const lifeGoals=[
 {name:'Life skills',color:'c-blue'},
 {name:'Creative growth',color:'c-yellow'},
 {name:'Personality growth',color:'c-green'},
 {name:'Relationships & connection',color:'c-coral'}
];
// Creative Projects: one main topic branching into three kinds of project
const branches=[
 {name:'Installation',color:'c-coral'},
 {name:'IG content',color:'c-purple'},
 {name:'Physical products',color:'c-blue'}
];
// An arch, a photo and a box: one shape for each branch
const creativeArt='<circle cx="34" cy="22" r="8" fill="#ecbb2c"/><path d="M14 100V74a32 32 0 0 1 64 0v26H60V74a14 14 0 0 0-28 0v26z" fill="#f4624d"/><rect x="88" y="34" width="56" height="66" rx="9" fill="#a083e8"/><rect x="95" y="41" width="42" height="42" rx="5" fill="#fff"/><circle cx="107" cy="53" r="5" fill="#ecbb2c"/><path d="M95 78l12-13 8 8 9-12 13 15v2a5 5 0 0 1-5 5h-32a5 5 0 0 1-5-5z" fill="#35b58a"/><path d="M154 62l28-14 28 14-28 14z" fill="#8fcdfa"/><path d="M154 62l28 14v32l-28-14z" fill="#1a96f0"/><path d="M210 62l-28 14v32l28-14z" fill="#0c6fb8"/><path d="M182 6q3 15 17 17-14 3-17 17-3-14-17-17 14-2 17-17z" fill="#ecbb2c"/>';
const reviewGroups=[
 ['Get clear',['Collect loose notes, ideas and papers','Process inboxes to zero','Capture unfinished commitments']],
 ['Get current',['Review past and upcoming calendar','Review next actions','Review waiting-for items','Review all projects for a clear next action','Review checklists']],
 ['Get creative',['Revisit someday/maybe ideas','Review higher horizons as appropriate','Capture new opportunities']]
];
const nav=[['Workspace',['Today','My Lists']],['Personal growth',['Horizons','Areas of life goals','Creative Projects','Habits','Weekly Review']],['',['Settings']]];
// Lists shown on My Lists, in card order, with their colour class
const lists=[['Inbox','c-yellow'],['Next Actions','c-green'],['Calendar','c-blue'],['Projects','c-purple'],['Waiting For','c-coral'],['Someday / Maybe','c-yellow'],['Reference','c-slate'],['Completed','c-slate']];
const isList=name=>lists.some(([n])=>n===name);
const icons={
 'Digital':'<rect x="4.500" y="4.500" width="15" height="10.500" rx="2"/><path d="M2 19h20"/>',
 'Home':'<path d="m3 11.500 9-8 9 8M5.500 9.500V20h13V9.500M10 20v-6h4v6"/>',
 'Outside':'<path d="M12 21.500v-7M12 17l3-2.500M12 2.500l5 6.500h-2.500l4 5.500h-13l4-5.500H7z"/>',
 'Place':'<path d="M12 21.500s7-6.200 7-11.500a7 7 0 0 0-14 0c0 5.300 7 11.500 7 11.500z"/><circle cx="12" cy="10" r="2.500"/>',
 'Move':'<path d="M4.500 8.500h15M4.500 15.500h15"/>',
 'Edit':'<path d="m4 20 1-4.500L16 4.500l3.500 3.500L8.500 19z"/>',
 'Today':'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
 'My Lists':'<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
 'Inbox':'<path d="M21.5 12H16l-2 3h-4l-2-3H2.5"/><path d="M5.5 5.1 2.5 12v6a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2v-6l-3-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z"/>',
 'Next Actions':'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="m8.3 12.2 2.6 2.6 4.8-5.4"/>',
 'Calendar':'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4"/>',
 'Projects':'<path d="M3 7a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 'Waiting For':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'Someday / Maybe':'<path d="M8.8 15.2a6.5 6.5 0 1 1 6.4 0V18H8.8zM10 21.2h4"/>',
 'Reference':'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"/>',
 'Completed':'<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.7 2.7 5.3-6"/>',
 'Horizons':'<path d="m2.5 19 6.5-11.5 4 7 2.5-4L21.5 19z"/>',
 'Areas of life goals':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.800"/><circle cx="12" cy="12" r=".800"/>',
 'Creative Projects':'<circle cx="12" cy="5" r="2.500"/><circle cx="4.500" cy="19" r="2.500"/><circle cx="12" cy="19" r="2.500"/><circle cx="19.500" cy="19" r="2.500"/><path d="M12 7.500v9M4.500 16.500V12h15v4.500"/>',
 'Installation':'<path d="M4 20v-8.500a8 8 0 0 1 16 0V20M9 20v-7.500a3 3 0 0 1 6 0V20M2.500 20h19"/>',
 'IG content':'<rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M16.800 7.200h.010"/>',
 'Physical products':'<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
 'Habits':'<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>',
 'Weekly Review':'<path d="M9 4.5H7a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6.500a2 2 0 0 0-2-2h-2"/><rect x="9" y="2.800" width="6" height="3.500" rx="1"/><path d="m9 13.500 2.200 2.200 4-4.500"/>',
 'Settings':'<path d="M3.500 7H14M18 7h2.500M3.500 17H6M10 17h10.500"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 'Purpose & principles':'<circle cx="12" cy="12" r="9"/><path d="m15.800 8.200-2.200 5.400-5.400 2.200 2.200-5.400z"/>',
 'Vision':'<path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800"/>',
 'Goals':'<path d="M5 21V4h13.500l-3 4.500 3 4.500H5"/>',
 'Areas of focus':'<path d="m12 3.500 9 5-9 5-9-5zM3.500 13.500l8.500 4.700 8.500-4.700"/>'
};
const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||'')+'</svg>';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const parseDate=s=>new Date(s+'T12:00:00');const addDays=(s,n)=>{let d=parseDate(s);d.setDate(d.getDate()+n);return dateKey(d)};
const today=()=>dateKey(new Date());const weekStart=(s=today())=>addDays(s,-((parseDate(s).getDay()+6)%7));const pretty=s=>s?parseDate(s).toLocaleDateString(undefined,{month:'short',day:'numeric'}):'';
const monthDay=s=>parseDate(s).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
const blank=()=>({version:VERSION,tasks:[],projects:[],horizons:Array(6).fill(''),lifeGoals:Array(4).fill(''),creative:Array(3).fill(''),habits:[],habitChecks:{},reviews:{},daily:{},checkOrder:{date:'',ids:[]},updatedAt:null});
let data=blank(),storageOkay=true,loadFailure=false;
function normalize(d){
 if(!d||d.version!==VERSION||!Array.isArray(d.tasks)||!Array.isArray(d.projects)||!Array.isArray(d.horizons)||!Array.isArray(d.habits))throw Error('Unsupported backup format.');
 const str=(x,max=20000)=>typeof x==='string'?x.slice(0,max):'';
 const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(parseDate(x))?x:'';
 const id=x=>str(x,200)||uid();const unique=(arr)=>new Set(arr.map(x=>x.id)).size===arr.length;
 let o=blank();o.tasks=d.tasks.map(t=>{if(!t||typeof t!=='object'||!str(t.title).trim()||!buckets.includes(t.bucket))throw Error('Invalid task.');return{id:id(t.id),title:str(t.title,500),notes:str(t.notes),bucket:t.bucket,previous:buckets.includes(t.previous)&&t.previous!=='Completed'?t.previous:'Next Actions',area:str(t.area,100),projectId:str(t.projectId,200),context:contexts.includes(t.context)?t.context:'Anywhere',minutes:Math.max(1,Math.min(1440,Number(t.minutes)||15)),energy:energies.includes(t.energy)?t.energy:'Medium',priority:priorities.includes(t.priority)?t.priority:'Medium',date:date(t.date),time:/^\d{2}:\d{2}$/.test(t.time||'')?t.time:'',completed:date(t.completed),created:date(t.created)||today(),intention:date(t.intention)}});o.projects=d.projects.map(p=>{if(!p||!str(p.title).trim())throw Error('Invalid project.');return{id:id(p.id),title:str(p.title,500),outcome:str(p.outcome),area:str(p.area,100),target:date(p.target),status:['Active','On hold','Done'].includes(p.status)?p.status:'Active',notes:str(p.notes)}});o.horizons=Array.from({length:6},(_,i)=>str(d.horizons[i]));o.lifeGoals=Array.from({length:4},(_,i)=>str(d.lifeGoals?.[i]));o.creative=Array.from({length:3},(_,i)=>str(d.creative?.[i]));o.habits=d.habits.map(h=>{if(!h||!str(h.title).trim())throw Error('Invalid habit.');return{id:id(h.id),title:str(h.title,300),cue:str(h.cue,300),target:Math.max(1,Math.min(7,Math.floor(Number(h.target)||1))),area:str(h.area,100),created:date(h.created)||today(),archived:date(h.archived)}});
 if(!unique(o.tasks)||!unique(o.projects)||!unique(o.habits))throw Error('Duplicate records in backup.');
 o.tasks.forEach(t=>{if(t.projectId&&!o.projects.some(p=>p.id===t.projectId))t.projectId=''});
 for(const [k,v] of Object.entries(d.habitChecks||{})){if(date(k)&&v&&typeof v==='object')o.habitChecks[k]=Object.fromEntries(o.habits.filter(h=>v[h.id]===true).map(h=>[h.id,true]))}
 for(const [k,v] of Object.entries(d.reviews||{})){if(date(k)&&v&&typeof v==='object')o.reviews[k]={checks:Array.from({length:11},(_,i)=>v.checks?.[i]===true),reflection:str(v.reflection)}}
 for(const [k,v] of Object.entries(d.daily||{})){if(date(k)&&v&&typeof v==='object')o.daily[k]={focus:Array.from({length:3},(_,i)=>str(v.focus?.[i],500)),notes:str(v.notes)}}
 // A timeslot belongs to the day it was planned for
 o.tasks.forEach(t=>{if(t.bucket==='Next Actions'&&t.intention&&t.intention<today()&&!t.date)t.time=''});
 o.checkOrder={date:date(d.checkOrder?.date),ids:Array.isArray(d.checkOrder?.ids)?[...new Set(d.checkOrder.ids.map(x=>str(x,200)).filter(Boolean))]:[]};
 o.updatedAt=str(d.updatedAt,80)||null;return o
}
// The private planner at /gtd2 uses this file too; gtd-private.js unlocks it and keeps its data
const PRIVATE=document.body.dataset.endpoint!==undefined;
try{const raw=PRIVATE?null:localStorage.getItem(KEY);if(raw)data=normalize(JSON.parse(raw))}catch(e){storageOkay=false;loadFailure=true;}
function save(){data.updatedAt=new Date().toISOString();if(PRIVATE){privateChanged();return true}if(loadFailure){storageOkay=false;showStorage();return false}try{localStorage.setItem(KEY,JSON.stringify(data));storageOkay=true;showStorage();return true}catch(e){storageOkay=false;showStorage();return false}}
function showStorage(){$('storageAlert').innerHTML=storageOkay?(PRIVATE?privateNotice():''):'<div class="notice">Browser storage is unavailable or could not be read. Changes are only in memory. Export a backup in Settings before closing this page.</div>'}
let page='Today',lastList='Inbox',answerDrafts={},answerEdit=null,stepAdd=null,projectView='',habitWeek=weekStart(),reviewWeek=weekStart(),search='',areaFilter='All',ctx='All',mins='60',energy='Medium',toastTimer,modalHandler;
function toast(msg,undo){$('toast').textContent=msg;if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{$('toast').classList.remove('show');undo()};$('toast').append(b)}$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('toast').classList.remove('show');$('toast').querySelector('button')?.remove()},undo?6000:2500)}
function commit(msg){save();render();if(msg)toast(msg+(storageOkay?'':' · not saved to browser'))}
const activeTasks=()=>data.tasks.filter(t=>t.bucket!=='Completed');
const nextTasks=()=>data.tasks.filter(t=>t.bucket==='Next Actions'&&(!t.projectId||data.projects.some(p=>p.id===t.projectId&&p.status==='Active')));
const projectName=id=>data.projects.find(p=>p.id===id)?.title||'';
function navigate(p){page=p;answerEdit=stepAdd=null;if(isList(p))lastList=p;projectView='';search='';areaFilter='All';closeNav();render();window.scrollTo(0,0)}
function closeNav(){$('sidebar').classList.remove('open');$('overlay').classList.remove('open')}
function sidebar(){ $('sidebar').innerHTML='<div class="brand"><svg class="brandmark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#1c2541"/><circle cx="12" cy="13" r="6" fill="#f4624d"/><circle cx="21" cy="19" r="6" fill="#1a96f0"/><path d="M10 17l4.5 4.5L23 12" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><h2>My Life & Work</h2><small>Personal GTD planner</small></div>'+nav.map(([label,items])=>'<div class="nav-group">'+(label?'<div class="nav-caption">'+esc(label)+'</div>':'')+items.map(name=>{const on=page===name||(name==='My Lists'&&isList(page));return '<button class="nav-btn '+(on?'active':'')+'" data-nav="'+esc(name)+'" '+(on?'aria-current="page"':'')+'><span class="glyph">'+icon(name)+'</span>'+esc(name)+'</button>'}).join('')+'</div>').join('')+'<div class="sidefoot">'+(storageOkay?''+(PRIVATE?'<span data-sync>'+syncText()+'</span>':'Saved in this browser')+'':'Browser storage unavailable')+'<br>GTD · David Allen</div>'}
function listTitle(name,desc,button=''){return '<div class="page-title list-title"><div><h2>'+esc(name)+'</h2><p class="sub">'+esc(desc)+'</p></div>'+button+'</div>'}
function title(name,desc,button=''){return '<div class="page-title"><div><h1>'+esc(name)+'</h1><p class="sub">'+esc(desc)+'</p></div>'+button+'</div>'}
const btn=(label,action,extra='',cls='')=>'<button class="'+cls+'" data-action="'+action+'" '+extra+'>'+esc(label)+'</button>';
const opt=(list,selected)=>list.map(v=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(v)+'</option>').join('');
function tag(text,cls=''){return text?'<span class="tag '+cls+'">'+esc(text)+'</span>':''}
function taskHTML(t){let isDone=t.bucket==='Completed';return '<article class="task"><input type="checkbox" aria-label="'+(isDone?'Reopen':'Complete')+' '+esc(t.title)+'" data-complete="'+esc(t.id)+'" '+(isDone?'checked':'')+'><div class="task-main"><div class="task-title '+(isDone?'done':'')+'">'+esc(t.title)+'</div>'+(t.notes?'<div class="task-notes">'+esc(t.notes)+'</div>':'')+'<div class="tags">'+tag(projectName(t.projectId))+tag(t.area)+tag(t.context)+tag(t.minutes+' min')+tag(t.energy+' energy',t.energy==='High'?'high':'')+tag(t.priority+' priority',t.priority==='High'?'priority':'')+tag(t.date?pretty(t.date)+(t.time?' '+t.time:''):'')+(isDone?tag('Done '+pretty(t.completed)):'')+'</div></div>'+btn('Edit','edit-task','data-id="'+esc(t.id)+'"')+'</article>'}
function list(items,empty='No items here yet.'){return items.length?'<div class="list">'+items.map(taskHTML).join('')+'</div>':'<div class="empty">'+esc(empty)+'</div>'}
function progress(num,total){return '<div class="bar"><i style="width:'+Math.max(0,Math.min(100,total?num/total*100:0))+'%"></i></div>'}
// Today's intentions are Next Actions stamped with today's date. Left unfinished, they are ordinary next actions tomorrow.
const QUICK_MINUTES=10,intentionTimes=[2,5,10,15,25,30,45,60,90,120];
const blankDraft=()=>({title:'',minutes:'5',context:'Digital',energy:'Medium',priority:'Medium'});
let draft=blankDraft();
const isIntention=t=>t.intention===today();
function checklist(){const day=today();return data.tasks.filter(t=>(isIntention(t)&&['Next Actions','Completed'].includes(t.bucket))||(t.date===day&&(t.bucket==='Calendar'||(t.bucket==='Completed'&&t.previous==='Calendar'))))}
const rightNow=()=>nextTasks().filter(t=>!isIntention(t)||t.minutes<QUICK_MINUTES);
function intentionForm(){const sel=(name,label,options)=>'<div><label for="i-'+name+'">'+label+'</label><select id="i-'+name+'" name="'+name+'">'+options+'</select></div>';return '<form id="intentionForm" class="fields"><div class="full"><label for="i-title">Task</label><input id="i-title" name="title" required maxlength="500" autocomplete="off" placeholder="What do you intend to do today?" value="'+esc(draft.title)+'"></div>'+sel('minutes','Time needed',intentionTimes.map(v=>'<option value="'+v+'" '+(String(v)===draft.minutes?'selected':'')+'>'+v+' min</option>').join(''))+sel('context','Context',opt(places,draft.context))+sel('energy','Energy needed',opt(energies,draft.energy))+sel('priority','Priority',opt(priorities,draft.priority))+'<button type="submit" class="primary intention-add">Add to today</button></form>'}
const energyIcon=e=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6.5" width="17" height="11" rx="3"/><path d="M22 10.5v3"/>'+[6,10.500,15].slice(0,energies.indexOf(e)+1).map(x=>'<path d="M'+x+' 10.200v3.600" stroke-width="2.600"/>').join('')+'</svg>';
function checkRow(t){const place=placeOf(t.context);return '<li class="check-row p-'+esc(t.priority).toLowerCase()+'"><span class="check-line" role="img" aria-label="'+esc(t.priority)+' priority" title="'+esc(t.priority)+' priority"></span><input type="checkbox" aria-label="Complete '+esc(t.title)+'" data-complete="'+esc(t.id)+'"><div class="task-main"><div class="task-title">'+esc(t.title)+'</div><div class="check-meta"><span role="img" aria-label="Where: '+esc(place)+'" title="Where: '+esc(place)+'">'+icon(places.includes(place)?place:'Place')+'</span><span role="img" aria-label="Energy needed: '+esc(t.energy)+'" title="Energy needed: '+esc(t.energy)+'">'+energyIcon(t.energy)+'</span><span>'+icon('Waiting For')+t.minutes+' min</span></div></div><button type="button" class="check-move" data-move="'+esc(t.id)+'" aria-label="Move '+esc(t.title)+'. Drag, or press the up and down arrow keys." title="Drag to reorder or to a time">'+icon('Move')+'</button><button class="check-edit" data-action="edit-task" data-id="'+esc(t.id)+'" aria-label="Edit '+esc(t.title)+'">'+icon('Edit')+'</button></li>'}
// High to Low until tasks are moved by hand; that order lasts for the day. Tasks with a time sit on the timeline, and finished ones leave the list.
const isDone=t=>t.bucket==='Completed',rankOf=t=>priorities.indexOf(t.priority);
function orderedChecklist(){
 const items=checklist().sort((a,b)=>rankOf(b)-rankOf(a)),ids=data.checkOrder.date===today()?data.checkOrder.ids:[];
 const out=ids.map(id=>items.find(t=>t.id===id)).filter(Boolean);
 // Tasks added since the last move slot in above the first lower-priority one
 items.filter(t=>!ids.includes(t.id)).forEach(t=>{const at=out.findIndex(x=>rankOf(x)<rankOf(t));out.splice(at<0?out.length:at,0,t)});
 return out;
}
function saveCheckOrder(openIds){const queue=[...openIds];data.checkOrder={date:today(),ids:orderedChecklist().map(t=>isDone(t)?t.id:queue.shift()).filter(Boolean)}}
const DAY_START=6,SNAP=30,HOUR_PX=56,SHORTEST=30;
const clock=time=>{const [h,m]=time.split(':').map(Number);return (h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h<12?'am':'pm')};
const minutesOf=time=>{const [h,m]=time.split(':').map(Number);return h*60+m};
const timeAt=n=>String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const span=(start,minutes)=>clock(timeAt(start))+' – '+clock(timeAt(start+minutes));
// The timeline is drawn to scale: a block starts at its time and is as tall as the task is long. Very short tasks get
// the height of half an hour, so they can still be read and tapped.
const drawnLength=(start,minutes)=>Math.max(SHORTEST,Math.min(minutes,1440-start));
const blockPlace=(from,start,minutes)=>'top:'+(start-from*60)/60*HOUR_PX+'px;height:'+(drawnLength(start,minutes)/60*HOUR_PX-2)+'px;';
// Tasks at the same time share the width, side by side
function sideBySide(tasks){
 const out=[];let group=[],end=-1;
 const close=()=>{const columns=[];group.forEach(b=>{let c=columns.findIndex(e=>e<=b.start);if(c<0)c=columns.length;columns[c]=b.end;b.column=c});group.forEach(b=>b.columns=columns.length);out.push(...group);group=[]};
 tasks.map(t=>{const start=minutesOf(t.time);return {t,start,end:start+drawnLength(start,t.minutes)}}).sort((a,b)=>a.start-b.start||b.end-a.end).forEach(b=>{if(group.length&&b.start>=end)close();end=group.length?Math.max(end,b.end):b.end;group.push(b)});
 close();return out;
}
function timeBlock({t,start,column,columns},from){
 const place=placeOf(t.context),where='Where: '+esc(place),need='Energy needed: '+esc(t.energy);
 return '<li class="time-block p-'+esc(t.priority).toLowerCase()+(drawnLength(start,t.minutes)<45?' is-short':'')+(columns>1?' is-narrow':'')+'" style="'+blockPlace(from,start,t.minutes)+'left:'+column/columns*100+'%;width:calc('+100/columns+'% - 2px)"><span class="check-line" role="img" aria-label="'+esc(t.priority)+' priority" title="'+esc(t.priority)+' priority"></span><input type="checkbox" aria-label="Complete '+esc(t.title)+'" data-complete="'+esc(t.id)+'"><div class="task-main"><button type="button" class="task-title" data-action="edit-task" data-id="'+esc(t.id)+'" title="Edit">'+esc(t.title)+'</button><div class="block-meta"><span>'+span(start,t.minutes)+'</span><i role="img" aria-label="'+where+'" title="'+where+'">'+icon(places.includes(place)?place:'Place')+'</i><i role="img" aria-label="'+need+'" title="'+need+'">'+energyIcon(t.energy)+'</i></div></div><button type="button" class="check-move" data-move="'+esc(t.id)+'" aria-label="Move '+esc(t.title)+'. Drag, or press the up and down arrow keys." title="Drag to another time">'+icon('Move')+'</button><button class="check-edit" data-action="edit-task" data-id="'+esc(t.id)+'" aria-label="Edit '+esc(t.title)+'">'+icon('Edit')+'</button></li>'}
function checkBoard(){
 const items=orderedChecklist(),open=items.filter(t=>!isDone(t)),timed=open.filter(t=>t.time),loose=open.filter(t=>!t.time);
 const from=Math.min(DAY_START,...timed.map(t=>Math.floor(minutesOf(t.time)/60)));
 return '<h3 class="slot-title">Anytime</h3><ul class="tile-list check-list">'+loose.map(checkRow).join('')+'</ul>'+
  '<p class="tile-empty">'+(timed.length?'Drag a task here to take it off the timeline.':items.length?'All done for today.':'Nothing here yet.')+'</p>'+
  '<div class="timeline" data-from="'+from+'" style="--hour:'+HOUR_PX+'px"><div class="hours" aria-hidden="true">'+Array.from({length:24-from},(_,i)=>'<div class="hour"><span class="hour-label">'+clock(timeAt((from+i)*60))+'</span></div>').join('')+'</div><ul class="blocks" aria-label="Timeline">'+sideBySide(timed).map(b=>timeBlock(b,from)).join('')+'</ul>'+nowLine(from)+'</div>'}
function nowLine(from){const d=new Date(),n=d.getHours()*60+d.getMinutes();return n<from*60?'':'<div class="now-line" aria-hidden="true" style="top:'+(n-from*60)/60*HOUR_PX+'px"><span>'+clock(timeAt(n))+'</span></div>'}
// Moves the line on without redrawing the page under someone's finger
setInterval(()=>{const line=document.querySelector('.now-line'),box=document.querySelector('.timeline');if(!box)return;line?.remove();box.insertAdjacentHTML('beforeend',nowLine(Number(box.dataset.from)))},30000);
// Puts a task at a start time in minutes, or at a position in "Anytime" when start is null
function placeTask(id,start,index){
 const t=data.tasks.find(t=>t.id===id);if(!t)return;
 const anytime=[...document.querySelectorAll('.check-row')].map(rowId).filter(x=>x!==id),timed=[...document.querySelectorAll('.time-block:not(.is-ghost)')].map(rowId).filter(x=>x!==id),was=t.time;
 if(start===null){t.time='';anytime.splice(index,0,id)}else{t.time=timeAt(start);timed.push(id)}
 saveCheckOrder([...anytime,...timed]);commit(t.time===was?'':t.time?'Set for '+span(start,t.minutes):'Moved to Anytime');
}
function addIntention(){const title=draft.title.trim();if(!title){toast('Enter a task.');return}data.tasks.push({id:uid(),title,notes:'',bucket:'Next Actions',previous:'Next Actions',area:'',projectId:'',context:draft.context,minutes:Number(draft.minutes),energy:draft.energy,priority:draft.priority,date:'',time:'',completed:'',created:today(),intention:today()});draft=blankDraft();commit('Added to today');$('i-title').focus()}
function criteria(){return '<div class="filter-grid"><div><label for="contextFilter">Context</label><select id="contextFilter">'+opt(['All',...contexts],ctx)+'</select></div><div><label for="minutesFilter">Time available</label><select id="minutesFilter">'+['5','10','15','30','60','90','120','240','1440'].map(v=>'<option value="'+v+'" '+(v===mins?'selected':'')+'>'+(v==='1440'?'Any time':v+' min')+'</option>').join('')+'</select></div><div><label for="energyFilter">Energy available</label><select id="energyFilter">'+opt(energies,energy)+'</select></div></div>'}
function matching(){return rightNow().filter(t=>(ctx==='All'||t.context==='Anywhere'||t.context===ctx||placeOf(t.context)===ctx)&&t.minutes<=Number(mins)&&energies.indexOf(t.energy)<=energies.indexOf(energy)).sort((a,b)=>priorities.indexOf(b.priority)-priorities.indexOf(a.priority))}
function todayHTML(){let finished=data.tasks.filter(t=>t.bucket==='Completed'&&t.completed===today()),todays=checklist(),doneCount=todays.filter(t=>t.bucket==='Completed').length,matches=matching(),all=nextTasks(),pool=rightNow();return title('Today','Choose what fits your context, time, energy and priorities.')+
 '<div class="grid metrics">'+[['Inbox',data.tasks.filter(t=>t.bucket==='Inbox').length,'To clarify'],['Next Actions',all.length,'Available actions'],['Completed',finished.length,'Completed today']].map(([n,c,l])=>'<div class="metric-card"><small>'+l+'</small><div class="metric">'+c+'</div>'+btn('View '+n,'nav','data-page="'+n+'"')+'</div>').join('')+'</div>'+
 '<div class="section today-split"><section class="card"><div class="section-head"><h2>Today’s intentions</h2></div>'+intentionForm()+'</section><section class="card check-card"><div class="section-head"><h2>Today’s checklist</h2><small>'+doneCount+' of '+todays.length+' done</small></div>'+(todays.length?progress(doneCount,todays.length):'')+checkBoard()+'</section></div>'+
 '<section class="section card today-card"><h2>What can I do right now?</h2><p class="sub">Narrow your next actions by context, time and energy, then choose by priority.</p>'+criteria()+'<div class="progress-label"><span>'+matches.length+' of '+pool.length+' available actions</span><span>Priority order</span></div>'+progress(matches.length,pool.length)+list(matches,'No matching actions. Change the filters or capture a smaller next action.')+'</section>'+
 '<section class="section card"><div class="section-head"><h2>Done today</h2><small>'+finished.length+' completed</small></div>'+list(finished,'Completed actions will appear here.')+'</section>'}
const descs={'Inbox':'Capture freely. Clarify each item into a next action, project, waiting item, date-specific commitment or reference.','Next Actions':'Specific, physical actions you can take. Choose by context, time, energy and priority.','Waiting For':'Track delegated work and responses. Add a follow-up date if helpful.','Calendar':'Only date-specific commitments and actions belong here.','Someday / Maybe':'Ideas and possibilities without a current commitment.','Reference':'Useful information that requires no action.','Completed':'Review your completed actions or reopen them.'};
function bucketHTML(){let all=data.tasks.filter(t=>t.bucket===page),items=all.filter(t=>(areaFilter==='All'||t.area===areaFilter)&&(!search||[t.title,t.notes,t.area,projectName(t.projectId)].join(' ').toLowerCase().includes(search.toLowerCase())));if(page==='Next Actions')items.sort((a,b)=>priorities.indexOf(b.priority)-priorities.indexOf(a.priority));if(page==='Calendar'||page==='Waiting For')items.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.time.localeCompare(b.time));if(page==='Completed')items.sort((a,b)=>b.completed.localeCompare(a.completed));
 let content=page==='Calendar'&&items.length?[...new Set(items.map(t=>t.date||''))].map(d=>'<h3 class="agenda-date">'+(d?esc(monthDay(d)):'No date')+'</h3>'+list(items.filter(t=>(t.date||'')===d))).join(''):list(items);
 return listTitle(page,descs[page],page==='Completed'?'':btn('＋ Add item','new-task','data-bucket="'+esc(page)+'"','primary'))+'<div class="searchbar"><input id="taskSearch" placeholder="Search '+esc(page.toLowerCase())+'…" value="'+esc(search)+'" aria-label="Search tasks"><select id="areaFilter" aria-label="Filter life area">'+opt(['All',...new Set([...areas,...data.tasks.map(t=>t.area).filter(Boolean)])],areaFilter)+'</select></div><div id="taskResults">'+content+'</div>'}
function projectsHTML(){let p=data.projects.find(x=>x.id===projectView);if(p)return projectDetail(p);return listTitle('Projects','Define outcomes with a clear finish line. Keep at least one next action for every active project.',btn('＋ New project','new-project','','primary'))+'<div class="grid">'+(data.projects.length?data.projects.map(p=>{let tasks=data.tasks.filter(t=>t.projectId===p.id&&['Next Actions','Waiting For','Calendar','Completed'].includes(t.bucket)),done=tasks.filter(t=>t.bucket==='Completed').length,n=tasks.filter(t=>t.bucket==='Next Actions').length;return '<article class="card project-card"><div class="tags">'+tag(p.status)+tag(p.area)+tag(p.target?'Target '+pretty(p.target):'')+'</div><h2><button class="project-link" data-action="open-project" data-id="'+esc(p.id)+'">'+esc(p.title)+'</button></h2><p class="outcome">'+esc(p.outcome||'No outcome defined yet.')+'</p><div class="meta"><span>'+done+'/'+tasks.length+' actions completed</span><span>'+n+' next</span></div>'+progress(done,tasks.length)+(p.status==='Active'&&!n?'<p class="note needs-action">Needs a next action</p>':'')+'<div class="mini-actions">'+btn('Open','open-project','data-id="'+esc(p.id)+'"')+btn('Edit','edit-project','data-id="'+esc(p.id)+'"')+'</div></article>'}).join(''):'<div class="empty">No projects yet. Create one with a specific outcome.</div>')+'</div>'}
function projectDetail(p){let ts=data.tasks.filter(t=>t.projectId===p.id);const groups=['Next Actions','Waiting For','Calendar','Inbox','Someday / Maybe','Reference','Completed'];return btn('← All projects','back-project','','ghost back-link')+listTitle(p.title,p.outcome||'Define your desired outcome.',btn('Edit project','edit-project','data-id="'+esc(p.id)+'"'))+'<div class="card"><div class="tags">'+tag(p.status)+tag(p.area)+tag(p.target?'Target '+pretty(p.target):'')+'</div><p class="outcome" style="margin-top:12px">'+esc(p.notes||'No project notes yet.')+'</p></div><div class="section section-head"><h2>Project actions</h2>'+btn('＋ Next action','new-task','data-bucket="Next Actions" data-project="'+esc(p.id)+'"','primary')+'</div>'+groups.filter(g=>g==='Next Actions'||ts.some(t=>t.bucket===g)).map(g=>'<section class="section"><h3 class="agenda-date">'+g+'</h3>'+list(ts.filter(t=>t.bucket===g))+'</section>').join('')}
const listCount=name=>name==='Projects'?data.projects.filter(p=>p.status!=='Done').length:data.tasks.filter(t=>t.bucket===name).length;
function listsHeader(){const cards=page==='My Lists',view=(label,target,on)=>'<button data-nav="'+esc(target)+'" aria-pressed="'+on+'">'+label+'</button>';return '<div class="page-title"><div><h1>My Lists</h1><p class="sub">Everything you have captured, in one place.</p></div><div class="view-toggle" role="group" aria-label="View">'+view('Cards','My Lists',cards)+view('List',lastList,!cards)+'</div></div>'}
function listPage(){return listsHeader()+'<nav class="list-tabs" aria-label="Lists">'+lists.map(([name])=>'<button data-nav="'+esc(name)+'" '+(page===name?'class="active" aria-current="true"':'')+'>'+icon(name)+esc(name)+'<span class="nav-count">'+listCount(name)+'</span></button>').join('')+'</nav>'+(page==='Projects'?projectsHTML():bucketHTML())}
const CARD_ROWS=5;
function dayLabel(d){const now=today();return !d?'':d===now?'Today':d===addDays(now,1)?'Tomorrow':d>now&&d<addDays(now,7)?parseDate(d).toLocaleDateString(undefined,{weekday:'long'}):pretty(d)}
function cardItems(name){if(name==='Projects')return data.projects.filter(p=>p.status!=='Done').sort((a,b)=>(a.status==='On hold')-(b.status==='On hold'));const items=data.tasks.filter(t=>t.bucket===name);if(name==='Next Actions')items.sort((a,b)=>priorities.indexOf(b.priority)-priorities.indexOf(a.priority));if(name==='Calendar'||name==='Waiting For')items.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.time.localeCompare(b.time));if(name==='Completed')items.sort((a,b)=>b.completed.localeCompare(a.completed));return items}
function cardHead(name,heading){return '<span class="tile-icon">'+icon(name)+'</span><h2>'+heading+'</h2>'}
function boardHTML(){return listsHeader()+'<div class="board lists-board">'+lists.map(([name,color])=>{const items=cardItems(name),project=name==='Projects',more=items.length-CARD_ROWS;return '<section class="tile-card '+color+'"><div class="tile-top">'+cardHead(name,'<button class="tile-link" data-nav="'+esc(name)+'">'+esc(name)+'</button>')+'<span class="tile-count">'+items.length+'</span>'+(name==='Completed'?'':'<button class="tile-add" data-action="'+(project?'new-project':'new-task')+'" data-bucket="'+esc(name)+'" aria-label="Add to '+esc(name)+'">＋</button>')+'</div>'+(items.length?'<ul class="tile-list">'+items.slice(0,CARD_ROWS).map(x=>{const day=name==='Calendar'||name==='Waiting For'?dayLabel(x.date):'';return '<li><button class="tile-row" data-action="'+(project?'open-project':'edit-task')+'" data-id="'+esc(x.id)+'"><span class="tile-text">'+(day?'<b>'+esc(day)+(x.time?' '+esc(x.time):'')+':</b> ':'')+esc(x.title)+(project&&x.status==='On hold'?' <small>On hold</small>':'')+'</span></button></li>'}).join('')+'</ul>':'<p class="tile-empty">Nothing here yet.</p>')+(more>0?'<button class="tile-more" data-nav="'+esc(name)+'">'+more+' more</button>':'')+'</section>'}).join('')+'</div>'}
// Answers on Horizons and Areas of life goals. A key such as 'horizons:0' names the card; each card is
// saved as text with one bullet per line, so older data and backups keep working.
const answers=key=>{const [group,i]=key.split(':');return data[group][i].split('\n').map(l=>l.replace(/^\s*[-•*]\s+/,'').trim()).filter(Boolean)};
function setAnswers(key,items,msg){const [group,i]=key.split(':');data[group][i]=items.join('\n');commit(msg)}
function answerField(key,name,placeholder){return '<div class="answer-field"><ul class="tile-list bullets">'+answers(key).map((text,n)=>answerEdit&&answerEdit.key===key&&answerEdit.n===n?'<li><form class="bullet-form" data-edit-bullet><input name="text" value="'+esc(answerEdit.text)+'" maxlength="500" aria-label="Edit answer"><button class="primary">Save</button></form></li>':'<li><button class="bullet-text" data-action="edit-bullet" data-key="'+key+'" data-n="'+n+'" title="Edit">'+esc(text)+'</button><button class="bullet-del" data-action="delete-bullet" data-key="'+key+'" data-n="'+n+'" aria-label="Delete '+esc(text)+'">✕</button></li>').join('')+'</ul><form class="bullet-form" data-add-bullet="'+key+'"><input name="text" value="'+esc(answerDrafts[key]||'')+'" maxlength="500" autocomplete="off" aria-label="Add to '+esc(name)+'" placeholder="'+placeholder+'"><button class="primary">Enter</button></form></div>'}
function horizonHTML(){return title('Horizons of Focus','Connect your purpose and vision to the actions you take every day.')+'<div class="board horizons">'+horizons.map((h,i)=>'<section class="tile-card '+h.color+'"><div class="tile-top">'+cardHead(i===4?'Projects':i===5?'Next Actions':h.name,esc(h.name))+'</div><p class="question">'+esc(h.q)+'</p><small>'+esc(h.alt)+' · Review '+esc(h.review.toLowerCase())+'</small>'+answerField('horizons:'+i,h.name,'Add an answer…')+(i===4?'<button class="tile-more" data-nav="Projects">Open '+data.projects.filter(p=>p.status==='Active').length+' active projects</button>':i===5?'<button class="tile-more" data-nav="Next Actions">Open '+nextTasks().length+' next actions</button>':'')+'</section>').join('')+'</div>'}
// Lists whose entries can be broken down, with the words used for them
const stepLists={lifeGoals:{add:'Add a goal…',step:'Sub-goal',inline:true},creative:{add:'Add a project…',step:'Step'}},hasSteps=key=>key.split(':')[0] in stepLists;
// Sub-goals and steps are saved as "[ ] text" or "[x] text" lines under their goal, in the same text as the goals
const stepOf=line=>{const m=/^\[([ x])\]\s+(.+)$/.exec(line);return m&&{done:m[1]==='x',text:m[2]}};
const stepLine=(text,done)=>'['+(done?'x':' ')+'] '+text;
function goalTree(key){const goals=[];answers(key).forEach((line,n)=>{const step=goals.length?stepOf(line):null;if(step)goals.at(-1).steps.push({...step,n});else goals.push({text:line,n,steps:[]})});return goals}
const at=(key,n)=>'data-key="'+key+'" data-n="'+n+'"';
const editing=(key,n)=>answerEdit&&answerEdit.key===key&&answerEdit.n===n;
const editForm=()=>'<form class="bullet-form" data-edit-bullet><input name="text" value="'+esc(answerEdit.text)+'" maxlength="500" aria-label="Edit"><button class="primary">Save</button></form>';
const delButton=(key,x)=>'<button class="bullet-del" data-action="delete-bullet" '+at(key,x.n)+' aria-label="Delete '+esc(x.text)+'">✕</button>';
const stepCells=(key,x)=>{
 if(editing(key,x.n))return editForm();
 const box='<input type="checkbox" data-step '+at(key,x.n)+' aria-label="'+esc(x.text)+'">',text='<button class="step-text" data-action="edit-bullet" '+at(key,x.n)+' title="Edit">'+esc(x.text)+'</button>';
 return key.startsWith('creative')?swipeRow('<label class="tick">'+box+'</label>'+text,delButton(key,x)):box+text+delButton(key,x)};
// On Creative Projects ✕ is out of sight: swiping a row left uncovers it, and a mouse sees it on hover.
const swipeRow=(main,del)=>'<div class="swipe"><div class="swipe-main">'+main+'</div>'+del+'</div>';
function goalField(key,name){
 const words=stepLists[key.split(':')[0]];
 const goalRow=g=>{const adding=stepAdd&&stepAdd.key===key&&stepAdd.n===g.n;
  const plus='<button class="step-add" data-action="add-step" '+at(key,g.n)+' aria-label="Add a '+words.step.toLowerCase()+' to '+esc(g.text)+'">＋</button>';
  const input='<input name="text" value="'+esc(adding?stepAdd.text:'')+'" maxlength="500" autocomplete="off" enterkeyhint="done" aria-label="'+words.step+' for '+esc(g.text)+'"'+(words.inline?'':' placeholder="'+words.step+'…"')+'>';
  // Goals type straight into a new checkbox line; projects get a small form
  // Steps checked off before they were cleared automatically stay in the saved text but are not shown
  const rows=g.steps.filter(x=>!x.done).map(x=>'<li>'+stepCells(key,x)+'</li>').join('')+(adding&&words.inline?'<li class="step-new"><span class="step-box"></span><form data-add-step data-inline>'+input+'</form></li>':'');
  const below=words.inline?'':adding?'<form class="bullet-form" data-add-step>'+input+'<button class="step-add" aria-label="Save '+words.step.toLowerCase()+'">＋</button></form>':plus;
  const goalText='<button class="bullet-text" data-action="edit-bullet" '+at(key,g.n)+' data-move-goal title="Tap to edit, or hold and drag to move" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown">'+esc(g.text)+'</button>';
  return '<li class="goal-item">'+(editing(key,g.n)?editForm():(words.inline?goalText+plus+delButton(key,g):swipeRow(goalText,delButton(key,g))))+(rows||below?'<div class="steps">'+(rows?'<ul>'+rows+'</ul>':'')+below+'</div>':'')+'</li>'};
 return '<div class="answer-field"><ul class="tile-list bullets">'+goalTree(key).map(goalRow).join('')+'</ul><form class="bullet-form" data-add-bullet="'+key+'"><input name="text" value="'+esc(answerDrafts[key]||'')+'" maxlength="500" autocomplete="off" aria-label="Add to '+esc(name)+'" placeholder="'+words.add+'"><button class="primary">Enter</button></form></div>'}
// Leaving a new sub-goal line keeps what was typed. The page is patched in place, not redrawn, so a tap that caused it still lands.
document.addEventListener('focusout',e=>{
 const form=e.target.closest?.('[data-inline]');if(!form||!stepAdd)return;
 const row=form.closest('li'),{key,n}=stepAdd,text=stepAdd.text.trim(),mine=stepAdd;
 if(!text){setTimeout(()=>{if(stepAdd===mine&&row.isConnected&&!row.contains(document.activeElement)&&!stepAdd.text){stepAdd=null;row.remove()}},300);return}
 const goal=goalTree(key).find(g=>g.n===n);if(!goal)return;
 stepAdd=null;const pos=n+goal.steps.length+1,items=answers(key),[group,i]=key.split(':');items.splice(pos,0,stepLine(text,false));data[group][i]=items.join('\n');save();
 document.querySelectorAll('[data-key="'+key+'"][data-n]').forEach(x=>{if(Number(x.dataset.n)>=pos)x.dataset.n=Number(x.dataset.n)+1});
 row.className='';row.innerHTML=stepCells(key,{n:pos,text,done:false});
});
function submitStep(form){
 const text=form.elements.text.value.trim(),{key,n}=stepAdd;if(!text){stepAdd=null;render();return}
 const goal=goalTree(key).find(g=>g.n===n);if(!goal){stepAdd=null;render();return}
 const items=answers(key);items.splice(n+goal.steps.length+1,0,stepLine(text,false));stepAdd.text='';setAnswers(key,items,'Added');
 document.querySelector('[data-add-step] input').focus()}
// Moves a goal, with its sub-goals, to a position in any area
function placeGoal(row,card,index){
 const from=row.querySelector('[data-move-goal]').dataset,to=card.dataset.area,n=Number(from.n);
 const blocks=key=>{const lines=answers(key);return goalTree(key).map(g=>({n:g.n,lines:lines.slice(g.n,g.n+g.steps.length+1)}))};
 const source=blocks(from.key),moved=source.find(g=>g.n===n);if(!moved)return;
 const rest=source.filter(g=>g!==moved),dest=to===from.key?rest:blocks(to);dest.splice(index,0,moved);
 const store=(key,list)=>{const [group,i]=key.split(':');data[group][i]=list.flatMap(g=>g.lines).join('\n')};
 store(from.key,rest);store(to,dest);answerEdit=stepAdd=null;
 commit(to===from.key?'':'Moved to '+card.querySelector('h2').textContent);
}
// A finished step leaves the list, with a moment to undo
function finishStep(key,n){const before=answers(key),after=before.filter((_,k)=>k!==n);setAnswers(key,after);toast('Done and removed',()=>{if(answers(key).join('\n')===after.join('\n'))setAnswers(key,before,'Restored');else toast('The list has changed since, so this can’t be undone')})}
function lifeGoalsHTML(){return title('Areas of life goals','What you are growing toward, one area of life at a time.')+'<div class="goals">'+lifeGoals.map((g,i)=>'<section class="goal-card '+g.color+'" data-area="lifeGoals:'+i+'"><div class="goal-banner"><svg viewBox="52 0 140 84" aria-hidden="true">'+goalArt[g.name]+'</svg><h2>'+esc(g.name)+'</h2></div>'+goalField('lifeGoals:'+i,g.name)+'</section>').join('')+'</div>'}
// The whole tree shows at every size; phones swipe it sideways under a banner that stays put
function creativeHTML(){return '<div class="tree-scroll" tabindex="0" role="region" aria-label="Creative Projects tree"><div class="tree"><header class="tree-root"><svg viewBox="0 0 224 100" aria-hidden="true">'+creativeArt+'</svg><h1>Creative Projects</h1></header><div class="tree-lines" aria-hidden="true"><i></i><i></i><i></i></div><div class="branches">'+
 branches.map((b,i)=>'<section class="branch goal-card '+b.color+'" data-area="creative:'+i+'"><h2 class="branch-head"><span class="branch-icon">'+icon(b.name)+'</span><span>'+esc(b.name)+'</span></h2>'+goalField('creative:'+i,b.name)+'</section>').join('')+'</div></div></div>'}
function submitBullet(form){const text=form.elements.text.value.trim(),key=form.dataset.addBullet;if(key!==undefined){if(!text){toast('Type something first.');return}answerDrafts[key]='';setAnswers(key,[...answers(key),text],'Added');document.querySelector('[data-add-bullet="'+key+'"] input').focus()}else if(answerEdit){const {key,n}=answerEdit;if(!text){toast('Type something, or use ✕ to delete it.');return}const step=answerEdit.step;answerEdit=null;setAnswers(key,answers(key).map((b,k)=>k===n?(step?stepLine(text,step.done):text):b),'Saved')}}
function habitsHTML(){let days=Array.from({length:7},(_,i)=>addDays(habitWeek,i)),end=days[6],habits=data.habits.filter(h=>h.created<=end&&(!h.archived||h.archived>habitWeek));let cells=habits.map(h=>{let count=days.filter(d=>data.habitChecks[d]?.[h.id]).length;return '<tr><td><div class="habit-name">'+esc(h.title)+'</div><small>'+esc(h.cue||h.area||'')+'</small><br>'+btn('Edit','edit-habit','data-id="'+esc(h.id)+'"','habit-edit')+'</td>'+days.map(d=>{let checked=!!data.habitChecks[d]?.[h.id],disabled=d>today()||d<h.created||(h.archived&&d>=h.archived);return '<td><button class="day '+(checked?'checked':'')+'" data-habit="'+esc(h.id)+'" data-day="'+d+'" aria-label="'+esc(h.title+' '+d)+'" aria-pressed="'+checked+'" '+(disabled?'disabled':'')+'>'+(checked?'✓':'·')+'</button></td>'}).join('')+'<td><strong>'+count+'/'+h.target+'</strong>'+progress(count,h.target)+'</td></tr>'}).join('');return title('Personal Growth & Habits','Track routines that need reminders. Keep habits flexible and grounded in your own areas of focus.',btn('＋ Add habit','new-habit','','primary'))+'<section class="card"><div class="habit-toolbar"><div class="date-label">'+pretty(habitWeek)+' – '+pretty(end)+', '+parseDate(end).getFullYear()+'</div><div class="mini-actions" style="margin:0">'+btn('‹','habit-prev','aria-label="Previous habit week"')+btn('This week','habit-current')+btn('›','habit-next','aria-label="Next habit week"')+'</div></div>'+(habits.length?'<div class="table-wrap"><table><thead><tr><th>Habit / cue</th>'+days.map((d,i)=>'<th>'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]+'<br>'+parseDate(d).getDate()+'</th>').join('')+'<th>Target</th></tr></thead><tbody>'+cells+'</tbody></table></div>':'<div class="empty" style="margin-top:16px">Add a habit and choose a realistic weekly frequency.</div>')+'<p class="note">Tap a day to log completion. Targets are weekly, not a perfect streak. Future dates are disabled.</p></section><section class="section card"><h2>Make habits easier</h2><p class="sub">Give each habit a cue and a specific behavior. For example, read for 10 minutes after making evening tea, or capture a creative idea after a studio session.</p></section>'}
function getReview(){return data.reviews[reviewWeek] ||= {checks:Array(11).fill(false),reflection:''}}
function reviewHTML(){let r=getReview(),n=r.checks.filter(Boolean).length,i=0;return title('Weekly Review','Clear your mind, bring your system up to date and make space for new possibilities.')+'<div class="card"><div class="habit-toolbar"><div><h2>'+pretty(reviewWeek)+' – '+pretty(addDays(reviewWeek,6))+'</h2><small>'+n+' of 11 review steps</small></div><div class="mini-actions" style="margin:0">'+btn('‹','review-prev','aria-label="Previous review week"')+btn('This week','review-current')+btn('›','review-next','aria-label="Next review week"')+'</div></div>'+progress(n,11)+'</div><div class="grid section">'+reviewGroups.map(([name,items])=>'<section class="card"><h2>'+name+'</h2>'+items.map(t=>{let index=i++;return '<div class="review-line"><input id="check-'+index+'" type="checkbox" data-review="'+index+'" '+(r.checks[index]?'checked':'')+'><label for="check-'+index+'">'+esc(t)+'</label></div>'}).join('')+'</section>').join('')+'</div><section class="card section"><h2>Reflection</h2><p class="sub">What moved forward? What no longer serves me? Which habit or project needs a different approach?</p><textarea id="reviewReflection" aria-label="Weekly reflection" style="margin-top:12px" rows="5" placeholder="Write your reflection…">'+esc(r.reflection)+'</textarea></section>'}
function settingsHTML(){return title('Settings & Data','Manage your planner and keep a portable backup.')+(PRIVATE?privateSettings():'')+'<section class="card settings-card"><h2>Your data</h2><p>'+(PRIVATE?'An export is a readable copy of your planner, without a password. Keep it somewhere safe.':'All planner data is stored in this browser for this website origin. It is not uploaded or synced. Export regularly, especially before changing devices or site domains.')+'</p><div class="mini-actions">'+btn('Export JSON backup','export','','primary')+btn('Import JSON backup','import')+'</div><p class="note">Import replaces the current planner after confirmation.</p></section><section class="card settings-card"><h2>Starter examples</h2><p>Load sample projects, actions, horizons and habits inspired by a creative practice. This only works when your planner has no records.</p>'+btn('Load example planner','sample')+'</section><section class="card settings-card"><h2>Reset planner</h2><p>Clears all planner records '+(PRIVATE?'on every device':'on this browser')+'. Export first if you want to keep them.</p>'+btn('Delete all planner data','reset','','danger')+'</section><section class="card settings-card"><h2>About</h2><p>Based on David Allen’s Getting Things Done method. Today’s intentions, energy categories and habit tracking are optional adaptations. No account or analytics. '+(PRIVATE?'Your planner is stored only in your Google Sheet and, encrypted, on your devices.':'Your planner data never leaves this browser.')+'</p></section>'}
function render(){const swiped=document.querySelector('.tree-scroll')?.scrollLeft;sidebar();$('todayDate').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});showStorage();$('content').innerHTML=page==='Today'?todayHTML():page==='My Lists'?boardHTML():isList(page)?listPage():page==='Horizons'?horizonHTML():page==='Areas of life goals'?lifeGoalsHTML():page==='Creative Projects'?creativeHTML():page==='Habits'?habitsHTML():page==='Weekly Review'?reviewHTML():settingsHTML();const tree=document.querySelector('.tree-scroll');if(tree&&swiped)tree.scrollLeft=swiped;document.querySelectorAll('[data-move-goal]').forEach(x=>x.addEventListener('touchmove',holdStill,{passive:false}));const tab=document.querySelector('.list-tabs .active');if(tab)tab.parentElement.scrollLeft=tab.offsetLeft-60}
function modal(title,body,handler,deleteId='',deleteAction=''){modalHandler=handler;$('modalContent').innerHTML='<div class="modal-head"><h2>'+esc(title)+'</h2><button type="button" class="ghost" data-action="close-modal" aria-label="Close">✕</button></div>'+body+'<div class="modal-actions">'+(deleteId?'<button type="button" class="danger" data-action="'+deleteAction+'" data-id="'+esc(deleteId)+'">Delete</button>':'')+'<button type="button" data-action="close-modal">Cancel</button><button type="submit" class="primary">Save</button></div>';$('modal').showModal();$('modalContent').querySelector('input,textarea,select')?.focus()}
function field(name,label,value='',type='text',extra=''){return '<div><label for="f-'+name+'">'+label+'</label><input id="f-'+name+'" name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></div>'}
function areaField(value){let choices=[...new Set([...areas,...data.tasks.map(t=>t.area).filter(Boolean),...data.projects.map(p=>p.area).filter(Boolean),...data.habits.map(h=>h.area).filter(Boolean)])];return '<div><label for="f-area">Life area</label><input id="f-area" name="area" list="life-areas" value="'+esc(value)+'" placeholder="Choose or type your own" maxlength="100"><datalist id="life-areas">'+choices.map(a=>'<option value="'+esc(a)+'"></option>').join('')+'</datalist></div>'}
function selectField(name,label,choices,value){return '<div><label for="f-'+name+'">'+label+'</label><select id="f-'+name+'" name="'+name+'">'+opt(choices,value)+'</select></div>'}
function textField(name,label,value='',placeholder=''){return '<div class="full"><label for="f-'+name+'">'+label+'</label><textarea id="f-'+name+'" name="'+name+'" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea></div>'}
const captureTo=[['Inbox','Decide later'],['Today','Today’s list'],['Next Actions','Next action'],['Someday / Maybe','Someday / Maybe'],['Waiting For','Waiting for'],['Calendar','Calendar'],['Reference','Reference']];
function captureModal(){modal('Capture','<div class="fields"><div class="full">'+field('title','What’s on your mind?','','text','required maxlength="500" autocomplete="off" placeholder="Capture a thought or commitment…"')+'</div><fieldset class="full choices"><legend>Where does it belong?</legend>'+captureTo.map(([v,label],i)=>'<label><input type="radio" name="place" value="'+esc(v)+'" '+(i?'':'checked')+'><span>'+esc(label)+'</span></label>').join('')+'</fieldset><div class="full capture-date">'+field('date','Date',today(),'date')+'</div>'+textField('notes','Extra details (optional)')+'</div>',f=>{
 if(!f.title.trim())throw Error('Enter an item title.');
 const forToday=f.place==='Today',bucket=forToday?'Next Actions':f.place,date=bucket==='Calendar'?f.date:'';
 if(bucket==='Calendar'&&!date)throw Error('Choose a date for a calendar commitment.');
 data.tasks.push({id:uid(),title:f.title.trim(),notes:f.notes,bucket,previous:bucket,area:'',projectId:'',context:'Anywhere',minutes:15,energy:'Medium',priority:'Medium',date,time:'',completed:'',created:today(),intention:forToday?today():''})})}
function taskModal(id='',bucket='Inbox',pid=''){let t=data.tasks.find(t=>t.id===id)||{title:'',notes:'',bucket,projectId:pid,area:'',context:'Anywhere',minutes:15,energy:'Medium',priority:'Medium',date:bucket==='Calendar'?today():'',time:'',created:today(),previous:'Next Actions',completed:''};let areaList=['',...new Set([...areas,...data.tasks.map(t=>t.area).filter(Boolean),...data.projects.map(p=>p.area).filter(Boolean)])];modal(id?'Edit / clarify item':'Capture / add item','<div class="fields"><div class="full">'+field('title','Item / next action',t.title,'text','required maxlength="500"')+'</div>'+selectField('bucket','GTD list',buckets,t.bucket)+areaField(t.area)+'<div class="full"><label for="f-projectId">Linked project</label><select id="f-projectId" name="projectId"><option value="">No project</option>'+data.projects.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===t.projectId?'selected':'')+'>'+esc(p.title)+'</option>').join('')+'</select></div>'+selectField('context','Context',contexts,t.context)+field('minutes','Estimated minutes',t.minutes,'number','min="1" max="1440" required')+selectField('energy','Energy needed',energies,t.energy)+selectField('priority','Priority',priorities,t.priority)+field('date','Date / follow-up',t.date,'date')+field('time','Time (optional)',t.time,'time')+textField('notes','Notes / reference links',t.notes)+'</div>',f=>{let n={...t,id:id||uid(),title:f.title.trim(),notes:f.notes,bucket:f.bucket,projectId:f.projectId,area:f.area,context:f.context,minutes:Number(f.minutes),energy:f.energy,priority:f.priority,date:f.date,time:f.time};if(!n.title)throw Error('Enter an item title.');if(n.bucket==='Calendar'&&!n.date)throw Error('Choose a date for a calendar commitment.');if(n.bucket==='Completed'&&t.bucket!=='Completed'){n.previous=t.bucket;n.completed=today()}else if(n.bucket!=='Completed'){n.completed='';n.previous=n.bucket}data.tasks=id?data.tasks.map(x=>x.id===id?n:x):[...data.tasks,n]},id,'delete-task')}
function projectModal(id=''){let p=data.projects.find(x=>x.id===id)||{title:'',outcome:'',area:'',target:'',status:'Active',notes:''};modal(id?'Edit project':'New project','<div class="fields"><div class="full">'+field('title','Project name',p.title,'text','required maxlength="500"')+'</div>'+textField('outcome','Desired outcome / definition of done',p.outcome,'What will be true when this is finished?')+areaField(p.area)+selectField('status','Status',['Active','On hold','Done'],p.status)+field('target','Target date (optional)',p.target,'date')+textField('notes','Planning notes, inspiration and references',p.notes)+'</div>',f=>{let n={...p,...f,id:id||uid(),title:f.title.trim()};if(!n.title)throw Error('Enter a project name.');data.projects=id?data.projects.map(x=>x.id===id?n:x):[...data.projects,n]},id,'delete-project')}
function habitModal(id=''){let h=data.habits.find(x=>x.id===id)||{title:'',cue:'',target:3,area:'',created:today(),archived:''};modal(id?'Edit habit':'New habit','<div class="fields"><div class="full">'+field('title','Habit',h.title,'text','required maxlength="300"')+'</div><div class="full">'+field('cue','Cue / when',h.cue,'text','placeholder="After evening tea…" maxlength="300"')+'</div>'+field('target','Times per week',h.target,'number','min="1" max="7" required')+areaField(h.area)+'</div>'+(id?'<p class="note">Delete removes this habit and its history.</p>':''),f=>{let n={...h,...f,id:id||uid(),title:f.title.trim(),target:Number(f.target)};if(!n.title)throw Error('Enter a habit.');data.habits=id?data.habits.map(x=>x.id===id?n:x):[...data.habits,n]},id,'delete-habit')}
function toggleTask(id){let t=data.tasks.find(t=>t.id===id);if(!t)return;if(t.bucket==='Completed'){t.bucket=t.previous||'Next Actions';t.completed=''}else{t.previous=t.bucket;t.bucket='Completed';t.completed=today()}commit(page==='Today'&&isDone(t)?'Done. Untick it under Done today to bring it back':'')}
function exportData(){let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='gtd-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Backup exported')}
function loadSample(){if(data.tasks.length||data.projects.length||data.habits.length||data.horizons.some(Boolean)||data.lifeGoals.some(Boolean)||data.creative.some(Boolean)||Object.values(data.daily).some(d=>d.focus.some(Boolean)||d.notes)||Object.values(data.reviews).some(r=>r.checks.some(Boolean)||r.reflection)){toast('Your planner already contains data. Examples were not loaded.');return}if(!confirm('Load illustrative starter examples?'))return;const p={id:uid(),title:'Immersive wellbeing pilot',outcome:'Design and host a pilot experience that encourages reflection and connection.',area:'Creative practice',target:'',status:'Active',notes:'Develop participant journey, test sensory elements, document feedback.'};data.projects=[p,{id:uid(),title:'Creative portfolio',outcome:'Publish a portfolio of five selected installation projects.',area:'Creative practice',target:'',status:'Active',notes:''}];const mk=(title,bucket,context,minutes,energy,priority,pid='',area='Creative practice')=>({id:uid(),title,bucket,context,minutes,energy,priority,projectId:pid,area,notes:'',date:'',time:'',created:today(),completed:'',previous:'Next Actions'});data.tasks=[mk('Sketch three participant journey concepts','Next Actions','Computer',30,'High','High',p.id),mk('Email venue to ask about availability','Next Actions','Anywhere',5,'Low','Medium',p.id),mk('Select five portfolio images','Next Actions','Computer',30,'Medium','High',data.projects[1].id),mk('Organize visual assets','Next Actions','Computer',15,'Low','Low'),mk('Explore artist residencies in Mexico','Someday / Maybe','Computer',30,'Medium','Medium'),mk('New installation idea to clarify','Inbox','Anywhere',15,'Medium','Medium'),mk('Collaborator feedback','Waiting For','Anywhere',5,'Low','Medium',p.id)];data.horizons=['Create meaningful experiences that enrich human life.\nLive with curiosity, creativity and intentionality.','Build a sustainable immersive art practice.\nHave time for relationships, travel and creative exploration.','Build a strong portfolio of immersive experiences.\nDevelop independent creative income streams.','Creative practice\nCareer & learning\nWellbeing\nLove & community\nFinancial wellbeing\nAdventure & play','',''];data.lifeGoals=['Cook five meals from memory\n[ ] Pick the five recipes\n[ ] Cook one new recipe each week\nManage money with a simple monthly plan','Finish one personal artwork each season','Speak up earlier and more kindly\nBe patient with slow progress','Plan unhurried time with close friends every month'];data.creative=['Light tunnel for a spring festival\n[ ] Sketch the layout\n[ ] Price the materials','Studio process series\n[ ] Film three short clips','Screen-printed poster set'];data.habits=[['Read for 10 minutes','After evening tea',4,'Learning'],['Creative experimentation','After opening the studio',3,'Creative practice'],['Meaningful connection','During unhurried time',2,'Relationships']].map(([title,cue,target,area])=>({id:uid(),title,cue,target,area,created:today(),archived:''}));save();navigate('Today');toast('Example planner loaded')}
$('modalForm').addEventListener('submit',e=>{e.preventDefault();try{const f=Object.fromEntries(new FormData(e.target));modalHandler(f);$('modal').close();commit('Saved')}catch(err){toast(err.message)}});
$('captureBtn').onclick=()=>captureModal();$('menu').onclick=()=>{$('sidebar').classList.toggle('open');$('overlay').classList.toggle('open')};$('overlay').onclick=closeNav;
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.nav){navigate(b.dataset.nav);return}if(b.dataset.habit){let d=b.dataset.day,id=b.dataset.habit;data.habitChecks[d] ||= {};if(data.habitChecks[d][id])delete data.habitChecks[d][id];else data.habitChecks[d][id]=true;commit();return}let a=b.dataset.action,id=b.dataset.id;if(!a)return;switch(a){
case 'nav':navigate(b.dataset.page);break;case 'new-task':taskModal('',b.dataset.bucket,b.dataset.project);break;case 'edit-task':taskModal(id);break;case 'new-project':projectModal();break;case 'edit-project':projectModal(id);break;case 'open-project':navigate('Projects');projectView=id;render();break;case 'back-project':projectView='';render();break;case 'edit-bullet':{const key=b.dataset.key,n=Number(b.dataset.n);const line=answers(key)[n],step=hasSteps(key)&&!goalTree(key).some(g=>g.n===n)?stepOf(line):null;stepAdd=null;answerEdit={key,n,step,text:step?step.text:line};render();document.querySelector('[data-edit-bullet] input').focus();break}case 'delete-bullet':{const key=b.dataset.key,n=Number(b.dataset.n);const count=hasSteps(key)?goalTree(key).find(g=>g.n===n)?.steps.length||0:0,shown=count&&goalTree(key).find(g=>g.n===n).steps.filter(x=>!x.done).length;if(confirm(shown?'Delete this and the '+shown+' under it?':'Delete this entry?')){answerEdit=stepAdd=null;setAnswers(key,answers(key).filter((_,k)=>k<n||k>n+count),'Deleted')}break}case 'add-step':answerEdit=null;stepAdd={key:b.dataset.key,n:Number(b.dataset.n),text:''};render();document.querySelector('[data-add-step] input').focus();break;case 'new-habit':habitModal();break;case 'edit-habit':habitModal(id);break;case 'close-modal':$('modal').close();break;
case 'delete-task':if(confirm('Delete this item?')){data.tasks=data.tasks.filter(t=>t.id!==id);$('modal').close();commit('Item deleted')}break;
case 'delete-project':if(confirm('Delete this project? Linked tasks will be kept but unlinked.')){data.projects=data.projects.filter(p=>p.id!==id);data.tasks.forEach(t=>{if(t.projectId===id)t.projectId=''});if(projectView===id)projectView='';$('modal').close();commit('Project deleted')}break;
case 'delete-habit':if(confirm('Delete this habit and its history?')){data.habits=data.habits.filter(h=>h.id!==id);Object.values(data.habitChecks).forEach(c=>delete c[id]);$('modal').close();commit('Habit deleted')}break;
case 'habit-prev':habitWeek=addDays(habitWeek,-7);render();break;case 'habit-next':habitWeek=addDays(habitWeek,7);render();break;case 'habit-current':habitWeek=weekStart();render();break;case 'review-prev':reviewWeek=addDays(reviewWeek,-7);render();break;case 'review-next':reviewWeek=addDays(reviewWeek,7);render();break;case 'review-current':reviewWeek=weekStart();render();break;
case 'export':exportData();break;case 'import':$('importFile').click();break;case 'sample':loadSample();break;case 'reset':if(confirm('Delete all planner data '+(PRIVATE?'on every device':'in this browser')+'? This cannot be undone without a backup.')){data=blank();loadFailure=false;answerDrafts={};stepAdd=null;draft=blankDraft();commit('Planner reset');navigate('Today')}break;
}});
document.addEventListener('change',e=>{let x=e.target;if(x.dataset.complete!==undefined){toggleTask(x.dataset.complete);return}if(x.dataset.step!==undefined){finishStep(x.dataset.key,Number(x.dataset.n));return}if(x.dataset.review!==undefined){getReview().checks[Number(x.dataset.review)]=x.checked;commit();return}if(x.id==='contextFilter'){ctx=x.value;render()}if(x.id==='minutesFilter'){mins=x.value;render()}if(x.id==='energyFilter'){energy=x.value;render()}if(x.id==='areaFilter'){areaFilter=x.value;render()}});
document.addEventListener('submit',e=>{if(e.target.id==='intentionForm'){e.preventDefault();addIntention()}else if(e.target.matches('[data-add-step]')){e.preventDefault();submitStep(e.target)}else if(e.target.matches('.bullet-form')){e.preventDefault();submitBullet(e.target)}});
document.addEventListener('input',e=>{let x=e.target;if(x.form?.id==='intentionForm'){draft[x.name]=x.value;return}const f=x.form;if(f?.dataset.addBullet!==undefined)answerDrafts[f.dataset.addBullet]=x.value;else if(f?.dataset.editBullet!==undefined&&answerEdit)answerEdit.text=x.value;else if(f?.dataset.addStep!==undefined&&stepAdd)stepAdd.text=x.value;else if(x.id==='reviewReflection'){getReview().reflection=x.value;save()}else if(x.id==='taskSearch'){search=x.value;const dom=document.createElement('div');dom.innerHTML=bucketHTML();$('taskResults').innerHTML=dom.querySelector('#taskResults').innerHTML}});
$('importFile').addEventListener('change',async e=>{let file=e.target.files[0];e.target.value='';if(!file)return;try{if(file.size>20*1024*1024)throw Error('Backup is too large.');let incoming=normalize(JSON.parse(await file.text()));if(!confirm('Replace all current planner data with this backup?'))return;data=incoming;loadFailure=false;save();navigate('Today');toast('Backup imported')}catch(err){toast('Import failed: '+err.message)}});
// Keep other open tabs current, so an older tab cannot save over newer data.
window.addEventListener('storage',e=>{if(PRIVATE||e.key!==KEY||!e.newValue)return;try{data=normalize(JSON.parse(e.newValue));loadFailure=false;storageOkay=true;render()}catch(err){}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;closeNav();if((answerEdit||stepAdd)&&!$('modal').open){answerEdit=stepAdd=null;render()}});
// Moving tasks around today's checklist, and goals around their areas. Nothing else in the page moves while dragging,
// so touch tracking is never lost; a line or a highlighted hour or area shows where the item will land.
let drag=null;
const rowId=row=>row.querySelector('[data-move]').dataset.move;
const dragKinds={
 task:{row:'.check-row,.time-block',zone:'.check-list',place:(row,zone,index,start)=>placeTask(rowId(row),start,index)},
 goal:{row:'.goal-item',zone:'.goal-card',place:placeGoal,sideways:true}
};
function clearDrop(){document.querySelectorAll('.drop-zone,.drop-before,.drop-after').forEach(x=>x.classList.remove('drop-zone','drop-before','drop-after'))}
// Over the timeline, a block of the task's real length shows the slot it will take
function overTimeline(){
 const box=document.querySelector('.timeline'),b=box.getBoundingClientRect(),list=box.querySelector('.blocks'),{row,y}=drag;let ghost=list.querySelector('.is-ghost');
 const over=y>=b.top;row.classList.toggle('over-timeline',over);if(!over){ghost?.remove();drag.slot=null;return false}
 const t=data.tasks.find(t=>t.id===rowId(row)),from=Number(box.dataset.from)*60,top=y-(row.matches('.time-block')?drag.grab:SNAP/120*HOUR_PX)-list.getBoundingClientRect().top;
 drag.slot=Math.max(from,Math.min(1440-drawnLength(0,t.minutes),from+Math.round(top/HOUR_PX*60/SNAP)*SNAP));
 if(!ghost){ghost=document.createElement('li');ghost.className='time-block is-ghost';ghost.innerHTML='<div class="task-main"><div class="task-title"></div><div class="block-meta"><span></span></div></div>';ghost.querySelector('.task-title').textContent=t.title;ghost.classList.toggle('is-short',drawnLength(0,t.minutes)<45);list.append(ghost)}
 ghost.style.cssText=blockPlace(from/60,drag.slot,t.minutes)+'left:0;width:100%';ghost.querySelector('.block-meta span').textContent=span(drag.slot,t.minutes);
 clearDrop();return true;
}
function placeDrag(){
 if(drag.kind===dragKinds.task&&overTimeline())return;
 const {row,kind,x,y}=drag;row.style.transform='';const home=row.getBoundingClientRect();
 row.style.transform='translate('+(kind.sideways?x-drag.grabX-home.left:0)+'px,'+(y-drag.grab-home.top)+'px)';
 let best=Infinity;
 document.querySelectorAll(kind.zone).forEach(z=>{const b=z.getBoundingClientRect(),away=Math.max(b.top-y,y-b.bottom,0)+(kind.sideways?Math.max(b.left-x,x-b.right,0):0);if(away<best){best=away;drag.zone=z}});
 const rows=[...drag.zone.querySelectorAll(kind.row)].filter(r=>r!==row);
 drag.index=rows.filter(r=>{const b=r.getBoundingClientRect();return b.top+b.height/2<y}).length;
 clearDrop();drag.zone.classList.add('drop-zone');
 if(rows[drag.index])rows[drag.index].classList.add('drop-before');else rows.at(-1)?.classList.add('drop-after');
}
function dragScroll(){
 if(!drag)return;
 if(!drag.row.isConnected){drag=null;return}
 const edge=70,by=drag.y<edge?-8:drag.y>innerHeight-edge?8:0;
 if(by&&drag.moved){window.scrollBy({top:by,behavior:'instant'});placeDrag()}
 // Brings the next branch into view when a project is held at the side of the screen
 const tree=drag.kind.sideways&&drag.moved&&document.querySelector('.tree-scroll'),side=drag.x<40?-6:drag.x>innerWidth-40?6:0;
 if(tree&&side){tree.scrollLeft=Math.max(0,Math.min(drag.maxLeft,tree.scrollLeft+side));placeDrag()}
 requestAnimationFrame(dragScroll);
}
// Goals have no handle: a finger holds the goal for a moment to pick it up, so taps still edit and swipes still scroll.
// A mouse can drag straight away.
const HOLD_MS=350;let ignoreClicksUntil=0;
function liftDrag(){
 drag.waiting=false;drag.held=true;drag.row.classList.add('is-moving');navigator.vibrate?.(10);
 // Keeps a sub-goal that is still being typed
 if(document.activeElement?.closest('[data-inline]'))document.activeElement.blur();
 requestAnimationFrame(dragScroll);
}
function endDrag(keep){
 if(!drag)return;const {row,kind,moved,zone,index,slot=null,waiting,held,timer}=drag;drag=null;clearTimeout(timer);
 if(waiting||!row.isConnected)return;
 if(held||moved)ignoreClicksUntil=performance.now()+120;
 if(!moved){row.classList.remove('is-moving');return}
 if(keep)kind.place(row,zone,index,slot);else render();
}
document.addEventListener('click',e=>{if(performance.now()<ignoreClicksUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('contextmenu',e=>{if(drag?.kind===dragKinds.goal)e.preventDefault()});
// Keeps the page still under a lifted goal. render() adds it to the goals alone, because the browser has to wait for a
// listener like this before it scrolls.
function holdStill(e){if(drag?.held&&e.cancelable)e.preventDefault()}
document.addEventListener('pointerdown',e=>{
 const handle=e.target.closest?.('[data-move],[data-move-goal]');if(!handle||e.button!==0||drag)return;
 const task=handle.matches('[data-move]'),kind=task?dragKinds.task:dragKinds.goal,row=handle.closest(kind.row),home=row.getBoundingClientRect(),waiting=!task&&e.pointerType!=='mouse';
 if(task)e.preventDefault();
 drag={row,kind,waiting,pointer:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,start:e.clientY,grabX:e.clientX-home.left,grab:e.clientY-home.top,moved:false};
 const tree=document.querySelector('.tree-scroll');if(tree)drag.maxLeft=tree.scrollWidth-tree.clientWidth;
 if(waiting)drag.timer=setTimeout(liftDrag,HOLD_MS);else requestAnimationFrame(dragScroll);
});
document.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.pointer||!drag.row.isConnected)return;
 drag.x=e.clientX;drag.y=e.clientY;const far=Math.max(Math.abs(drag.y-drag.start),Math.abs(drag.x-drag.startX));
 if(drag.waiting){if(far>8)endDrag(false);return}
 if(!drag.moved&&far<4)return;
 drag.moved=true;drag.row.classList.add('is-moving');placeDrag();
});
document.addEventListener('pointerup',e=>{if(e.pointerId===drag?.pointer)endDrag(true)});
document.addEventListener('pointercancel',e=>{if(e.pointerId===drag?.pointer)endDrag(false)});
document.addEventListener('keydown',e=>{
 const id=e.target.dataset?.move,step={ArrowUp:-1,ArrowDown:1}[e.key];if(!id||!step||drag)return;
 e.preventDefault();
 const t=data.tasks.find(t=>t.id===id),rows=[...document.querySelectorAll('.check-row')].map(rowId),from=Number(document.querySelector('.timeline').dataset.from)*60;
 if(t.time){const now=minutesOf(t.time),to=step<0?Math.ceil(now/SNAP-1)*SNAP:Math.floor(now/SNAP+1)*SNAP;if(to<from)placeTask(id,null,rows.length);else if(to<1440)placeTask(id,to)}
 else{const index=rows.indexOf(id)+step;if(index<0)return;if(index<rows.length)placeTask(id,null,index);else placeTask(id,from)}
 [...document.querySelectorAll('[data-move]')].find(b=>b.dataset.move===id)?.focus();
});
// Swiping the Creative Projects tree. The browser does all the scrolling itself; phones cancel a swipe that a script
// tries to steer. This only watches: once the page has come to rest it lines up the next branch, always onward in the
// direction of the swipe. A short, slow swipe left on a row uncovers its ✕ instead.
const REVEAL=50;let swipe=null,glide=0,restTimer=0;
const closeRows=except=>document.querySelectorAll('.swipe.open').forEach(x=>{if(x!==except)x.classList.remove('open')});
const treeEnd=tree=>tree.scrollWidth-tree.clientWidth;
function glideTo(tree,to){
 cancelAnimationFrame(glide);glide=0;const from=tree.scrollLeft;if(Math.abs(to-from)<1)return;
 const start=performance.now(),ms=matchMedia('(prefers-reduced-motion: reduce)').matches?1:260;
 const step=now=>{const t=Math.min(1,Math.max(0,(now-start)/ms));tree.scrollLeft=from+(to-from)*(1-(1-t)**3);glide=t<1&&tree.isConnected?requestAnimationFrame(step):0};
 glide=requestAnimationFrame(step);
}
function treeAtRest(){
 if(!swipe||swipe.down)return;const {tree,row,from}=swipe;swipe=null;if(!tree.isConnected||drag?.held)return;
 const all=[...tree.querySelectorAll('.branch')],stops=[...new Set(all.map(b=>Math.min(treeEnd(tree),b.offsetLeft-all[0].offsetLeft)))];
 const nearest=x=>stops.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a),now=tree.scrollLeft,home=nearest(from);
 if(row?.classList.contains('open')){if(now-from<REVEAL+20){glideTo(tree,home);return}row.classList.remove('open')}
 let to=nearest(now);
 if(to===home&&Math.abs(now-from)>8)to=stops[Math.max(0,Math.min(stops.length-1,stops.indexOf(home)+Math.sign(now-from)))];
 glideTo(tree,to);
}
const waitForRest=()=>{clearTimeout(restTimer);restTimer=setTimeout(treeAtRest,90)};
document.addEventListener('touchstart',e=>{
 const row=e.target.closest?.('.swipe'),tree=e.target.closest?.('.tree-scroll');closeRows(row);if(!tree)return;
 cancelAnimationFrame(glide);glide=0;clearTimeout(restTimer);
 const t=e.touches[0];swipe={tree,row,x:t.clientX,y:t.clientY,from:swipe?.tree===tree?swipe.from:tree.scrollLeft,wasOpen:!!row?.classList.contains('open'),down:true};
},{passive:true});
document.addEventListener('touchmove',e=>{
 if(!swipe?.down||!swipe.row||drag?.held)return;const {tree,row,wasOpen}=swipe,t=e.touches[0],dx=t.clientX-swipe.x;
 if(Math.abs(dx)<=Math.abs(t.clientY-swipe.y))return;
 // On the last branch there is nowhere further to go, so any swipe left means ✕
 const last=swipe.from>=treeEnd(tree)-1;row.classList.toggle('open',wasOpen?dx<0&&last:dx<-16&&(last||dx>-REVEAL));
},{passive:true});
for(const type of ['touchend','touchcancel'])document.addEventListener(type,e=>{if(swipe&&!e.touches.length){swipe.down=false;waitForRest()}},{passive:true});
document.addEventListener('scroll',e=>{if(swipe&&!swipe.down&&e.target===swipe.tree)waitForRest()},{capture:true,passive:true});
// Tapping a row that shows its ✕ just puts the ✕ away
document.addEventListener('click',e=>{const row=e.target.closest?.('.swipe.open');if(row&&!e.target.closest('.bullet-del')){e.preventDefault();e.stopImmediatePropagation();row.classList.remove('open')}},true);
document.addEventListener('keydown',e=>{
 const step={ArrowUp:-1,ArrowDown:1}[e.key],handle=e.target.closest?.('[data-move-goal]');if(!handle||!step||!e.altKey||drag)return;
 e.preventDefault();
 const row=handle.closest('.goal-item'),cards=[...document.querySelectorAll('.goal-card')],rowsOf=c=>[...c.querySelectorAll('.goal-item')];
 let card=row.closest('.goal-card'),index=rowsOf(card).indexOf(row)+step;
 if(index<0||index>=rowsOf(card).length){card=cards[cards.indexOf(card)+step];if(!card)return;index=step<0?rowsOf(card).length:0}
 const area=card.dataset.area;placeGoal(row,card,index);
 document.querySelectorAll('.goal-card[data-area="'+area+'"] [data-move-goal]')[index]?.focus();
});
if(!PRIVATE)render();
