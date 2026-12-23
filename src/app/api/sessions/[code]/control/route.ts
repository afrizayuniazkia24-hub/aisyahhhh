import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { sessions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { QUESTIONS } from "@/lib/questions";

export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code: rawCode } = await params;
    const code = rawCode.toUpperCase();
    const { action, teacherToken } = await req.json();

    const session = await db.query.sessions.findFirst({ where: eq(sessions.code, code) });
    if (!session) return NextResponse.json({ error: "Ruangan tidak ditemukan." }, { status: 404 });
    if (session.teacherToken !== teacherToken) {
      return NextResponse.json({ error: "Akses guru ditolak." }, { status: 401 });
    }

    if (action === "start") {
      if (session.status !== "waiting") return NextResponse.json({ error: "Kuis sudah berjalan." }, { status: 409 });
      const [updated] = await db
        .update(sessions)
        .set({ status: "active", currentQuestion: 0, questionStartedAt: new Date() })
        .where(eq(sessions.id, session.id))
        .returning();
      return NextResponse.json({ ok: true, status: updated.status, currentQuestion: updated.currentQuestion });
    }

    if (action === "next") {
      if (session.status !== "active") return NextResponse.json({ error: "Kuis belum dimulai." }, { status: 409 });
      if (session.currentQuestion + 1 >= QUESTIONS.length) {
        const [updated] = await db
          .update(sessions)
          .set({ status: "finished", finishedAt: new Date() })
          .where(eq(sessions.id, session.id))
          .returning();
        return NextResponse.json({ ok: true, status: updated.status });
      }
      const [updated] = await db
        .update(sessions)
        .set({ currentQuestion: session.currentQuestion + 1, questionStartedAt: new Date() })
        .where(eq(sessions.id, session.id))
        .returning();
      return NextResponse.json({ ok: true, status: updated.status, currentQuestion: updated.currentQuestion });
    }

    if (action === "finish") {
      const [updated] = await db
        .update(sessions)
        .set({ status: "finished", finishedAt: new Date() })
        .where(eq(sessions.id, session.id))
        .returning();
      return NextResponse.json({ ok: true, status: updated.status });
    }

    return NextResponse.json({ error: "Aksi tidak dikenal." }, { status: 400 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal menjalankan aksi." }, { status: 500 });
  }
}
