<div align="center">

# PjBL.id — Jurusan Teknik Informatika dan Komputer

**Platform web resmi Jurusan Teknik Informatika dan Komputer (Program Studi Teknik Komputer dan Jaringan & Teknik Multimedia dan Komputer) untuk pemantauan *Project-Based Learning (PjBL)*.**

[![Next.js](https://img.shields.io/badge/Next.js-15_App_Router-0B74DE?style=for-the-badge&logo=nextdotjs&logoColor=D4FF4F)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-0B74DE?style=for-the-badge&logo=typescript&logoColor=D4FF4F)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0B74DE?style=for-the-badge&logo=tailwindcss&logoColor=D4FF4F)](https://tailwindcss.com/)
[![MySQL](https://img.shields.io/badge/MySQL-Prisma_ORM-111318?style=for-the-badge&logo=mysql&logoColor=D4FF4F)](https://www.mysql.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-Animations-111318?style=for-the-badge&logo=framer&logoColor=D4FF4F)](https://www.framer.com/motion/)

</div>

---

## Tentang Aplikasi

**PjBL.id** dirancang khusus untuk perkuliahan berbasis proyek di **Jurusan Teknik Informatika dan Komputer (JTIK)** guna menggantikan logbook spreadsheet manual dengan satu platform terpadu: logbook harian, **Smart Link Resource Vault** (Google Drive, Figma, Google Colab, GitHub, Canva, Notion, YouTube, dll), daftar hadir mingguan 16 pertemuan, komentar & status review dosen, serta **Streak Api Harian**.

---

## Fitur Utama

| Fitur | Deskripsi |
| :--- | :--- |
| **3 Role Terintegrasi** | **Super Admin JTIK** (kendali akun & master data), **Dosen** (buat PjBL mata kuliah, pantau proyek, matriks absensi & komentar), dan **Mahasiswa** (daftar proyek, isi logbook & absensi). |
| **Login Resmi JTIK** | Autentikasi menggunakan **Nama Lengkap + NIP (Dosen) / NIM (Mahasiswa) + Password** berbasis JWT HTTP-Only Cookie & `bcryptjs`. |
| **Proyek Individu & Kelompok** | Pendaftaran judul PjBL **Individu** atau **Kelompok**. Ketua kelompok mengundang anggota via **NIM** dengan sistem konfirmasi *(Terima / Tolak)*. |
| **Smart Link Detector & Resource Vault** | Lampirkan banyak tautan sekaligus (Google Drive, Figma, Google Colab, GitHub, Canva, Notion, Docs, Sheets, Slides, YouTube, Kaggle, Miro, Trello, atau tautan kustom). Semua link terkumpul rapi dalam **Smart Resource Vault**. |
| **Streak Api Harian & Heatmap** | Animasi *daily streak* (*Cold → Spark → Blaze → Royal Gold → Mythic Flame*) yang aktif saat mahasiswa mengisi logbook harian + **Activity Heatmap** dan **Leaderboard Streak**. |
| **Monitoring Kelas & Absensi 16 Minggu** | Halaman monitoring mata kuliah lengkap dengan matriks kehadiran `Mahasiswa × M1..M16`, feedback & status review dosen (`Disetujui` / `Perlu Revisi`), serta **Export CSV**. |

---

## Struktur Proyek (Fullstack: Frontend + Backend)

Aplikasi ini menggunakan arsitektur **Next.js App Router Fullstack** sehingga Frontend dan Backend terintegrasi dalam satu repository:

```text
web-pjbl/
├── prisma/
│   ├── schema.prisma          # Skema Database MySQL (8 tabel relasional)
│   └── seed-admin.ts          # Inisialisasi akun Super Admin JTIK
├── src/
│   ├── app/
│   │   ├── api/               # [BACKEND] 16 Endpoint REST API (Auth, Courses, Projects, Logbooks, Attendance, Admin)
│   │   ├── dashboard/         # [FRONTEND] Dashboard adaptif (Super Admin, Dosen, Mahasiswa)
│   │   ├── courses/[id]/      # [FRONTEND] Monitoring Kelas & Matriks Absensi 16 Minggu
│   │   ├── projects/[id]/     # [FRONTEND] Detail Proyek, Logbook Multi-Link & Smart Resource Vault
│   │   ├── page.tsx           # [FRONTEND] Landing Page & Portal Login/Registrasi JTIK
│   │   └── icon.svg           # Logo & Favicon SVG
│   ├── components/            # [FRONTEND] Navbar, StreakFlame, SmartLinkBadge, ActivityHeatmap
│   └── lib/                   # [BACKEND/SHARED] Prisma Client, JWT Auth, Streak Engine, Smart Link Detector
└── .env.example               # Template konfigurasi DATABASE_URL & JWT_SECRET
```

---

## Arsitektur Database (MySQL)

```mermaid
erDiagram
    User ||--o{ Course : "mengampu (Dosen)"
    User ||--o{ Project : "memimpin (Ketua)"
    User ||--o{ ProjectMember : "bergabung"
    User ||--o{ LogbookEntry : "menulis"
    User ||--o{ LogbookComment : "mengomentari"
    User ||--o{ Attendance : "presensi"
    Course ||--o{ Project : "memiliki"
    Course ||--o{ Attendance : "mencatat"
    Project ||--o{ ProjectMember : "beranggotakan"
    Project ||--o{ LogbookEntry : "memiliki"
    LogbookEntry ||--o{ LogbookLink : "melampirkan"
    LogbookEntry ||--o{ LogbookComment : "memiliki"
```

---

## Panduan Instalasi & Deploy

### 1. Instalasi Lokal
```bash
git clone https://github.com/arzhaa1024/web-pjbl.git
cd web-pjbl
npm install
cp .env.example .env
# Isi DATABASE_URL MySQL dan JWT_SECRET di .env
npm run db:generate
npm run db:push
npm run db:seed:admin
npm run dev
```

### 2. Deploy Produksi (Vercel + TiDB Cloud MySQL)
1. Siapkan cluster MySQL gratis di **[TiDB Cloud Serverless](https://tidbcloud.com/)** dan salin `DATABASE_URL`.
2. Import repository `arzhaa1024/web-pjbl` di **[Vercel](https://vercel.com/)**.
3. Tambahkan Environment Variables `DATABASE_URL` dan `JWT_SECRET`, lalu klik **Deploy**.
4. Jalankan `npx prisma db push` dan `npm run db:seed:admin` untuk menyiapkan tabel dan akun **Super Admin JTIK**.
