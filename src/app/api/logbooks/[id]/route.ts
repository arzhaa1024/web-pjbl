import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const entry = await prisma.logbookEntry.findUnique({ where: { id } });
  if (!entry) {
    return NextResponse.json({ error: "Logbook tidak ditemukan." }, { status: 404 });
  }

  if (entry.authorId !== session.userId && session.role !== Role.SUPER_ADMIN) {
    return NextResponse.json(
      { error: "Hanya penulis logbook atau Super Admin yang dapat menghapus entri ini." },
      { status: 403 }
    );
  }

  await prisma.logbookEntry.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
