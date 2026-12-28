# Myanmar Star

## config.js ပြင်ဆင်ရန်
1. `config.js` ကို text editor ဖြင့်ဖွင့်ပါ။
2. `PASTE_YOUR_PROJECT_URL_HERE` နေရာတွင် Supabase Project URL ကိုထည့်ပါ။
3. `PASTE_YOUR_PUBLISHABLE_KEY_HERE` နေရာတွင် Supabase Publishable key ကိုထည့်ပါ။
4. Save လုပ်ပါ။

**သတိ:** Secret key / service_role key ကို website ဖိုင်ထဲ မထည့်ပါနှင့်။

## လိုအပ်သော Supabase database
ဤ website သည် `videos` table အောက်ပါ columns များကိုလိုအပ်သည်။
- id (uuid သို့မဟုတ် bigint, primary key)
- title (text)
- category (text)
- description (text, nullable)
- storage_path (text)
- is_published (boolean, default true)
- views (integer, default 0)
- created_at (timestamp, default now())

ထို့အပြင် `admin_users(user_id)` table၊ `increment_video_views(video_id)` RPC နှင့် `videos` Storage bucket လိုအပ်သည်။
သင့် project တွင် SQL setup ပြီးသားဖြစ်ပါက ထပ်မံ run မလုပ်ပါနှင့်။

## Hosting
ဒီဖိုင်များကို GitHub repository သို့တင်ပြီး Cloudflare Pages မှ GitHub repository ကိုချိတ်ဆက်နိုင်သည်။
