import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminFullName = "Admin";
  const adminIdentifier = "ADMINPJBL";
  const adminPassword = process.env.SUPER_ADMIN_PASSWORD || "AdminPJBLPro25";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  // Hapus akun default lama jika ada agar hanya ada 1 akun Super Admin
  await prisma.user.deleteMany({
    where: {
      identifier: { in: ["ADMIN-JTIK", "ADMIN-001"] },
    },
  });

  const admin = await prisma.user.upsert({
    where: { identifier: adminIdentifier },
    update: {
      fullName: adminFullName,
      passwordHash,
      role: Role.SUPER_ADMIN,
      department: "Jurusan Teknik Informatika dan Komputer",
    },
    create: {
      fullName: adminFullName,
      identifier: adminIdentifier,
      role: Role.SUPER_ADMIN,
      passwordHash,
      department: "Jurusan Teknik Informatika dan Komputer",
    },
  });

  console.log("Akun Super Admin berhasil diperbarui:");
  console.log(`- Nama Lengkap : ${admin.fullName}`);
  console.log(`- ID Admin     : ${admin.identifier}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
