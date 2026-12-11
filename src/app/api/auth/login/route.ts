import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { getEffectiveStreakStatus } from "@/lib/streak";

const loginSchema = z.object({
  fullName: z.string().min(2, "Nama lengkap wajib diisi"),
  identifier: z.string().min(3, "NIP / NIM wajib diisi"),
  password: z.string().min(4, "Password wajib diisi"),
  phone: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data login tidak valid" },
        { status: 400 }
      );
    }

    const { fullName, identifier, password, phone } = parsed.data;
    const cleanIdentifier = identifier.trim();
    const cleanFullName = fullName.trim().toLowerCase();
    const cleanPhone = phone?.trim() || "";

    const user = await prisma.user.findUnique({
      where: { identifier: cleanIdentifier },
    });

    if (!user) {
      return NextResponse.json(
        { error: "NIP / NIM tidak ditemukan. Pastikan data sudah terdaftar." },
        { status: 401 }
      );
    }

    if (user.fullName.trim().toLowerCase() !== cleanFullName) {
      return NextResponse.json(
        { error: "Nama lengkap tidak sesuai dengan NIP / NIM yang dimasukkan." },
        { status: 401 }
      );
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return NextResponse.json(
        { error: "Password salah. Silakan coba lagi." },
        { status: 401 }
      );
    }

    // Jika user menyertakan nomor HP saat login, otomatis simpan/perbarui nomor WhatsApp-nya
    let activePhone = user.phone;
    if (cleanPhone.length >= 8 && cleanPhone !== user.phone) {
      await prisma.user.update({
        where: { id: user.id },
        data: { phone: cleanPhone },
      });
      activePhone = cleanPhone;
    }

    const token = await createSessionToken({
      userId: user.id,
      role: user.role,
      identifier: user.identifier,
      fullName: user.fullName,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        identifier: user.identifier,
        role: user.role,
        department: user.department,
        phone: activePhone,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        lastLogbookDate: user.lastLogbookDate,
        streakStatus: getEffectiveStreakStatus(user.currentStreak, user.lastLogbookDate),
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Gagal memproses login. Pastikan database MySQL terhubung." },
      { status: 500 }
    );
  }
}
