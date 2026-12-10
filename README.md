# ASTROVERSE

Platform pembelajaran astronomi berbahasa Indonesia dengan simulasi tata surya 3D, sejarah misi antariksa, arsip dokumen primer, materi, rating pengunjung, dan laporan bug.

## Teknologi
- Next.js 15 + React 19 + TypeScript
- Three.js untuk simulasi planet 3D
- GSAP, Motion, dan Lenis untuk animasi serta scrolling
- Supabase Postgres melalui route handler server-side untuk laporan/rating

## Jalankan lokal
```bash
npm install
npm run dev
```

## Menyiapkan feedback dan akses Developer via Google
1. Buat project Supabase dan jalankan SQL di `supabase/astroverse-schema.sql` melalui SQL Editor.
2. Aktifkan Google Provider di Supabase Authentication → Providers → Google.
3. Buat OAuth Client ID dan Client Secret di Google Cloud Console. Masukkan kredensial tersebut ke konfigurasi Google Provider di Supabase.
4. Tambahkan URL callback Supabase yang ditampilkan di dashboard Supabase ke Authorized redirect URIs pada Google Cloud.
5. Tambahkan URL situs produksi `https://astroverse-project-of-zakss.vercel.app` dan callback `https://astroverse-project-of-zakss.vercel.app/auth/callback` ke daftar Redirect URLs Supabase Auth.
6. Atur environment variable di Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, dan `ASTROVERSE_DEVELOPER_EMAIL` (alamat Google tunggal yang diizinkan).
7. Redeploy setelah semua konfigurasi tersimpan.

Akses masuk Developer dibuka melalui URL privat `/?developer=1`, bukan melalui menu publik. Server memverifikasi sesi Supabase, provider Google, email terverifikasi, dan kecocokan persis dengan `ASTROVERSE_DEVELOPER_EMAIL` pada setiap permintaan laporan. Service-role key hanya digunakan di server route dan tidak boleh memakai awalan `NEXT_PUBLIC_`.

## Sumber tekstur dan arsip
- Planetary texture maps: Solar System Scope, berdasarkan data NASA/JPL, lisensi CC BY 4.0.
- Sejarah, transkrip misi, dan dokumen primer: NASA History Office dan NASA Archives.

## Catatan
Fitur feedback memerlukan konfigurasi Supabase sebelum dapat menyimpan data. Panel Developer memakai password server-side dan cookie HttpOnly bertanda tangan. Jangan bagikan kredensial server ke pengunjung.
