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
const TABLES=['allowed_users','tasks','inbox','action_log','lives','live_ideas','promo_checks','signup_sources','post_ideas','assets','social_posts','social_snapshots','events','opportunities','platform_items','platform_updates','settings','social_daily','social_content','sync_runs','idea_feedback','idea_rules','idea_requests','biz_daily','kajabi_members','kajabi_signups','community_weekly'];
const ORDER={allowed_users:'sort',tasks:'created_at',inbox:'created_at',action_log:'done_at',lives:'live_date',live_ideas:'created_at',post_ideas:'created_at',assets:'name',social_posts:'post_date',social_snapshots:'captured_on',events:'event_date',opportunities:'created_at',idea_feedback:'created_at',idea_rules:'created_at',idea_requests:'created_at',biz_daily:'day',kajabi_members:'joined_at',kajabi_signups:'submitted_at',community_weekly:'week_start',platform_items:'sort',platform_updates:'update_date'};
const DESC={action_log:1,social_snapshots:1,platform_updates:1,live_ideas:1,post_ideas:1,opportunities:1,idea_feedback:1,kajabi_members:1,community_weekly:1};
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

function paidOn(dk){return D.kajabi_members.filter(m=>m.amount>0&&(m.plan==='monthly'||m.plan==='annual')&&key(new Date(m.joined_at))<=dk&&(!m.cancelled_at||String(m.cancelled_at).slice(0,10)>dk)&&(m.status==='active'||m.cancelled_at)).length}
function rClimb(){const el=$('climb');if(!el)return;
  const goals=(setting('member_goals')||[{date:'2027-03-01',target:100},{date:'2027-07-01',target:200}]).slice().sort((a,b)=>a.date<b.date?-1:1);
  const now=D.kajabi_members.filter(m=>m.status==='active').length,tk=key(today);
  const g=goals.find(x=>x.date>=tk&&x.target>now)||goals[goals.length-1];
  const daysLeft=Math.max(1,Math.round((parse(g.date)-parse(tk))/864e5)),need=Math.max(0,g.target-now),perWk=need/(daysLeft/7);
  const d28=new Date(today);d28.setDate(d28.getDate()-28);const recent=Math.max(0,paidOn(tk)-paidOn(key(d28)))/4;
  const step=now<50?5:10,nextM=Math.floor(now/step)*step+step,prevM=nextM-step;
  // chart
  const sm=innerWidth<760,W=sm?520:1000,H=sm?360:340,L=sm?40:46,R=sm?28:24,T=sm?44:40,Bm=34,start=parse('2026-08-25'),end=parse(goals[goals.length-1].date),ymax=Math.ceil(goals[goals.length-1].target*1.1/10)*10;
  const x=d=>L+(d-start)/(end-start)*(W-L-R),y=v=>T+(1-v/ymax)*(H-T-Bm);
  let grid='';for(let v=0;v<=ymax;v+=10){const big=v%100===0&&v>0,mid=v%50===0;
    grid+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="${big?'#F2B44A':mid?'#2A332D':'#1C221E'}" stroke-width="${big?1.5:1}" ${big?'stroke-dasharray="2 4"':''}/>`;
    grid+=`<line x1="${L-6}" x2="${L}" y1="${y(v)}" y2="${y(v)}" stroke="#3A443D"/>`;
    if(mid)grid+=`<text x="${L-10}" y="${y(v)+4}" text-anchor="end" font-size="${big?15:11}" font-weight="${big?700:400}" fill="${big?'#F2B44A':'#7C877F'}">${v}</text>`}
  let months='';const md=new Date(start.getFullYear(),start.getMonth()+1,1);let mi=0;while(md<=end){if(!sm||mi%2===0)months+=`<text x="${x(md)}" y="${H-10}" text-anchor="middle" font-size="12" fill="#7C877F">${md.toLocaleDateString(undefined,{month:'short'})}</text><line x1="${x(md)}" x2="${x(md)}" y1="${H-Bm}" y2="${H-Bm+5}" stroke="#3A443D"/>`;md.setMonth(md.getMonth()+1);mi++}
  const pts=[];const d=new Date(start);while(d<=today){pts.push([x(d),y(paidOn(key(d)))]);d.setDate(d.getDate()+1)}
  const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' '),area=line+` L${pts[pts.length-1][0].toFixed(1)} ${y(0)} L${L} ${y(0)} Z`;
  const tx=x(today),ty=y(now);let target=`M${tx} ${ty}`;goals.filter(q=>q.date>=tk).forEach(q=>target+=` L${x(parse(q.date))} ${y(q.target)}`);
  const flags=goals.map(q=>{const gx=x(parse(q.date)),gy=y(q.target),done=now>=q.target;return `<g><line x1="${gx}" x2="${gx}" y1="${gy}" y2="${y(0)}" stroke="#F2B44A" stroke-opacity=".35" stroke-dasharray="3 4"/><circle cx="${gx}" cy="${gy}" r="${q.target>=200?13:11}" fill="${done?'#3BD07A':'#2A2212'}" stroke="#F2B44A" stroke-width="2.5"/><text x="${gx}" y="${gy+5}" text-anchor="middle" font-size="12" font-weight="700" fill="#F2B44A">${done?'✓':''}</text><text x="${gx-18}" y="${gy-20}" text-anchor="end" font-size="20" font-weight="700" fill="#F2B44A">${q.target}</text><text x="${gx-18}" y="${gy-4}" text-anchor="end" font-size="12" fill="#C9B68A">by ${parse(q.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</text></g>`}).join('');
  const svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${now} paid members now; goals ${goals.map(q=>q.target+' by '+q.date).join(', ')}">
    <defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3BD07A" stop-opacity=".45"/><stop offset="1" stop-color="#3BD07A" stop-opacity="0"/></linearGradient></defs>
    ${grid}${months}
    <path d="${target}" fill="none" stroke="#F2B44A" stroke-width="2.5" stroke-dasharray="8 7" stroke-linecap="round"/>
    <path d="${area}" fill="url(#cg)"/><path d="${line}" fill="none" stroke="#3BD07A" stroke-width="3" stroke-linejoin="round"/>
    ${flags}
    <circle cx="${tx}" cy="${ty}" r="14" fill="#3BD07A" opacity=".22"><animate attributeName="r" values="10;18;10" dur="2.4s" repeatCount="indefinite"/></circle>
    <circle cx="${tx}" cy="${ty}" r="7" fill="#3BD07A" stroke="#0F1311" stroke-width="2"/>
    <text x="${tx+12}" y="${ty-12}" font-size="18" font-weight="700" fill="#3BD07A">${now} today</text>
  </svg>`;
  const ok=recent>=perWk;
  el.innerHTML=`<div><div class="eyebrow">Paid members</div><div class="big">${now}</div><div class="lbl">paying today (comps and gifts not counted)</div>
    <div class="goal"><b>${need}</b> to go to <b>${g.target}</b> by <b>${parse(g.date).toLocaleDateString(undefined,{month:'long',day:'numeric'})}</b> · ${daysLeft} days</div>
    <div class="pace">Pace needed: <b>${perWk.toFixed(1)}</b> new paid members a week.<br>Last 4 weeks: <span class="${ok?'ok':'behind'}"><b>${recent.toFixed(1)}</b> a week</span>${ok?' · on pace':' · we need to speed up'}</div>
    <div class="next small"><span>Next stop: <b>${nextM}</b> · ${nextM-now} away</span><div class="bar"><i style="width:${(now-prevM)/step*100}%"></i></div></div></div>
    <div>${svg}</div>`}
function rToday(){rClimb();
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

const BIZM={mrr:['MRR','$'],live_signups:['Live sign-ups',''],new_contacts:['New contacts',''],community_active:['Community active',''],revenue:['Cash collected','$']};
function rBizChart(B,byDay){UI.bm=UI.bm||'live_signups';UI.br=UI.br||90;
  $('bizRange').innerHTML=[30,90,0].map(n=>`<button data-act="br" data-v="${n}" aria-pressed="${UI.br===n}">${n?n+' days':'Since launch'}</button>`).join('');
  $('bizMetric').innerHTML=Object.entries(BIZM).map(([k,[l]])=>`<button data-act="bm" data-v="${k}" aria-pressed="${UI.bm===k}">${l}</button>`).join('');
  const start=UI.br?key(new Date(today.getFullYear(),today.getMonth(),today.getDate()-UI.br)):(B.find(r=>Number(r.mrr)>0||r.live_signups>0)||B[0]||{}).day;
  const R=B.filter(r=>r.day>=start),m=UI.bm,[lab,u]=BIZM[m],vals=R.map(r=>Number(r[m]||0)),mx=Math.max(1,...vals),lives=new Set(D.lives.map(l=>l.live_date));
  $('bizTitle').textContent=lab+' per day';
  $('bizChart').innerHTML=R.map((r,i)=>{const v=vals[i],tip=`${fmt(parse(r.day),{weekday:'short',month:'short',day:'numeric'})}: ${u}${v.toLocaleString()} ${lab.toLowerCase()}${r.payments?` · ${r.payments} payment${r.payments>1?'s':''}`:''}${lives.has(r.day)?' · Live night':''}`;
    return `<div class="col ${r.payments?'p':''}" title="${esc(tip)}" aria-label="${esc(tip)}"><div class="bar" style="height:${v/mx*100}%"></div><div class="mk">${r.payments?'<i class="mpost"></i>':''}${lives.has(r.day)?'<i class="mlive"></i>':''}</div></div>`}).join('');
  if(R.length)$('bizAxis').innerHTML=`<span>${fmt(parse(R[0].day),{month:'short',day:'numeric'})}</span><span>${fmt(parse(R[Math.floor(R.length/2)].day),{month:'short',day:'numeric'})}</span><span>${fmt(parse(R[R.length-1].day),{month:'short',day:'numeric'})}</span>`;
  // what happens around Lives: sign-ups in the 6 days before each Live vs other days
  if(m==='live_signups'){const pre=new Set();D.lives.forEach(l=>{for(let i=0;i<7;i++){const d=parse(l.live_date);d.setDate(d.getDate()-i);pre.add(key(d))}});
    const a=R.filter(r=>pre.has(r.day)),b=R.filter(r=>!pre.has(r.day)),av=l=>l.length?(l.reduce((t,r)=>t+r.live_signups,0)/l.length).toFixed(2):'0';
    $('bizNote').innerHTML=`Days in the week leading up to a scheduled Live averaged <b>${av(a)}</b> sign-ups; other days <b>${av(b)}</b>. Founder and test sign-ups are left out.`}
  else if(m==='community_active')$('bizNote').innerHTML='<span class="soft">Kajabi’s daily active members. Kept since Nov 3; it builds forward from here.</span>';
  else if(m==='mrr')$('bizNote').innerHTML='<span class="soft">Net MRR from Kajabi: annual plans count as $32.50 a month.</span>';
  else $('bizNote').textContent='';}
function rMembers(){const M=D.kajabi_members,act=M.filter(m=>m.status==='active'),comp=M.filter(m=>m.status==='comp'),gift=M.filter(m=>m.status==='gift'),canc=M.filter(m=>m.status==='cancelled');
  $('memSum').textContent=`${act.length} paying · ${gift.length} gifted · ${comp.length} comped · ${canc.length} cancelled or moved plan`;
  $('memList').innerHTML=`<div class="plist">${M.filter(m=>m.status!=='comp').slice(0,12).map(m=>`<div class="prow"><span class="soft small">${fmt(new Date(m.joined_at),{month:'short',day:'numeric'})}</span><span>${esc(m.name||'Member')}</span><span class="nums">${m.status==='active'?`<b>${m.plan==='annual'?'Annual':'Monthly'}</b>`:m.status==='gift'?'Gift':'<span style="color:var(--amber)">Cancelled</span>'}</span></div>`).join('')}</div>`}
function rSources(){const S=D.kajabi_signups.filter(s=>!s.is_test&&s.source),by={};S.forEach(s=>by[s.source]=(by[s.source]||0)+1);
  const v=Object.entries(by).sort((a,b)=>b[1]-a[1]),tot=S.length,mx=(v[0]||[0,1])[1];
  const first=S.map(s=>s.submitted_at).sort()[0];
  $('srcNote').textContent=tot?`${tot} sign-ups that answered “Where did you hear about us?” since ${fmt(new Date(first),{month:'short',day:'numeric'})}. Small numbers: read as a signal.`:'No tagged sign-ups yet.';
  $('srcBars').innerHTML=v.map(([s,n],i)=>`<div style="margin-bottom:8px"><div class="row" style="justify-content:space-between;font-size:14px"><span>${esc(s)}</span><span><b>${n}</b> <span class="soft">· ${Math.round(n/tot*100)}%</span></span></div><div style="height:12px;border-radius:6px;background:#202622;margin-top:4px"><div style="height:12px;border-radius:6px;width:${n/mx*100}%;background:${i===0?'var(--green)':'#2F6B48'}"></div></div></div>`).join('');
  $('commWeeks').innerHTML=`<div class="plist">${D.community_weekly.slice(0,6).map(w=>`<div class="prow"><span class="soft small">${fmt(parse(w.week_start),{month:'short',day:'numeric'})}</span><span><b>${w.messages}</b> messages · ${w.rsvps} RSVPs</span><span class="nums">${w.new_members} new</span></div>`).join('')}</div>`}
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
  const B=D.biz_daily.slice().sort((x,y)=>x.day<y.day?-1:1),last=B[B.length-1]||{},byDay={};B.forEach(r=>byDay[r.day]=r);
  const ago=n=>{const d=new Date(today);d.setDate(d.getDate()-n);return byDay[key(d)]||{}};
  const sumN=(f,a,b)=>{let t=0;for(let i=a;i<b;i++){const r=ago(i);t+=Number(r[f]||0)}return t};
  const paid=D.kajabi_members.filter(m=>m.status==='active'),ann=paid.filter(m=>m.plan==='annual').length,mon=paid.filter(m=>m.plan==='monthly').length;
  const money=n=>{const v=Number(n||0);return '$'+v.toLocaleString(undefined,{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2})};
  const dlt=(a,b,u='')=>{const d=Math.round((a-b)*100)/100;return d===0?'no change':(d>0?'+':'−')+u+Math.abs(d).toLocaleString()};
  const m30=ago(30).mrr||0,su30=sumN('live_signups',0,30),su60=sumN('live_signups',30,60),ca7=sumN('community_active',0,7),ca14=sumN('community_active',7,14);
  const mStart=key(new Date(today.getFullYear(),today.getMonth(),1)),pStart=key(new Date(today.getFullYear(),today.getMonth()-1,1)),pSame=key(new Date(today.getFullYear(),today.getMonth()-1,today.getDate()));
  const cashM=B.filter(r=>r.day>=mStart).reduce((t,r)=>t+Number(r.revenue),0),cashP=B.filter(r=>r.day>=pStart&&r.day<=pSame).reduce((t,r)=>t+Number(r.revenue),0);
  const lastPaid=D.kajabi_members.filter(m=>m.amount>0&&m.status!=='cancelled').map(m=>m.joined_at).sort().pop();
  const ks=D.sync_runs.filter(r=>r.source==='kajabi').sort((x,y)=>x.ran_at<y.ran_at?1:-1)[0];
  $('bizLine').textContent=ks?`Kajabi · synced ${new Date(ks.ran_at).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}`:'Kajabi · not synced yet';
  $('bigStrip').innerHTML=[
    ['MRR',money(last.mrr),`${dlt(Number(last.mrr||0),Number(m30),'$')} vs 30 days ago`],
    ['Paying members',paid.length,`${ann} annual · ${mon} monthly${lastPaid?` · last joined ${fmt(new Date(lastPaid),{month:'short',day:'numeric'})}`:''}`],
    ['Cash this month',money(cashM),`${money(cashP)} by this day last month`],
    ['Live sign-ups, 30 days',su30,`${dlt(su30,su60)} vs the 30 before`],
    ['Active members a day',(ca7/7).toFixed(1),`last 7 days · ${(ca14/7).toFixed(1)} the week before`],
    ['Road to 1,000',`${Math.max(0,1000-paid.length).toLocaleString()} to go`,`${(paid.length/10).toFixed(1)}% of the way`]
  ].map(([l,n,x])=>`<div class="card stat"><div class="l">${esc(l)}</div><div class="n">${esc(String(n))}</div><div class="l">${esc(x)}</div></div>`).join('');
  rBizChart(B,byDay);rMembers();rSources();
  const cats=[['Social & content','Lee',`${D.social_posts.length} posts on the calendar · ${D.post_ideas.filter(p=>p.status==='active').length} ideas`],['Assets','Jake + Lee',`${D.assets.length} clips · ${D.assets.filter(a=>a.status==='posted').length} marked posted`],['Lives','Jake + Lee',`${D.lives.filter(l=>parse(l.live_date)>=today).length} upcoming scheduled · ${D.live_ideas.filter(i=>i.status==='active').length} ideas`],['Opportunities','Jake + Lee',`${D.opportunities.filter(o=>o.state==='open').length} open`],['Revenue & members','Reported from Kajabi',`${D.kajabi_members.filter(m=>m.status==='active').length} paying · synced nightly`],['Community','Reported from Kajabi',`${(D.community_weekly[0]||{}).messages??'—'} messages last week`]];
  $('cats').innerHTML=cats.map(([t,o,d])=>`<div class="card"><h3>${esc(t)}</h3><div class="own">${esc(o)}</div><p class="small soft" style="margin:8px 0 0">${esc(d)}</p></div>`).join('')+
    `<div class="card"><h3>What’s still open</h3><div class="lag">${D.tasks.filter(t=>!t.done).slice(0,4).map(t=>`<div><span>${esc(t.text)}</span><span class="soft">${NAME[t.owner]}</span></div>`).join('')||'<div><span class="soft">Nothing open</span></div>'}</div></div>`;
}

const PLAT={instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube',facebook:'Facebook'};
const METRIC={views:'Views',followers_gained:'New followers',interactions:'Interactions'};
function dayKeyET(ts){const d=new Date(ts);return d.toLocaleDateString('en-CA',{timeZone:'America/New_York'})}
function dailySeries(pl){
  // one row per calendar day, filling gaps; TikTok views come from its videos (credited to the day posted)
  const rows=D.social_daily.filter(r=>r.platform===pl).sort((a,b)=>a.day<b.day?-1:1);
  const by={};rows.forEach(r=>by[r.day]=Object.assign({},r));
  const posts={};D.social_content.filter(c=>c.platform===pl).forEach(c=>{const k=dayKeyET(c.published_at);(posts[k]=posts[k]||[]).push(c)});
  if(pl==='tiktok')Object.entries(posts).forEach(([k,list])=>{by[k]=by[k]||{day:k};by[k].views=list.reduce((t,c)=>t+(c.views||0),0)});
  let lastF=null,prevF=null;const keys=Object.keys(by).sort();
  keys.forEach(k=>{const r=by[k];if(r.followers!=null){if(r.followers_gained==null&&prevF!=null)r.followers_gained=Math.max(0,r.followers-prevF);prevF=r.followers;lastF=r.followers}r.followersFilled=lastF;r.posted=(posts[k]||[]).length});
  return by;
}
function rangeDays(n){const out=[];const end=new Date(today);end.setDate(end.getDate()-1);for(let i=n-1;i>=0;i--){const d=new Date(end);d.setDate(end.getDate()-i);out.push(key(d))}return out}
function sumOver(by,days,m){return days.reduce((t,k)=>t+((by[k]&&by[k][m])||0),0)}
function pct(a,b,has){if(has===false)return 'no earlier data';if(!b)return a?'new':'—';const p=Math.round((a-b)/b*100);return (p>0?'+':'')+p+'%'}
function rSocials(){
  UI.splat=UI.splat||'instagram';UI.srange=UI.srange||30;UI.smetric=UI.smetric||'views';
  const last=D.sync_runs.filter(r=>r.source==='metricool').slice().sort((a,b)=>a.ran_at<b.ran_at?1:-1)[0];
  const lastDay=D.social_daily.reduce((m,r)=>r.day>m?r.day:m,'');
  $('snapLine').textContent=last?`Metricool · data through ${fmt(parse(lastDay),{month:'short',day:'numeric'})} · synced ${new Date(last.ran_at).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}`:'Metricool · not synced yet';
  $('rangeBtns').className='row seg';$('rangeBtns').innerHTML=[14,30,90].map(n=>`<button data-act="srange" data-v="${n}" aria-pressed="${UI.srange===n}">${n} days</button>`).join('');
  $('metricBtns').className='row seg';$('metricBtns').innerHTML=Object.entries(METRIC).map(([k,v])=>`<button data-act="smetric" data-v="${k}" aria-pressed="${UI.smetric===k}">${v}</button>`).join('');
  const N=UI.srange,cur=rangeDays(N),prev=rangeDays(N*2).slice(0,N);
  const series={};Object.keys(PLAT).forEach(p=>series[p]=dailySeries(p));
  $('plats').innerHTML=Object.entries(PLAT).map(([p,name])=>{const by=series[p];
    const fk=Object.keys(by).sort().reverse().find(k=>by[k].followersFilled!=null);const f=fk?by[fk].followersFilled:null;
    const has=prev.filter(k=>by[k]).length>=prev.length*0.8,hasC=D.social_content.some(c=>c.platform===p);const v=sumOver(by,cur,'views'),vp=sumOver(by,prev,'views'),g=sumOver(by,cur,'followers_gained'),gp=sumOver(by,prev,'followers_gained'),i=sumOver(by,cur,'interactions'),ip=sumOver(by,prev,'interactions'),n=hasC?sumOver(by,cur,'posted'):sumOver(by,cur,'posts');
    return `<button class="card plat" data-act="splat" data-v="${p}" aria-pressed="${UI.splat===p}"><h2>${name}</h2><div class="big">${f!=null?Number(f).toLocaleString():'—'}</div><div class="small soft">followers</div>
    <dl><dt>Views</dt><dd>${v.toLocaleString()} <span class="dn2">${pct(v,vp,has)}</span></dd><dt>New followers</dt><dd>${g.toLocaleString()} <span class="dn2">${pct(g,gp,has)}</span></dd><dt>Interactions</dt><dd>${i.toLocaleString()} <span class="dn2">${pct(i,ip,has)}</span></dd><dt>Posts</dt><dd>${n}</dd></dl>
    <div class="dn2">Last ${N} days vs the ${N} before</div></button>`}).join('');
  const by=series[UI.splat],m=UI.smetric,vals=cur.map(k=>(by[k]&&by[k][m])||0),mx=Math.max(1,...vals);
  $('chartTitle').textContent=`${PLAT[UI.splat]} · ${METRIC[m].toLowerCase()} per day`;
  const lives=new Set(D.lives.map(l=>l.live_date));
  $('chart').innerHTML=cur.map((k,ix)=>{const r=by[k]||{},v=vals[ix],isLive=lives.has(k);
    const tip=`${fmt(parse(k),{weekday:'short',month:'short',day:'numeric'})}: ${v.toLocaleString()} ${METRIC[m].toLowerCase()}${r.posted?` · ${r.posted} post${r.posted>1?'s':''}`:''}${isLive?' · Live night':''}`;
    return `<div class="col ${r.posted?'p':''}" title="${esc(tip)}" aria-label="${esc(tip)}"><div class="bar" style="height:${v/mx*100}%"></div><div class="mk">${r.posted?'<i class="mpost"></i>':''}${isLive?'<i class="mlive"></i>':''}</div></div>`}).join('');
  const mid=cur[Math.floor(N/2)];
  $('chartAxis').innerHTML=`<span>${fmt(parse(cur[0]),{month:'short',day:'numeric'})}</span><span>${fmt(parse(mid),{month:'short',day:'numeric'})}</span><span>${fmt(parse(cur[N-1]),{month:'short',day:'numeric'})}</span>`;
  const postDays=cur.filter(k=>by[k]&&by[k].posted),off=cur.filter(k=>!(by[k]&&by[k].posted));
  const avg=l=>l.length?Math.round(l.reduce((t,k)=>t+((by[k]&&by[k][m])||0),0)/l.length):0;
  $('chartNote').innerHTML=UI.splat==='tiktok'&&m==='views'?'<span class="soft">TikTok doesn’t report daily views, so each bar is the views on videos posted that day.</span>':`Days we posted averaged <b>${avg(postDays).toLocaleString()}</b> ${METRIC[m].toLowerCase()}; days we didn’t averaged <b>${avg(off).toLocaleString()}</b>.`;
  const set=new Set(cur),C=D.social_content.filter(c=>c.platform===UI.splat&&set.has(dayKeyET(c.published_at))).sort((a,b)=>(b.views||0)-(a.views||0));
  $('postsTitle').textContent=`${PLAT[UI.splat]} posts · last ${N} days`;
  $('postList').innerHTML=C.length?`<div class="plist">${C.map(c=>`<div class="prow"><span class="soft small">${fmt(new Date(c.published_at),{month:'short',day:'numeric'})}</span><span>${safeUrl(c.url)?`<a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc((c.caption||'').slice(0,90))}</a>`:esc((c.caption||'').slice(0,90))}</span><span class="nums"><b>${(c.views||0).toLocaleString()}</b> views<br>${(c.interactions||0).toLocaleString()} interactions${c.shares?` · ${c.shares} shares`:''}</span></div>`).join('')}</div>`:`<p class="empty">${UI.splat==='youtube'||UI.splat==='facebook'?'Post-level numbers for this platform aren’t pulled yet.':'No posts in this range.'}</p>`;
  // weekday performance from actual posts (Instagram + TikTok) in the chosen range
  const dn=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],agg=dn.map(()=>[0,0]);
  D.social_content.filter(c=>c.platform===(UI.splat==='tiktok'?'tiktok':'instagram')&&set.has(dayKeyET(c.published_at))).forEach(c=>{const g=new Date(dayKeyET(c.published_at)+'T12:00').getDay();agg[g][0]+=c.views||0;agg[g][1]++});
  const av=agg.map(([v,n])=>n?Math.round(v/n):0),top=Math.max(1,...av),srt=av.slice().sort((a,b)=>b-a);
  $('dayNote').textContent=`Average views per ${UI.splat==='tiktok'?'TikTok':'Instagram'} post, by the day it went up (last ${N} days, Eastern time).`;
  $('dayBars').innerHTML=[1,2,3,4,5,6,0].map(i=>{const fl=agg[i][1]&&av[i]>=srt[0]?3:agg[i][1]&&av[i]>=srt[1]?2:agg[i][1]&&av[i]>=srt[2]?1:0;
    return `<div><div class="row" style="justify-content:space-between;font-size:14px"><span>${dn[i]}<span class="fl">${flame.repeat(fl)}</span></span><span><b>${av[i].toLocaleString()}</b> <span class="soft">· ${agg[i][1]} post${agg[i][1]===1?'':'s'}</span></span></div><div style="height:10px;border-radius:5px;background:#202622;margin-top:3px"><div style="height:10px;border-radius:5px;width:${av[i]/top*100}%;background:${fl===3?'var(--amber)':'#2F6B48'}"></div></div></div>`}).join('');
  const s=snapshot();
  $('hotHours').innerHTML=s&&s.data.hotList?s.data.hotList.map(([n,t])=>`<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding-top:8px;font-size:14px"><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join(''):'<p class="empty">No hour data yet.</p>';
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
    $('spanel').innerHTML=D.post_ideas.filter(p=>p.status==='active').map(a=>`<div class="asset" draggable="true" role="button" tabindex="0" data-act="spick" data-kind="idea" data-id="${a.id}" aria-pressed="${UI.ssel===a.id}"><span class="pill ${esc(a.pillar)}" style="align-self:flex-start">${esc(a.pillar)}</span><b>${esc(a.title)}</b><span>${esc(a.why)}</span><div class="row"><button class="ghost rej" data-act="archidea" data-id="${a.id}">Archive</button><button class="ghost rej" data-act="reject" data-kind="post" data-id="${a.id}">Reject</button></div></div>`).join('')+
    `<button data-act="refresh" data-v="posts" style="width:100%;margin-top:4px">Refresh post ideas</button><form class="add" id="pideaForm"><label hidden for="pideaIn">New post idea</label><input id="pideaIn" placeholder="Add a post idea"><button>Add</button></form>`;
  }
}

function curMon(){if(!UI.mon)UI.mon=key(new Date(today.getFullYear(),today.getMonth(),1));return parse(UI.mon)}
function rLives(){rLearn();
  const m=curMon();$('monLabel').textContent=fmt(m,{month:'long',year:'numeric'});
  const start=new Date(m);start.setDate(1-((m.getDay()+6)%7));
  let h=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="dow">${d}</div>`).join('');
  for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);if(i===35&&d.getMonth()!==m.getMonth())break;const k=key(d),L=D.lives.find(l=>l.live_date===k);
    const cls=['day',d.getMonth()!==m.getMonth()?'out':'',d.getDay()===2?'tue':'',k===key(today)?'today':''].join(' ');
    h+=`<button class="${cls}" data-act="day" data-k="${k}" data-drop="${k}" aria-label="${esc(d.toDateString())}${L?': '+esc(L.topic):''}"><span class="dn">${d.getDate()}</span>${L?`<span class="show">${esc(L.topic)}<small>${esc(L.guest||'')}</small></span>`:d.getDay()===2&&d.getMonth()===m.getMonth()?'<span class="slot">Live · open</span>':''}</button>`}
  $('cal').innerHTML=h;
  $('ideas').innerHTML=D.live_ideas.filter(i=>i.status==='active').map(i=>`<div class="idea" draggable="true" role="button" tabindex="0" data-act="pick" data-id="${i.id}" aria-pressed="${UI.sel===i.id}">
    <h3>${esc(i.title)}</h3><p>${esc(i.why||'')}</p><div class="row">${(i.sources||[]).map(s=>`<span class="chip">${esc(s)}</span>`).join('')}${i.guest?`<span class="chip radar">Guest: ${esc(i.guest)}</span>`:''}<span style="flex:1"></span><button class="ghost rej" data-act="reject" data-kind="live" data-id="${i.id}">Reject</button></div></div>`).join('')||'<p class="empty">No ideas waiting. Add one below.</p>';
  const L=UI.openDay&&D.lives.find(l=>l.live_date===UI.openDay);
  $('editor').innerHTML=UI.openDay?`<div class="editor card" style="background:var(--panel2)"><h2 style="font-size:18px">${esc(fmt(parse(UI.openDay),{weekday:'long',month:'long',day:'numeric'}))}</h2>
    <label>Topic<input id="edTopic" value="${esc(L?.topic||'')}" placeholder="What’s the Live about?"></label>
    <label>Guest<input id="edGuest" value="${esc(L?.guest||'')}" placeholder="Guest"></label>
    <label>Notes<input id="edNotes" value="${esc(L?.notes||'')}" placeholder="Notes"></label>
    <div class="row"><button class="pri" data-act="saveDay">Save</button>${L?'<button class="ghost" data-act="clearDay">Clear this day</button>':''}<button class="ghost" data-act="closeDay">Close</button></div></div>`:'';
  const S=D.kajabi_signups.filter(x=>!x.is_test&&x.source).map(x=>({source:x.source,signups:1}));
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
function rOpps(){rLearn();
  const rank={open:0,claimed:1,parked:2};
  const L=D.opportunities.filter(o=>o.state!=='rejected').sort((x,y)=>(rank[x.state]-rank[y.state])||((x.due_on||'9999')<(y.due_on||'9999')?-1:(x.due_on||'9999')>(y.due_on||'9999')?1:0)||(x.created_at<y.created_at?1:-1));
  const lastRadar=D.opportunities.filter(o=>o.source==='radar').reduce((m,o)=>o.found_on>m?o.found_on:m,'');
  $('oppEyebrow').textContent=lastRadar?`Radar last added finds on ${fmt(parse(lastRadar),{month:'short',day:'numeric'})} · runs nightly`:'The nightly radar adds finds here after its overnight scan';
  $('opps').innerHTML=L.map(o=>{const due=o.due_on?parse(o.due_on):null,soon=due&&(due-today)/864e5<=14;
  return `<div class="card opp ${o.state}"><div class="row" style="gap:6px">${o.source==='radar'?'<span class="chip radar">Radar</span>':''}${o.lane?`<span class="chip">${esc(o.lane)}</span>`:''}${o.effort?`<span class="chip">${esc(o.effort)}</span>`:''}${due?`<span class="chip" style="${soon?'color:var(--amber)':''}">Due ${esc(fmt(due,{month:'short',day:'numeric'}))}</span>`:''}</div>
  <h3>${esc(o.title)}</h3>${o.why?`<p class="small" style="margin:4px 0">${esc(o.why)}</p>`:''}<div class="nx"><span class="soft">Next step:</span> ${esc(o.next_step||'')}</div>
  ${safeUrl(o.link)?`<a class="small" href="${esc(safeUrl(o.link))}" target="_blank" rel="noopener">Source</a>`:''}
  <div class="row">${o.state==='open'?`<span class="small soft">Owner: ${NAME[o.owner]||'unassigned'}</span><span style="flex:1"></span><button class="pri" data-act="claim" data-id="${o.id}">Claim</button><button class="ghost" data-act="park" data-id="${o.id}">Park</button><button class="ghost" data-act="reject" data-kind="opportunity" data-id="${o.id}">Reject</button>`:`<span class="small soft">${o.state==='claimed'?'Claimed by '+(NAME[o.owner]||'')+', on their list':'Parked'}</span>${o.state==='parked'?`<span style="flex:1"></span><button class="ghost" data-act="reopen" data-id="${o.id}">Reopen</button>`:''}`}</div></div>`}).join('')||'<p class="empty">No opportunities yet. The radar adds finds after its overnight scan, or add one above.</p>'}
function rLog(){const L=D.action_log.filter(l=>UI.who==='both'||l.owner===UI.who);
  $('log').innerHTML=L.map(l=>`<div class="logrow"><div class="when">${esc(new Date(l.done_at).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}<br>${NAME[l.owner]}</div><div><div>${esc(l.text)}</div><div class="row" style="margin-top:4px">${chip(l.source)}</div>
  <label hidden for="r-${l.id}">What did it lead to?</label><input id="r-${l.id}" data-act="result" data-id="${l.id}" value="${esc(l.result||'')}" placeholder="What did it lead to?"></div></div>`).join('')||'<p class="empty">Nothing logged yet. Check off a to-do and it appears here.</p>'}
function rPlatform(){const cols=['Ideas','Exploring','Decided'];
  $('board').innerHTML=cols.map((c,ci)=>`<div class="card col"><h2>${c}</h2>${D.platform_items.filter(p=>p.col===ci).map(p=>`<div class="pi"><b>${esc(p.title)}</b><span class="small soft">${esc(p.note||'')}</span>${p.link&&/^\/[\w\-\/]*$/.test(p.link)?`<a class="demo" href="${esc(p.link)}" target="_blank" rel="noopener">Open the rough demo ↗</a>`:''}<div class="row">${ci>0?`<button class="ghost" data-act="pmove" data-id="${p.id}" data-v="-1">‹ ${cols[ci-1]}</button>`:''}${ci<2?`<button class="ghost" data-act="pmove" data-id="${p.id}" data-v="1">${cols[ci+1]} ›</button>`:''}</div></div>`).join('')||'<p class="small soft">Nothing here yet.</p>'}</div>`).join('');
  $('updates').innerHTML=D.platform_updates.map(u=>`<div class="upd"><span class="small soft">${esc(fmt(parse(u.update_date),{month:'short',day:'numeric',year:'numeric'}))}</span><span>${esc(u.text)}</span></div>`).join('')}

const VIEWS=['today','overview','socials','lives','calendar','opportunities','log','platform'];
function render(){if(!me)return;const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'today';
  VIEWS.forEach(x=>$('v-'+x).hidden=x!==v);
  document.querySelectorAll('nav.tabs a').forEach(a=>{if(a.getAttribute('href')==='#'+v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  $('whoBtns').innerHTML=HANDLES().map(h=>`<button data-act="who" data-v="${esc(h)}" aria-pressed="${UI.who===h}">${esc(NAME[h]||h)}</button>`).join('')+`<button data-act="who" data-v="both" aria-pressed="${UI.who==='both'}">Everyone</button>`;
  ({today:rToday,overview:rOverview,socials:rSocials,lives:rLives,calendar:rCalendar,opportunities:rOpps,log:rLog,platform:rPlatform})[v]()}

async function placeIdea(id,k){const i=D.live_ideas.find(x=>x.id===id);if(!i)return;
  if(!await run(sb.from('lives').upsert({live_date:k,topic:i.title,guest:i.guest||null,idea_id:i.id,updated_at:new Date().toISOString()})))return;
  await run(sb.from('live_ideas').update({status:'used'}).eq('id',id));approveFeedback('live',i);UI.sel=null;toast('Scheduled for '+fmt(parse(k),{month:'short',day:'numeric'}));loadAll()}
async function placeSocial(id,k){const a=D.assets.find(x=>x.id===id),s=D.post_ideas.find(x=>x.id===id);const s0=snapshot();
  const tm=fh((s0?s0.data.bestHours.ig:[12,12,12,12,12,12,12])[parse(k).getDay()]);
  const row=a?{post_date:k,time_label:tm,title:a.name.replace(/\.(mov|mp4|m4v)$/i,''),kind:'Asset · '+a.folder,asset_id:a.id}:s?{post_date:k,time_label:tm,title:s.title,kind:s.pillar+' idea',idea_id:s.id}:null;if(!row)return;
  if(!await run(sb.from('social_posts').insert(row)))return;if(s)approveFeedback('post',s);UI.ssel=null;toast(`Added to ${fmt(parse(k),{month:'short',day:'numeric'})} at ${tm}, our best Instagram hour that day`);loadAll()}

const REASONS=['Off-brand tone','Wrong audience','Too much founder time','Already done / repeat','Too salesy','Weak evidence','Not right now','Doesn’t fit the Live'];
const KINDN={live:'Live topics',post:'Posts',opportunity:'Opportunities'};
function itemOf(kind,id){return kind==='live'?D.live_ideas.find(x=>x.id===id):kind==='post'?D.post_ideas.find(x=>x.id===id):D.opportunities.find(x=>x.id===id)}
function openReject(kind,id){const it=itemOf(kind,id);if(!it)return;UI.rej={kind,id,sel:new Set()};
  $('rejItem').textContent=it.title;$('rejNote').value='';
  $('rejChips').innerHTML=REASONS.map(r=>`<button type="button" class="ghost rchip" data-act="rchip" data-v="${esc(r)}" aria-pressed="false">${esc(r)}</button>`).join('');
  $('rejDlg').showModal()}
async function saveReject(){const R=UI.rej;if(!R)return;const it=itemOf(R.kind,R.id),note=$('rejNote').value.trim(),reasons=[...R.sel];
  if(!note&&!reasons.length){toast('Pick a reason or say why in a sentence. That’s what it learns from.');return false}
  if(!await run(sb.from('idea_feedback').insert({kind:R.kind,item_id:R.id,title:it.title,detail:it.why||it.next_step||null,reasons,note:note||null,decided_by:me})))return false;
  if(R.kind==='live')await run(sb.from('live_ideas').update({status:'rejected'}).eq('id',R.id));
  else if(R.kind==='post')await run(sb.from('post_ideas').update({status:'rejected'}).eq('id',R.id));
  else await run(sb.from('opportunities').update({state:'rejected'}).eq('id',R.id));
  UI.rej=null;toast('Rejected. Tonight it becomes part of the rules new ideas are checked against.');loadAll();return true}
async function approveFeedback(kind,it){if(it)await run(sb.from('idea_feedback').insert({kind,item_id:it.id,title:it.title,detail:it.why||it.next_step||null,verdict:'approved',decided_by:me}))}
function rLearn(){const rules=D.idea_rules.slice().sort((x,y)=>(y.active-x.active)||(y.evidence_count-x.evidence_count));
  const rej=D.idea_feedback.filter(f=>f.verdict==='rejected'),pending=rej.filter(f=>!f.learned).length;
  const html=`${rules.map(r=>`<div class="rule ${r.active?'':'off'}"><div>${esc(r.rule)}<div class="why">${r.origin==='team'?'Set by the team':`Learned from ${r.evidence_count} rejection${r.evidence_count===1?'':'s'}`} · ${(r.applies_to||[]).map(k=>KINDN[k]||k).join(', ')}${r.why?' · '+esc(r.why):''}</div></div><button class="ghost rej" data-act="ruleToggle" data-id="${r.id}">${r.active?'Turn off':'Turn on'}</button></div>`).join('')||'<p class="empty">No rules yet.</p>'}
  <form class="add learnAdd"><label hidden>New rule</label><input name="rule" placeholder="Add a rule in your own words, e.g. No gear shootouts as Live topics"><button>Add rule</button></form>
  ${rej.length?`<details><summary class="small soft">Recent rejections (${rej.length})${pending?` · ${pending} not learned yet, they’re folded in tonight`:''}</summary>${rej.slice(0,12).map(f=>`<div class="recent"><b style="color:var(--ink)">${esc(f.title)}</b> · ${esc(KINDN[f.kind])} · ${esc(NAME[f.decided_by]||'')}<br>${esc([...(f.reasons||[]),f.note].filter(Boolean).join(' · '))}</div>`).join('')}</details>`:''}`;
  document.querySelectorAll('.learnBox').forEach(el=>el.innerHTML=html)}
async function refresh(kind,btn){const k=kind==='lives'?'live':'post';
  if(D.idea_requests.some(r=>r.kind===k&&!r.fulfilled_at)){toast('Already queued. Fresh ideas arrive overnight.');return}
  if(await run(sb.from('idea_requests').insert({kind:k,requested_by:me})))toast('Queued. Fresh ideas, checked against everything you’ve rejected, arrive overnight.');loadAll()}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||!me)return;const a=b.dataset.act,id=b.dataset.id;
  if(a==='who'){UI.who=b.dataset.v;saveUI();render();return}
  if(a==='pwOpen'){return openPw(false)}
  if(a==='pwLater'){try{sessionStorage.setItem('gs-pw-later','1')}catch(e){}$('pwDlg').close();return}
  if(a==='signout'){await sb.auth.signOut();location.reload();return}
  if(a==='check'){await run(sb.from('tasks').update({done:b.checked}).eq('id',id));if(b.checked)toast('Logged to the action log');return loadAll()}
  if(a==='deltask'){e.preventDefault();await run(sb.from('tasks').delete().eq('id',id));return loadAll()}
  if(a==='approve'){const i=D.inbox.find(x=>x.id===id);if(await run(sb.from('tasks').insert({owner:i.owner,text:i.text,source:i.source}))){await run(sb.from('inbox').update({status:'approved',decided_at:new Date().toISOString()}).eq('id',id));toast('Added to '+NAME[i.owner]+'’s list')}return loadAll()}
  if(a==='dismiss'){await run(sb.from('inbox').update({status:'dismissed',decided_at:new Date().toISOString()}).eq('id',id));return loadAll()}
  if(a==='mon'){const m=curMon();m.setMonth(m.getMonth()+Number(b.dataset.v));UI.mon=key(m);UI.openDay=null;return render()}
  if(a==='smon'){const m=parse(UI.smon);m.setMonth(m.getMonth()+Number(b.dataset.v));UI.smon=key(m);return render()}
  if(a==='pick'){UI.sel=UI.sel===id?null:id;return render()}
  if(a==='spick'){if(e.target.closest('select,a'))return;UI.ssel=UI.ssel===id?null:id;return render()}
  if(a==='reject'){e.preventDefault();e.stopPropagation();return openReject(b.dataset.kind,id)}
  if(a==='rchip'){const v=b.dataset.v,S=UI.rej.sel;S.has(v)?S.delete(v):S.add(v);b.setAttribute('aria-pressed',S.has(v));return}
  if(a==='rejCancel'){UI.rej=null;$('rejDlg').close();return}
  if(a==='ruleToggle'){const r=D.idea_rules.find(x=>x.id===id);await run(sb.from('idea_rules').update({active:!r.active,updated_at:new Date().toISOString()}).eq('id',id));return loadAll()}
  if(a==='br'){UI.br=Number(b.dataset.v);return render()}
  if(a==='bm'){UI.bm=b.dataset.v;return render()}
  if(a==='srange'){UI.srange=Number(b.dataset.v);return render()}
  if(a==='smetric'){UI.smetric=b.dataset.v;return render()}
  if(a==='splat'){UI.splat=b.dataset.v;return render()}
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
  if(a==='claim'){const o=D.opportunities.find(x=>x.id===id);await run(sb.from('opportunities').update({state:'claimed'}).eq('id',id));await run(sb.from('opportunities').update({owner:o.owner||me}).eq('id',id));await run(sb.from('tasks').insert({owner:o.owner||me,text:o.next_step||o.title,source:'radar'}));approveFeedback('opportunity',o);toast('On '+NAME[o.owner||me]+'’s list');return loadAll()}
  if(a==='reopen'){await run(sb.from('opportunities').update({state:'open'}).eq('id',id));return loadAll()}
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
  if(f.id==='rejForm'){if(await saveReject())$('rejDlg').close();return}
  if(f.classList.contains('learnAdd')){const v=f.rule.value.trim();if(v&&await run(sb.from('idea_rules').insert({rule:v,origin:'team'})))toast('Rule added');return loadAll()}
  if(f.id==='loginForm'){const email=$('email').value.trim().toLowerCase(),pw=$('pw').value;
    if(!pw){return sendLink()}
    $('loginMsg').textContent='Signing in…';const r=await sb.auth.signInWithPassword({email,password:pw});
    if(r.error){$('loginMsg').textContent=/invalid/i.test(r.error.message)?'That email and password don’t match. If you haven’t set a password yet, use the sign-in link.':'Couldn’t sign in: '+r.error.message;return}
    $('loginMsg').textContent='';return}
  if(f.id==='pwForm'){const p1=$('pw1').value,p2=$('pw2').value;
    if(p1.length<8){$('pwMsg').textContent='Use at least 8 characters.';return}
    if(p1!==p2){$('pwMsg').textContent='Those two don’t match.';return}
    $('pwMsg').textContent='Saving…';const r=await sb.auth.updateUser({password:p1,data:{has_password:true}});
    if(r.error){$('pwMsg').textContent='Couldn’t save: '+r.error.message;return}
    $('pwDlg').close();toast('Password saved. Next time, sign in with your email and password.');return}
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
let rzT;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(me&&(location.hash||'#today')==='#today')rClimb()},250)});

