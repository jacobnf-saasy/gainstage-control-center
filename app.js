{
const SUPABASE_URL='https://yopaaffiwwxeqsxpffqp.supabase.co';
const SUPABASE_KEY='sb_publishable_5HjsuMLscCpetga2vXDmgg_4Zfp6BZz';
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=k=>{const[a,b,c]=String(k).slice(0,10).split('-').map(Number);return new Date(a,b-1,c)};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https:\/\//.test(u||'')?u:'';
const NAME={};const HANDLES=()=>(D.allowed_users||[]).map(u=>u.handle);
const ownerOpts=sel=>HANDLES().map(h=>`<option value="${esc(h)}" ${h===sel?'selected':''}>${esc(NAME[h]||h)}</option>`).join('');
const SRC={zoom:'Zoom notes',slack:'Slack',radar:'Radar',manual:'Added here'};
const chip=s=>`<span class="chip ${esc(s)}">${esc(SRC[s]||s)}</span>`;
const fmt=(d,o)=>d.toLocaleDateString('en-US',o);
const fh=h=>(h%12||12)+(h<12?' AM':' PM');
const flame='<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 0C7 3 11 5 11 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z" fill="#F2B44A"/></svg>';
const CAD=[{off:-3,when:'Sat 1 PM',what:'Promo reel with “comment LIVE”',where:'IG · TikTok · FB',p:'Live'},{off:-2,when:'Sun',what:'Email to the list',where:'Email',p:'Live'},{off:-2,when:'Sun 3 PM',what:'Value post: member story or teaching carousel',where:'IG · FB',p:'Value'},{off:-1,when:'Mon 12 PM',what:'Value post: quick tip',where:'IG · TikTok · FB',p:'Value'},{off:-1,when:'Mon',what:'Story with the sign-up link',where:'IG',p:'Live'},{off:0,when:'Tue noon',what:'Reminder story',where:'IG · TikTok',p:'Live'},{off:0,when:'Tue 7:30',what:'“Starting in an hour” story',where:'IG',p:'Live'},{off:1,when:'Wed',what:'Value: full replay',where:'YouTube',p:'Value'},{off:2,when:'Thu 1 PM',what:'Value: quick-tip clip from the Live',where:'IG · TikTok · FB · Shorts',p:'Value'}];
const ASTAT=['unchecked','raw','edited','approved','scheduled','posted'];
const TABLES=['allowed_users','tasks','inbox','action_log','lives','live_ideas','promo_checks','signup_sources','post_ideas','assets','social_posts','social_snapshots','events','opportunities','platform_items','platform_updates','settings'];
const ORDER={allowed_users:'sort',tasks:'created_at',inbox:'created_at',action_log:'done_at',lives:'live_date',live_ideas:'created_at',post_ideas:'created_at',assets:'name',social_posts:'post_date',social_snapshots:'captured_on',events:'event_date',opportunities:'created_at',platform_items:'sort',platform_updates:'update_date'};
const DESC={action_log:1,social_snapshots:1,platform_updates:1,live_ideas:1,post_ideas:1,opportunities:1};
const D={};const UI={who:'both',mon:null,smon:null,sel:null,ssel:null,openDay:null,stab:'assets'};
try{Object.assign(UI,JSON.parse(localStorage.getItem('gs-cc-ui')||'{}'));}catch(e){}
const saveUI=()=>{try{localStorage.setItem('gs-cc-ui',JSON.stringify({who:UI.who,stab:UI.stab}))}catch(e){}};
let me=null;const today=new Date();
const toastEl=$('toast');let tt;
const toast=m=>{toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('on'),2400)};
const fail=e=>{console.error(e);toast('Couldn’t save: '+(e?.message||'unknown error'))};

async function loadAll(){
  const rs=await Promise.all(TABLES.map(t=>{let q=sb.from(t).select('*');if(ORDER[t])q=q.order(ORDER[t],{ascending:!DESC[t]});return q}));
  rs.forEach((r,i)=>{if(r.error)console.error(TABLES[i],r.error);D[TABLES[i]]=r.data||[]});
  (D.allowed_users||[]).forEach(u=>NAME[u.handle]=u.name);
  const ow=$('oppW');if(ow)ow.innerHTML=ownerOpts(me);
  render();
}
let rt;const reloadSoon=()=>{clearTimeout(rt);rt=setTimeout(loadAll,250)};
async function run(p){const r=await p;if(r.error){fail(r.error);return null}return r}

function setting(k){const s=(D.settings||[]).find(x=>x.key===k);return s?s.value:null}
function snapshot(){return (D.social_snapshots||[])[0]}
function nextTue(){const d=new Date(today);while(d.getDay()!==2)d.setDate(d.getDate()+1);return d}
const people=()=>UI.who==='both'?HANDLES():[UI.who];

