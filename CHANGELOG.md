# CHANGELOG

Entri terbaru di paling atas.

## [2026-12-06 21:27] — Selaraskan README dengan kondisi project

**Permintaan user:** Memastikan README sesuai sebelum push dan deployment.

**Perubahan:**
- Diubah: `README.md` — betulkan versi minimum Node.js dan klaim library form; sesuaikan fitur, akses publik/admin, rute, database PostgreSQL, dan perintah npm dengan implementasi; hapus tabel kredensial demo; tambahkan peringatan agar seed dan push skema hanya dijalankan pada database development.
- Diubah: `CHANGELOG.md` — catatan audit dan koreksi dokumentasi ini.

**Alasan teknis:** README sebelumnya memuat klaim dependency dan versi Node yang tidak sesuai, matriks role akses yang keliru, path middleware yang salah, serta kredensial seed yang sebaiknya tidak dipublikasikan.

**Verifikasi:**
- Build: ⚠️ tidak dijalankan ulang karena perubahan dokumentasi saja; `npx next build` sebelumnya lolos pada source yang sama.
- Lint: ⚠️ tidak dijalankan ulang karena perubahan dokumentasi saja.
- Test: ⚠️ tidak ada test runner otomatis di `package.json`.
- Uji manual: audit file dan implementasi; Node minimum dicocokkan dengan `next/package.json`, dependency form dengan `package.json`, dan akses data siswa dengan endpoint aktual.
- README gate: ✅ `check_readme.py --strict --json` tanpa error atau warning.
- Cek efisiensi: dokumentasi saja; tidak ada dependency atau perubahan data.

**Dampak/risiko:** Tabel kredensial demo dihapus dari README. Tidak ada perubahan data Supabase.

**Belum terverifikasi / tindak lanjut:** Status akun seed di production belum diketahui; jangan buka akses publik atau deploy sebelum password akun awal dipastikan sudah dirotasi/dinonaktifkan. Kredensial seed masih berada di source/history yang sudah ada.

## [2026-12-06 21:10] — Perbaiki deteksi admin utama

**Permintaan user:** Memeriksa mengapa akun admin utama tidak mendapat seluruh akses di `/admin`.

**Perubahan:**
- Diubah: `src/lib/admin-master.ts` — samakan huruf email admin utama menjadi lowercase agar sesuai dengan email input yang sudah dinormalisasi sebelum dibandingkan.
- Diubah: `CHANGELOG.md` — catatan temuan dan perbaikan ini.

**Alasan teknis:** `isMasterAdminEmail()` mengubah email akun menjadi lowercase, tetapi konstanta sebelumnya memiliki huruf `K` kapital. Perbandingan selalu gagal sehingga sistem memperlakukan akun admin utama seperti akun delegasi.

**Verifikasi:**
- Build: ✅ `npx next build`.
- Lint: ✅ `npm run lint`.
- Type check: ✅ `npx tsc --noEmit`.
- Test: ✅ pemeriksaan langsung memastikan alamat yang dikonfigurasi, variasi kapitalisasi, dan spasi dikenali; alamat lain ditolak. Tidak ada test runner project.
- Uji manual: GET lokal `/admin` tanpa cookie dialihkan ke halaman login; sesi browser user tidak dapat dibaca/diuji langsung dari tool yang tersedia.
- Cek efisiensi: perubahan satu konstanta; tidak ada query, dependency, atau perubahan data.

**Dampak/risiko:** Sesudah halaman `/admin` dimuat ulang dengan server yang memuat perubahan ini, akun admin utama akan mendapat seluruh bagian termasuk Akun. Tidak ada perubahan data Supabase.

**Belum terverifikasi / tindak lanjut:** Belum mengonfirmasi UI memakai sesi browser user; perlu refresh `/admin` pada browser yang sudah login.

## [2026-12-06 20:59] — Terapkan izin admin per bagian

**Permintaan user:** Admin utama `xfeyadminKlg3@pplg3.local` mengatur bagian dashboard yang boleh dikelola akun Guru/Siswa.

**Perubahan:**
- Ditambah: `src/lib/admin-access.ts` — aturan akses per resource dan daftar resource yang dapat didelegasikan; tab Akun tidak dapat didelegasikan.
- Ditambah: `src/lib/admin-master.ts` — identifikasi admin utama di server.
- Diubah: `src/app/admin/page.tsx`, `src/app/admin/AdminClient.tsx` — tampilkan hanya bagian yang diizinkan dan sediakan pilihan bagian pada form Akun khusus admin utama.
- Diubah: `src/app/api/admin/[resource]/route.ts`, `src/app/api/admin/[resource]/[id]/route.ts`, `src/lib/auth.ts` — periksa izin resource untuk setiap operasi API menggunakan izin terbaru dari sesi.
- Diubah: `src/lib/admin-server.ts`, `src/lib/admin-resources.ts` — validasi daftar izin, cegah grant resource yang tidak dikenal, dan lindungi identitas/hak akses admin utama.
- Diubah: `src/app/api/auth/[...nextauth]/route.ts`, `src/types/next-auth.d.ts`, `src/middleware.ts` — teruskan status admin utama dan muat ulang hak akses dari akun terbaru; middleware hanya memastikan login, pemeriksaan hak tetap di server.
- Diubah: `src/components/layout/TopNav.tsx`, `src/app/dashboard/DashboardClient.tsx` — tampilkan tautan admin jika akun memiliki bagian yang diizinkan.
- Tidak diubah: `prisma/schema.prisma` dan data Supabase; memakai field `adminAccess` dan `permissions` yang sudah tersedia.

**Alasan teknis:** Izin berupa daftar slug modul yang dipilih, dan tiap modul memberi CRUD penuh. Admin utama saja mendapat akses penuh serta dapat mengelola akun/hak akses. Pengecekan UI melengkapi, bukan menggantikan, otorisasi server pada setiap request.

