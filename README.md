# PPLG X-3 Portal

Portal Kelas PPLG X-3 - Aplikasi manajemen kelas untuk program keahlian Pengembangan Perangkat Lunak dan Gim.

## Teknologi

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: PostgreSQL dengan Prisma ORM
- **Authentication**: NextAuth.js (Credentials Provider)
- **Animations**: GSAP
- **Icons**: Lucide React
- **Forms**: React Hook Form ready (Zod validation)

## Fitur Utama

1. **Dashboard** - Ringkasan statistik kelas, akses cepat, galeri & tugas terbaru
2. **Tentang Kelas** - Profil, visi, misi, program PPLG
3. **Struktur Kelas** - Pengurus kelas (Ketua, Wakil, Sekretaris, Bendahara, dll)
4. **Galeri Kegiatan** - Grid responsif dengan lightbox modal
5. **Data Siswa** - Tabel pencarian & filter (NIS, nama, gender, kontak)
6. **Jadwal Pelajaran** - Tampilan mingguan & tabel lengkap
7. **Tugas Kelompok** - Status (Selesai/Proses/Belum), deadline, detail per kelompok
8. **Karya Siswa** - Showcase proyek dengan link GitHub & demo
9. **Infaq Kelas** - Pencatatan transaksi, total saldo, ekspor

## Persiapan

### Prasyarat
- Node.js 18+
- PostgreSQL 14+
- npm / pnpm / yarn

### Instalasi

```bash
# Clone & install dependencies
cd pplgx3-portal
npm install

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

### Environment Variables

```env
# Supabase PostgreSQL (pooler connection string)
DATABASE_URL="postgresql://postgres.<project-ref>:<password>@<region>.pooler.supabase.com:6543/postgres?pgbouncer=true"

# NextAuth
NEXTAUTH_SECRET="your-super-secret-key-min-32-chars-change-in-production"
NEXTAUTH_URL="http://localhost:3000"
```

## Akun Demo

Setelah menjalankan `npm run db:seed`:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@pplgx3.local | password123 |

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

## Struktur Proyek

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/    # NextAuth config
│   │   ├── dashboard/             # Dashboard stats API
│   │   ├── gallery/               # Gallery items API
│   │   ├── infaq/                 # Infaq records API
│   │   ├── karya/                 # Student projects API
│   │   ├── schedules/             # Schedule API
│   │   ├── students/              # Students API
│   │   └── tasks/                 # Group tasks API
│   ├── dashboard/                 # Dashboard page
│   ├── galeri/                    # Gallery page
│   ├── infaq/                     # Infaq page
│   ├── jadwal/                    # Schedule page
│   ├── karya/                     # Student projects page
│   ├── login/                     # Login page
│   ├── siswa/                     # Students page
│   ├── struktur/                  # Class structure page
│   ├── tugas-kelompok/            # Group tasks page
│   ├── tentang/                   # About page
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Landing page
│   └── middleware.ts              # Auth middleware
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
- **Railway** (MySQL or PostgreSQL)

### Build Configuration

`next.config.ts` sudah dikonfigurasi untuk:
- `cacheComponents: false` (kompatibel dengan `force-dynamic` API routes)
- `partialPrefetching: false`
- Turbopack dengan Tailwind CSS

## Role-Based Access

| Route | Admin | Guru | Siswa |
|-------|-------|------|-------|
| /dashboard | ✅ | ✅ | ✅ |
| /galeri | ✅ | ✅ | ✅ |
| /tentang | ✅ | ✅ | ✅ |
| /struktur | ✅ | ❌ | ❌ |
| /siswa | ✅ | ❌ | ❌ |
| /jadwal | ✅ | ✅ | ✅ |
| /tugas-kelompok | ✅ | ✅ | ✅ |
| /karya | ✅ | ✅ | ✅ |
| /infaq | ✅ | ❌ | ❌ |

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