function rToday(){
  $('dateLine').textContent=fmt(today,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const open=D.tasks.filter(t=>!t.done),pend=D.inbox.filter(i=>i.status==='pending'),nt=nextTue(),L=D.lives.find(l=>l.live_date===key(nt));
  $('miniStrip').innerHTML=[['Open to-dos',open.length],['Waiting for approval',pend.length],['Done and logged',D.action_log.length],['Next Live',fmt(nt,{month:'short',day:'numeric'})+(L?'':' · topic open')]]
    .map(([l,n])=>`<div class="card stat"><div class="n">${esc(n)}</div><div class="l">${esc(l)}</div></div>`).join('');
  $('lists').innerHTML=people().map(p=>{const ts=D.tasks.filter(t=>t.owner===p).sort((a,b)=>a.done-b.done);
    return `<div class="card list"><h2>${NAME[p]}’s day</h2>${ts.map(t=>`<label class="task ${t.done?'done':''}"><input type="checkbox" data-act="check" data-id="${t.id}" ${t.done?'checked':''}><span class="t"><span>${esc(t.text)}</span><span class="meta">${chip(t.source)}</span></span><button class="ghost" data-act="deltask" data-id="${t.id}" aria-label="Delete ${esc(t.text)}" style="min-height:30px;padding:0 8px;font-size:12px">×</button></label>`).join('')||'<p class="empty">Nothing on the list.</p>'}
    <form class="add" data-form="task" data-who="${p}"><label hidden for="add-${p}">New to-do for ${NAME[p]}</label><input id="add-${p}" placeholder="Add a to-do for ${NAME[p]}"><button>Add</button></form></div>`}).join('');
  $('inbox').innerHTML=pend.map(i=>`<div class="item"><div>${esc(i.text)}</div><div class="row">${chip(i.source)}<span class="small soft">for</span>
    <label hidden for="w-${i.id}">Assign to</label><select id="w-${i.id}" data-act="assign" data-id="${i.id}" style="width:auto;padding:4px 8px;font-size:14px">${ownerOpts(i.owner)}</select>
    <button class="pri" data-act="approve" data-id="${i.id}">Approve</button><button class="ghost" data-act="dismiss" data-id="${i.id}">Dismiss</button></div></div>`).join('')||'<p class="empty">All caught up.</p>';
}

function rOverview(){
  const nt=nextTue(),L=D.lives.find(l=>l.live_date===key(nt)),pend=D.inbox.filter(i=>i.status==='pending').length,cad=setting('cadence_approved')===true;
  const wk=new Date(today);wk.setDate(wk.getDate()+7);const wkPosts=D.social_posts.filter(p=>{const d=parse(p.post_date);return d>=new Date(today.getFullYear(),today.getMonth(),today.getDate())&&d<=wk}).length;
  const items=[];
  if(!L)items.push(['Lives',`Next Tuesday’s Live (${fmt(nt,{month:'short',day:'numeric'})}) has no topic yet.`]);
  if(pend)items.push(['Approvals',`${pend} item${pend>1?'s':''} waiting for approval.`]);
  if(!cad)items.push(['Socials','The weekly posting plan isn’t approved yet.']);
  if(!wkPosts)items.push(['Socials','Nothing is on the social calendar for the next 7 days.']);
  const unchecked=D.assets.filter(a=>a.status==='unchecked').length;if(unchecked)items.push(['Assets',`${unchecked} Dropbox clips haven’t been checked (edited? already posted?).`]);
  $('decisions').innerHTML=`<h2>NEEDS A DECISION · ${items.length}</h2>`+(items.map(([a,b])=>`<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')||'<div><span>Nothing waiting. Nice.</span></div>');
  const s=snapshot();const ig=s?s.data.platforms.find(p=>p.name==='Instagram'):null,tk=s?s.data.platforms.find(p=>p.name==='TikTok'):null;
  $('bigStrip').innerHTML=[['MRR','—','Kajabi connects next'],['Paid members','—','Kajabi connects next'],['Instagram followers',ig?ig.audience.toLocaleString():'—',s?'Metricool, as of '+fmt(parse(s.captured_on),{month:'short',day:'numeric'}):''],['TikTok followers',tk?tk.audience.toLocaleString():'—',s?'Metricool snapshot':''],['Done this week',D.action_log.filter(l=>new Date(l.done_at)>new Date(Date.now()-7*864e5)).length,'from the action log']]
    .map(([l,n,x])=>`<div class="card stat"><div class="l">${esc(l)}</div><div class="n">${esc(n)}</div><div class="l">${esc(x)}</div></div>`).join('');
  const cats=[['Social & content','Lee',`${D.social_posts.length} posts on the calendar · ${D.post_ideas.filter(p=>p.status==='active').length} ideas`],['Assets','Jake + Lee',`${D.assets.length} clips · ${D.assets.filter(a=>a.status==='posted').length} marked posted`],['Lives','Jake + Lee',`${D.lives.filter(l=>parse(l.live_date)>=today).length} upcoming scheduled · ${D.live_ideas.filter(i=>i.status==='active').length} ideas`],['Opportunities','Jake + Lee',`${D.opportunities.filter(o=>o.state==='open').length} open`],['Revenue & members','Reported from Kajabi','Not connected yet'],['Community','Jim','Not connected yet']];
  $('cats').innerHTML=cats.map(([t,o,d])=>`<div class="card"><h3>${esc(t)}</h3><div class="own">${esc(o)}</div><p class="small soft" style="margin:8px 0 0">${esc(d)}</p></div>`).join('')+
    `<div class="card"><h3>What’s still open</h3><div class="lag">${D.tasks.filter(t=>!t.done).slice(0,4).map(t=>`<div><span>${esc(t.text)}</span><span class="soft">${NAME[t.owner]}</span></div>`).join('')||'<div><span class="soft">Nothing open</span></div>'}</div></div>`;
}

function rSocials(){
  const s=snapshot();
  if(s){const d=s.data;
    $('snapLine').textContent=`Metricool snapshot · ${fmt(parse(s.period_start),{month:'short',day:'numeric'})} – ${fmt(parse(s.period_end),{month:'short',day:'numeric'})}`;
    $('plats').innerHTML=d.platforms.map(p=>`<div class="card plat"><h2>${esc(p.name)} <span class="up">${esc(p.change)}</span></h2><div class="big">${esc(Number(p.audience).toLocaleString())}</div><div class="small soft">${esc(p.audienceLabel)}</div><dl>${p.stats.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div>`).join('');
    const mx=Math.max(...d.igDaily);$('daily').innerHTML=d.igDaily.map(n=>`<div class="${n>mx*.45?'pk':''}" style="height:${Math.max(2,n/mx*100)}%"></div>`).join('');
    $('dailyAxis').innerHTML=`<span>${esc(fmt(parse(s.period_start),{month:'short',day:'numeric'}))}</span><span>${esc(fmt(parse(s.period_end),{month:'short',day:'numeric'}))}</span>`;
    $('findings').innerHTML=d.findings.map(f=>`<p>${esc(f)}</p>`).join('');
    $('topReels').innerHTML=d.topReels.map(r=>`<div class="post"><div class="cap">${esc(r[0])} <span class="small soft">· ${esc(r[1])}</span></div><div class="nums"><b>${Number(r[2]).toLocaleString()}</b> views<br>${esc(r[3])}</div></div>`).join('');
    $('dayNote').textContent=d.dayAvg.note;const top=Math.max(...d.dayAvg.days.map(x=>x[1]));
    $('dayBars').innerHTML=[1,2,3,4,5,6,0].map(i=>{const[n,v,c,f]=d.dayAvg.days[i];return `<div><div class="row" style="justify-content:space-between;font-size:14px"><span>${esc(n)}<span class="fl">${flame.repeat(f)}</span></span><span><b>${Number(v).toLocaleString()}</b> <span class="soft">· ${c} reel${c>1?'s':''}</span></span></div><div style="height:10px;border-radius:5px;background:#202622;margin-top:3px"><div style="height:10px;border-radius:5px;width:${v/top*100}%;background:${f===3?'var(--amber)':'#2F6B48'}"></div></div></div>`}).join('');
    $('hotHours').innerHTML=(d.hotList||[]).map(([n,t])=>`<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding-top:8px;font-size:14px"><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join('');
  } else $('plats').innerHTML='<p class="empty">No snapshot yet.</p>';
  const days=s?s.data.dayAvg.days:[['Sun',0,0,0],['Mon',0,0,0],['Tue',0,0,0],['Wed',0,0,0],['Thu',0,0,0],['Fri',0,0,0],['Sat',0,0,0]];
  const BH=s?s.data.bestHours:{ig:[12,12,12,12,12,12,12],tt:[10,10,10,10,10,10,10]};
  if(!UI.smon)UI.smon=key(new Date(today.getFullYear(),today.getMonth(),1));const sm=parse(UI.smon);
  $('smonLabel').textContent=fmt(sm,{month:'long',year:'numeric'});
  const st=new Date(sm);st.setDate(1-((sm.getDay()+6)%7));const cad=setting('cadence_approved')===true;
  let h=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<div class="dow">${x}</div>`).join('');
  for(let i=0;i<42;i++){const d=new Date(st);d.setDate(st.getDate()+i);if(i===35&&d.getMonth()!==sm.getMonth())break;const k=key(d),g=d.getDay(),out=d.getMonth()!==sm.getMonth(),fl=days[g][3];
    const items=D.social_posts.filter(p=>p.post_date===k).map(p=>`<div class="sp ${p.idea_id?'idea':''}"><span>${p.time_label?`<span class="tm">${esc(p.time_label)}</span> `:''}${esc(p.title)}<br><span class="soft">${esc(p.kind||'')}</span></span><button data-act="unpost" data-id="${p.id}" aria-label="Remove ${esc(p.title)}">×</button></div>`).join('');
    const ghosts=cad?CAD.filter(c=>{const t=new Date(d);t.setDate(d.getDate()-c.off);return t.getDay()===2}).map(c=>`<div class="ghostslot ${c.p==='Value'?'vs':''}">${c.p==='Value'?'':'Live: '}${esc(c.what)}</div>`).join(''):'';
    h+=`<div class="sday ${g===2?'tue':''} ${fl===3?'hot3':''} ${k===key(today)?'today':''}" style="${out?'opacity:.35':''}" data-drop="${k}" data-cal="social" data-act="sday" data-k="${k}"><span class="dn small">${d.getDate()}${g===2?' · Live':''}<span class="fl">${flame.repeat(fl)}</span></span><span class="besth">IG ${fh(BH.ig[g])} · TT ${fh(BH.tt[g])}</span>${items}${ghosts}</div>`}
  $('scal').innerHTML=h;
  $('cad').innerHTML=CAD.map(c=>`<div><span class="when">${esc(c.when)}</span><span><span class="pill ${c.p}">${c.p}</span> ${esc(c.what)} <span class="soft small">· ${esc(c.where)}</span></span></div>`).join('')+'<p class="small" style="margin:8px 0 0"><b class="green">Feed posts each week:</b> 4 value, 1 Live.</p>';
  $('cadState').innerHTML=cad?'<span class="chip" style="background:#1F3328;color:var(--green)">Approved</span> <button class="ghost" data-act="cadence" style="min-height:32px">Undo</button>':'<button class="pri" data-act="cadence">Approve plan</button>';
  $('stabA').setAttribute('aria-pressed',UI.stab==='assets');$('stabI').setAttribute('aria-pressed',UI.stab==='ideas');
  if(UI.stab==='assets'){
    const order={unchecked:1,raw:2,edited:0,approved:0,scheduled:3,posted:4};
    $('spanel').innerHTML=D.assets.slice().sort((a,b)=>(order[a.status]-order[b.status])||a.name.localeCompare(b.name)).map(a=>`<div class="asset" draggable="true" role="button" tabindex="0" data-act="spick" data-kind="asset" data-id="${a.id}" aria-pressed="${UI.ssel===a.id}">
      <b>${esc(a.name.replace(/\.(mov|mp4|m4v)$/i,''))}</b><span>${esc(a.folder)} · ${(a.size_bytes/1e6).toFixed(0)} MB</span>
      ${a.posted_on?`<span class="badge posted" style="align-self:flex-start">Posted ${esc(fmt(parse(a.posted_on),{month:'short',day:'numeric'}))}</span>`:''}
      <div class="row"><label class="small soft" for="as-${a.id}">Status</label><select id="as-${a.id}" data-act="astat" data-id="${a.id}">${ASTAT.map(x=>`<option ${x===a.status?'selected':''}>${x}</option>`).join('')}</select>${safeUrl(a.url)?`<a href="${esc(safeUrl(a.url))}" target="_blank" rel="noopener">Open in Dropbox</a>`:''}</div></div>`).join('')+'<p class="small soft">From Social Media Dump and Promo Vids. Links open in your own Dropbox.</p>';
  } else {
    $('spanel').innerHTML=D.post_ideas.filter(p=>p.status==='active').map(a=>`<div class="asset" draggable="true" role="button" tabindex="0" data-act="spick" data-kind="idea" data-id="${a.id}" aria-pressed="${UI.ssel===a.id}"><span class="pill ${esc(a.pillar)}" style="align-self:flex-start">${esc(a.pillar)}</span><b>${esc(a.title)}</b><span>${esc(a.why)}</span><button class="ghost" data-act="archidea" data-id="${a.id}" style="min-height:30px;font-size:12px;align-self:flex-start">Archive</button></div>`).join('')+
    `<button data-act="refresh" data-v="posts" style="width:100%;margin-top:4px">Refresh post ideas</button><form class="add" id="pideaForm"><label hidden for="pideaIn">New post idea</label><input id="pideaIn" placeholder="Add a post idea"><button>Add</button></form>`;
  }
}

function curMon(){if(!UI.mon)UI.mon=key(new Date(today.getFullYear(),today.getMonth(),1));return parse(UI.mon)}
function rLives(){
  const m=curMon();$('monLabel').textContent=fmt(m,{month:'long',year:'numeric'});
  const start=new Date(m);start.setDate(1-((m.getDay()+6)%7));
  let h=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="dow">${d}</div>`).join('');
  for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);if(i===35&&d.getMonth()!==m.getMonth())break;const k=key(d),L=D.lives.find(l=>l.live_date===k);
    const cls=['day',d.getMonth()!==m.getMonth()?'out':'',d.getDay()===2?'tue':'',k===key(today)?'today':''].join(' ');
    h+=`<button class="${cls}" data-act="day" data-k="${k}" data-drop="${k}" aria-label="${esc(d.toDateString())}${L?': '+esc(L.topic):''}"><span class="dn">${d.getDate()}</span>${L?`<span class="show">${esc(L.topic)}<small>${esc(L.guest||'')}</small></span>`:d.getDay()===2&&d.getMonth()===m.getMonth()?'<span class="slot">Live · open</span>':''}</button>`}
  $('cal').innerHTML=h;
  $('ideas').innerHTML=D.live_ideas.filter(i=>i.status==='active').map(i=>`<div class="idea" draggable="true" role="button" tabindex="0" data-act="pick" data-id="${i.id}" aria-pressed="${UI.sel===i.id}">
    <h3>${esc(i.title)}</h3><p>${esc(i.why||'')}</p><div class="row">${(i.sources||[]).map(s=>`<span class="chip">${esc(s)}</span>`).join('')}${i.guest?`<span class="chip radar">Guest: ${esc(i.guest)}</span>`:''}</div></div>`).join('')||'<p class="empty">No ideas waiting. Add one below.</p>';
  const L=UI.openDay&&D.lives.find(l=>l.live_date===UI.openDay);
  $('editor').innerHTML=UI.openDay?`<div class="editor card" style="background:var(--panel2)"><h2 style="font-size:18px">${esc(fmt(parse(UI.openDay),{weekday:'long',month:'long',day:'numeric'}))}</h2>
    <label>Topic<input id="edTopic" value="${esc(L?.topic||'')}" placeholder="What’s the Live about?"></label>
    <label>Guest<input id="edGuest" value="${esc(L?.guest||'')}" placeholder="Guest"></label>
    <label>Notes<input id="edNotes" value="${esc(L?.notes||'')}" placeholder="Notes"></label>
    <div class="row"><button class="pri" data-act="saveDay">Save</button>${L?'<button class="ghost" data-act="clearDay">Clear this day</button>':''}<button class="ghost" data-act="closeDay">Close</button></div></div>`:'';
  const S=D.signup_sources;
  $('sb').innerHTML=S.length?(()=>{const by={};S.forEach(x=>by[x.source]=(by[x.source]||0)+x.signups);const v=Object.entries(by).sort((a,b)=>b[1]-a[1]);const tot=v.reduce((a,x)=>a+x[1],0),mx=v[0][1]||1;
    return v.map(([s,n],i)=>`<div style="margin-bottom:8px"><div class="row" style="justify-content:space-between;font-size:14px"><span>${esc(s)}</span><span><b>${n}</b> <span class="soft">· ${Math.round(n/tot*100)}%</span></span></div><div style="height:12px;border-radius:6px;background:#202622;margin-top:4px"><div style="height:12px;border-radius:6px;width:${n/mx*100}%;background:${i===0?'var(--green)':'#2F6B48'}"></div></div></div>`).join('')})()
    :'<p class="empty">No sign-up data yet. It fills in once each place we share the Live link uses its own tagged link or comment keyword, so we can count where people came from.</p>';
  const T=nextTue(),tk=key(T),LL=D.lives.find(l=>l.live_date===tk),cad=setting('cadence_approved')===true;
  $('promoHead').textContent=`${fmt(T,{weekday:'long',month:'short',day:'numeric'})} · ${LL?LL.topic:'topic not set yet'}`;
  $('promo').innerHTML=(cad?'':'<p class="small" style="color:var(--amber)">Posting plan not approved yet. Approve it on the Socials tab.</p>')+CAD.map((c,i)=>{const d=new Date(T);d.setDate(T.getDate()+c.off);const pc=D.promo_checks.find(x=>x.live_date===tk&&x.step===i);
    return `<label class="task ${pc&&pc.done?'done':''}"><input type="checkbox" data-act="promo" data-step="${i}" data-k="${tk}" ${pc&&pc.done?'checked':''}><span class="t"><span>${esc(c.what)}</span><span class="meta"><span class="chip">${esc(fmt(d,{weekday:'short',month:'short',day:'numeric'}))} · ${esc(c.when)}</span><span class="chip">${esc(c.where)}</span></span></span></label>`}).join('');
}

