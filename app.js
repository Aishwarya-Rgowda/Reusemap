// Add your Supabase Project URL and anon/publishable key here to enable shared accounts and listings.
const SUPABASE_URL='https://hhejlkdoryvnxvjzipve.supabase.co';
const SUPABASE_ANON_KEY='sb_publishable_rhkbnStQaUrQDQZWhJS-4Q_Alybmorm';
const ready=SUPABASE_URL.startsWith('https://')&&!SUPABASE_URL.includes('YOUR_')&&SUPABASE_ANON_KEY.length>20&&!SUPABASE_ANON_KEY.includes('YOUR_');
const db=ready&&window.supabase?window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
const demo=[
{id:'d1',name:'Solid wood study table',category:'Furniture',area:'HSR Layout, Bengaluru',description:'Sturdy table with a spacious top. Still works perfectly.',emoji:'🪑'},
{id:'d2',name:'Beginner Python books',category:'Books',area:'Singasandra, Bengaluru',description:'A small set of beginner-friendly programming books.',emoji:'📚'},
{id:'d3',name:'Desk lamp',category:'Home',area:'BTM Layout, Bengaluru',description:'Working desk lamp, ideal for a study corner.',emoji:'💡'},
{id:'d4',name:'Wireless keyboard',category:'Electronics',area:'Electronic City, Bengaluru',description:'Basic wireless keyboard. Receiver included.',emoji:'⌨️'},
{id:'d5',name:'Indoor planter set',category:'Home',area:'Bommanahalli, Bengaluru',description:'Three small planters, clean and ready for a new home.',emoji:'🪴'},
{id:'d6',name:'Canvas backpack',category:'Other',area:'Koramangala, Bengaluru',description:'Everyday backpack with multiple pockets.',emoji:'🎒'}];
let items=demo.slice(),category='All',user=null,chosen=null,mode='signup';
const el=id=>document.getElementById(id),safe=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function modal(id,on=true){el(id).classList.toggle('hidden',!on)}
function auth(m){mode=m;el('authTitle').textContent=m==='signup'?'Create your free account':'Log in to ReUseMap';el('authMsg').textContent='';el('authForm').querySelector('button[type="submit"],button:not([type])').textContent=m==='signup'?'Create account ↗':'Log in ↗';el('toggleAuth').textContent=m==='signup'?'Already have an account? Log in':'New here? Create an account';modal('authBox')}
function render(){let q=el('search').value.toLowerCase();let shown=items.filter(x=>(category==='All'||x.category===category)&&[x.name,x.area,x.description].join(' ').toLowerCase().includes(q));el('items').innerHTML=shown.map(x=>'<article class="card"><div class="photo">'+(x.image_url?'<img src="'+safe(x.image_url)+'" style="width:100%;height:100%;object-fit:cover">':(x.emoji||'📦'))+'</div><div class="info"><h3>'+safe(x.name)+'</h3><p>'+safe(x.description)+'</p><div class="meta"><span>⌖ '+safe(x.area)+'</span><button data-id="'+safe(x.id)+'">Request ↗</button></div></div></article>').join('');el('status').textContent=db?'Live community listings. Meet safely.':'Preview examples only. Connect Supabase to share listings with everyone.';document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>request(b.dataset.id))}
async function load(){if(db){const r=await db.from('items').select('*').eq('status','available').order('created_at',{ascending:false});if(r.error){console.error(r.error);el('status').textContent='Could not load live listings. Check your Supabase configuration.';items=[]}else{items=r.data||[]}}else{items=demo.slice()}render()}
function request(id){chosen=items.find(x=>String(x.id)===String(id));if(!user){auth('login');return}el('requestName').textContent=chosen.name+' · '+chosen.area;el('requestMsg').textContent='';modal('requestBox')}
['login','join'].forEach(id=>el(id).onclick=()=>{if(id==='login'&&user){openDashboard();return}auth(id==='join'?'signup':'login')});
['give','give2','list'].forEach(id=>el(id).onclick=()=>user?modal('itemBox'):auth('signup'));
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('.modal').classList.add('hidden'));
el('toggleAuth').onclick=()=>auth(mode==='signup'?'login':'signup');
el('search').oninput=render;
el('filters').onclick=e=>{let b=e.target.closest('[data-cat]');if(!b)return;category=b.dataset.cat;document.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('active',x===b));render()};
el('authForm').onsubmit=async e=>{e.preventDefault();if(!db){el('authMsg').textContent='Shared login is not connected yet. Add your Supabase URL and public anon key in app.js.';return}let email=el('email').value,password=el('password').value;let r=mode==='signup'?await db.auth.signUp({email,password}):await db.auth.signInWithPassword({email,password});if(r.error){el('authMsg').textContent=r.error.message;return}user=r.data.user;if(mode==='signup'&&!r.data.session){el('authMsg').textContent='Check your email to confirm your account, then log in.';return}modal('authBox',false);el('login').textContent='Dashboard';el('login').onclick=openDashboard;openDashboard()};
el('itemForm').onsubmit=async e=>{e.preventDefault();let row={name:el('name').value.trim(),category:el('category').value,area:el('area').value.trim(),description:el('desc').value.trim(),owner_id:user.id,status:'available'};if(db){let r=await db.from('items').insert(row).select().single();if(r.error){el('itemMsg').textContent=r.error.message;return}items.unshift(r.data)}else{items.unshift({...row,id:'local'+Date.now(),emoji:'📦'})}modal('itemBox',false);e.target.reset();render();};
el('requestForm').onsubmit=async e=>{e.preventDefault();if(!db){el('requestMsg').textContent='Requests become available after the shared database is connected.';return}const message=el('message').value.trim();if(!message||message.length>300){el('requestMsg').textContent='Please enter a message between 1 and 300 characters.';return}const r=await db.from('requests').insert({item_id:chosen.id,requester_id:user.id,message,status:'pending'});el('requestMsg').textContent=r.error?(r.error.code==='23505'?'You have already requested this item.':r.error.message):'Request sent!';if(!r.error){e.target.reset();setTimeout(()=>modal('requestBox',false),1000)}};

