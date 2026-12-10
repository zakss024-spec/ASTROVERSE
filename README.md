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

## Menyiapkan feedback dan panel Developer
1. Buat project Supabase.
2. Jalankan SQL di `supabase/astroverse-schema.sql` melalui SQL Editor.
3. Salin `.env.example` menjadi `.env.local` dan isi URL serta service-role key.
4. Isi `ASTROVERSE_ADMIN_PASSWORD` dan `ASTROVERSE_ADMIN_SECRET` dengan nilai rahasia yang kuat.
5. Tambahkan empat environment variable yang sama di Vercel untuk Production dan Preview, lalu redeploy.

Service-role key hanya digunakan di server route. Jangan pernah menaruhnya di variabel `NEXT_PUBLIC_*`.

## Sumber tekstur dan arsip
- Planetary texture maps: Solar System Scope, berdasarkan data NASA/JPL, lisensi CC BY 4.0.
- Sejarah, transkrip misi, dan dokumen primer: NASA History Office dan NASA Archives.

## Catatan
Fitur feedback memerlukan konfigurasi Supabase sebelum dapat menyimpan data. Panel Developer memakai password server-side dan cookie HttpOnly bertanda tangan. Jangan bagikan kredensial server ke pengunjung.