function rCalendar(){
  let h='';for(let i=0;i<14;i++){const d=new Date(today);d.setDate(today.getDate()+i);const k=key(d),ev=[];
    if(d.getDay()===1)ev.push({tm:'Morning',x:'Founder meeting (Zoom)'});
    if(d.getDay()===2){const L=D.lives.find(l=>l.live_date===k);ev.push({tm:'8:30 PM',x:'GainStage Live'+(L?': '+L.topic:' · topic open'),c:'live'})}
    if(d.getDay()===0)ev.push({tm:'Evening',x:'Weekly brief emailed to the founders'});
    D.events.filter(e=>e.event_date===k).forEach(e=>ev.push({tm:'',x:e.title,c:e.type||'',id:e.id}));
    D.social_posts.filter(p=>p.post_date===k).forEach(p=>ev.push({tm:p.time_label||'',x:'Social: '+p.title}));
    if(!ev.length)continue;
    h+=`<div class="aday"><h3>${esc(fmt(d,{weekday:'short',month:'short',day:'numeric'}))}</h3><div>${ev.map(e=>`<div class="ev ${e.c||''}"><span class="tm">${esc(e.tm)}</span><span class="x">${esc(e.x)}</span>${e.id?`<button class="ghost" data-act="delev" data-id="${e.id}" style="min-height:26px;padding:0 6px;font-size:12px" aria-label="Delete event">×</button>`:''}</div>`).join('')}</div></div>`}
  $('agenda').innerHTML=h;
}
function rOpps(){$('opps').innerHTML=D.opportunities.map(o=>`<div class="card opp ${o.state}"><h3>${esc(o.title)}</h3><div class="nx"><span class="soft">Next step:</span> ${esc(o.next_step||'')}</div>
  <div class="row">${o.state==='open'?`<span class="small soft">Owner: ${NAME[o.owner]||'—'}</span><span style="flex:1"></span><button class="pri" data-act="claim" data-id="${o.id}">Claim</button><button class="ghost" data-act="park" data-id="${o.id}">Park</button>`:`<span class="small soft">${o.state==='claimed'?'Claimed by '+(NAME[o.owner]||'')+', on their list':'Parked'}</span>`}</div></div>`).join('')||'<p class="empty">No opportunities yet. Add one above.</p>'}