function setDashView(view){document.querySelectorAll('.dash-view').forEach(x=>x.classList.toggle('hidden',x.id!=='view-'+view));document.querySelectorAll('.dash-nav[data-view]').forEach(x=>x.classList.toggle('selected',x.dataset.view===view));el('dashTitle').textContent=view==='overview'?'Overview':view==='listings'?'My listings':'Requests'}
function dashRow(title,sub,tag,actions=''){return '<div class="dash-row"><div><strong>'+safe(title)+'</strong><small>'+safe(sub)+'</small></div><div class="dash-row-actions"><span class="dash-tag">'+safe(tag)+'</span>'+actions+'</div></div>'}
async function openDashboard(){if(!user){auth('login');return}modal('dashboard');el('dashEmail').textContent=user.email||'Your account';setDashView('overview');await refreshDashboard()}
async function refreshDashboard(){
 if(!db){['statItems','statIncoming','statOutgoing'].forEach(id=>el(id).textContent='—');for(const id of ['recentItems','allItems','incomingRequests','outgoingRequests'])el(id).innerHTML='<p class="empty-state">Connect Supabase to manage shared listings and requests.</p>';return}
 const [mine,incoming,outgoing]=await Promise.all([
  db.from('items').select('*').eq('owner_id',user.id).neq('status','removed').order('created_at',{ascending:false}),
  db.from('requests').select('id,message,status,created_at,items!inner(id,name,area,owner_id)').eq('items.owner_id',user.id).order('created_at',{ascending:false}),
  db.from('requests').select('id,message,status,created_at,items(name,area)').eq('requester_id',user.id).order('created_at',{ascending:false})
 ]);
 const err=mine.error||incoming.error||outgoing.error;
 if(err){console.error(err);el('recentItems').innerHTML='<p class="empty-state">Could not load workspace. Check Supabase setup and database policies.</p>';return}
 const my=mine.data||[],inc=incoming.data||[],out=outgoing.data||[];
 el('statItems').textContent=my.filter(x=>x.status==='available').length;
 el('statIncoming').textContent=inc.filter(x=>x.status==='pending').length;
 el('statOutgoing').textContent=out.length;
 const itemCard=x=>dashRow(x.name,x.category+' · '+x.area,x.status,(x.status==='available'?'<button class="mini-action" data-item-action="claimed" data-item-id="'+x.id+'">Mark claimed</button>':'')+'<button class="mini-action danger" data-item-action="delete" data-item-id="'+x.id+'">Remove</button>');
 el('recentItems').innerHTML=my.slice(0,4).map(itemCard).join('')||'<p class="empty-state">No listings yet — add your first item.</p>';
 el('allItems').innerHTML=my.map(itemCard).join('')||'<p class="empty-state">You have not listed anything yet.</p>';
 el('incomingRequests').innerHTML=inc.map(x=>dashRow(x.items?.name||'Your item',x.message||'Request received',x.status,x.status==='pending'?'<button class="mini-action" data-request-action="accepted" data-request-id="'+x.id+'">Accept</button><button class="mini-action danger" data-request-action="declined" data-request-id="'+x.id+'">Decline</button>':'')).join('')||'<p class="empty-state">No requests received yet.</p>';
 el('outgoingRequests').innerHTML=out.map(x=>dashRow(x.items?.name||'Requested item',x.message||'Request sent',x.status)).join('')||'<p class="empty-state">You have not requested any items yet.</p>';
}
el('dashboard').addEventListener('click',async e=>{
 const req=e.target.closest('[data-request-action]'),item=e.target.closest('[data-item-action]');
 if(req){req.disabled=true;const {error}=await db.from('requests').update({status:req.dataset.requestAction}).eq('id',req.dataset.requestId);if(error){alert('Could not update request: '+error.message);req.disabled=false;return}await refreshDashboard()}
 if(item){item.disabled=true;const result=item.dataset.itemAction==='delete'?await db.from('items').delete().eq('id',item.dataset.itemId):await db.from('items').update({status:'claimed'}).eq('id',item.dataset.itemId);if(result.error){alert('Could not update listing: '+result.error.message);item.disabled=false;return}items=items.filter(x=>String(x.id)!==String(item.dataset.itemId));await refreshDashboard();await load()}
});
document.querySelectorAll('.dash-nav[data-view]').forEach(x=>x.classList.toggle('selected',x.dataset.view===view));el('dashTitle').textContent=view==='overview'?'Overview':view==='listings'?'My listings':'Requests'}
function dashRow(title,sub,tag){return '<div class="dash-row"><div><strong>'+safe(title)+'</strong><small>'+safe(sub)+'</small></div><span class="dash-tag">'+safe(tag)+'</span></div>'}
async function openDashboard(){if(!user){auth('login');return}modal('dashboard');el('dashEmail').textContent=user.email||'Your account';setDashView('overview');await refreshDashboard()}
async function refreshDashboard(){if(!db){['statItems','statIncoming','statOutgoing'].forEach(id=>el(id).textContent='0');el('recentItems').innerHTML='<p class="empty-state">Connect the free shared database to manage live listings and requests.</p>';return}
const [mine,incoming,outgoing]=await Promise.all([db.from('items').select('*').eq('owner_id',user.id).order('created_at',{ascending:false}),db.from('requests').select('*,items!inner(name,area,owner_id)').eq('items.owner_id',user.id).order('created_at',{ascending:false}),db.from('requests').select('*,items(name,area)').eq('requester_id',user.id).order('created_at',{ascending:false})]);
const my=mine.data||[],inc=incoming.data||[],out=outgoing.data||[];
el('statItems').textContent=my.length;el('statIncoming').textContent=inc.length;el('statOutgoing').textContent=out.length;
const itemRows=my.length?my.map(x=>dashRow(x.name,x.category+' · '+x.area,x.status)).join(''):'<p class="empty-state">You have not listed anything yet. Start by sharing one useful item.</p>';
el('recentItems').innerHTML=my.slice(0,4).map(x=>dashRow(x.name,x.category+' · '+x.area,x.status)).join('')||'<p class="empty-state">No listings yet — add your first item.</p>';el('allItems').innerHTML=itemRows;
el('incomingRequests').innerHTML=inc.map(x=>dashRow(x.items?.name||'Your item',x.message||'Request received',x.status)).join('')||'<p class="empty-state">No requests received yet.</p>';
el('outgoingRequests').innerHTML=out.map(x=>dashRow(x.items?.name||'Requested item',x.message||'Request sent',x.status)).join('')||'<p class="empty-state">You have not requested any items yet.</p>';
}
document.querySelectorAll('.dash-nav[data-view]').forEach(b=>b.onclick=()=>setDashView(b.dataset.view));
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>setDashView(b.dataset.goto));
el('backSite').onclick=()=>modal('dashboard',false);el('dashAdd').onclick=()=>{modal('dashboard',false);modal('itemBox')};
el('logout').onclick=async()=>{if(db)await db.auth.signOut();user=null;el('login').textContent='Log in';el('login').onclick=()=>auth('login');modal('dashboard',false)};
(async()=>{if(db){let r=await db.auth.getSession();user=r.data.session?.user||null;if(user){el('login').textContent='Dashboard';el('login').onclick=openDashboard}}await load()})();


