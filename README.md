<div align="center">

<img src="./public/images/pjbl-logo.jpg" alt="PJBL — Project-Based Learning" width="760" style="border-radius: 16px;" />

# PJBL Campus — Project-Based Learning Monitoring & Logbook

**Platform web modern berbasis kampus untuk menggantikan logbook spreadsheet manual dalam perkuliahan *Project-Based Learning (PjBL)*.**

[![Next.js](https://img.shields.io/badge/Next.js-15_App_Router-0A1128?style=for-the-badge&logo=nextdotjs&logoColor=D4AF37)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-0A1128?style=for-the-badge&logo=typescript&logoColor=D4AF37)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0A1128?style=for-the-badge&logo=tailwindcss&logoColor=D4AF37)](https://tailwindcss.com/)
[![MySQL](https://img.shields.io/badge/MySQL-Prisma_ORM-0A1128?style=for-the-badge&logo=mysql&logoColor=D4AF37)](https://www.mysql.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-Animations-0A1128?style=for-the-badge&logo=framer&logoColor=D4AF37)](https://www.framer.com/motion/)

*Innovation • Collaboration • Creativity*

</div>

---

## Mengapa PJBL Campus?

Dalam kelas perkuliahan berbasis proyek (*Project-Based Learning*), mahasiswa sering kesulitan karena harus mengisi logbook di spreadsheet terpisah, mengunggah file ke Google Drive lalu menyalin link secara manual, hingga menempelkan banyak link seperti **Figma, Google Colab, GitHub, Canva, Notion, YouTube**, dan lainnya di tempat yang tercecer.

**PJBL Campus** menyatukan seluruh alur kerja tersebut dalam satu platform **Navy & Gold** yang elegan, responsif di HP maupun laptop, serta siap digunakan di lingkungan kampus.

---

## Fitur Unggulan

| Fitur | Deskripsi |
| :--- | :--- |
| **3 Role Terintegrasi** | **Super Admin** (1 akun kendali penuh), **Dosen** (buat PjBL mata kuliah, pantau & komentari progress), dan **Mahasiswa** (daftar proyek, isi logbook & absensi). |
| **Login Kampus Aman** | Login menggunakan **Nama Lengkap + NIP (Dosen) / NIM (Mahasiswa) + Password** berbasis JWT HTTP-Only Cookie & `bcryptjs`. |
| **Proyek Individu & Kelompok** | Mahasiswa dapat mendaftarkan judul PjBL secara **Individu** atau **Kelompok**. Ketua kelompok mengundang anggota langsung via **NIM** dengan sistem konfirmasi *(Terima / Tolak)*. |
| **Smart Link Detector & Resource Vault** | Lampirkan **sebanyak mungkin tautan** di setiap logbook (Google Drive, Figma, Google Colab, GitHub, Canva, Notion, Docs, Sheets, Slides, YouTube, Kaggle, Miro, Trello, Live Demo, atau link kustom). Semua link otomatis dikategorikan dalam **Smart Resource Vault** per proyek. |
| **Streak Api Harian (Ala TikTok)** | Sistem motivasi *daily streak* dengan animasi api dinamis (*Cold → Spark → Blaze → Royal Gold → Mythic Flame*) yang hanya menyala/bertambah ketika mahasiswa mengisi logbook progress setiap hari + **Leaderboard Streak Kelas**. |
| **Komentar & Status Review Dosen** | Dosen dapat memantau seluruh progress proyek, memberikan komentar langsung di setiap entri logbook, serta menetapkan status review (`Menunggu Review`, `Disetujui`, `Perlu Revisi`). |
| **Daftar Hadir Mingguan** | Mahasiswa mengisi daftar hadir setiap minggu (Minggu 1–16) sesuai jadwal mata kuliah beserta catatan aktivitas. Dilengkapi fitur **Export CSV** untuk arsip penilaian dosen. |

---

## Arsitektur Sistem & Database (MySQL)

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

## Akun Demo (Hasil Seeding)

Setelah menjalankan `npm run db:seed`, akun berikut siap digunakan (atau klik tombol **1-Klik Isi Akun Demo** pada halaman login):

| Role | Nama Lengkap | NIP / NIM / ID | Password |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `Super Admin Kampus` | `ADMIN-001` | `admin123` |
| **Dosen** | `Dr. Budi Santoso, M.Kom.` | `198504122010121001` | `dosen123` |
| **Mahasiswa (Ketua)** | `Arzha Pratama` | `220101001` | `mhs123` |
| **Mahasiswa (Anggota)** | `Nadia Kusuma` | `220101002` | `mhs123` |
| **Mahasiswa (Undangan)** | `Rizky Ramadhan` | `220101003` | `mhs123` |

---

## Panduan Instalasi Lokal

### 1. Clone Repository & Install Dependensi
```bash
git clone https://github.com/arzhaa1024/web-pjbl.git
cd web-pjbl
npm install
```

### 2. Konfigurasi Environment (`.env`)
Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL` MySQL Anda:
```env
DATABASE_URL="mysql://root:@localhost:3306/web_pjbl"
JWT_SECRET="ganti-dengan-secret-key-acak-minimal-32-karakter"
```

### 3. Migrasi Skema MySQL & Seed Data Demo
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 4. Jalankan Aplikasi
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

---

## Panduan Deploy Hosting Gratis (Vercel + TiDB Cloud / Aiven MySQL)

Platform ini dirancang 100% siap deploy **gratis** tanpa kartu kredit:

1. **Siapkan Database MySQL Cloud Gratis**:
   - Buat cluster gratis di **[TiDB Cloud Serverless](https://tidbcloud.com/)** *(MySQL-compatible, gratis selamanya)* atau **[Aiven for MySQL](https://aiven.io/)**.
   - Salin connection string MySQL (`mysql://user:password@host:port/database?sslaccept=strict`).
2. **Deploy ke Vercel**:
   - Buka **[Vercel](https://vercel.com/)** → **Add New Project** → pilih repo `arzhaa1024/web-pjbl`.
   - Tambahkan **Environment Variables**:
     - `DATABASE_URL`: *(connection string MySQL cloud Anda)*
     - `JWT_SECRET`: *(string acak rahasia 32+ karakter)*
   - Klik **Deploy**! Script `npm run build` otomatis menjalankan `prisma generate && next build`.
3. **Push Skema & Akun Demo ke Database Cloud**:
   Dari terminal lokal (dengan `DATABASE_URL` mengarah ke database cloud):
   ```bash
   npx prisma db push
   npm run db:seed
   ```

---

<div align="center">
  Dibuat untuk memajukan ekosistem <b>Project-Based Learning</b> di perguruan tinggi.
</div>