**Verifikasi:**
- Build: ⚠️ `npm run build` gagal saat `prisma generate` mengganti DLL dengan `EPERM`; `npx next build` berhasil termasuk kompilasi dan TypeScript.
- Lint: ✅ `npm run lint` tanpa error atau warning.
- Type check: ✅ `npx tsc --noEmit`.
- Test: ⚠️ tidak ada script test; pemeriksaan helper izin langsung PASS untuk admin utama, izin terpilih, modul tak terpilih, tab Akun, izin nonaktif, dan resource tak dikenal.
- Uji manual: browser lokal menampilkan halaman error karena dev server tidak berjalan; tidak ada sesi admin untuk uji interaksi. Tidak ada perubahan data Supabase.
- Cek efisiensi: pemeriksaan izin memakai slug dan resource yang sudah ada; tidak ada dependency atau query dalam loop. Pembaruan sesi mengambil izin terbaru dari database pada refresh sesi.

**Dampak/risiko:** Pengguna yang mendapat izin bagian Siswa akan dapat mengelola data siswa melalui API admin, termasuk field yang tersedia bagi admin. Admin utama tetap satu-satunya yang dapat membuka tab Akun atau mengatur delegasi.

**Belum terverifikasi / tindak lanjut:** Perlu uji browser dengan akun admin utama dan satu akun delegasi untuk memastikan tampilan tab, pemberian/pencabutan izin, dan respons 403 untuk modul yang tidak diberikan. Build standar masih terkendala penggantian DLL Prisma (`EPERM`).

## [2026-12-06 20:37] — Bersihkan warning lint import

**Permintaan user:** Memeriksa status project dan memperbaiki error yang ditemukan.

**Perubahan:**
- Diubah: `src/app/jadwal/JadwalClient.tsx` — hapus import `CalendarDays` dan `formatClock` yang tidak digunakan.
- Diubah: `src/app/tentang/TentangClient.tsx` — hapus import `BookOpen` dan `Users` yang tidak digunakan.
- Diubah: `CHANGELOG.md` — catatan pemeriksaan dan perbaikan ini.

**Alasan teknis:** Pemeriksaan awal menunjukkan empat warning `no-unused-vars` dari import tersebut; tidak mengubah perilaku halaman.

**Verifikasi:**
- Build: ✅ `npm run build` (Prisma generate dan Next.js build sukses).
- Lint: ✅ `npm run lint` tanpa error atau warning ESLint.
- Type check: ✅ `npx tsc --noEmit`.
- Test: ⚠️ tidak ada script test di `package.json`.
- Uji manual: route localhost tidak dapat diuji karena dev server tidak berjalan; build berhasil menghasilkan seluruh route.
- Cek efisiensi: hanya menghapus import yang tidak terpakai; tanpa dependency atau query tambahan.

**Dampak/risiko:** Tidak ada perubahan data Supabase.

**Belum terverifikasi / tindak lanjut:** Build menampilkan warning Next.js tentang konvensi `middleware` yang deprecated dan `package-lock.json` di direktori induk yang diabaikan Turbopack. Keduanya tidak diubah karena bukan error runtime dan di luar perbaikan lint.

## [2026-12-06 19:30] — Akses admin untuk guru/siswa

**Permintaan user:** Admin dapat mengatur akses admin per akun guru/siswa.

**Perubahan:**
- Diubah: `prisma/schema.prisma` — tambah field `adminAccess` (Boolean) dan `permissions` (String[]) pada model User.
- Diubah: `src/app/api/auth/[...nextauth]/route.ts`, `src/types/next-auth.d.ts` — teruskan `adminAccess` dan `permissions` ke JWT/session.
- Diubah: `src/middleware.ts`, `src/lib/auth.ts` — izinkan akses `/admin` jika role ADMIN atau `adminAccess` true.
- Diubah: `src/lib/admin-resources.ts`, `src/lib/admin-server.ts` — tambah field "Akses Admin" pada resource Akun (toggle Ya/Tidak).

**Verifikasi:**
- DB: ✅ `npx prisma db push` (schema sync).
- Type check: ✅ `npx tsc --noEmit`.

## [2026-12-06 19:06] — Batasi ekspor CSV ke Dashboard Admin

**Permintaan user:** Menghapus ekspor CSV dari halaman selain Dashboard Admin.

**Perubahan:**
- Diubah: `src/app/siswa/SiswaClient.tsx` — tombol dan fungsi ekspor CSV di halaman publik Data Siswa dihapus.
- Diubah: `src/app/infaq/InfaqClient.tsx` — tombol dan fungsi ekspor CSV di halaman publik Infaq dihapus.
- Diubah: `src/app/admin/AdminClient.tsx` — ekspor CSV untuk resource Siswa dan Infaq disediakan di Dashboard Admin, mengikuti data hasil filter saat ini.
- Diubah: `CHANGELOG.md` — catatan perubahan ini.

**Alasan teknis:** CSV berisi data kelas (termasuk data pribadi siswa jika diekspor), jadi aksi ekspor ditempatkan pada dashboard yang akses halamannya dibatasi untuk admin dan menggunakan API admin.

**Verifikasi:**
- Build: ✅ `npx next build`
- Lint: ✅ `npm run lint` exit 0; empat warning unused import berasal dari `src/app/jadwal/JadwalClient.tsx` dan `src/app/tentang/TentangClient.tsx`, bukan file perubahan ini.
- Type check: ✅ `npx tsc --noEmit`
- Test: ⚠️ tidak ada test runner.
- Uji manual: GET `/siswa` dan `/infaq` masing-masing 200 dan HTML tidak memuat tombol “Ekspor CSV”; `/admin` mengarahkan pengunjung tanpa sesi ke login. Verifikasi interaksi ekspor sebagai admin belum dilakukan karena tidak ada sesi admin pada browser.
- Cek efisiensi: ekspor memakai baris yang sudah dimuat dan difilter, tanpa query atau dependency tambahan. Percobaan GET API admin tanpa sesi timeout sehingga respons 403 belum terverifikasi langsung.

