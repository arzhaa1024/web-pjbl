import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      course: {
        include: {
          dosen: { select: { id: true, fullName: true, identifier: true, department: true } },
        },
      },
      leader: { select: { id: true, fullName: true, identifier: true } },
      members: {
        orderBy: [{ role: "asc" }, { invitedAt: "asc" }],
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              identifier: true,
              currentStreak: true,
              longestStreak: true,
              lastLogbookDate: true,
            },
          },
        },
      },
      logbooks: {
        orderBy: [{ logDate: "desc" }, { createdAt: "desc" }],
        include: {
          author: {
            select: {
              id: true,
              fullName: true,
              identifier: true,
              currentStreak: true,
              lastLogbookDate: true,
            },
          },
          links: { orderBy: { createdAt: "asc" } },
          comments: {
            orderBy: { createdAt: "asc" },
            include: {
              author: { select: { id: true, fullName: true, identifier: true, role: true } },
            },
          },
        },
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  // Build Resource Vault (all links aggregated across all logbooks)
  const resourceVault = project.logbooks.flatMap((entry) =>
    entry.links.map((link) => ({
      ...link,
      logbookTitle: entry.title,
      logDate: entry.logDate,
      authorName: entry.author.fullName,
    }))
  );

  return NextResponse.json({ project, resourceVault });
}
