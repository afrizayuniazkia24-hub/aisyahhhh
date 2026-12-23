import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { sessions, players, answers } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { QUESTION_TIME, QUESTIONS, calculatePoints } from "@/lib/questions";

export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code: rawCode } = await params;
    const code = rawCode.toUpperCase();
    const { playerId, questionIndex, selectedIndex } = await req.json();

    if (!Number.isInteger(playerId) || !Number.isInteger(questionIndex) || !Number.isInteger(selectedIndex)) {
      return NextResponse.json({ error: "Data jawaban tidak valid." }, { status: 400 });
    }

    const session = await db.query.sessions.findFirst({ where: eq(sessions.code, code) });
    if (!session) return NextResponse.json({ error: "Ruangan tidak ditemukan." }, { status: 404 });
    if (session.status !== "active") return NextResponse.json({ error: "Kuis belum dimulai." }, { status: 403 });
    if (questionIndex !== session.currentQuestion) {
      return NextResponse.json({ error: "Soal sudah berubah." }, { status: 409 });
    }
    if (!session.questionStartedAt) return NextResponse.json({ error: "Waktu soal belum dimulai." }, { status: 403 });

    const elapsed = Date.now() - new Date(session.questionStartedAt).getTime();
    if (elapsed > QUESTION_TIME * 1000 + 2000) {
      return NextResponse.json({ error: "Waktu habis!" }, { status: 408 });
    }

    const player = await db.query.players.findFirst({
      where: eq(players.id, playerId),
    });
    if (!player || player.sessionId !== session.id) {
      return NextResponse.json({ error: "Pemain tidak ditemukan." }, { status: 404 });
    }

    const question = QUESTIONS[questionIndex];
    if (!question || selectedIndex < 0 || selectedIndex >= question.options.length) {
      return NextResponse.json({ error: "Pilihan tidak valid." }, { status: 400 });
    }

    // Cegah jawaban ganda untuk soal yang sama
    const already = await db.query.answers.findFirst({
      where: (t, { and, eq }) => and(eq(t.playerId, playerId), eq(t.questionIndex, questionIndex)),
    });
    if (already) return NextResponse.json({ error: "Kamu sudah menjawab soal ini." }, { status: 409 });

    const isCorrect = selectedIndex === question.answer;
    const remainingMs = QUESTION_TIME * 1000 - elapsed;
    const points = isCorrect ? calculatePoints(remainingMs) : 0;

    await db.insert(answers).values({
      playerId,
      questionIndex,
      selectedIndex,
      isCorrect,
      points,
    });

    if (isCorrect) {
      await db
        .update(players)
        .set({
          score: sql`${players.score} + ${points}`,
          correctCount: sql`${players.correctCount} + 1`,
        })
        .where(eq(players.id, playerId));
    }

    return NextResponse.json({
      correct: isCorrect,
      correctIndex: question.answer,
      points,
      explanation: question.explanation,
      funFact: question.funFact,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal mengirim jawaban." }, { status: 500 });
  }
}
