import { NextResponse } from "next/server";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const targetSchema = z.object({
  weekNumber: z.number().int().min(1).max(52),
  title: z.string().min(3, "Judul target minimal 3 karakter"),
  description: z.string().min(5, "Deskripsi target minimal 5 karakter"),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: courseId } = await context.params;
  const targets = await prisma.courseWeeklyTarget.findMany({
    where: { courseId },
    orderBy: { weekNumber: "asc" },
  });

  return NextResponse.json({ targets });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== Role.DOSEN && session.role !== Role.SUPER_ADMIN)) {
    return NextResponse.json(
      { error: "Hanya Dosen pengampu atau Super Admin yang dapat mengatur target pekanan." },
      { status: 403 }
    );
  }

  const { id: courseId } = await context.params;
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    return NextResponse.json({ error: "Mata kuliah tidak ditemukan." }, { status: 404 });
  }

  if (session.role !== Role.SUPER_ADMIN && course.dosenId !== session.userId) {
    return NextResponse.json(
      { error: "Anda bukan dosen pengampu mata kuliah ini." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = targetSchema.safeParse({
    ...body,
    weekNumber: Number(body.weekNumber),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data target pekanan tidak valid" },
      { status: 400 }
    );
  }

  if (parsed.data.weekNumber > course.totalWeeks) {
    return NextResponse.json(
      { error: `Mata kuliah ini berdurasi ${course.totalWeeks} pekan.` },
      { status: 400 }
    );
  }

  const target = await prisma.courseWeeklyTarget.upsert({
    where: {
      courseId_weekNumber: {
        courseId,
        weekNumber: parsed.data.weekNumber,
      },
    },
    update: {
      title: parsed.data.title.trim(),
      description: parsed.data.description.trim(),
    },
    create: {
      courseId,
      weekNumber: parsed.data.weekNumber,
      title: parsed.data.title.trim(),
      description: parsed.data.description.trim(),
    },
  });

  return NextResponse.json({ target }, { status: 201 });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== Role.DOSEN && session.role !== Role.SUPER_ADMIN)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id: courseId } = await context.params;
  const { searchParams } = new URL(req.url);
  const weekNumber = Number(searchParams.get("weekNumber"));
  if (!weekNumber) {
    return NextResponse.json({ error: "weekNumber wajib diisi." }, { status: 400 });
  }

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    return NextResponse.json({ error: "Mata kuliah tidak ditemukan." }, { status: 404 });
  }
  if (session.role !== Role.SUPER_ADMIN && course.dosenId !== session.userId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  await prisma.courseWeeklyTarget.delete({
    where: { courseId_weekNumber: { courseId, weekNumber } },
  });

  return NextResponse.json({ ok: true });
}