**Dampak/risiko:** Ekspor CSV memuat data siswa dan infaq hanya di Dashboard Admin; tidak ada perubahan data Supabase.

**Belum terverifikasi / tindak lanjut:** Uji klik unduh CSV menggunakan sesi admin.

## [2026-12-06 18:30] — Pusatkan konten halaman Tentang

**Permintaan user:** Memusatkan isi halaman `/tentang`.

**Perubahan:**
- Diubah: `src/app/tentang/TentangClient.tsx` — wadah konten memakai `mx-auto max-w-3xl` agar terpusat pada lebar layar yang diuji; teks dalam kartu tetap rata kiri.
- Diubah: `CHANGELOG.md` — catatan perubahan ini.

**Alasan teknis:** Pada viewport yang diuji, `max-w-4xl` lebih lebar daripada ruang konten sehingga `mx-auto` saja tidak terlihat memusatkan wadah. `max-w-3xl` membuat lebar wadah 768 px dan margin kiri/kanan seimbang.

**Verifikasi:**
- Build: ✅ `npx next build` berhasil. ⚠️ `npm run build` gagal pada pemeriksaan awal karena Prisma `EPERM` mengganti DLL; build langsung Next.js berhasil.
- Lint: ✅ `npm run lint` exit 0; terdapat 2 warning unused import pada `src/app/jadwal/JadwalClient.tsx` (file lain yang sudah berubah).
- Type check: ✅ `npx tsc --noEmit` exit 0 pada pemeriksaan terakhir.
- Test: ⚠️ tidak ada test runner.
- Uji manual: browser `http://localhost:3000/tentang` menampilkan konten terpusat; ukuran wadah 768 px dengan posisi kiri 46,4 px di area induk 860,8 px.
- Cek efisiensi: hanya mengubah utilitas layout; tidak ada query atau dependency baru. `git diff --check` menemukan trailing whitespace di `src/app/jadwal/JadwalClient.tsx`, tidak diubah karena di luar tugas.

**Dampak/risiko:** Tidak ada perubahan data Supabase.

**Belum terverifikasi / tindak lanjut:** Tidak ada untuk perubahan halaman Tentang.

## [2026-12-06 18:18] — Hapus badge minggu dari info atas jadwal

**Permintaan user:** Menghapus label “Minggu Ganjil/Genap” yang masih tampil di baris informasi atas jadwal, sesuai tangkapan layar.

**Perubahan:**
- Diubah: `src/app/jadwal/JadwalClient.tsx` — badge minggu di baris informasi atas dihapus; tombol pilihan minggu dan label minggu pada kartu jadwal tetap dipertahankan.
- Diubah: `CHANGELOG.md` — catatan perubahan ini.

**Alasan teknis:** Menghapus hanya badge yang ditunjukkan user tanpa mengubah pilihan minggu atau informasi pada kartu jadwal.

**Verifikasi:**
- Build: ✅ `npx next build`; `npm run build` tidak dijalankan pada putaran ini (sebelumnya Prisma generate gagal dengan `EPERM`).
- Lint: ✅ `npm run lint`
- Type check: ✅ `npx tsc --noEmit`
- Test: ⚠️ tidak ada test runner.
- Uji manual: pencarian memastikan badge minggu dari baris info atas tidak ada, sedangkan label tombol pilihan minggu tetap ada.
- Cek efisiensi: hanya satu badge dihapus; tanpa query atau dependency baru.

**Dampak/risiko:** Tidak ada perubahan data Supabase.

**Belum terverifikasi / tindak lanjut:** Tampilan visual di browser belum diperiksa.

## [2026-12-06 18:09] — Hapus teks bantuan minggu aktif di jadwal

**Permintaan user:** Menghapus hanya teks yang menjelaskan bahwa minggu aktif mengikuti minggu ini.

**Perubahan:**
- Diubah: `src/app/jadwal/JadwalClient.tsx` — paragraf teks bantuan minggu aktif dihapus; tombol Ganjil/Genap tetap dipertahankan.
- Diubah: `CHANGELOG.md` — catatan perubahan ini.

**Alasan teknis:** Menghapus hanya teks yang diminta tanpa mengubah perilaku pemilihan minggu.

**Verifikasi:**
- Build: ⚠️ `npm run build` gagal di `prisma generate` karena Windows `EPERM` saat mengganti DLL Prisma; `npx next build` berhasil, kompilasi dan semua halaman selesai.
- Lint: ✅ `npm run lint`
- Type check: ✅ `npx tsc --noEmit` dan tahap TypeScript pada build Next.js
- Test: ⚠️ tidak ada test runner
- Uji manual: pencarian pada `JadwalClient.tsx` memastikan teks “aktif otomatis mengikuti minggu ini” dan “Menentukan minggu aktif…” sudah tidak ada.
- Cek efisiensi: hanya menghapus satu paragraf; tidak ada perubahan query atau dependency.

**Dampak/risiko:** Tidak ada perubahan data Supabase.

**Belum terverifikasi / tindak lanjut:** Tampilan visual di browser belum diperiksa.

## [2026-12-06 17:58] — Jadwal: minggu ganjil/genap otomatis ikut minggu berjalan

**Permintaan user:** "besok minggu genap jadi jadwal yang aktif minggu genap aja, minggu ganjil mati begitu juga sebaliknya" — tab minggu harus mengikuti minggu berjalan; minggu yang tidak aktif dimatikan.

