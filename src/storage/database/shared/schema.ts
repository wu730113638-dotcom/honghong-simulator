import { pgTable, serial, timestamp, varchar, text, index } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const users = pgTable(
	"users",
	{
		id: serial("id").primaryKey(),
		username: varchar("username", { length: 50 }).notNull().unique(),
		password: varchar("password", { length: 255 }).notNull(),
		created_at: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	},
	(table) => [
		index("users_username_idx").on(table.username),
	]
);

export const articles = pgTable(
	"articles",
	{
		id: serial("id").primaryKey(),
		title: varchar("title", { length: 255 }).notNull(),
		summary: varchar("summary", { length: 500 }).notNull(),
		content: text("content").notNull(),
		created_at: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	},
	(table) => [
		index("articles_created_at_idx").on(table.created_at),
	]
);

export const leaderboard = pgTable(
	"leaderboard",
	{
		id: serial("id").primaryKey(),
		user_id: serial("user_id").notNull(),
		username: varchar("username", { length: 50 }).notNull(),
		score: serial("score").notNull(),
		personality: varchar("personality", { length: 50 }).notNull(),
		gender: varchar("gender", { length: 20 }).notNull(),
		scene_title: varchar("scene_title", { length: 255 }).notNull(),
		created_at: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	},
	(table) => [
		index("leaderboard_score_idx").on(table.score),
		index("leaderboard_user_id_idx").on(table.user_id),
	]
);
