import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { sessions, players } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { MAX_PLAYERS } from "@/lib/questions";

export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code: rawCode } = await params;
    const code = rawCode.toUpperCase();
    const { name, avatar } = await req.json();

    const playerName = typeof name === "string" ? name.trim() : "";
    if (!playerName) return NextResponse.json({ error: "Nama wajib diisi." }, { status: 400 });

    const session = await db.query.sessions.findFirst({
      where: eq(sessions.code, code),
    });
    if (!session) return NextResponse.json({ error: "Kode ruangan tidak ditemukan." }, { status: 404 });
    if (session.status !== "waiting") {
      return NextResponse.json({ error: "Kuis sudah dimulai. Coba lagi di sesi berikutnya ya!" }, { status: 403 });
    }

    const existingPlayers = await db.query.players.findMany({
      where: eq(players.sessionId, session.id),
      orderBy: asc(players.joinedAt),
    });

    // Cegah nama duplikat
    if (existingPlayers.some((p) => p.name.toLowerCase() === playerName.toLowerCase())) {
      return NextResponse.json({ error: "Nama sudah dipakai pemain lain. Ganti nama dulu ya!" }, { status: 409 });
    }
    if (existingPlayers.length >= MAX_PLAYERS) {
      return NextResponse.json({ error: "Ruangan penuh! Maksimal 10 anak." }, { status: 403 });
    }

    const [player] = await db
      .insert(players)
      .values({
        sessionId: session.id,
        name: playerName,
        avatar: typeof avatar === "string" && avatar ? avatar : "🐯",
      })
      .returning();

    return NextResponse.json({
      playerId: player.id,
      name: player.name,
      avatar: player.avatar,
      code,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal bergabung." }, { status: 500 });
  }
}
