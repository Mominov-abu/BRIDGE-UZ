# BRIDGE UZ — Full Platform Foundation

## Hozirgi paket
- `index.html`: public landing page
- `auth.html`: login / registration interface
- `js/supabase-config.js`: Supabase public client configuration placeholder
- `js/auth.js`: Supabase sign-up, sign-in, password reset
- `database/schema.sql`: PostgreSQL tables, signup profile trigger, Row Level Security policies
- `css/style.css`: responsive premium landing styles

## Supabase ulash
1. Supabase'da yangi project yarating.
2. Project Settings → API bo'limidan Project URL va anon/public key ni oling.
3. `js/supabase-config.js` ichidagi ikkita placeholderni almashtiring.
4. Supabase → SQL Editor oynasida `database/schema.sql` faylini to'liq ishga tushiring.
5. Auth → URL Configuration ichida Netlify domeningizni Site URL va Redirect URLs ro'yxatiga qo'shing.
6. `auth.html` ni ochib ro'yxatdan o'tishni sinang.

**Xavfsizlik:** `service_role` key hech qachon frontendga joylanmaydi. Faqat anon/public key ishlatiladi; RLS siyosatlari bazada yoqilgan bo'lishi shart.

## Netlify deploy
`index.html`, `auth.html`, `css/`, `js/` va `database/` joylashgan loyiha papkasini Netlify'ga deploy qiling. Netlify static hosting uchun build command shart emas.

## Muhim
Bu backend foundation: auth va boshlang'ich database schema uchun tayyor. Profile editing, live matching, real messaging, moderation dashboard, email notification va admin role keyingi modullar sifatida implement va test qilinishi kerak. Saytni production-ready deb e'lon qilishdan oldin RLS testlari, form validation, error handling va real deployment testlari o'tkazilishi shart.
