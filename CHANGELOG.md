# CHANGELOG

Entri terbaru di paling atas.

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
