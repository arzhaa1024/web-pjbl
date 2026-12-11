<div align="center">

# PjBL.id — Jurusan Teknik Informatika dan Komputer

**Platform web modern khusus Jurusan Teknik Informatika dan Komputer (Program Studi Teknik Komputer dan Jaringan & Teknik Multimedia dan Komputer) untuk menggantikan logbook spreadsheet manual dalam perkuliahan *Project-Based Learning (PjBL)*.**

[![Next.js](https://img.shields.io/badge/Next.js-15_App_Router-0B74DE?style=for-the-badge&logo=nextdotjs&logoColor=D4FF4F)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-0B74DE?style=for-the-badge&logo=typescript&logoColor=D4FF4F)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0B74DE?style=for-the-badge&logo=tailwindcss&logoColor=D4FF4F)](https://tailwindcss.com/)
[![MySQL](https://img.shields.io/badge/MySQL-Prisma_ORM-111318?style=for-the-badge&logo=mysql&logoColor=D4FF4F)](https://www.mysql.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-Animations-111318?style=for-the-badge&logo=framer&logoColor=D4FF4F)](https://www.framer.com/motion/)

</div>

---

## Mengapa PjBL.id?

Dalam kelas perkuliahan berbasis proyek (*Project-Based Learning*), mahasiswa sering kesulitan karena harus mengisi logbook di spreadsheet terpisah, mengunggah file ke Google Drive lalu menyalin link secara manual, hingga menempelkan banyak link seperti **Figma, Google Colab, GitHub, Canva, Notion, YouTube**, dan lainnya di tempat yang tercecer.

**PjBL.id** menyatukan seluruh alur kerja tersebut dalam antarmuka SaaS modern (*Sky Blue + Crisp White + Electric Lime Bento Grid*) yang responsif di HP maupun laptop, serta siap digunakan di lingkungan kampus.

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

| Role | Nama Lengkap | NIP / NIM / ID | Program Studi | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | `Super Admin JTIK` | `ADMIN-001` | Jurusan Teknik Informatika dan Komputer | `admin123` |
| **Dosen** | `Dr. Budi Santoso, M.Kom.` | `198504122010121001` | Teknik Komputer dan Jaringan | `dosen123` |
| **Mahasiswa (Ketua)** | `Arzha Pratama` | `47125002` | Teknik Komputer dan Jaringan | `mhs123` |
| **Mahasiswa (Anggota)** | `Nadia Kusuma` | `47125003` | Teknik Multimedia dan Komputer | `mhs123` |
| **Mahasiswa (Undangan)** | `Rizky Ramadhan` | `47125004` | Teknik Komputer dan Jaringan | `mhs123` |

---

## Panduan Instalasi Lokal

```bash
git clone https://github.com/arzhaa1024/web-pjbl.git
cd web-pjbl
npm install
cp .env.example .env
# Isi DATABASE_URL MySQL di .env
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

---

## Panduan Deploy Hosting Gratis (Vercel + TiDB Cloud / Aiven MySQL)

1. **Siapkan Database MySQL Cloud Gratis**: Buat cluster gratis di **[TiDB Cloud Serverless](https://tidbcloud.com/)** atau **[Aiven for MySQL](https://aiven.io/)**, lalu salin `DATABASE_URL`.
2. **Deploy ke Vercel**: Buka **[Vercel](https://vercel.com/)** → **Add New Project** → pilih repo `arzhaa1024/web-pjbl` → tambahkan Environment Variables `DATABASE_URL` dan `JWT_SECRET` → klik **Deploy**.
3. **Push Skema & Data Demo**:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