function rLog(){const L=D.action_log.filter(l=>UI.who==='both'||l.owner===UI.who);
  $('log').innerHTML=L.map(l=>`<div class="logrow"><div class="when">${esc(new Date(l.done_at).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}<br>${NAME[l.owner]}</div><div><div>${esc(l.text)}</div><div class="row" style="margin-top:4px">${chip(l.source)}</div>
  <label hidden for="r-${l.id}">What did it lead to?</label><input id="r-${l.id}" data-act="result" data-id="${l.id}" value="${esc(l.result||'')}" placeholder="What did it lead to?"></div></div>`).join('')||'<p class="empty">Nothing logged yet. Check off a to-do and it appears here.</p>'}
function rPlatform(){const cols=['Ideas','Exploring','Decided'];
  $('board').innerHTML=cols.map((c,ci)=>`<div class="card col"><h2>${c}</h2>${D.platform_items.filter(p=>p.col===ci).map(p=>`<div class="pi"><b>${esc(p.title)}</b><span class="small soft">${esc(p.note||'')}</span><div class="row">${ci>0?`<button class="ghost" data-act="pmove" data-id="${p.id}" data-v="-1">‹ ${cols[ci-1]}</button>`:''}${ci<2?`<button class="ghost" data-act="pmove" data-id="${p.id}" data-v="1">${cols[ci+1]} ›</button>`:''}</div></div>`).join('')||'<p class="small soft">Nothing here yet.</p>'}</div>`).join('');
  $('updates').innerHTML=D.platform_updates.map(u=>`<div class="upd"><span class="small soft">${esc(fmt(parse(u.update_date),{month:'short',day:'numeric',year:'numeric'}))}</span><span>${esc(u.text)}</span></div>`).join('')}

