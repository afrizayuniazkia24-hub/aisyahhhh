import { pgTable, serial, text, integer, boolean, timestamp, unique } from "drizzle-orm/pg-core";

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  teacherName: text("teacher_name").notNull(),
  teacherToken: text("teacher_token").notNull(),
  status: text("status").notNull().default("waiting"), // waiting | active | finished
  currentQuestion: integer("current_question").notNull().default(0),
  questionStartedAt: timestamp("question_started_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
});

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id")
    .notNull()
    .references(() => sessions.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  avatar: text("avatar").notNull().default("🐯"),
  score: integer("score").notNull().default(0),
  correctCount: integer("correct_count").notNull().default(0),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
});

export const answers = pgTable(
  "answers",
  {
    id: serial("id").primaryKey(),
    playerId: integer("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    questionIndex: integer("question_index").notNull(),
    selectedIndex: integer("selected_index").notNull(),
    isCorrect: boolean("is_correct").notNull(),
    points: integer("points").notNull().default(0),
    answeredAt: timestamp("answered_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("answers_player_question_unique").on(table.playerId, table.questionIndex)]
);

export type Session = typeof sessions.$inferSelect;
export type Player = typeof players.$inferSelect;
export type Answer = typeof answers.$inferSelect;