**Perubahan:**
- Ditambah: `src/lib/jadwal-status.ts` — `isoWeekNumber(date)` (nomor minggu ISO, Kamis-based) dan `termFromDate(date)` -> `"GANJIL" | "GENAP"` berdasarkan paritas nomor minggu.
- Diubah: `src/app/jadwal/JadwalClient.tsx` — state `term` manual dihapus; `term` kini diturunkan dari `now` (`termFromDate`), jadi otomatis berganti saat minggu berganti. Fetch jadwal menunggu `term` terisi (tidak pernah fetch term salah). Tab "Minggu Ganjil/Genap" yang tidak aktif jadi `disabled` (abu, opacity 50, `cursor-not-allowed`, tooltip penjelasan) — tinggal satu yang bisa diklik. Label header dan kartu jadi tahan-`null` ("Memuat minggu…"). Teks bantu: "Minggu Genap aktif otomatis mengikuti minggu ini".

**Alasan teknis:** Paritas ISO week dipilih karena cocok dengan hitungan minggu sekolah dan sudah diverifikasi: 6 Des 2026 = minggu 49 (Ganjil), 7 Des = minggu 50 (Genap) — persis klaim user "besok minggu genap". Flip berikutnya 14 Des 2026 (Ganjil). Alternatif yang dipertimbangkan: state manual + auto-switch (ditolak karena user minta minggu lain "mati"), basis Senin-based week counter (ISO sudah benar sejak awal, tidak perlu tanggal referensi).

**Verifikasi:**
- Build: ✅ `npm run build` exit 0 — sempat gagal 2× `EPERM` rename DLL Prisma karena dev server lama memegang file; dev server dihentikan lalu build sukses
- Lint: ✅ `npm run lint` exit 0
- Type check: ✅ `npx tsc --noEmit` exit 0
- Test: ⚠️ tidak ada test runner; 8 kasus `termFromDate`/`isoWeekNumber` (6 Des 2026–11 Jan 2027, termasuk batas tahun 2027 minggu 1) dijalankan terhadap file asli — semua PASS
- Uji manual: GET `/jadwal` 200 (SSR memuat "Memuat minggu…" + kedua tab, keduanya `disabled` sampai mount), GET `/`, `/struktur`, `/tentang`, `/galeri`, `/siswa`, `/infaq` semua 200 (regresi bersih); API `?term=GANJIL` dan `?term=GENAP` masing-masing 79 baris (data kedua term ada)
- Cek efisiensi: fetch jadwal tetap 1× per mount (term langsung benar sejak `now` terisi); tidak ada dependency baru

**Dampak/risiko:** Tidak ada perubahan data Supabase. Belum commit & belum deploy.

**Belum terverifikasi / tindak lanjut:** (1) perilaku client setelah mount (tab non-aktif benar-benar disabled, fetch memakai GENAP hari ini) — butuh browser; tool Playwright menunggu `/reload`; (2) tampilan visual; (3) commit + deploy menunggu instruksi user.

## [2026-12-06 17:42] — Struktur terpusat (wali kelas di atas), jadwal real-time, nav gaya newmrkt

**Permintaan user:** (1) halaman struktur di-center dengan wali kelas + foto di paling atas lalu ketua & wakil lalu sekretaris; (2) jadwal menampilkan status real-time — notif pelajaran sedang berlangsung, yang sudah lewat dicoret + teks "Jam pelajaran telah selesai", yang akan datang tidak diubah; (3) nav diubah seperti newmrkt.com (keputusan user: panel menu toggle, auto hari ini + status real-time, foto wali kelas placeholder dulu).

**Perubahan:**
- Diubah: `src/app/struktur/StrukturClient.tsx` — layout jadi terpusat (max-w-5xl, mx-auto): kartu Wali Kelas "Bu Duma" (avatar placeholder `UserRound`, foto menyusul) di paling atas, diikuti grid 2 kolom Ketua + Wakil, lalu grid 2 kolom 2 Sekretaris, lalu kartu tugas umum. Pemisah "Tugas Umum Pengurus" tetap.
- Ditambah: `src/lib/jadwal-status.ts` — logika status pelajaran murni (`getLessonStatus`, `toMinutes`, `minutesOfDay`, `dayNameFromDate`, `formatClock`) terpisah dari UI supaya bisa diuji.
- Diubah: `src/app/jadwal/JadwalClient.tsx` — jam + tanggal real-time (tick tiap detik, state `now` null sampai mount anti-hydration); tab hari otomatis ikut hari ini (Sen-Jum) via derive (`selectedDay` null = auto); banner notif hijau "Sedang berlangsung: <mapel>" dengan titik pulse saat jam pelajaran berjalan; kartu pelajaran selesai jadi redup + judul dicoret + teks "Jam pelajaran telah selesai"; pelajaran berlangsung dapat border hijau + badge; status hanya dihitung saat tab = hari ini.
- Diubah: `src/components/layout/TopNav.tsx` — nav digaya newmrkt.com: jam live monospace di header, tombol "Menu" membuka panel dropdown vertikal (baris `font-mono uppercase` dengan simbol ↗, hover/aktif merah `bg-red-600`), overlay gelap di belakang panel, tutup via klik link / Escape / overlay. Menutup panel pindah halaman pakai `onClick` link (bukan effect, patuh rule lint `react-hooks/set-state-in-effect`).

**Alasan teknis:** Logika waktu dipisah ke `jadwal-status.ts` karena aturan project melarang Prisma/logika di client dan agar bisa diuji tanpa render. Derive `selectedDay ?? hariIni` menggantikan `useEffect(setState)` karena lint React 19 melarang setState sinkron di effect. Gaya nav mengikuti CSS referensi newmrkt (monospace uppercase, hover merah, panel toggle) tapi memakai token warna project agar tetap gelap/terang konsisten.

