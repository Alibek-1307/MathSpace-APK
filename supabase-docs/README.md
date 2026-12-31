# MathSpace v16 — Faqat HTML, CSS va JS (Python va `.bat` faylsiz!)

Ushbu versiya to‘liq **HTML + CSS + JavaScript** asosida ishlaydi — hech qanday Python server (`server.py`), `.bat` fayl yoki `.env` kerak emas. **`index.html`** faylini ikki marta bosib to‘g‘ridan-to‘g‘ri brauzerda ochishingiz yoki bepul hostingga (Netlify, GitHub Pages, Vercel) yuklashingiz mumkin.

## Ishga tushirish
1. `MathSpace-v16.zip` arxivini oching.
2. **`index.html`** faylini ikki marta bosing — sayt darhol ochiladi va `js/supabase-config.js` orqali Supabase’ga avtomatik ulanadi!

## Telegram botni Python’siz (24/7) ishlatish — Supabase Edge Function
Telefon raqami va Telegram username’ni `server.py` siz (24/7) tasdiqlash uchun:
1. Supabase panelida **SQL Editor → New query** da **`supabase_setup.sql`** kodini bir marta ishga tushiring (**Run**).
2. Supabase panelida **Edge Functions → Deploy a new function** (yoki CLI) orqali **`telegram-bot`** nomli funksiya ochib, **`supabase_telegram_bot.ts`** faylidagi kodni joylashtiring.
3. **Edge Functions → Secrets** bo‘limiga `TELEGRAM_BOT_TOKEN` ni qo‘shing (`SUPABASE_URL` va `SUPABASE_SERVICE_ROLE_KEY` avtomatik mavjud).
4. Brauzer manzil satriga quyidagini kiriting va Enter bosing (1 marta):
   ```
   https://api.telegram.org/bot<BOT_TOKEN>/setWebhook?url=https://<PROJECT_REF>.supabase.co/functions/v1/telegram-bot
   ```
Shundan so‘ng Telegram bot 24/7 Supabase ichida bepul ishlaydi — kompyuteringizda hech qanday dastur yoki `.bat` yoqish shart bo‘lmaydi!

## Papka tuzilmasi
```
MathSpace-v16/
├── index.html               # Ikki marta bosib ochiladigan asosiy sahifa
├── css/styles.css           # Dizayn uslublari
├── js/
│   ├── supabase-config.js   # Supabase URL, Publishable key va bot username (allaqachon to‘ldirilgan)
│   ├── supabase-auth.js     # Pure JS Supabase Auth + PostgreSQL + Telegram tasdiqlash
│   ├── state.js             # Holat va sinxronizatsiya
│   ├── profile.js           # Kirish, ro‘yxatdan o‘tish va profil boshqaruvi
│   ├── init.js              # Ilovani ishga tushirish
│   ├── app.js               # Ensiklopediya va nazariya o‘quv oynasi
│   ├── data.js              # 26 bo‘lim, 1 560 mavzu
│   ├── examples.js          # 100 ta misol generatori
│   ├── problems.js          # 100 ta masala generatori
│   ├── labs.js              # 2D / 3D / Grafik / Natural laboratoriyalar
│   └── quiz.js              # Tezkor test
├── supabase_setup.sql       # Supabase SQL Editor uchun baza skripti
├── supabase_telegram_bot.ts # Python’siz 24/7 Telegram bot uchun Supabase Edge Function
└── README.md
```