const VIEWS=['today','overview','socials','lives','calendar','opportunities','log','platform'];
function render(){if(!me)return;const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'today';
  VIEWS.forEach(x=>$('v-'+x).hidden=x!==v);
  document.querySelectorAll('nav.tabs a').forEach(a=>{if(a.getAttribute('href')==='#'+v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  $('whoBtns').innerHTML=HANDLES().map(h=>`<button data-act="who" data-v="${esc(h)}" aria-pressed="${UI.who===h}">${esc(NAME[h]||h)}</button>`).join('')+`<button data-act="who" data-v="both" aria-pressed="${UI.who==='both'}">Everyone</button>`;
  ({today:rToday,overview:rOverview,socials:rSocials,lives:rLives,calendar:rCalendar,opportunities:rOpps,log:rLog,platform:rPlatform})[v]()}

async function placeIdea(id,k){const i=D.live_ideas.find(x=>x.id===id);if(!i)return;
  if(!await run(sb.from('lives').upsert({live_date:k,topic:i.title,guest:i.guest||null,idea_id:i.id,updated_at:new Date().toISOString()})))return;
  await run(sb.from('live_ideas').update({status:'used'}).eq('id',id));UI.sel=null;toast('Scheduled for '+fmt(parse(k),{month:'short',day:'numeric'}));loadAll()}
async function placeSocial(id,k){const a=D.assets.find(x=>x.id===id),s=D.post_ideas.find(x=>x.id===id);const s0=snapshot();
  const tm=fh((s0?s0.data.bestHours.ig:[12,12,12,12,12,12,12])[parse(k).getDay()]);
  const row=a?{post_date:k,time_label:tm,title:a.name.replace(/\.(mov|mp4|m4v)$/i,''),kind:'Asset · '+a.folder,asset_id:a.id}:s?{post_date:k,time_label:tm,title:s.title,kind:s.pillar+' idea',idea_id:s.id}:null;if(!row)return;
  if(!await run(sb.from('social_posts').insert(row)))return;UI.ssel=null;toast(`Added to ${fmt(parse(k),{month:'short',day:'numeric'})} at ${tm}, our best Instagram hour that day`);loadAll()}

async function refresh(kind,btn){const label=btn.textContent;btn.disabled=true;btn.textContent='Thinking…';
  const r=await sb.functions.invoke('ideas',{body:{kind}});btn.disabled=false;btn.textContent=label;
  if(r.error){toast('Idea refresh isn’t switched on yet. It needs a Claude API key in Supabase.');return}
  toast('New ideas ready');loadAll()}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||!me)return;const a=b.dataset.act,id=b.dataset.id;
  if(a==='who'){UI.who=b.dataset.v;saveUI();render();return}
  if(a==='signout'){await sb.auth.signOut();location.reload();return}
  if(a==='check'){await run(sb.from('tasks').update({done:b.checked}).eq('id',id));if(b.checked)toast('Logged to the action log');return loadAll()}
  if(a==='deltask'){e.preventDefault();await run(sb.from('tasks').delete().eq('id',id));return loadAll()}
  if(a==='approve'){const i=D.inbox.find(x=>x.id===id);if(await run(sb.from('tasks').insert({owner:i.owner,text:i.text,source:i.source}))){await run(sb.from('inbox').update({status:'approved',decided_at:new Date().toISOString()}).eq('id',id));toast('Added to '+NAME[i.owner]+'’s list')}return loadAll()}
  if(a==='dismiss'){await run(sb.from('inbox').update({status:'dismissed',decided_at:new Date().toISOString()}).eq('id',id));return loadAll()}
  if(a==='mon'){const m=curMon();m.setMonth(m.getMonth()+Number(b.dataset.v));UI.mon=key(m);UI.openDay=null;return render()}
  if(a==='smon'){const m=parse(UI.smon);m.setMonth(m.getMonth()+Number(b.dataset.v));UI.smon=key(m);return render()}
  if(a==='pick'){UI.sel=UI.sel===id?null:id;return render()}
  if(a==='spick'){if(e.target.closest('select,a'))return;UI.ssel=UI.ssel===id?null:id;return render()}
  if(a==='stab'){UI.stab=b.dataset.v;UI.ssel=null;saveUI();return render()}
  if(a==='day'){if(UI.sel)return placeIdea(UI.sel,b.dataset.k);UI.openDay=b.dataset.k;return render()}
  if(a==='sday'){if(UI.ssel)return placeSocial(UI.ssel,b.dataset.k);return}
  if(a==='saveDay'){const t=$('edTopic').value.trim();if(!t){toast('Add a topic first');return}
    await run(sb.from('lives').upsert({live_date:UI.openDay,topic:t,guest:$('edGuest').value.trim()||null,notes:$('edNotes').value.trim()||null,updated_at:new Date().toISOString()}));UI.openDay=null;return loadAll()}
  if(a==='clearDay'){const L=D.lives.find(l=>l.live_date===UI.openDay);await run(sb.from('lives').delete().eq('live_date',UI.openDay));if(L&&L.idea_id)await run(sb.from('live_ideas').update({status:'active'}).eq('id',L.idea_id));UI.openDay=null;return loadAll()}
  if(a==='closeDay'){UI.openDay=null;return render()}
  if(a==='unpost'){await run(sb.from('social_posts').delete().eq('id',id));return loadAll()}
  if(a==='cadence'){const v=!(setting('cadence_approved')===true);await run(sb.from('settings').upsert({key:'cadence_approved',value:v}));if(v)toast('Posting plan approved');return loadAll()}
  if(a==='promo'){await run(sb.from('promo_checks').upsert({live_date:b.dataset.k,step:Number(b.dataset.step),done:b.checked}));return loadAll()}
  if(a==='archidea'){await run(sb.from('post_ideas').update({status:'archived'}).eq('id',id));return loadAll()}
  if(a==='claim'){const o=D.opportunities.find(x=>x.id===id);await run(sb.from('opportunities').update({state:'claimed'}).eq('id',id));await run(sb.from('tasks').insert({owner:o.owner||me,text:o.next_step||o.title,source:'radar'}));toast('On '+NAME[o.owner||me]+'’s list');return loadAll()}
  if(a==='park'){await run(sb.from('opportunities').update({state:'parked'}).eq('id',id));return loadAll()}
  if(a==='pmove'){const p=D.platform_items.find(x=>x.id===id);await run(sb.from('platform_items').update({col:Math.max(0,Math.min(2,p.col+Number(b.dataset.v)))}).eq('id',id));return loadAll()}
  if(a==='delev'){await run(sb.from('events').delete().eq('id',id));return loadAll()}
  if(a==='refresh')return refresh(b.dataset.v,b);
});
document.addEventListener('change',async e=>{const t=e.target;if(!me)return;
  if(t.dataset.act==='assign'){await run(sb.from('inbox').update({owner:t.value}).eq('id',t.dataset.id));return loadAll()}
  if(t.dataset.act==='result'){await run(sb.from('action_log').update({result:t.value}).eq('id',t.dataset.id));toast('Saved')}
  if(t.dataset.act==='astat'){const v=t.value;await run(sb.from('assets').update({status:v,posted_on:v==='posted'?key(today):null}).eq('id',t.dataset.id));return loadAll()}
});
document.addEventListener('keydown',e=>{const t=e.target;if(t.dataset&&(t.dataset.act==='pick'||t.dataset.act==='spick')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.click()}});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target;
  if(f.id==='loginForm'){const email=$('email').value.trim().toLowerCase();$('loginMsg').textContent='Sending…';
    const r=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin}});
    $('loginMsg').textContent=r.error?(/not allowed|Database error/i.test(r.error.message)?'That email isn’t on the GainStage list.':'Couldn’t send the link: '+r.error.message):'Check your email for the sign-in link. You can close this tab.';return}
  if(!me)return;const val=id=>{const el=$(id);const v=el.value.trim();el.value='';return v};
  if(f.dataset.form==='task'){const v=f.querySelector('input').value.trim();if(v){await run(sb.from('tasks').insert({owner:f.dataset.who,text:v,source:'manual'}))}}
  else if(f.id==='ideaForm'){const v=val('ideaIn');if(v)await run(sb.from('live_ideas').insert({title:v,why:'Added by hand.',sources:['Founder idea']}))}
  else if(f.id==='pideaForm'){const v=val('pideaIn');if(v)await run(sb.from('post_ideas').insert({title:v,why:'Added by hand.',pillar:'Value'}))}
  else if(f.id==='evForm'){const d=$('evDate').value,v=val('evText');if(d&&v)await run(sb.from('events').insert({event_date:d,title:v}))}
  else if(f.id==='updForm'){const v=val('updIn');if(v)await run(sb.from('platform_updates').insert({text:v,update_date:key(today)}))}
  else if(f.id==='oppForm'){const t=val('oppT'),n=val('oppN');if(t)await run(sb.from('opportunities').insert({title:t,next_step:n,owner:$('oppW').value}))}
  loadAll()});
