import { pgTable, serial, text, varchar } from "drizzle-orm/pg-core";

export const locations = pgTable("locations", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 8 }).notNull().unique(),
  name: text("name").notNull()
});

export const genders = pgTable("genders", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 16 }).notNull().unique()
});

export const interests = pgTable("interests", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: text("name").notNull()
});

export const languages = pgTable("languages", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 8 }).notNull().unique(),
  name: text("name").notNull()
});