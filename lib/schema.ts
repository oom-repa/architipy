import { boolean, date, integer, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { FeedbackKind } from "./feedback-format";
import type { ProductId, Status } from "./products";

// Zrcadlí migrations/*.sql – tabulky se zakládají migracemi, ne Drizzlem.

export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  product: text("product").$type<ProductId>().notNull(),
  status: text("status").$type<Status>().notNull().default("nova"),
  channel: text("channel").notNull().default("direct"),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  spaceType: text("space_type").notNull(),
  problemDescription: text("problem_description").notNull(),
  locationArea: text("location_area").notNull(),
  preferredTimes: text("preferred_times").notNull(),
  // Klíče objektů v privátním bucketu; odkazy se podepisují až při zobrazení.
  photoUrls: text("photo_urls").array().notNull().default([]),
  notes: text("notes"),
  satisfaction: integer("satisfaction"),
  boughtMininavrh: boolean("bought_mininavrh"),
  // Poznatek architektky po schůzce: co by příště pomohlo vědět předem.
  prepWish: text("prep_wish"),
});

export type Lead = typeof leads.$inferSelect;

export const feedback = pgTable("feedback", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  kind: text("kind").$type<FeedbackKind>().notNull(),
  question: text("question"),
  rating: text("rating").$type<"nahoru" | "dolu">(),
  message: text("message"),
  who: text("who"),
  od: text("od"),
  channel: text("channel"),
  leadId: uuid("lead_id"),
  pageUrl: text("page_url"),
  appVersion: text("app_version"),
  account: text("account"),
  role: text("role"),
  userAgent: text("user_agent"),
  viewport: text("viewport"),
  lastError: text("last_error"),
  githubIssueUrl: text("github_issue_url"),
});

export type Feedback = typeof feedback.$inferSelect;

export const channelVisits = pgTable(
  "channel_visits",
  { day: date("day").notNull(), channel: text("channel").notNull(), visits: integer("visits").notNull().default(0) },
  (t) => [primaryKey({ columns: [t.day, t.channel] })],
);

export const channelCosts = pgTable("channel_costs", {
  channel: text("channel").primaryKey(),
  cost: integer("cost").notNull(),
});

export const acquisitionSettings = pgTable("acquisition_settings", {
  id: boolean("id").primaryKey().default(true),
  cacLimit: integer("cac_limit"),
});