// Multilingual ReUseMap AI assistant (secure Supabase Edge Function)
const aiLauncher=el('aiLauncher'),aiPanel=el('aiPanel'),aiMessages=el('aiMessages');
function addAiBubble(text,kind='bot'){const b=document.createElement('div');b.className='ai-bubble '+(kind==='user'?'ai-user':'ai-bot');b.textContent=text;aiMessages.appendChild(b);aiMessages.scrollTop=aiMessages.scrollHeight;return b}
aiLauncher.onclick=()=>{aiPanel.classList.remove('hidden');el('aiQuestion').focus()};
el('aiClose').onclick=()=>aiPanel.classList.add('hidden');
el('aiForm').onsubmit=async e=>{e.preventDefault();const q=el('aiQuestion').value.trim();if(!q)return;addAiBubble(q,'user');el('aiQuestion').value='';const waiting=addAiBubble('Thinking…');el('aiSend').disabled=true;
 try{if(!db)throw new Error('The AI service is not connected yet.');const {data,error}=await db.functions.invoke('reusemap-ai',{body:{message:q}});if(error)throw error;if(!data?.reply)throw new Error(data?.error||'No reply received.');waiting.textContent=data.reply;}
 catch(err){waiting.textContent='The AI assistant is not set up yet. Please try again later.';console.error('ReUseMap AI:',err);}
 finally{el('aiSend').disabled=false;el('aiQuestion').focus();}
};
