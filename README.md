# PPLG X-3 Portal

Portal Kelas PPLG X-3 - Aplikasi manajemen kelas untuk program keahlian Pengembangan Perangkat Lunak dan Gim.

## Instalasi singkat

```bash
npm install
```

Konfigurasikan `.env` sebelum menjalankan aplikasi; lihat langkah di [Persiapan](#persiapan).

## Teknologi

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: PostgreSQL dengan Prisma ORM
- **Authentication**: NextAuth.js (Credentials Provider)
- **Animations**: GSAP
- **Icons**: Lucide React
- **Forms**: Validasi data admin dilakukan di server

## Fitur Utama

1. **Dashboard** - Ringkasan statistik kelas, akses cepat, galeri & tugas terbaru
2. **Tentang Kelas** - Profil, visi, misi, program PPLG
3. **Struktur Kelas** - Pengurus kelas (Ketua, Wakil, Sekretaris, Bendahara, dll)
4. **Galeri Kegiatan** - Grid responsif dengan lightbox modal
5. **Data Siswa** - Daftar siswa dan filter gender; data pribadi hanya tersedia bagi admin
6. **Jadwal Pelajaran** - Tampilan mingguan & tabel lengkap
7. **Tugas Kelompok** - Status (Selesai/Proses/Belum), deadline, detail per kelompok
8. **Karya Siswa** - Showcase proyek dengan link GitHub & demo
9. **Infaq Kelas** - Pencatatan transaksi dan total saldo; ekspor CSV tersedia di dashboard admin
10. **Dashboard Admin** - Kelola data kelas; hak CRUD akun delegasi dibatasi per modul

## Persiapan

### Prasyarat
- Node.js 20.9 atau lebih baru
- PostgreSQL 14+
- npm

### Instalasi

```bash
# Clone & install dependencies
cd pplgx3-portal
npm ci

# Setup environment variables
cp .env.example .env
# Edit .env dengan konfigurasi database Anda

# Generate Prisma client
npm run prisma:generate

# Push schema ke database
npm run prisma:push

# Seed data kelas, kelompok, jadwal, dan akun admin
npm run db:seed

# Development server
npm run dev
```

Jalankan `prisma:push` dan `db:seed` hanya pada database development yang sudah dicadangkan; jangan gunakan keduanya pada database production tanpa rencana perubahan dan backup.

### Environment Variables

```env
# Supabase PostgreSQL (pooler connection string)
DATABASE_URL="postgresql://postgres.<project-ref>:<password>@<region>.pooler.supabase.com:6543/postgres?pgbouncer=true"

# NextAuth
NEXTAUTH_SECRET="your-super-secret-key-min-32-chars-change-in-production"
NEXTAUTH_URL="http://localhost:3000"
```

## Akun Awal

Seed dapat membuat akun awal untuk development. Atur kredensial yang unik dan ganti password sebelum aplikasi dibuka untuk pengguna; jangan gunakan kredensial seed sebagai akun production.

## Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint check
npm run prisma:generate  # Generate Prisma client
npm run prisma:push      # Push schema to DB
npm run prisma:studio    # Prisma Studio GUI
npm run db:seed          # Seed database
```

Belum ada test runner otomatis yang didefinisikan di `package.json`.

## Struktur Proyek

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/    # NextAuth config
│   │   ├── admin/[resource]/      # Admin CRUD API
│   │   ├── dashboard/             # Dashboard stats API
│   │   ├── gallery/               # Gallery items API
│   │   ├── infaq/                 # Infaq records API
│   │   ├── karya/                 # Student projects API
│   │   ├── schedules/             # Schedule API
│   │   ├── students/              # Students API
│   │   └── tasks/                 # Group tasks API
│   ├── dashboard/                 # Dashboard page
│   ├── admin/                     # Admin dashboard
│   ├── galeri/                    # Gallery page
│   ├── infaq/                     # Infaq page
│   ├── jadwal/                    # Schedule page
│   ├── karya/                     # Student projects page
│   ├── login/                     # Login page
│   ├── kelompok-bertiga/          # Pembagian kelompok
│   ├── siswa/                     # Students page
│   ├── struktur/                  # Class structure page
│   ├── tugas-kelompok/            # Group tasks page
│   ├── tentang/                   # About page
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Landing page
│   └── ...
├── middleware.ts                  # Auth middleware
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx          # Main app layout
│   │   ├── Sidebar.tsx            # Collapsible sidebar
│   │   └── TopBar.tsx             # Top navigation bar
│   ├── providers/
│   │   ├── AppProviders.tsx       # Session provider
│   │   ├── ProvidersWrapper.tsx   # Client wrapper
│   └── ui/                        # Reusable UI components
│       ├── Animations.tsx         # GSAP animation components
│       ├── Badge.tsx              # Status badges
│       ├── Button.tsx             # Button variants
│       ├── Card.tsx               # Card compound component
│       ├── EmptyState.tsx         # Loading/empty states
│       ├── Form.tsx               # Form inputs
│       ├── Modal.tsx              # Accessible modals
│       ├── PageHeader.tsx         # Page header
│       ├── QuickLink.tsx          # Quick link cards
│       ├── RecentGallery.tsx      # Recent gallery widget
│       ├── RecentTasks.tsx        # Recent tasks widget
│       ├── SummaryCard.tsx        # Dashboard summary cards
│       └── Table.tsx              # Data table
├── lib/
│   ├── data.ts                    # Server-side data helpers
│   ├── prisma.ts                  # Prisma singleton
│   └── utils.ts                   # cn() utility
└── types/
    └── next-auth.d.ts             # NextAuth type augmentation
```

Seed data utama (siswa, kelompok, jadwal 2026-2027) disimpan di `prisma/data/`.

## Deployment

### Vercel (Recommended)

1. Push ke GitHub/GitLab
2. Import project di Vercel
3. Set environment variables:
   - `DATABASE_URL` (Supabase PostgreSQL pooler connection string)
   - `NEXTAUTH_SECRET` (generate: `openssl rand -base64 32`)
   - `NEXTAUTH_URL` (Vercel deployment URL)
4. Deploy

### Database Hosting

- **Supabase** (PostgreSQL)
- **Neon** (PostgreSQL)
- **Railway** (PostgreSQL)

### Build Configuration

`next.config.ts` sudah dikonfigurasi untuk:
- `cacheComponents: false` (kompatibel dengan `force-dynamic` API routes)
- `partialPrefetching: false`
- Turbopack dengan Tailwind CSS

## Akses

| Area | Aturan akses |
|------|--------------|
| Halaman publik | Dapat dibuka tanpa login; data pribadi siswa tidak dikirim kepada pengunjung. |
| Dashboard admin (`/admin`) | Memerlukan login dan izin admin; admin utama mendapat akses penuh, akun delegasi hanya ke modul yang diberikan. |
| Pengelolaan akun (`/admin?tab=akun`) | Khusus admin utama. |

## Aksesibilitas

- Semantic HTML5 elements
- ARIA labels & roles
- Keyboard navigation support
- Focus indicators
- Color contrast (WCAG AA)
- `prefers-reduced-motion` respected
- Screen reader compatible

## Performa

- Server Components untuk data fetching
- Dynamic API routes (`force-dynamic`)
- Image optimization (Next.js Image)
- Code splitting otomatis

## Lisensi

Private - PPLG X-3 SMK