(() => {
  const cfg = window.MS_CONFIG || {};
  const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("PASTE_") && !cfg.SUPABASE_ANON_KEY.includes("PASTE_");
  const $ = id => document.getElementById(id);
  const dialogs = ["adminDialog","adminPanel","watchDialog"];
  document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => $(b.dataset.close).close()));
  if (!configured) {
    $("videoGrid").innerHTML = '<p class="muted">config.js ထဲမှာ Supabase Project URL နဲ့ Publishable Key ထည့်ပြီးမှ ဗီဒီယိုများ ပေါ်လာပါမည်။</p>';
    $("adminOpen").addEventListener("click", () => alert("အရင်ဆုံး config.js ကို ပြင်ဆင်ပါ။"));
    return;
  }
  const sb = supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  let videos = [];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function loadVideos() {
    const {data,error} = await sb.from("videos").select("*").eq("is_published",true).order("created_at",{ascending:false});
    if(error){$("videoGrid").innerHTML='<p class="muted">ဗီဒီယိုများ ဖတ်မရပါ။ Supabase table/policy ကိုစစ်ပါ။</p>';return;}
    videos = data || [];
    const cats = [...new Set(videos.map(v=>v.category).filter(Boolean))];
    $("categoryFilter").innerHTML = '<option value="">အမျိုးအစားအားလုံး</option>' + cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
    renderVideos();
  }
  function renderVideos(){
    const q=$("searchInput").value.toLowerCase(), cat=$("categoryFilter").value;
    const shown=videos.filter(v=>(!cat||v.category===cat)&&(`${v.title} ${v.description||""} ${v.category||""}`).toLowerCase().includes(q));
    $("videoCount").textContent=`${shown.length} videos`;
    $("videoGrid").innerHTML=shown.length?shown.map(v=>`<article class="video-card"><div class="thumb" data-watch="${v.id}">▶</div><div class="video-info"><h3>${esc(v.title)}</h3><p>${esc(v.category||"အထွေထွေ")} · ကြည့်ရှုမှု ${Number(v.views||0)}</p><button class="primary" data-watch="${v.id}">ကြည့်မည်</button></div></article>`).join(""):'<p class="muted">ဗီဒီယို မတွေ့ပါ။</p>';
    document.querySelectorAll("[data-watch]").forEach(b=>b.addEventListener("click",()=>watchVideo(b.dataset.watch)));
  }
  async function watchVideo(id){
    const v=videos.find(x=>String(x.id)===String(id)); if(!v)return;
    const {data}=sb.storage.from("videos").getPublicUrl(v.storage_path);
    $("watchTitle").textContent=v.title;$("watchDescription").textContent=v.description||"";
    $("player").src=data.publicUrl;$("downloadLink").href=data.publicUrl;$("downloadLink").setAttribute("download",v.title||"video");
    $("watchDialog").showModal();
    await sb.rpc("increment_video_views",{video_id:id});
    loadVideos();
  }
  $("watchDialog").addEventListener("close",()=>{$("player").pause();$("player").removeAttribute("src");});
  $("searchInput").addEventListener("input",renderVideos);$("categoryFilter").addEventListener("change",renderVideos);
  $("adminOpen").addEventListener("click",async()=>{const {data:{session}}=await sb.auth.getSession();if(session){$("adminPanel").showModal();loadAdminVideos();}else $("adminDialog").showModal();});
  $("loginForm").addEventListener("submit",async e=>{e.preventDefault();$("loginMessage").textContent="စစ်ဆေးနေသည်...";const {error}=await sb.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error){$("loginMessage").textContent=error.message;return;}const {data}=await sb.from("admin_users").select("user_id").limit(1);const {data:{user}}=await sb.auth.getUser();if(!data?.some(x=>x.user_id===user.id)){await sb.auth.signOut();$("loginMessage").textContent="Admin ခွင့်ပြုချက်မရှိပါ။";return;}$("adminDialog").close();$("adminPanel").showModal();loadAdminVideos();});
  $("logoutButton").addEventListener("click",async()=>{await sb.auth.signOut();$("adminPanel").close();});
  $("uploadForm").addEventListener("submit",async e=>{e.preventDefault();const f=$("videoFile").files[0];if(!f)return;$("uploadMessage").textContent="တင်နေသည်...";const path=`${Date.now()}-${f.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;const up=await sb.storage.from("videos").upload(path,f,{upsert:false});if(up.error){$("uploadMessage").textContent=up.error.message;return;}const ins=await sb.from("videos").insert({title:$("videoTitle").value,category:$("videoCategory").value,description:$("videoDescription").value,storage_path:path,is_published:true});if(ins.error){$("uploadMessage").textContent=ins.error.message;return;}$("uploadMessage").textContent="ဗီဒီယို တင်ပြီးပါပြီ။";$("uploadForm").reset();loadVideos();loadAdminVideos();});
  async function loadAdminVideos(){const {data,error}=await sb.from("videos").select("id,title").order("created_at",{ascending:false});if(error){$("adminVideoList").textContent=error.message;return;}$("adminVideoList").innerHTML=(data||[]).map(v=>`<div class="admin-row"><span>${esc(v.title)}</span><button data-delete="${v.id}">ဖျက်မည်</button></div>`).join("");document.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",async()=>{if(!confirm("ဒီဗီဒီယိုမှတ်တမ်းကို ဖျက်မှာ သေချာပါသလား?"))return;const r=await sb.from("videos").delete().eq("id",b.dataset.delete);if(r.error)alert(r.error.message);loadVideos();loadAdminVideos();}));}
  loadVideos();
})();