async function sendLink(){const email=$('email').value.trim().toLowerCase();if(!email){$('loginMsg').textContent='Enter your GainStage email first.';return}
  $('loginMsg').textContent='Sending…';const r=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin,shouldCreateUser:true}});
  $('loginMsg').textContent=r.error?(/not allowed|Database error/i.test(r.error.message)?'That email isn’t on the GainStage list.':'Couldn’t send the link: '+r.error.message):'Check your email for the sign-in link. You can close this tab.'}
$('linkBtn').addEventListener('click',sendLink);
function openPw(first){$('pwTitle').textContent=first?'Set a password':'Change your password';$('pwWhy').hidden=!first;$('pw1').value='';$('pw2').value='';$('pwMsg').textContent='';$('pwDlg').showModal()}
async function start(session){
  if(!session){$('login').hidden=false;$('app').hidden=true;return}
  const email=(session.user.email||'').toLowerCase();
  const r=await sb.from('allowed_users').select('handle').eq('email',email).maybeSingle();
  if(r.error||!r.data){$('login').hidden=false;$('app').hidden=true;$('loginMsg').textContent='That account isn’t on the GainStage list.';await sb.auth.signOut();return}
  me=r.data.handle;$('login').hidden=true;$('app').hidden=false;
  if(!localStorage.getItem('gs-cc-ui')){UI.who=me}
  await loadAll();
  $('pwUser').value=email;
  const md=session.user.user_metadata||{};if(!md.has_password&&!sessionStorage.getItem('gs-pw-later'))setTimeout(()=>openPw(true),600);
  sb.channel('gs-all').on('postgres_changes',{event:'*',schema:'public'},()=>{reloadSoon();$('conn').textContent='Live · synced'}).subscribe(s=>{$('conn').textContent=s==='SUBSCRIBED'?'Live · synced':''});
}
let started=false;
sb.auth.onAuthStateChange((ev,session)=>{if(!started&&session){started=true;start(session)}});
sb.auth.getSession().then(({data})=>{if(!started){if(data.session){started=true;start(data.session)}else start(null)}});
}
