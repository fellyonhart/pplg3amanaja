# TUGAS-AWAL: perombakan portal PPLG X-3

Daftar tugas dari user. Kerjakan dengan mengikuti `AGENTS.md` (alur, verifikasi, CHANGELOG, format laporan). Izin eksplisit untuk perubahan skema dan data Supabase diberikan di pesan chat user yang memulai tugas ini; file ini hanya merinci apa yang dikerjakan.

Urutan kerja yang disarankan: backup DB -> A -> B -> C -> D -> E -> F. Satu entri CHANGELOG per bagian (A sampai F).

## Konteks (sudah diperiksa, tetap verifikasi sendiri)

Next.js 16 + React 19 + NextAuth v4 (credentials, JWT) + Prisma 5 ke Postgres Supabase (DATABASE_URL / DIRECT_URL di .env) + Tailwind 4. Admin CRUD generik lewat `src/lib/admin-resources.ts` (definisi field) dan `src/lib/admin-server.ts` (parser + spec per resource). Halaman publik sudah terbuka tanpa login; hanya `/admin` yang diproteksi (`src/middleware.ts`).

## A. Galeri lokal

1. Backup lalu hapus SEMUA baris `GalleryItem` di DB. Hapus seed galeri Unsplash di `prisma/seed.ts`. Periksa `src/components/ui/RecentGallery.tsx` (data mock): hapus jika tidak dipakai, atau sambungkan ke data nyata.
2. Buat folder `public/gallery/` (isi `.gitkeep`). User akan menaruh file PNG di sini; URL publiknya `/gallery/<nama-file>.png`.
3. `GaleriClient.tsx` dan kartu "Galeri Terbaru" di dashboard memanggil gambar dari path lokal itu. Metadata (judul, deskripsi, `imageUrl` berisi path `/gallery/...`) tetap disimpan di DB Supabase. Tambahkan fallback jika file tidak ada dan empty state yang rapi. Pakai `next/image` dengan ukuran yang benar (hapus `unoptimized` jika memungkinkan).
4. Admin galeri (tambah/edit/hapus) harus berfungsi dengan path lokal: ubah parser `url` untuk galeri agar menerima `/gallery/<file>.(png|jpg|jpeg|webp)` (validasi ketat, tanpa `..`) selain https. Disarankan: dropdown pilihan file dari manifest yang di-generate saat dev/build (script kecil yang membaca `public/gallery`) supaya admin tidak salah ketik nama file.
5. Jangan hapus `remotePatterns` Unsplash di `next.config.ts` selama Karya masih memakainya; laporkan saja.

## B. Tugas (ganti "Tugas Kelompok")

1. Schema: tambah enum `TaskType { KELOMPOK, INDIVIDU }`; rename model `GroupTask` menjadi `Task` (pakai `@@map` atau recreate, pilih yang paling aman setelah backup); kolom `type` (default KELOMPOK); `groupName` jadi opsional (wajib hanya jika KELOMPOK, null jika INDIVIDU). Backup lalu hapus 5 tugas demo dari DB dan `seed.ts`; user akan mengisi sendiri.
2. Form admin (resource "tugas") urutannya: Tipe (Kelompok/Individu) -> Judul -> Deskripsi -> Deadline -> Status -> Kelompok (hanya muncul jika Tipe = Kelompok). Tambahkan dukungan field kondisional (mis. `showWhen`) di `admin-resources.ts` dan `AdminClient.tsx`, dan validasi sisi server di `admin-server.ts`.
3. Halaman publik: ganti `/tugas-kelompok` menjadi `/tugas` (komponen `TugasClient`, judul "Tugas"). Hapus folder lama `src/app/tugas-kelompok`. Tambahkan redirect permanen `/tugas-kelompok` -> `/tugas` di `next.config.ts`. Perbarui semua tautan/label (TopNav, halaman utama, dashboard, AdminLink, API/dashboard).
4. Di halaman: filter Tipe (Semua/Kelompok/Individu) dan filter Status, badge tipe di tiap tugas, ringkasan jumlah, tabel dan kartu tetap konsisten. Tugas individu tidak menampilkan kelompok.
5. Halaman "Kelompok Bertiga" (pembagian kelompok siswa) JANGAN dihapus; itu fitur berbeda.

## C. Struktur dinamis

1. Model baru (mis. `Pengurus`): jabatan, nama (opsional), deskripsi, urutan, relasi opsional ke `Student`. API publik `GET /api/struktur`, resource admin "struktur" (tambah/edit/hapus/urutkan).
2. `StrukturClient.tsx` baca dari API, bukan hardcode. Hapus semua nama palsu. Jabatan awal di-seed tanpa nama (tampil "Belum diisi"), nama diisi user lewat admin. Periode jangan hardcode "2024/2025"; ambil dari tahun ajaran terbaru di tabel `Schedule` atau hilangkan.

## D. Login NISN + ganti password