**Verifikasi:**
- Build: ✅ `npm run build` exit 0 (14 halaman, tanpa error baru)
- Lint: ✅ `npm run lint` exit 0 (2 error awal `react-hooks/set-state-in-effect` diperbaiki)
- Type check: ✅ `npx tsc --noEmit` exit 0
- Test: ⚠️ tidak ada test runner; logika waktu diuji manual dengan mengompilasi `jadwal-status.ts` asli lalu 10 kasus (batas 06:59/07:00/07:44/07:45/23:59, `dayNameFromDate` 4 hari) — semua PASS
- Uji manual: GET `/`, `/jadwal`, `/struktur`, `/tentang`, `/galeri` di dev server → semua 200; `/struktur` memuat "Bu Duma" + "Siti Hazhira Putri"; `/jadwal` memuat judul (badge "Sedang berlangsung" hanya muncul di client karena jam real-time, belum terverifikasi visual)
- Cek efisiensi: jam di TopNav & jadwal pakai interval terpisah per komponen (bukan global store) — diterima karena berbeda halaman; tidak ada query baru, tidak ada dependency baru

**Dampak/risiko:** Tidak ada perubahan data Supabase. Production (`demopplg3.vercel.app`) masih versi lama — perubahan ini belum commit & belum deploy.

**Belum terverifikasi / tindak lanjut:** (1) tampilan visual nav panel & badge jadwal di browser (tool Playwright butuh `/reload`); (2) foto wali kelas — masih placeholder, user akan beri file; (3) commit + deploy menunggu instruksi user; (4) 10 link nav sekarang di panel dropdown, bukan baris horizontal.

## [2026-12-06 17:13] — Hapus 5 kartu pengurus contoh di struktur

**Permintaan user:** Menghapus kartu Bendahara (Dewi Sartika), Ketua Acara (Eko Prasetyo), Ketua Keamanan (Fitri Handayani), Ketua Kebersihan (Gunawan Wibowo), dan Ketua Rohani (Hana Kirana) dari halaman struktur.

**Perubahan:**
- Diubah: `src/app/struktur/StrukturClient.tsx` — array `pengurus` tinggal 4 entri (Ketua Kelas, Wakil Ketua, 2× Sekretaris); import ikon `Wallet, Megaphone, Calendar, Shield` dihapus karena tidak terpakai lagi
- Diubah: `CHANGELOG.md` — entri ini

**Alasan teknis:** 5 entri tersebut nama contoh/palsu; user meminta hapus (bukan ganti nama) → kartu dihapus dari array, bukan dikosongkan. Ikon tak terpakai wajib dihapus agar lint (no-unused-vars) lolos.

**Verifikasi:**
- Build: ✅ `npm run build` exit 0
- Lint: ✅ `npm run lint` exit 0; `npx tsc --noEmit` exit 0
- Test: ⚠️ tidak ada test (tidak ada script `test`)
- Uji manual: dev server → `/struktur` memuat kartu "Ketua Kelas" 1, "Wakil Ketua" 1, "Sekretaris" 2; **0** kemunculan untuk Dewi Sartika, Eko Prasetyo, Fitri Handayani, Gunawan Wibowo, Hana Kirana, dan label Bendahara/Ketua Acara/Ketua Keamanan/Ketua Kebersihan/Ketua Rohani
- Cek efisiensi: -5 entri array, -4 import ikon; tanpa dependency baru

**Dampak/risiko:** Halaman struktur kini hanya menampilkan 4 pengurus. Bagian "Tugas Umum Pengurus Kelas" (teks generik) tetap ada — tidak disentuh karena di luar permintaan. Perubahan data Supabase: tidak ada.

**Belum terverifikasi / tindak lanjut:**
- Tampilan visual browser sungguhan (Playwright menunggu `/reload`)
- Belum di-commit/dideploy (menunggu instruksi user)

## [2026-12-06 16:58] — Perbaiki Informasi Kelas & pengurus struktur (data asli)

**Permintaan user:** Kartu "Informasi Kelas" tidak sesuai data — Wali Kelas jadi Bu Duma, hapus Ruang Kelas & Jam Pelajaran, jumlah siswa disesuaikan; struktur: ketua absen 13, wakil absen 28 (koreksi user dari "38"), sekretaris dua orang (absen 24 & 11).

**Perubahan:**
- Diubah: `src/app/tentang/TentangClient.tsx` — Wali Kelas "Bpk. Ahmad Fauzi, S.Kom" → "Bu Duma"; Jumlah Siswa "10 Siswa" → "36 Siswa" (jumlah asli di DB); paragraf Profil "10 siswa aktif" → "36 siswa aktif"; **dihapus** baris Ruang Kelas (Lab Komputer 2) dan Jam Pelajaran (Senin-Jumat, 07:00-13:30)
- Diubah: `src/app/struktur/StrukturClient.tsx` — Ketua Kelas "Ahmad Fauzi" → "Muhammad Azka Nazhir Ramadhan" (absen 13); Wakil Ketua "Siti Nurhaliza" → "Siti Hazhira Putri" (absen 28); Sekretaris "Budi Santoso" → "Raysha Putri Kirana" (absen 24) + kartu Sekretaris kedua "Muhamad Frasya Raffadila" (absen 11)
- Diubah: `CHANGELOG.md` — entri ini

**Alasan teknis:** Nama diambil dari query nyata ke Supabase (SELECT absen+nama saja; NISN/telepon/email tidak dicetak). Absen 38 tidak ada (DB: absen 1–36 lengkap, 36 siswa) → user mengoreksi jadi 28. Halaman struktur masih hardcode di komponen (tidak ada resource admin `struktur` maupun model Prisma untuk itu, berbeda dengan klaim Bagian 0 AGENTS.md) → perubahan dilakukan di array `pengurus`, bukan lewat admin.

