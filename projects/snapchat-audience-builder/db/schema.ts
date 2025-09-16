import { pgTable, serial, text, json, timestamp } from 'drizzle-orm/pg-core'

export const regions = pgTable('regions', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
})

export const interests = pgTable('interests', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
})

export const demographics = pgTable('demographics', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
})

export const devices = pgTable('devices', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
})

export const audienceOptions = pgTable('audience_options', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  regions: json('regions').$type<number[]>().notNull().default([]),
  interests: json('interests').$type<number[]>().notNull().default([]),
  demographics: json('demographics').$type<number[]>().notNull().default([]),
  devices: json('devices').$type<number[]>().notNull().default([]),
  expandReach: json('expand_reach').$type<boolean>().notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