document.addEventListener('dragstart',e=>{const i=e.target.closest&&e.target.closest('.idea,.asset');if(i){e.dataTransfer.setData('text/plain',i.dataset.id);e.dataTransfer.effectAllowed='copyMove'}});
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(d){e.preventDefault();document.querySelectorAll('.over').forEach(x=>x!==d&&x.classList.remove('over'));d.classList.add('over')}});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(d&&!d.contains(e.relatedTarget))d.classList.remove('over')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(d){e.preventDefault();d.classList.remove('over');const id=e.dataTransfer.getData('text/plain');if(d.dataset.cal==='social')placeSocial(id,d.dataset.drop);else placeIdea(id,d.dataset.drop)}});
addEventListener('hashchange',render);

async function start(session){
  if(!session){$('login').hidden=false;$('app').hidden=true;return}
  const email=(session.user.email||'').toLowerCase();
  const r=await sb.from('allowed_users').select('handle').eq('email',email).maybeSingle();
  if(r.error||!r.data){$('login').hidden=false;$('app').hidden=true;$('loginMsg').textContent='That account isn’t on the GainStage list.';await sb.auth.signOut();return}
  me=r.data.handle;$('login').hidden=true;$('app').hidden=false;
  if(!localStorage.getItem('gs-cc-ui')){UI.who=me}
  await loadAll();
  sb.channel('gs-all').on('postgres_changes',{event:'*',schema:'public'},()=>{reloadSoon();$('conn').textContent='Live · synced'}).subscribe(s=>{$('conn').textContent=s==='SUBSCRIBED'?'Live · synced':''});
}
let started=false;
sb.auth.onAuthStateChange((ev,session)=>{if(!started&&session){started=true;start(session)}});
sb.auth.getSession().then(({data})=>{if(!started){if(data.session){started=true;start(data.session)}else start(null)}});
}
