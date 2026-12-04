const SUPABASE_URL="PASTE_YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY="PASTE_YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY";
const configured=SUPABASE_URL.startsWith("https://")&&!SUPABASE_URL.includes("PASTE_")&&!SUPABASE_ANON_KEY.includes("PASTE_");
const db=configured&&window.supabase?window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
let currentUser=null,requestItem=null,authMode="signup";
const $=id=>document.getElementById(id);
const sampleItems=[
{id:"s1",title:"Engineering textbooks",category:"Books & learning",condition:"Good",description:"A few engineering textbooks in good readable condition.",area:"Singasandra",city:"Bengaluru",emoji:"📚"},
{id:"s2",title:"Small study table",category:"Home & furniture",condition:"Used",description:"Study table with minor scratches. Sturdy and usable.",area:"HSR Layout",city:"Bengaluru",emoji:"🪑"},
{id:"s3",title:"Indoor money plant",category:"Home & furniture",condition:"Good",description:"Healthy plant cutting in a small pot, free to collect.",area:"BTM Layout",city:"Bengaluru",emoji:"🪴"}
];
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2800)}
function showModal(id){$(id).classList.remove("hidden")}
function hideModal(id){$(id).classList.add("hidden")}
document.querySelectorAll("[data-close]").forEach(button=>button.addEventListener("click",()=>hideModal(button.dataset.close)));
function openAuth(mode="signup"){
 authMode=mode;
 $("auth-title").textContent=mode==="signup"?"Join ReUseMap":"Welcome back";
 $("auth-subtitle").textContent=mode==="signup"?"Create a free account to share or request items.":"Log in to manage your listings and requests.";
 $("auth-submit").textContent=mode==="signup"?"Create account":"Log in";
 $("auth-switch").innerHTML=mode==="signup"?'Already a member? <button type="button" id="switch-to-login">Log in</button>':'New here? <button type="button" id="switch-to-signup">Create an account</button>';
 $("auth-message").textContent="";showModal("auth-modal");
}
$("login-open").onclick=()=>openAuth("login");
$("signup-open").onclick=()=>openAuth("signup");
$("auth-switch").addEventListener("click",event=>{if(event.target.id==="switch-to-login")openAuth("login");if(event.target.id==="switch-to-signup")openAuth("signup")});
$("post-hero").onclick=$("post-browse").onclick=()=>{if(!currentUser){openAuth();return}showModal("post-modal")};
$("logout").onclick=async()=>{if(db)await db.auth.signOut();currentUser=null;updateAccount();toast("You have logged out.")};
function updateAccount(){
 $("login-open").classList.toggle("hidden",!!currentUser);
 $("signup-open").classList.toggle("hidden",!!currentUser);
 $("logout").classList.toggle("hidden",!currentUser);
 $("user-label").textContent=currentUser?currentUser.email:"";
}
$("auth-form").addEventListener("submit",async event=>{
 event.preventDefault();
 if(!db){$("auth-message").textContent="Database is not connected yet. Follow SETUP.md to connect the free backend.";return}
 const email=$("auth-email").value.trim(),password=$("auth-password").value;
 const result=authMode==="signup"?await db.auth.signUp({email,password}):await db.auth.signInWithPassword({email,password});
 if(result.error){$("auth-message").textContent=result.error.message;return}
 if(authMode==="signup"&&!result.data.session){$("auth-message").textContent="Check your email to confirm your account, then log in.";return}
 currentUser=result.data.user;updateAccount();hideModal("auth-modal");toast("Welcome to ReUseMap!");loadItems();
});
async function loadItems(){
 if(!db){renderItems(sampleItems);$("status-note").textContent="Preview mode: sample listings are shown. Connect Supabase to publish real community listings.";return}
 const {data,error}=await db.from("items").select("*").eq("status","available").order("created_at",{ascending:false});
 if(error){$("status-note").textContent="Could not load listings: "+error.message;renderItems([]);return}
 $("status-note").textContent=data.length+" free item"+(data.length===1?"":"s")+" shared by the community.";renderItems(data);
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]))}
function emojiFor(category){return category==="Books & learning"?"📚":category==="Home & furniture"?"🪑":category==="Electronics"?"🎧":category==="Clothing"?"👕":category==="Kids & toys"?"🧸":category==="Sports & outdoors"?"🚲":category==="Kitchen"?"🍳":"🎁"}
function renderItems(items){
 const query=$("search").value.toLowerCase(),category=$("category").value,condition=$("condition").value,sort=$("sort").value;
 let filtered=items.filter(item=>(!query||[item.title,item.description,item.area,item.city].join(" ").toLowerCase().includes(query))&&(!category||item.category===category)&&(!condition||item.condition===condition));
 if(sort==="old")filtered.reverse();
 $("items-grid").innerHTML=filtered.map(item=>`<article class="item-card"><div class="item-photo">${item.image_url?`<img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.title)}">`:`<span>${item.emoji||emojiFor(item.category)}</span>`}<span class="free-tag">FREE · GIVEAWAY</span></div><div class="item-content"><div class="item-meta"><span>${escapeHtml(item.category||"Other")}</span><span>${escapeHtml(item.condition||"")}</span></div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description||"")}</p><div class="item-bottom"><span class="item-area">⌖ ${escapeHtml(item.area||"")} · ${escapeHtml(item.city||"")}</span><button class="request-btn" data-request="${escapeHtml(item.id)}">Request item ↗</button></div></div></article>`).join("");
 $("empty-state").classList.toggle("hidden",filtered.length>0);
 document.querySelectorAll("[data-request]").forEach(button=>button.onclick=()=>startRequest(items.find(item=>String(item.id)===button.dataset.request)));
}
["search","category","condition","sort"].forEach(id=>$(id).addEventListener(id==="search"?"input":"change",loadItems));
$("post-form").addEventListener("submit",async event=>{
 event.preventDefault();
 if(!db||!currentUser){$("post-message").textContent="Please connect the database and log in first.";return}
 const file=$("item-image").files[0];
 if(file&&file.size>3*1024*1024){$("post-message").textContent="Please choose an image under 3 MB.";return}
 const payload={owner_id:currentUser.id,title:$("item-title").value.trim(),category:$("item-category").value,condition:$("item-condition").value,description:$("item-description").value.trim(),area:$("item-area").value.trim(),city:$("item-city").value.trim(),status:"available"};
 if(file){
  const ext=file.name.split(".").pop().toLowerCase(),path=currentUser.id+"/"+crypto.randomUUID()+"."+ext;
  const {error:uploadError}=await db.storage.from("item-images").upload(path,file,{upsert:false,contentType:file.type});
  if(uploadError){$("post-message").textContent=uploadError.message;return}
  payload.image_path=path;payload.image_url=db.storage.from("item-images").getPublicUrl(path).data.publicUrl;
 }
 const {error}=await db.from("items").insert(payload);
 if(error){$("post-message").textContent=error.message;return}
 hideModal("post-modal");$("post-form").reset();$("item-city").value="Bengaluru";toast("Your item is now listed!");loadItems();
});
function startRequest(item){
 if(!currentUser){openAuth();toast("Log in to request an item.");return}
 if(!db){toast("Connect the database to send requests.");return}
 requestItem=item;$("request-item-name").textContent=item.title;showModal("request-modal");
}
$("request-form").addEventListener("submit",async event=>{
 event.preventDefault();if(!requestItem||!db)return;
 const {error}=await db.from("requests").insert({item_id:requestItem.id,requester_id:currentUser.id,message:$("request-message").value.trim()});
 $("request-feedback").textContent=error?error.message:"Request sent. The giver can review it in their account.";
 if(!error){$("request-form").reset();setTimeout(()=>hideModal("request-modal"),1500)}
});
async function init(){
 if(db){const {data}=await db.auth.getSession();currentUser=data.session?.user||null;db.auth.onAuthStateChange((_event,session)=>{currentUser=session?.user||null;updateAccount()})}
 updateAccount();loadItems();
}
init();