import { NextResponse } from "next/server";
import { z } from "zod";
import { InviteStatus, MemberRole, ProjectType, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const inviteSchema = z.object({
  nim: z.string().min(3, "NIM anggota wajib diisi"),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: projectId } = await context.params;
  const body = await req.json();
  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "NIM tidak valid" },
      { status: 400 }
    );
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      course: { select: { maxGroupSize: true } },
      members: { where: { status: { in: [InviteStatus.ACCEPTED, InviteStatus.PENDING] } } },
    },
  });
  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  if (project.members.length >= project.course.maxGroupSize) {
    return NextResponse.json(
      {
        error: `Jumlah anggota kelompok untuk mata kuliah ini maksimal ${project.course.maxGroupSize} orang.`,
      },
      { status: 400 }
    );
  }

  if (project.leaderId !== session.userId && session.role !== Role.SUPER_ADMIN) {
    return NextResponse.json(
      { error: "Hanya Ketua Kelompok yang dapat mengundang anggota." },
      { status: 403 }
    );
  }

  if (project.type === ProjectType.INDIVIDU) {
    return NextResponse.json(
      { error: "Proyek ini bertipe Individu. Ubah ke Kelompok untuk mengundang anggota." },
      { status: 400 }
    );
  }

  const targetUser = await prisma.user.findUnique({
    where: { identifier: parsed.data.nim.trim() },
  });

  if (!targetUser || targetUser.role !== Role.MAHASISWA) {
    return NextResponse.json(
      { error: "Mahasiswa dengan NIM tersebut tidak ditemukan." },
      { status: 404 }
    );
  }

  const existingMember = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: { projectId, userId: targetUser.id },
    },
  });

  if (existingMember && existingMember.status !== InviteStatus.REJECTED) {
    return NextResponse.json(
      { error: "Mahasiswa tersebut sudah tergabung atau sedang menunggu konfirmasi." },
      { status: 409 }
    );
  }

  const member = existingMember
    ? await prisma.projectMember.update({
        where: { id: existingMember.id },
        data: { status: InviteStatus.PENDING, invitedAt: new Date(), respondedAt: null },
        include: { user: { select: { id: true, fullName: true, identifier: true } } },
      })
    : await prisma.projectMember.create({
        data: {
          projectId,
          userId: targetUser.id,
          role: MemberRole.ANGGOTA,
          status: InviteStatus.PENDING,
        },
        include: { user: { select: { id: true, fullName: true, identifier: true } } },
      });

  return NextResponse.json({ member }, { status: 201 });
}