**Verifikasi:**
- Build: ✅ `npm run build` exit 0
- Lint: ✅ `npm run lint` exit 0; `npx tsc --noEmit` exit 0
- Test: ⚠️ tidak ada test (tidak ada script `test`)
- Uji manual: dev server → `/tentang` mengandung "Bu Duma", "36 Siswa", "36 siswa aktif", dan **0** kemunculan "Ahmad Fauzi"/"Lab Komputer"/"Jam Pelajaran"/"10 siswa aktif"; `/struktur` mengandung ke-4 nama baru, kartu "Sekretaris" **2×**, **0** "Siti Nurhaliza"/"Budi Santoso"
- Cek efisiensi: tanpa dependency baru; perubahan murni teks data; query DB satu kali (read-only)

**Dampak/risiko:** Perubahan data Supabase: **tidak ada** (hanya SELECT). 6 nama pengurus lain (Bendahara dkk.) tetap nama contoh lama — tidak disentuh karena di luar permintaan. Belum di-commit (menunggu instruksi user).

**Belum terverifikasi / tindak lanjut:**
- Tampilan visual di browser sungguhan (tool Playwright menunggu `/reload`)
- Foto Bu Duma di halaman struktur — user: "nanti ... bakal ditambahin foto" (belum ada permintaan sekarang)
- Belum deploy ke Vercel (produksi masih menampilkan data lama)

## [2026-12-06 16:35] — Hapus 49 JPG asli + folder junk build

**Permintaan user:** Hapus folder junk `pplgx1-portal/` dan hapus 49 JPG asli (setelah ter-commit, sesuai rencana).

**Perubahan:**
- Dihapus: `public/gallery/pplg3/*.jpg` — 49 file (13,75 MB); rollback tersedia via commit `e7c4c17`
- Dihapus: `pplgx1-portal/` — folder junk 11 file artefak `.next/build` (di luar git, tidak pernah ter-track)
- Diubah: `CHANGELOG.md` — entri ini

**Alasan teknis:** JPG hanya cadangan kompresi — halaman galeri memakai `.webp` (semua baris `GalleryItem` menunjuk `.webp`). Folder junk terbentuk dari artefak build Turbopack/Next 16, bisa digenerate ulang, dan mengotori `git status`.

**Verifikasi:**
- Build: ⚠️ tidak dijalankan (tidak menyentuh kode — hanya hapus aset + junk)
- Lint: ⚠️ alasan sama
- Test: ⚠️ tidak ada test
- Uji manual: folder `public/gallery/pplg3/` → **49 webp, 0 jpg**; folder junk `pplgx1-portal/` → tidak ada; `git status` → 49 deletion `D` siap di-commit
- Cek efisiensi: repo turun ±13,75 MB; tidak ada duplikasi aset

**Dampak/risiko:** produksi Vercel masih menyajikan JPG sampai redeploy (dijalankan sesudah commit ini); jika ternyata ada yang butuh JPG, restore dari `e7c4c17`.

**Belum terverifikasi / tindak lanjut:**
- Redeploy + uji URL produksi (jpg seharusnya 404, webp tetap 200) — dikerjakan setelah commit ini
- Visual foto di browser via Playwright (menunggu `/reload`)

## [2026-12-06 16:27] — Isi galeri ke DB (izin user), fix build Vercel, deploy demopplg3

**Permintaan user:** Foto belum muncul di web; deploy ke Vercel dengan nama project `demopplg3`; sembunyikan bagian admin dari tampilan web (hanya user yang bisa akses).

