import { PrismaClient, Role, ProjectType, MemberRole, InviteStatus, ReviewStatus, AttendanceStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function getDateOffset(daysOffset: number): string {
  const now = new Date();
  const jakarta = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  jakarta.setUTCDate(jakarta.getUTCDate() + daysOffset);
  return jakarta.toISOString().slice(0, 10);
}

async function main() {
  console.log("Seeding PJBL Campus Platform database...");

  const adminPass = await bcrypt.hash("admin123", 10);
  const dosenPass = await bcrypt.hash("dosen123", 10);
  const mhsPass = await bcrypt.hash("mhs123", 10);

  // 1. Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { identifier: "ADMIN-001" },
    update: {},
    create: {
      fullName: "Super Admin Kampus",
      identifier: "ADMIN-001",
      role: Role.SUPER_ADMIN,
      passwordHash: adminPass,
      department: "Pusat Sistem Informasi Akademik",
    },
  });

  // 2. Dosen Demo
  const dosen1 = await prisma.user.upsert({
    where: { identifier: "198504122010121001" },
    update: {},
    create: {
      fullName: "Dr. Budi Santoso, M.Kom.",
      identifier: "198504122010121001",
      role: Role.DOSEN,
      passwordHash: dosenPass,
      department: "Teknik Informatika",
    },
  });

  const dosen2 = await prisma.user.upsert({
    where: { identifier: "199008172015042002" },
    update: {},
    create: {
      fullName: "Siti Rahmawati, M.T.",
      identifier: "199008172015042002",
      role: Role.DOSEN,
      passwordHash: dosenPass,
      department: "Sistem Informasi",
    },
  });

  // 3. Mahasiswa Demo
  const today = getDateOffset(0);
  const yesterday = getDateOffset(-1);

  const mhs1 = await prisma.user.upsert({
    where: { identifier: "220101001" },
    update: {},
    create: {
      fullName: "Arzha Pratama",
      identifier: "220101001",
      role: Role.MAHASISWA,
      passwordHash: mhsPass,
      department: "Teknik Informatika",
      currentStreak: 9,
      longestStreak: 12,
      lastLogbookDate: today,
    },
  });

  const mhs2 = await prisma.user.upsert({
    where: { identifier: "220101002" },
    update: {},
    create: {
      fullName: "Nadia Kusuma",
      identifier: "220101002",
      role: Role.MAHASISWA,
      passwordHash: mhsPass,
      department: "Teknik Informatika",
      currentStreak: 5,
      longestStreak: 7,
      lastLogbookDate: yesterday,
    },
  });

  const mhs3 = await prisma.user.upsert({
    where: { identifier: "220101003" },
    update: {},
    create: {
      fullName: "Rizky Ramadhan",
      identifier: "220101003",
      role: Role.MAHASISWA,
      passwordHash: mhsPass,
      department: "Teknik Informatika",
      currentStreak: 15,
      longestStreak: 15,
      lastLogbookDate: today,
    },
  });

  // 4. Mata Kuliah PjBL
  const course1 = await prisma.course.upsert({
    where: { joinCode: "WEB401" },
    update: {},
    create: {
      code: "IF-401",
      name: "Pemrograman Web Lanjut (PjBL)",
      semester: "Ganjil 2026/2027",
      description:
        "Mata kuliah berbasis proyek membangun aplikasi web modern fullstack untuk menyelesaikan studi kasus nyata di lingkungan kampus dan industri.",
      scheduleDay: "Senin",
      scheduleTime: "08:00 - 10:30 WIB",
      totalWeeks: 16,
      joinCode: "WEB401",
      dosenId: dosen1.id,
    },
  });

  const course2 = await prisma.course.upsert({
    where: { joinCode: "AI305" },
    update: {},
    create: {
      code: "IF-305",
      name: "Kecerdasan Buatan Terapan",
      semester: "Ganjil 2026/2027",
      description:
        "Implementasi model Machine Learning dan Deep Learning menggunakan Google Colab serta integrasi prototipe aplikasi.",
      scheduleDay: "Rabu",
      scheduleTime: "13:00 - 15:30 WIB",
      totalWeeks: 16,
      joinCode: "AI305",
      dosenId: dosen2.id,
    },
  });

  // 5. Proyek Demo
  const existingProjects = await prisma.project.count();
  if (existingProjects === 0) {
    const project1 = await prisma.project.create({
      data: {
        courseId: course1.id,
        title: "Sistem Smart Campus & Monitoring PjBL Terintegrasi",
        description:
          "Platform digital untuk menggantikan logbook spreadsheet manual dengan fitur pelacakan progress real-time, Resource Vault multi-link, dan streak motivasi harian.",
        type: ProjectType.KELOMPOK,
        leaderId: mhs1.id,
        progressPercent: 65,
        members: {
          create: [
            { userId: mhs1.id, role: MemberRole.KETUA, status: InviteStatus.ACCEPTED, respondedAt: new Date() },
            { userId: mhs2.id, role: MemberRole.ANGGOTA, status: InviteStatus.ACCEPTED, respondedAt: new Date() },
            { userId: mhs3.id, role: MemberRole.ANGGOTA, status: InviteStatus.PENDING },
          ],
        },
      },
    });

    await prisma.logbookEntry.create({
      data: {
        projectId: project1.id,
        authorId: mhs1.id,
        title: "Perancangan Wireframe UI/UX & Skema Database MySQL",
        activity:
          "Menyelesaikan perancangan seluruh layar dashboard Dosen dan Mahasiswa di Figma, menyusun ERD MySQL dengan 8 tabel relasional, serta mengunggah dokumen SRS ke Google Drive.",
        progress: 40,
        logDate: yesterday,
        reviewStatus: ReviewStatus.APPROVED,
        links: {
          create: [
            {
              url: "https://www.figma.com/file/demo-pjbl-ui-kit",
              label: "Desain UI/UX Figma Lengkap",
              platform: "FIGMA",
            },
            {
              url: "https://drive.google.com/drive/folders/demo-srs-pjbl",
              label: "Folder Dokumen SRS & ERD",
              platform: "GOOGLE_DRIVE",
            },
          ],
        },
        comments: {
          create: {
            authorId: dosen1.id,
            content:
              "Desain Figma sudah sangat rapi dan alur database jelas. Lanjutkan ke implementasi modul API logbook & absensi minggu depan!",
          },
        },
      },
    });

    await prisma.logbookEntry.create({
      data: {
        projectId: project1.id,
        authorId: mhs1.id,
        title: "Implementasi Modul Logbook, Smart Link Vault & Streak Api",
        activity:
          "Menyelesaikan endpoint backend untuk penyimpanan logbook harian, auto-deteksi link eksternal (Drive, Figma, Colab, GitHub, Canva), serta animasi streak api harian.",
        progress: 65,
        logDate: today,
        reviewStatus: ReviewStatus.PENDING,
        links: {
          create: [
            {
              url: "https://github.com/arzhaa1024/web-pjbl",
              label: "Repository GitHub Utama",
              platform: "GITHUB",
            },
            {
              url: "https://colab.research.google.com/drive/demo-analytics",
              label: "Notebook Analisis Data Aktivitas",
              platform: "GOOGLE_COLAB",
            },
          ],
        },
      },
    });

    // Absensi Demo
    await prisma.attendance.createMany({
      data: [
        {
          courseId: course1.id,
          studentId: mhs1.id,
          weekNumber: 1,
          status: AttendanceStatus.HADIR,
          notes: "Pembentukan kelompok & penetapan judul proyek PjBL",
        },
        {
          courseId: course1.id,
          studentId: mhs1.id,
          weekNumber: 2,
          status: AttendanceStatus.HADIR,
          notes: "Presentasi wireframe Figma dan ERD database",
        },
        {
          courseId: course1.id,
          studentId: mhs2.id,
          weekNumber: 1,
          status: AttendanceStatus.HADIR,
          notes: "Diskusi pembagian modul frontend & backend",
        },
      ],
      skipDuplicates: true,
    });
  }

  console.log("Seeding selesai!");
  console.log("Akun Demo:");
  console.log("- Super Admin : Super Admin Kampus | ADMIN-001 | admin123");
  console.log("- Dosen       : Dr. Budi Santoso, M.Kom. | 198504122010121001 | dosen123");
  console.log("- Mahasiswa   : Arzha Pratama | 220101001 | mhs123");
  console.log({ superAdmin: superAdmin.identifier, dosen1: dosen1.identifier, course2: course2.code });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
