// Add your Supabase Project URL and anon/publishable key here to enable shared accounts and listings.
const SUPABASE_URL='YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY='YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY';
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
function auth(m){mode=m;el('authTitle').textContent=m==='signup'?'Join ReUseMap':'Welcome back';el('authMsg').textContent='';el('toggleAuth').textContent=m==='signup'?'Already have an account? Log in':'New here? Create an account';modal('authBox')}
function render(){let q=el('search').value.toLowerCase();let shown=items.filter(x=>(category==='All'||x.category===category)&&[x.name,x.area,x.description].join(' ').toLowerCase().includes(q));el('items').innerHTML=shown.map(x=>'<article class="card"><div class="photo">'+(x.image_url?'<img src="'+safe(x.image_url)+'" style="width:100%;height:100%;object-fit:cover">':(x.emoji||'📦'))+'</div><div class="info"><h3>'+safe(x.name)+'</h3><p>'+safe(x.description)+'</p><div class="meta"><span>⌖ '+safe(x.area)+'</span><button data-id="'+safe(x.id)+'">Request ↗</button></div></div></article>').join('');el('status').textContent=db?'Live community listings. Meet safely.':'Preview examples only. Connect Supabase to share listings with everyone.';document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>request(b.dataset.id))}
async function load(){if(db){let r=await db.from('items').select('*').eq('status','available').order('created_at',{ascending:false});if(!r.error&&r.data)items=r.data.length?r.data:demo}render()}
function request(id){chosen=items.find(x=>String(x.id)===String(id));if(!user){auth('login');return}el('requestName').textContent=chosen.name+' · '+chosen.area;el('requestMsg').textContent='';modal('requestBox')}
['login','join'].forEach(id=>el(id).onclick=()=>auth(id==='join'?'signup':'login'));
['give','give2','list'].forEach(id=>el(id).onclick=()=>user?modal('itemBox'):auth('signup'));
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('.modal').classList.add('hidden'));
el('toggleAuth').onclick=()=>auth(mode==='signup'?'login':'signup');
el('search').oninput=render;
el('filters').onclick=e=>{let b=e.target.closest('[data-cat]');if(!b)return;category=b.dataset.cat;document.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('active',x===b));render()};
el('authForm').onsubmit=async e=>{e.preventDefault();if(!db){el('authMsg').textContent='Shared login is not connected yet. Add your Supabase URL and public anon key in app.js.';return}let email=el('email').value,password=el('password').value;let r=mode==='signup'?await db.auth.signUp({email,password}):await db.auth.signInWithPassword({email,password});if(r.error){el('authMsg').textContent=r.error.message;return}user=r.data.user;if(mode==='signup'&&!r.data.session){el('authMsg').textContent='Check your email to confirm your account, then log in.';return}modal('authBox',false);el('login').textContent='Account'};
el('itemForm').onsubmit=async e=>{e.preventDefault();let row={name:el('name').value.trim(),category:el('category').value,area:el('area').value.trim(),description:el('desc').value.trim(),owner_id:user.id,status:'available'};if(db){let r=await db.from('items').insert(row).select().single();if(r.error){el('itemMsg').textContent=r.error.message;return}items.unshift(r.data)}else{items.unshift({...row,id:'local'+Date.now(),emoji:'📦'})}modal('itemBox',false);e.target.reset();render();};
el('requestForm').onsubmit=async e=>{e.preventDefault();if(!db){el('requestMsg').textContent='Requests become available after the shared database is connected.';return}let r=await db.from('requests').insert({item_id:chosen.id,requester_id:user.id,message:el('message').value,status:'pending'});el('requestMsg').textContent=r.error?r.error.message:'Request sent!';if(!r.error)setTimeout(()=>modal('requestBox',false),1000)};
(async()=>{if(db){let r=await db.auth.getSession();user=r.data.session?.user||null}await load()})();