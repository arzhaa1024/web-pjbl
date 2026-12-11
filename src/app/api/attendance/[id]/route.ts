import { NextResponse } from "next/server";
import { z } from "zod";
import { ApprovalStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const approvalSchema = z.object({
  approvalStatus: z.enum(["APPROVED", "REJECTED", "PENDING"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== Role.DOSEN && session.role !== Role.SUPER_ADMIN)) {
    return NextResponse.json(
      { error: "Hanya Dosen pengampu atau Super Admin yang dapat menyetujui daftar hadir." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const attendance = await prisma.attendance.findUnique({
    where: { id },
    include: { course: { select: { dosenId: true } } },
  });

  if (!attendance) {
    return NextResponse.json({ error: "Data kehadiran tidak ditemukan." }, { status: 404 });
  }

  if (session.role !== Role.SUPER_ADMIN && attendance.course.dosenId !== session.userId) {
    return NextResponse.json(
      { error: "Anda bukan dosen pengampu mata kuliah ini." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = approvalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status approval tidak valid." }, { status: 400 });
  }

  const updated = await prisma.attendance.update({
    where: { id },
    data: {
      approvalStatus: parsed.data.approvalStatus as ApprovalStatus,
      approvedAt: parsed.data.approvalStatus === "PENDING" ? null : new Date(),
    },
  });

  return NextResponse.json({ attendance: updated });
}
