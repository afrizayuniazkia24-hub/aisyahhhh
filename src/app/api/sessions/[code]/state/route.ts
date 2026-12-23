import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { sessions, players, answers } from "@/db/schema";
import { eq, asc, desc, sql } from "drizzle-orm";
import { QUESTION_TIME, QUESTIONS } from "@/lib/questions";

const QUESTION_MS = QUESTION_TIME * 1000;

async function advanceSession(session: typeof sessions.$inferSelect) {
  if (session.currentQuestion + 1 >= QUESTIONS.length) {
    await db
      .update(sessions)
      .set({ status: "finished", finishedAt: new Date() })
      .where(eq(sessions.id, session.id));
    return { ...session, status: "finished", currentQuestion: session.currentQuestion };
  }
  await db
    .update(sessions)
    .set({ currentQuestion: session.currentQuestion + 1, questionStartedAt: new Date() })
    .where(eq(sessions.id, session.id));
  return {
    ...session,
    currentQuestion: session.currentQuestion + 1,
    questionStartedAt: new Date(),
  };
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code: rawCode } = await params;
    const code = rawCode.toUpperCase();
    const playerIdParam = req.nextUrl.searchParams.get("playerId");

    let session = await db.query.sessions.findFirst({ where: eq(sessions.code, code) });
    if (!session) return NextResponse.json({ error: "Ruangan tidak ditemukan." }, { status: 404 });

    // Auto-advance: waktu habis ATAU semua pemain sudah menjawab soal ini
    if (session.status === "active" && session.questionStartedAt) {
      const elapsed = Date.now() - new Date(session.questionStartedAt).getTime();
      const allPlayers = await db.query.players.findMany({
        where: eq(players.sessionId, session.id),
      });
      const answeredRows = await db.query.answers.findMany({
        where: eq(answers.questionIndex, session.currentQuestion),
      });
      const answeredPlayerIds = new Set(answeredRows.map((a) => a.playerId));
      const allAnswered = allPlayers.length > 0 && allPlayers.every((p) => answeredPlayerIds.has(p.id));
      if (elapsed > QUESTION_MS || allAnswered) {
        session = await advanceSession(session);
      }
    }

    const playerList = await db.query.players.findMany({
      where: eq(players.sessionId, session.id),
      orderBy: desc(players.score),
    });

    // Status jawaban pemain ini (untuk tahu sudah jawab soal ini atau belum)
    let myAnswer: { selectedIndex: number; isCorrect: boolean; points: number } | null = null;
    if (playerIdParam && session.status === "active") {
      const pid = Number(playerIdParam);
      if (Number.isInteger(pid)) {
        const row = await db.query.answers.findFirst({
          where: (t, { and, eq }) => and(eq(t.playerId, pid), eq(t.questionIndex, session.currentQuestion)),
        });
        if (row) myAnswer = { selectedIndex: row.selectedIndex, isCorrect: row.isCorrect, points: row.points };
      }
    }

    const question = session.status === "active" ? QUESTIONS[session.currentQuestion] : null;

    return NextResponse.json({
      code: session.code,
      teacherName: session.teacherName,
      status: session.status,
      currentQuestion: session.currentQuestion,
      totalQuestions: QUESTIONS.length,
      questionStartedAt: session.questionStartedAt?.toISOString() ?? null,
      question: question
        ? { question: question.question, options: question.options, topic: question.topic, icon: question.icon }
        : null,
      players: playerList.map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        score: p.score,
        correctCount: p.correctCount,
      })),
      myAnswer,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal memuat status." }, { status: 500 });
  }
}
