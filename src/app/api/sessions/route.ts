import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { sessions } from "@/db/schema";
import { randomBytes } from "crypto";

function makeCode(): string {
  // Kode 5 huruf mudah dibaca anak, tanpa huruf membingungkan (0/O, 1/I)
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export async function POST(req: NextRequest) {
  try {
    const { teacherName } = await req.json();
    const name = typeof teacherName === "string" ? teacherName.trim() : "";
    if (!name) return NextResponse.json({ error: "Nama guru wajib diisi." }, { status: 400 });

    let code = makeCode();
    // Pastikan kode unik
    for (let attempt = 0; attempt < 10; attempt++) {
      const existing = await db.query.sessions.findFirst({
        where: (t, { eq }) => eq(t.code, code),
      });
      if (!existing) break;
      code = makeCode();
    }

    const teacherToken = randomBytes(16).toString("hex");
    const [session] = await db
      .insert(sessions)
      .values({ code, teacherName: name, teacherToken, status: "waiting" })
      .returning();

    return NextResponse.json({
      sessionId: session.id,
      code: session.code,
      teacherToken,
      teacherName: session.teacherName,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal membuat ruangan." }, { status: 500 });
  }
}
