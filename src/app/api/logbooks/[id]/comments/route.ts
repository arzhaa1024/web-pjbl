import { NextResponse } from "next/server";
import { z } from "zod";
import { ReviewStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const commentSchema = z.object({
  content: z.string().min(2, "Komentar tidak boleh kosong"),
  reviewStatus: z.enum(["PENDING", "APPROVED", "NEEDS_REVISION"]).optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: logbookId } = await context.params;
  const body = await req.json();
  const parsed = commentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Komentar tidak valid" },
      { status: 400 }
    );
  }

  const logbook = await prisma.logbookEntry.findUnique({ where: { id: logbookId } });
  if (!logbook) {
    return NextResponse.json({ error: "Logbook tidak ditemukan." }, { status: 404 });
  }

  const comment = await prisma.logbookComment.create({
    data: {
      logbookId,
      authorId: session.userId,
      content: parsed.data.content.trim(),
    },
    include: {
      author: { select: { id: true, fullName: true, identifier: true, role: true } },
    },
  });

  if (
    parsed.data.reviewStatus &&
    (session.role === Role.DOSEN || session.role === Role.SUPER_ADMIN)
  ) {
    await prisma.logbookEntry.update({
      where: { id: logbookId },
      data: { reviewStatus: parsed.data.reviewStatus as ReviewStatus },
    });
  }

  return NextResponse.json({ comment }, { status: 201 });
}