1. Setiap `Student` punya akun `User` (role SISWA). Login memakai NISN (nilai `Student.nis`) + password. Admin tetap bisa login memakai emailnya lewat field yang sama (label: "NISN / Email admin"). Rancang schema seminimal mungkin (mis. `User.nisn @unique` opsional, email jadi opsional atau tetap, + `mustChangePassword Boolean`).
2. Seed dan "tambah siswa" di admin otomatis membuat akun. Password awal = NISN, `mustChangePassword = true`.
3. Setelah login pertama, user dengan `mustChangePassword` dipaksa ke `/ganti-password` (password lama, baru, konfirmasi). Aturan: min 8 karakter, tidak boleh sama dengan NISN. API memverifikasi password lama dengan bcrypt, set flag false, lalu perbarui JWT/session lewat `update()` supaya redirect tidak looping. Sediakan juga menu "Ganti password" di TopNav untuk user yang sudah login.
4. Reset password lupa: tombol "Reset password" di admin (tab Siswa dan Akun) yang mengembalikan password ke NISN + `mustChangePassword = true`. Minta konfirmasi dulu. Jangan pernah menampilkan hash.
5. Pengunjung tanpa login tetap bisa membuka SEMUA halaman publik. Jangan sampai middleware baru memblokir halaman publik (`withAuth` saat ini `authorized: !!token`; kalau perlu pakai middleware kustom dengan `getToken`).
6. Batasi percobaan login (mis. 5 gagal / 15 menit per NISN dan IP), disimpan di DB karena deploy serverless tidak bisa mengandalkan memori. Pesan error generik (jangan bedakan "NISN tidak terdaftar" vs "password salah").
7. Perbarui halaman login (label NISN, hapus teks "Login hanya untuk admin"), footer `AppLayout`, dan `next-auth.d.ts`.
8. Perbaiki `prisma/seed.ts`: upsert admin TIDAK boleh menimpa `passwordHash` akun yang sudah ada, dan jangan memakai password "password123". Password admin awal dibaca dari env (mis. `ADMIN_INITIAL_PASSWORD`) atau dibuat acak dan ditampilkan sekali di terminal. Seed juga tidak boleh menimpa password siswa. Setelah itu, pastikan admin yang sekarang tidak lagi memakai password lama (reset ke password baru yang aman, jangan dicetak di laporan; beri tahu user cara mengambilnya).

## E. Keamanan Supabase

Cek apakah RLS aktif di tabel schema `public`. Jika belum, aktifkan RLS di semua tabel tanpa policy (deny-all untuk anon/authenticated; Prisma tetap jalan karena memakai koneksi database langsung). Buktikan aplikasi tetap bekerja sesudahnya. Jika Supabase MCP/CLI tersedia, jalankan security advisor; jika tidak, cukup lewat SQL/Prisma dari `.env`. Pastikan `.env` tidak ter-track git dan `NEXTAUTH_SECRET` kuat (jangan cetak nilainya).

## F. Verifikasi langsung + simulasi

1. `npm run build`, `npm run lint`, `npx tsc --noEmit`; baca outputnya, perbaiki sendiri.
2. Jalankan dev server lalu uji di BROWSER SUNGGUHAN dengan tool browser yang tersedia (Playwright MCP / chrome-devtools MCP / sejenis). Jika tidak ada tool browser di sesi ini, katakan terus terang di awal laporan dan beri tahu user cara mengaktifkannya; jangan mengarang hasil uji.
3. Skenario wajib:
   - (a) tanpa login, buka semua halaman publik;
   - (b) login siswa pakai NISN + password awal, dipaksa ganti password, logout, login ulang dengan password baru;
   - (c) login admin, CRUD semua resource: galeri, infaq, karya, jadwal, struktur, tugas (uji tipe kelompok dan individu, field kondisional, filter di halaman publik), siswa, akun;
   - (d) reset password siswa dari admin lalu login lagi dengan NISN;
   - (e) galeri: taruh PNG uji sementara di `public/gallery`, tambahkan lewat admin, pastikan tampil di `/galeri` dan dashboard, lalu hapus file dan data ujinya.
4. Konfirmasi ke DB Supabase (query via Prisma, tanpa mencetak rahasia) bahwa data benar-benar tersimpan/berubah sesuai tiap skenario. Bersihkan data uji dan kembalikan akun uji ke kondisi awal.
5. Tunjukkan simulasi: jelaskan langkah demi langkah apa yang dilakukan di browser dan hasilnya, lalu tulis `docs/PANDUAN-ADMIN.md` singkat (cara tambah foto galeri, tambah tugas, isi struktur, reset password, impor akun siswa).

## Laporan

Pakai format laporan di `AGENTS.md` (Bagian 8). Pisahkan Terverifikasi vs Belum terverifikasi. Di "Temuan lain di luar tugas" cantumkan tanpa mengubahnya:
1. `/infaq` dan `/api/infaq` publik menampilkan nama + nominal.
2. Data demo palsu di seed untuk Karya dan Infaq (nama yang tidak ada di `siswa.json`) dan gambar Unsplash di Karya.
3. `src/components/layout/Sidebar.tsx` tampaknya tidak dipakai.
4. Apa pun yang ditemukan lagi.
