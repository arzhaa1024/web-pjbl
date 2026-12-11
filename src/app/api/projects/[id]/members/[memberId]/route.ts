import { NextResponse } from "next/server";
import { MemberRole, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string; memberId: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: projectId, memberId } = await context.params;

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  if (project.leaderId !== session.userId && session.role !== Role.SUPER_ADMIN) {
    return NextResponse.json(
      { error: "Hanya Ketua Kelompok yang dapat mengeluarkan anggota." },
      { status: 403 }
    );
  }

  const member = await prisma.projectMember.findUnique({ where: { id: memberId } });
  if (!member || member.projectId !== projectId) {
    return NextResponse.json({ error: "Anggota tidak ditemukan." }, { status: 404 });
  }

  if (member.role === MemberRole.KETUA) {
    return NextResponse.json(
      { error: "Ketua Kelompok tidak dapat dikeluarkan dari proyek." },
      { status: 400 }
    );
  }

  await prisma.projectMember.delete({ where: { id: memberId } });
  return NextResponse.json({ ok: true });
}
