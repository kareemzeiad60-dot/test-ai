# النشر على GitHub Pages + Supabase

## 1) Supabase
1. أنشئ مشروع على supabase.com.
2. SQL Editor ← الصق محتوى `supabase/migrations/0001_analyses.sql` ← Run.
3. Authentication ← Providers ← فعّل **Google** (محتاج Client ID/Secret من Google Cloud Console).
   - Authentication ← URL Configuration:
     - Site URL: `https://<username>.github.io/<repo>/`
     - Redirect URLs: نفس الرابط (مع `/` في الآخر) + `http://localhost:5173/`
4. Project Settings ← API: انسخ **Project URL** و **anon public key**.

## 2) GitHub
1. Settings ← Pages ← Source: **GitHub Actions**.
2. Settings ← Secrets and variables ← Actions ← **Variables**:
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_ANON_KEY` = anon key  (مفتاح عام بطبيعته، الحماية من RLS)
3. Releases ← Draft a new release ← Tag: `data` ← ارفع `dataset.zip` ← Publish.
4. Actions ← **Train model** ← Run workflow (التدريب + تحويل الموديل + commit + نشر تلقائي).
   بعد كده أي push على `main` بينشر الموقع تلقائي.

## محلياً
```bash
cp artifacts/cattle-ai/.env.example artifacts/cattle-ai/.env.local   # عدّل القيم
pnpm install --filter "@workspace/cattle-ai..."
pnpm --filter @workspace/cattle-ai run dev
```
