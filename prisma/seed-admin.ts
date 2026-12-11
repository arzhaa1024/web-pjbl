import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = process.env.SUPER_ADMIN_PASSWORD || "AdminJTIK#2026";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { identifier: "ADMIN-JTIK" },
    update: {},
    create: {
      fullName: "Super Admin JTIK",
      identifier: "ADMIN-JTIK",
      role: Role.SUPER_ADMIN,
      passwordHash,
      department: "Jurusan Teknik Informatika dan Komputer",
    },
  });

  console.log("Akun Super Admin JTIK siap (mode produksi tanpa data dummy):");
  console.log(`- Nama Lengkap : ${admin.fullName}`);
  console.log(`- ID Admin     : ${admin.identifier}`);
  console.log(`- Password     : ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
