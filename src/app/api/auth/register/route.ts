import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { getEffectiveStreakStatus } from "@/lib/streak";

const registerSchema = z.object({
  fullName: z.string().min(3, "Nama lengkap minimal 3 karakter"),
  identifier: z.string().min(4, "NIP / NIM minimal 4 karakter"),
  role: z.enum(["DOSEN", "MAHASISWA"]),
  password: z.string().min(6, "Password minimal 6 karakter"),
  phone: z.string().min(8, "Nomor HP / WhatsApp minimal 8 digit"),
  department: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran tidak valid" },
        { status: 400 }
      );
    }

    const { fullName, identifier, role, password, phone, department } = parsed.data;
    const cleanIdentifier = identifier.trim();

    const existing = await prisma.user.findUnique({
      where: { identifier: cleanIdentifier },
    });

    if (existing) {
      return NextResponse.json(
        { error: "NIP / NIM sudah terdaftar di sistem." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        fullName: fullName.trim(),
        identifier: cleanIdentifier,
        role: role === "DOSEN" ? Role.DOSEN : Role.MAHASISWA,
        passwordHash,
        phone: phone.trim(),
        department: department?.trim() || "Teknik Komputer dan Jaringan",
      },
    });

    const token = await createSessionToken({
      userId: user.id,
      role: user.role,
      identifier: user.identifier,
      fullName: user.fullName,
    });
    await setSessionCookie(token);

    return NextResponse.json(
      {
        user: {
          id: user.id,
          fullName: user.fullName,
          identifier: user.identifier,
          role: user.role,
          department: user.department,
          phone: user.phone,
          currentStreak: user.currentStreak,
          longestStreak: user.longestStreak,
          lastLogbookDate: user.lastLogbookDate,
          streakStatus: getEffectiveStreakStatus(user.currentStreak, user.lastLogbookDate),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun. Pastikan database MySQL terhubung." },
      { status: 500 }
    );
  }
}