**Perubahan:**
- Diubah: `package.json` — script `build` menjadi `prisma generate && next build` (fix error build Vercel pertama: Prisma Client outdated karena dependency caching)
- Diubah: `.gitignore` — **oleh `vercel link`** (otomatis): menambah `.vercel` dan `.env*` (`.env.local` OIDC token yang dibuat Vercel ikut ter-ignore)
- Diubah: `CHANGELOG.md` — entri ini
- Di DB live (izin eksplisit user): INSERT 49 baris `GalleryItem` (title = nama file, imageUrl = `/gallery/pplg3/<nama>.webp`); snapshot `backups/galleryitem-before-insert-2026-12-06T09-15-29-032Z.json` (tabel sebelumnya kosong, 0 baris)
- Di Vercel: project `feylxs-projects/demopplg3` dibuat; env production diisi (DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET, NEXTAUTH_URL=https://demopplg3.vercel.app) — nilai tidak pernah dicetak

**Alasan teknis:** Build Vercel pertama gagal (`PrismaClientInitializationError` saat collect page data) karena Vercel cache dependency sehingga `prisma generate` postinstall tidak jalan → fix: jalankan `prisma generate` sebagai bagian dari `next build`. Halaman `/galeri` membaca tabel `GalleryItem` → tanpa baris, foto tidak tampil. Sembunyikan admin: tidak perlu kode baru — `TopNav`, `DashboardClient`, `AdminLink` sudah role-gated (`role === "ADMIN"`), middleware menjaga `/admin/*`.

**Verifikasi:**
- Build: ✅ lokal lulus (prisma generate + next build, semua route ter-generate); build Vercel kedua lulus (`Build Completed in /vercel/output [38s]`)
- Lint: ⚠️ tidak dijalankan (perubahan = script build + data, bukan kode aplikasi)
- Test: ⚠️ tidak ada test (tidak ada script `test`)
- Uji manual produksi (https://demopplg3.vercel.app): `/` 200, `/galeri` 200, `/gallery/pplg3/*.webp` 200 (2 sampel, 276.612 & 1.736.608 byte), `/api/gallery` 200 → **49 item**, `/admin` 307 → `/login?callbackUrl=%2Fadmin` (tanpa sesi), `/api/admin/siswa` 403, `/login` 200
- Sembunyikan admin: ✅ halaman publik `/`, `/galeri`, `/jadwal` (HTML anonim) → **0** `href="/admin"`, **0** teks tombol "Admin"; API admin tolak 403
- Cek efisiensi: tanpa dependency baru; 1 fix baris di package.json; insert idempoten (skip jika imageUrl sudah ada)

**Dampak/risiko:**
- Deploy pertama gagal lalu sukses (deploy kedua = production aktif)
- `.gitignore` bertambah `.env*` — tidak ada file `.env*` yang ter-track sebelumnya (dicek: `git ls-files .env*` kosong), jadi tidak ada yang disembunyikan dari tracking
- Folder junk `pplgx1-portal/.next/` (11 file build) muncul di dalam repo — kemungkinan artefak Turbopack/Next 16, belum dihapus (menunggu keputusan user)

**Belum terverifikasi / tindak lanjut:**
- Tampilan visual foto di browser (halaman galeri render via client-side fetch) — tool Playwright menunggu `/reload`
- 49 JPG asli (13,75 MB) masih ada di `public/gallery/pplg3/` — menunggu perintah "hapus jpg" user
- Folder junk `pplgx1-portal/` belum dibersihkan
- Belum di-commit saat entri ini ditulis (lihat commit sesudahnya)

## [2026-12-06 16:02] — Pindah foto galeri ke public/gallery/pplg3 + commit batch pertama

**Permintaan user:** Pindahkan gambar ke `public/gallery/pplg3` (keputusan setelah bukti 404), simpan JPG asli sampai commit, lalu commit semua perubahan tertunda.

**Perubahan:**
- Pindah: 49 JPG + 49 WebP (98 file) dari `src/app/galeri/pplg3/` → `public/gallery/pplg3/` (pindah, bukan salin — tidak ada duplikasi)
- Dihapus: `src/app/galeri/pplg3/` — folder kosong setelah pemindahan (tidak berisi file lain, bukan route)
- Diubah: `CHANGELOG.md` — entri ini

**Alasan teknis:** `src/app/` bukan folder statis Next.js (terbukti 404 pada pengujian sebelumnya); `public/gallery/` adalah konvensi project sesuai AGENTS.md dan selaras dengan field `imageUrl` admin galeri. Commit dipisah: config/docs dulu, aset gambar sesudahnya.

**Verifikasi:**
- Build: ⚠️ tidak dijalankan (tidak menyentuh kode aplikasi — hanya pemindahan aset)
- Lint: ⚠️ alasan sama
- Test: ⚠️ tidak ada test
- Uji manual: jumlah file pasca-pindah 49 JPG + 49 WebP (98), folder lama kosong lalu dihapus; dev server berjalan → `200` untuk `/gallery/pplg3/IMG-20261113-WA0000.webp`, `200` untuk `.jpg` yang sama, `200` untuk `/gallery/pplg3/IMG-20261205-WA0074.webp` (1.736.608 byte)
- Cek efisiensi: pemindahan dalam satu filesystem (tanpa duplikasi); commit aset terpisah agar diff config/docs tetap kecil

**Dampak/risiko:** 49 JPG asli (13,75 MB) masih ada di `public/gallery/pplg3/` — penghapusan menunggu instruksi user setelah commit (file belum pernah masuk git sebelumnya, jadi urutan commit-dulu-lalu-hapus memberi titik balik).

**Belum terverifikasi / tindak lanjut:**
- Build/lint belum dijalankan sejak awal sesi (tidak ada perubahan kode aplikasi)
- Visual hasil kompresi di browser belum dicek (tool Playwright menunggu `/reload`)
- Belum ada baris `GalleryItem` di DB yang menunjuk file-file ini; halaman galeri belum menampilkan foto ini

## [2026-12-06 15:51] — Kompres 49 foto galeri JPG → WebP

**Permintaan user:** Kompres foto di folder galeri/pplg3 menjadi WebP; gambar berupa file asli (bukan link), batch awal di-upload langsung ke folder, sisanya lewat admin.

**Perubahan:**
- Ditambah: `src/app/galeri/pplg3/*.webp` — 49 file hasil konversi dari 49 JPG (kualitas 80; 4 file yang tidak menyusut di-q80 di-encode ulang kualitas 70)
- Diubah: `AGENTS.md` — **bukan oleh saya**: `next dev` (Next.js 16.4.6) otomatis menyisipkan blok `nextjs-agent-rules` 10 baris di akhir file (fitur `agentRules`); konten user tidak berubah
- Diubah: `CHANGELOG.md` — entri ini
- Di luar project: script one-off di `C:\Users\hp\AppData\Local\Temp\opencode\` (`compress-webp.mjs`, `fix-webp.mjs`, `verify-webp.mjs`)

**Alasan teknis:** sharp 0.35.6 sudah terpasang di node_modules (milik Next.js) → tanpa dependency baru. `.rotate()` menerapkan orientasi EXIF sebelum kompresi, metadata dibuang default oleh sharp. Kualitas 80 sebagai default; 4 file (WA0124/125/126/136) tidak menyusut di q80 → diturunkan ke q70 (hemat 17–20%).

**Verifikasi:**
- Build: ⚠️ tidak dijalankan untuk tugas kompres (tidak menyentuh kode aplikasi); dev server dijalankan khusus untuk uji penyajian file
- Lint: ⚠️ alasan sama
- Test: ⚠️ tidak ada test (tidak ada script `test`)
- Uji manual: script verifikasi ulang 49/49 pasang → format `webp` valid, semua webp lebih kecil dari jpg-nya, tidak ada webp yatim; total 13,75 MB → 9,53 MB (**hemat 31%**); dev server → `200` untuk `/next.svg` tapi **`404`** untuk `/galeri/pplg3/*.jpg` dan `*.webp` (bukti folder di dalam `src/app/` tidak disajikan Next.js)
- Cek efisiensi: tanpa dependency baru; tidak ada file yang terduplikasi selain jpg+webp yang memang disengaja

**Dampak/risiko:**
- 49 JPG asli masih dipertahankan (penghapusan menunggu izin user; file masih untracked sehingga penghapusan = tanpa rollback)
- Server dev yang sudah berjalan sempat **dimatikan tidak sengaja** oleh proses pembersihan saya, lalu dinyalakan kembali (`npm run dev`, background) — lihat laporan
- Blok `nextjs-agent-rules` akan ditambah ulang oleh `next dev` setiap kali dev dijalankan

**Belum terverifikasi / tindak lanjut:**
- Penempatan folder belum diubah: `src/app/galeri/pplg3/` terbukti 404, belum dipindah (keputusan user; konvensi project = `public/gallery`)
- Belum ada baris `GalleryItem` di DB yang menunjuk file-file ini
- Perubahan tertunda belum di-commit (`opencode.json`, `AGENTS.md`, `CHANGELOG.md`, folder gambar) — menunggu instruksi user

## [2026-12-06 15:21] — Setup MCP browser (Playwright) di opencode.json

**Permintaan user:** Sediakan MCP browser (Playwright) di `opencode.json` agar agent bisa menguji UI lewat browser.

**Perubahan:**
- Ditambah: `opencode.json` — awalnya dibuat user (15:05, bentuk V1: `mcp.playwright` + `enabled`), saya perbaiki ke bentuk V2 sesuai dokumentasi resmi: pindah ke `mcp.servers.playwright`, hapus `enabled` (V2 hanya mengenal `disabled`), tambah `-y` pada `npx`, tambah `$schema`, tambah `mcp.timeout.startup = 90000`
- Diubah: `CHANGELOG.md` — entri ini

**Alasan teknis:** `opencode mcp list` sebelum perbaikan → "No MCP servers configured" (bukti bentuk V1 tidak terbaca V2). Setelah bentuk V2 dipakai → server terdaftar. Timeout dinaikkan karena diukur di mesin ini: `npx` butuh 41 detik saat unduhan pertama dan 19–31 detik saat hangat (registry npm lambat ~19 detik), melewati default 30 detik → koneksi awal gagal "Request timed out" (terlihat di `opencode.log`). Pin versi tidak membantu (31 detik saat hangat), jadi dipertahankan `@latest` + timeout lebih besar tanpa menambah dependency.

**Verifikasi:**
- Build: ⚠️ tidak dijalankan (tugas konfigurasi, tidak menyentuh kode aplikasi)
- Lint: ⚠️ tidak dijalankan (alasan sama)
- Test: ⚠️ tidak ada test (tidak ada script `test`)
- Uji manual: sebelum perbaikan `opencode mcp list` → "No MCP servers configured"; sesudah → `✓ playwright connected` (handshake MCP berhasil); tool belum terlihat dari sesi berjalan ("MCP server not found: playwright") karena sesi perlu `/reload`
- Cek efisiensi: tanpa dependency baru; biaya hanya ~20–40 detik per koneksi awal MCP di tiap sesi

**Dampak/risiko:** Koneksi pertama MCP per sesi membutuhkan ~20–40 detik sebelum tool browser siap.

**Belum terverifikasi / tindak lanjut:**
- Tool Playwright belum muncul di sesi berjalan — user perlu menjalankan `/reload` di TUI, lalu uji buka halaman sungguhan (mis. `browser_navigate` ke `http://localhost:3000`) belum dilakukan

## [2026-12-06 15:01] — Setup git: repo baseline + aturan ignore backups/

**Permintaan user:** Siapkan git sebagai titik balik sebelum perubahan agent (sebelumnya repo belum ada sama sekali).

**Perubahan:**
- Diubah: `.gitignore` — tambah aturan `/backups/` (AGENTS.md mewajibkan backup ke `backups/` sebelum ubah/hapus data Supabase, dan folder itu harus ter-ignore)
- Ditambah: `.git/` — `git init` branch `main`, config **lokal** repo (`user.name` = Fitra Pradipta, `user.email` = valojol42@gmail.com; config global mesin tidak diubah), commit baseline `11527f5` (87 file, 14577 baris)
- Ditambah: `CHANGELOG.md` — file ini

**Alasan teknis:** Repo sebelumnya tidak ada (`git status` → "not a git repository"), sehingga tidak ada titik balik untuk perubahan agent. Identity diset lokal (bukan global) agar tidak memengaruhi repo lain di mesin. Baseline dan changelog dipisah jadi dua commit agar commit baseline murni berisi state proyek.

**Verifikasi:**
- Build: ⚠️ tidak dijalankan (tugas non-kode: `.gitignore`/git/changelog — tidak menyentuh kode aplikasi)
- Lint: ⚠️ tidak dijalankan (alasan sama)
- Test: ⚠️ tidak ada test (tidak ada script `test` di `package.json`)
- Uji manual: `git check-ignore -v` membuktikan `.env`, `.env.example`, `node_modules`, `.next`, `tsconfig.tsbuildinfo`, `backups/` ter-ignore; staging 87 file tanpa file sensitif (pencocokan pola `.env`/`.pem`/`.key`/`password`/`secret` kosong); commit `11527f5` author `Fitra Pradipta <valojol42@gmail.com>`; `git status --porcelain` bersih; `git ls-tree -r HEAD` tidak memuat `.env`
- Cek efisiensi: tidak berlaku (tidak ada kode aplikasi yang diubah)

**Dampak/risiko:** Config git bersifat lokal repo ini saja. Pola `.env*` di `.gitignore` juga meng-ignore `.env.example` (tidak saya ubah — di luar cakupan).

**Belum terverifikasi / tindak lanjut:**
- Build/lint tidak dijalankan — jika nanti ada perubahan kode, jalankan dulu sebagai kondisi awal
- Opsional: tambah `!.env.example` di `.gitignore` kalau ingin template env ikut ter-commit
