import { NextResponse } from "next/server";
import { z } from "zod";
import { InviteStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const respondSchema = z.object({
  action: z.enum(["ACCEPT", "REJECT"]),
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
  const parsed = respondSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Aksi tidak valid" }, { status: 400 });
  }

  const membership = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: { projectId, userId: session.userId },
    },
  });

  if (!membership) {
    return NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 });
  }

  const updated = await prisma.projectMember.update({
    where: { id: membership.id },
    data: {
      status:
        parsed.data.action === "ACCEPT"
          ? InviteStatus.ACCEPTED
          : InviteStatus.REJECTED,
      respondedAt: new Date(),
    },
  });

  return NextResponse.json({ membership: updated });
}
